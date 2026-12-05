package com.eventxpress.service;

import com.eventxpress.dto.EventDtos;
import com.eventxpress.exception.ApiException;
import com.eventxpress.model.Booking;
import com.eventxpress.model.Event;
import com.eventxpress.repository.BookingRepository;
import com.eventxpress.repository.EventRepository;
import com.eventxpress.repository.NotificationRepository;
import com.eventxpress.repository.VenueRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;

/**
 * Provides event browsing, venue lookups, and attendee dashboard summaries.
 */
@Service
public class EventService {

    private final EventRepository eventRepository;
    private final BookingRepository bookingRepository;
    private final VenueRepository venueRepository;
    private final NotificationRepository notificationRepository;

    public EventService(EventRepository eventRepository, BookingRepository bookingRepository,
                        VenueRepository venueRepository, NotificationRepository notificationRepository) {
        this.eventRepository = eventRepository;
        this.bookingRepository = bookingRepository;
        this.venueRepository = venueRepository;
        this.notificationRepository = notificationRepository;
    }

    @Transactional(readOnly = true)
    public List<EventDtos.EventDto> listPublished(Event.EventCategory category, String query) {
        String search = query == null ? "" : query.trim().toLowerCase(Locale.ROOT);
        return eventRepository.findByStatusWithDetails(Event.EventStatus.PUBLISHED).stream()
                .filter(e -> category == null || e.getCategory() == category)
                .filter(e -> search.isEmpty()
                        || e.getTitle().toLowerCase(Locale.ROOT).contains(search)
                        || e.getVenue().getCity().toLowerCase(Locale.ROOT).contains(search)
                        || e.getEventCode().toLowerCase(Locale.ROOT).contains(search))
                .map(DtoMapper::toEventDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public EventDtos.EventDto getEvent(Long eventId) {
        Event event = eventRepository.findByIdWithDetails(eventId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Event not found."));
        return DtoMapper.toEventDto(event);
    }

    @Transactional(readOnly = true)
    public List<EventDtos.VenueDto> listVenues() {
        return venueRepository.findAll().stream()
                .map(DtoMapper::toVenueDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public EventDtos.DashboardDto getDashboard(Long userId) {
        List<Event> published = eventRepository.findByStatusWithDetails(Event.EventStatus.PUBLISHED);
        List<Booking> bookings = bookingRepository.findByUserIdWithDetails(userId);

        long activeBookings = bookings.stream()
                .filter(b -> b.getStatus() != Booking.BookingStatus.CANCELLED)
                .count();
        long totalTickets = bookings.stream()
                .filter(b -> b.getStatus() != Booking.BookingStatus.CANCELLED)
                .mapToInt(Booking::getSeatCount)
                .sum();
        BigDecimal totalSpent = bookings.stream()
                .filter(b -> b.getStatus() != Booking.BookingStatus.CANCELLED)
                .map(Booking::getTotalAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        Map<String, BigDecimal> spendByCategory = new LinkedHashMap<>();
        for (Event.EventCategory cat : Event.EventCategory.values()) {
            spendByCategory.put(cat.name(), BigDecimal.ZERO);
        }
        for (Booking b : bookings) {
            if (b.getStatus() != Booking.BookingStatus.CANCELLED) {
                String key = b.getEvent().getCategory().name();
                spendByCategory.merge(key, b.getTotalAmount(), BigDecimal::add);
            }
        }

        List<EventDtos.EventDto> featured = published.stream()
                .filter(Event::isFeatured)
                .limit(4)
                .map(DtoMapper::toEventDto)
                .toList();

        List<EventDtos.BookingDto> recentBookings = bookings.stream()
                .limit(5)
                .map(DtoMapper::toBookingDto)
                .toList();

        long unread = notificationRepository.countByUserIdAndReadFlagFalse(userId);

        return new EventDtos.DashboardDto(
                published.size(),
                activeBookings,
                totalTickets,
                totalSpent,
                unread,
                featured,
                recentBookings,
                spendByCategory);
    }
}
