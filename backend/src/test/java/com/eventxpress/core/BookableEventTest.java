package com.eventxpress.core;

import com.eventxpress.exception.EventSoldOutException;
import com.eventxpress.exception.EventXpressException;
import com.eventxpress.model.Event;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.TimeUnit;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class BookableEventTest {

    private static BookableEvent sample(Event.EventCategory category, String code, int total, int available, String price) {
        return BookableEvent.of(category, 1L, 10L, code, "Sample " + category, "Main Hall",
                LocalDateTime.now().plusDays(5), total, available, new BigDecimal(price), Event.EventStatus.PUBLISHED);
    }

    @Test
    void factoryBuildsConcreteSubclassesAndPricingIsPolymorphic() {
        BookableEvent conf = sample(Event.EventCategory.CONFERENCE, "EXP-1", 100, 100, "1000.00");
        BookableEvent workshop = sample(Event.EventCategory.WORKSHOP, "EXP-2", 100, 100, "1000.00");
        BookableEvent concert = sample(Event.EventCategory.CONCERT, "EXP-3", 100, 100, "1000.00");
        BookableEvent hackathon = sample(Event.EventCategory.HACKATHON, "EXP-4", 100, 100, "500.00");

        assertThat(conf).isExactlyInstanceOf(ConferenceEvent.class);
        assertThat(workshop).isExactlyInstanceOf(WorkshopEvent.class).isInstanceOf(ConferenceEvent.class);
        assertThat(concert).isExactlyInstanceOf(ConcertEvent.class);
        assertThat(hackathon).isExactlyInstanceOf(HackathonEvent.class);

        // Conference 4 seats -> 10% group discount = 3600.00
        assertThat(conf.calculateTotal(4)).isEqualByComparingTo("3600.00");
        assertThat(conf.effectiveUnitPrice(4)).isEqualByComparingTo("900.00");

        // Workshop inherits conference discount + 150/seat lab kit = 3600 + 600 = 4200.00
        assertThat(workshop.calculateTotal(4)).isEqualByComparingTo("4200.00");
        assertThat(workshop.highlights()).contains("Keynote tracks").contains("lab kit");

        // Concert 2 seats + 5% convenience fee = 2100.00
        assertThat(concert.calculateTotal(2)).isEqualByComparingTo("2100.00");

        // Hackathon 3 seats -> 20% squad discount = 1200.00
        assertThat(hackathon.calculateTotal(3)).isEqualByComparingTo("1200.00");
    }

    @Test
    void reserveRejectsSoldOutAndInvalidSeatCounts() throws Exception {
        BookableEvent event = sample(Event.EventCategory.CONFERENCE, "EXP-10", 50, 3, "500.00");

        assertThatThrownBy(() -> event.reserveSeats(4))
                .isInstanceOf(EventSoldOutException.class)
                .hasMessageContaining("EXP-10")
                .hasMessageContaining("3 seat(s) left");
        assertThatThrownBy(() -> event.reserveSeats(0)).isInstanceOf(EventXpressException.class);

        event.reserveSeats(2);
        assertThat(event.getAvailableSeats()).isEqualTo(1);
        event.releaseSeats(2);
        assertThat(event.getAvailableSeats()).isEqualTo(3);
    }

    @Test
    void cancelledOrDraftEventsCannotBeBooked() {
        BookableEvent cancelled = BookableEvent.of(Event.EventCategory.CONCERT, 1L, 1L, "EXP-99",
                "Cancelled Show", "Arena", LocalDateTime.now().plusDays(1), 50, 50,
                new BigDecimal("400.00"), Event.EventStatus.CANCELLED);
        assertThatThrownBy(() -> cancelled.reserveSeats(1))
                .isInstanceOf(EventXpressException.class)
                .hasMessageContaining("cancelled");
    }

    @Test
    void concurrentOppositeCapacityTransfersConserveTotalWithoutDeadlock() throws Exception {
        BookableEvent a = sample(Event.EventCategory.WORKSHOP, "EXP-A", 2000, 1000, "500.00");
        BookableEvent b = sample(Event.EventCategory.WORKSHOP, "EXP-B", 2000, 1000, "500.00");

        int threads = 8;
        int opsPerThread = 1_500;
        ExecutorService pool = Executors.newFixedThreadPool(threads);
        CountDownLatch start = new CountDownLatch(1);
        List<Future<?>> futures = new ArrayList<>();
        for (int t = 0; t < threads; t++) {
            boolean aToB = t % 2 == 0;
            futures.add(pool.submit(() -> {
                start.await();
                for (int i = 0; i < opsPerThread; i++) {
                    try {
                        if (aToB) a.transferCapacityTo(b, 1);
                        else b.transferCapacityTo(a, 1);
                    } catch (EventXpressException ignored) {
                        // Acceptable when capacity hits 0 or max; total must stay conserved.
                    }
                }
                return null;
            }));
        }
        start.countDown();
        for (Future<?> future : futures) future.get(30, TimeUnit.SECONDS);
        pool.shutdown();

        assertThat(a.getAvailableSeats() + b.getAvailableSeats()).isEqualTo(2000);
    }

    @Test
    void rankingsTopNReturnsLargestFirst() {
        assertThat(Rankings.topN(List.of(4, 9, 1, 7, 3), 3, Integer::compare)).containsExactly(9, 7, 4);
        assertThat(Rankings.topN(List.of(10, 20), 5, Integer::compare)).containsExactly(20, 10);
        assertThat(Rankings.topN(List.of(1), 0, Integer::compare)).isEmpty();
    }
}
