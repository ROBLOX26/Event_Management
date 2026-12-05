package com.eventxpress.service;

import com.eventxpress.core.BookableEvent;
import com.eventxpress.core.Rankings;
import com.eventxpress.exception.EventXpressException;
import com.eventxpress.jdbc.BookingDao;
import com.eventxpress.jdbc.BookingRecord;
import com.eventxpress.jdbc.EventDao;
import com.eventxpress.model.Booking;
import com.eventxpress.model.Event;
import jakarta.annotation.PreDestroy;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.EnumMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.TreeSet;
import java.util.concurrent.Callable;
import java.util.concurrent.CancellationException;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ExecutionException;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicInteger;

/**
 * Builds an attendee's 30-day event analytics report using a fixed pool of worker threads.
 * Each published event is summarised concurrently on a worker thread, then merged safely.
 */
@Service
public class EventReportService {

    public static final int REPORT_DAYS = 30;
    private static final int RECENT_LIMIT = 50;

    private final EventDao eventDao;
    private final BookingDao bookingDao;
    private final ExecutorService pool;

    public EventReportService(EventDao eventDao, BookingDao bookingDao) {
        this.eventDao = eventDao;
        this.bookingDao = bookingDao;
        AtomicInteger threadNumber = new AtomicInteger();
        this.pool = Executors.newFixedThreadPool(4, task -> {
            Thread thread = new Thread(task, "report-worker-" + threadNumber.incrementAndGet());
            thread.setDaemon(true);
            return thread;
        });
    }

    @PreDestroy
    void shutdown() {
        pool.shutdownNow();
    }

    public record EventSummary(BookableEvent event, int mySeatsBooked, BigDecimal mySpend,
                               BigDecimal twoSeatQuote, List<BookingRecord> myBookings) {
    }

    public record Report(List<EventSummary> eventSummaries, int totalSeatsBooked, BigDecimal totalConfirmedSpend,
                         Map<Event.EventCategory, BigDecimal> spendByCategory,
                         Map<Booking.PaymentChannel, BigDecimal> spendByChannel,
                         List<BookingRecord> largestBookings,
                         Set<String> workerThreads, long elapsedMillis) {
    }

    public Report build(long userId) throws EventXpressException {
        long started = System.nanoTime();
        List<BookableEvent> events = eventDao.findAllPublished();
        LocalDateTime from = LocalDate.now().minusDays(REPORT_DAYS).atStartOfDay();
        Set<String> workerThreads = ConcurrentHashMap.newKeySet();

        List<Callable<EventSummary>> tasks = new ArrayList<>();
        for (BookableEvent event : events) {
            tasks.add(() -> {
                workerThreads.add(Thread.currentThread().getName());
                return summariseEvent(event, userId, from);
            });
        }

        List<EventSummary> summaries = new ArrayList<>();
        try {
            for (Future<EventSummary> future : pool.invokeAll(tasks, 15, TimeUnit.SECONDS)) {
                summaries.add(future.get());
            }
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new EventXpressException("The report was interrupted.", e);
        } catch (CancellationException e) {
            throw new EventXpressException("The report timed out. Please try again.", e);
        } catch (ExecutionException e) {
            if (e.getCause() instanceof EventXpressException cause) throw cause;
            throw new EventXpressException("Could not build the event report.", e.getCause());
        }

        summaries.sort(Comparator.comparing(EventSummary::mySpend).reversed()
                .thenComparing(s -> s.event().getStartTime()));

        Map<Booking.BookingStatus, Map<Booking.PaymentChannel, BigDecimal>> byChannelStatus =
                bookingDao.totalsByChannelForUser(userId, from);
        Map<Booking.PaymentChannel, BigDecimal> channelSpend = new EnumMap<>(Booking.PaymentChannel.class);
        for (Booking.BookingStatus status : List.of(Booking.BookingStatus.CONFIRMED, Booking.BookingStatus.CHECKED_IN)) {
            byChannelStatus.getOrDefault(status, Map.of())
                    .forEach((ch, amt) -> channelSpend.merge(ch, amt, BigDecimal::add));
        }

        Map<Event.EventCategory, BigDecimal> categorySpend = bookingDao.confirmedSpendByCategory(userId, from);
        List<BookingRecord> allRecent = new ArrayList<>();
        int totalSeats = 0;
        BigDecimal totalSpend = BigDecimal.ZERO;
        for (EventSummary summary : summaries) {
            totalSeats += summary.mySeatsBooked();
            totalSpend = totalSpend.add(summary.mySpend());
            allRecent.addAll(summary.myBookings());
        }

        return new Report(
                Collections.unmodifiableList(summaries),
                totalSeats,
                totalSpend,
                sortedByValueDesc(categorySpend),
                sortedByValueDesc(channelSpend),
                Rankings.topN(allRecent, 5, Comparator.comparing(BookingRecord::totalAmount)),
                new TreeSet<>(workerThreads),
                TimeUnit.NANOSECONDS.toMillis(System.nanoTime() - started));
    }

    private EventSummary summariseEvent(BookableEvent event, long userId, LocalDateTime from)
            throws EventXpressException {
        List<BookingRecord> bookings = bookingDao.findByEventForUser(event.getId(), userId, RECENT_LIMIT).stream()
                .filter(b -> !b.createdAt().isBefore(from))
                .toList();
        int seats = bookings.stream()
                .filter(b -> b.status() != Booking.BookingStatus.CANCELLED)
                .mapToInt(BookingRecord::seatCount)
                .sum();
        BigDecimal spend = bookings.stream()
                .filter(b -> b.status() != Booking.BookingStatus.CANCELLED)
                .map(BookingRecord::totalAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal twoSeatQuote = event.calculateTotal(2); // polymorphic call
        return new EventSummary(event, seats, spend, twoSeatQuote, bookings);
    }

    private static <K> Map<K, BigDecimal> sortedByValueDesc(Map<K, BigDecimal> map) {
        Map<K, BigDecimal> sorted = new LinkedHashMap<>();
        map.entrySet().stream()
                .sorted(Map.Entry.<K, BigDecimal>comparingByValue().reversed())
                .forEach(entry -> sorted.put(entry.getKey(), entry.getValue()));
        return sorted;
    }
}
