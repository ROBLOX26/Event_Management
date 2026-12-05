package com.eventxpress.service;

import com.eventxpress.dto.AdminDtos;
import com.eventxpress.dto.AuthDtos;
import com.eventxpress.dto.EventDtos;
import com.eventxpress.exception.ApiException;
import com.eventxpress.model.Booking;
import com.eventxpress.model.Event;
import com.eventxpress.model.User;
import com.eventxpress.model.Venue;
import com.eventxpress.repository.BookingRepository;
import com.eventxpress.repository.EventRepository;
import com.eventxpress.repository.UserRepository;
import com.eventxpress.repository.VenueRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * Organizer & Admin console operations: analytics overview, event lifecycle, check-in, and user moderation.
 */
@Service
public class AdminService {

    private final UserRepository userRepository;
    private final EventRepository eventRepository;
    private final BookingRepository bookingRepository;
    private final VenueRepository venueRepository;
    private final NotificationService notificationService;

    public AdminService(UserRepository userRepository, EventRepository eventRepository,
                        BookingRepository bookingRepository, VenueRepository venueRepository,
                        NotificationService notificationService) {
        this.userRepository = userRepository;
        this.eventRepository = eventRepository;
        this.bookingRepository = bookingRepository;
        this.venueRepository = venueRepository;
        this.notificationService = notificationService;
    }

    @Transactional(readOnly = true)
    public AdminDtos.AdminOverviewDto getOverview() {
        List<User> users = userRepository.findAll();
        List<Event> events = eventRepository.findAllWithDetails();
        List<Booking> bookings = bookingRepository.findAllWithDetails();

        long publishedCount = events.stream().filter(e -> e.getStatus() == Event.EventStatus.PUBLISHED).count();
        long confirmedSeats = bookings.stream()
                .filter(b -> b.getStatus() != Booking.BookingStatus.CANCELLED)
                .mapToInt(Booking::getSeatCount)
                .sum();
        BigDecimal totalRevenue = bookings.stream()
                .filter(b -> b.getStatus() != Booking.BookingStatus.CANCELLED)
                .map(Booking::getTotalAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        Map<String, Long> bookingsByCategory = new LinkedHashMap<>();
        for (Event.EventCategory cat : Event.EventCategory.values()) {
            bookingsByCategory.put(cat.name(), 0L);
        }
        Map<String, BigDecimal> revenueByChannel = new LinkedHashMap<>();
        for (Booking.PaymentChannel ch : Booking.PaymentChannel.values()) {
            revenueByChannel.put(ch.name(), BigDecimal.ZERO);
        }

        for (Booking b : bookings) {
            if (b.getStatus() != Booking.BookingStatus.CANCELLED) {
                bookingsByCategory.merge(b.getEvent().getCategory().name(), (long) b.getSeatCount(), Long::sum);
                revenueByChannel.merge(b.getPaymentChannel().name(), b.getTotalAmount(), BigDecimal::add);
            }
        }

        List<EventDtos.EventDto> topEvents = events.stream()
                .sorted(Comparator.comparingInt((Event e) -> e.getTotalSeats() - e.getAvailableSeats()).reversed())
                .limit(5)
                .map(DtoMapper::toEventDto)
                .toList();

        return new AdminDtos.AdminOverviewDto(
                users.size(),
                events.size(),
                publishedCount,
                bookings.size(),
                confirmedSeats,
                totalRevenue,
                bookingsByCategory,
                revenueByChannel,
                topEvents);
    }

    @Transactional(readOnly = true)
    public List<EventDtos.EventDto> listAllEvents() {
        return eventRepository.findAllWithDetails().stream()
                .map(DtoMapper::toEventDto)
                .toList();
    }

    @Transactional
    public EventDtos.EventDto createEvent(Long organizerId, AdminDtos.CreateEventRequest req) {
        if (!req.endTime().isAfter(req.startTime())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "End time must be after start time.");
        }
        User organizer = userRepository.findById(organizerId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Organizer not found."));
        Venue venue = venueRepository.findById(req.venueId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Venue not found."));
        if (req.totalSeats() > venue.getMaxCapacity()) {
            throw new ApiException(HttpStatus.BAD_REQUEST,
                    "Total seats (" + req.totalSeats() + ") exceeds venue capacity (" + venue.getMaxCapacity() + ").");
        }

        String code = "EXP-2026-" + String.format("%03d", eventRepository.count() + 101);
        while (eventRepository.existsByEventCode(code)) {
            code = "EXP-" + System.currentTimeMillis() % 100000;
        }

        Event event = new Event();
        event.setEventCode(code);
        event.setTitle(req.title().trim());
        event.setDescription(req.description().trim());
        event.setCategory(req.category());
        event.setOrganizer(organizer);
        event.setVenue(venue);
        event.setStartTime(req.startTime());
        event.setEndTime(req.endTime());
        event.setTotalSeats(req.totalSeats());
        event.setAvailableSeats(req.totalSeats());
        event.setTicketPrice(req.ticketPrice());
        event.setStatus(Event.EventStatus.PUBLISHED);
        event.setFeatured(req.featured());

        Event saved = eventRepository.save(event);
        return DtoMapper.toEventDto(eventRepository.findByIdWithDetails(saved.getId()).orElse(saved));
    }

    @Transactional
    public EventDtos.EventDto updateEventStatus(Long eventId, Event.EventStatus status) {
        Event event = eventRepository.findByIdWithDetails(eventId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Event not found."));
        event.setStatus(status);
        return DtoMapper.toEventDto(eventRepository.save(event));
    }

    @Transactional(readOnly = true)
    public List<EventDtos.BookingDto> listAllBookings() {
        return bookingRepository.findAllWithDetails().stream()
                .map(DtoMapper::toBookingDto)
                .toList();
    }

    @Transactional
    public EventDtos.BookingDto checkInBooking(Long bookingId) {
        Booking booking = bookingRepository.findByIdWithDetails(bookingId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Booking not found."));
        if (booking.getStatus() == Booking.BookingStatus.CANCELLED) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Cannot check in a cancelled booking.");
        }
        booking.setStatus(Booking.BookingStatus.CHECKED_IN);
        bookingRepository.save(booking);
        notificationService.notify(booking.getUser(),
                "Checked in: " + booking.getEvent().getTitle(),
                "Your pass " + booking.getBookingReference() + " has been checked in at the venue.");
        return DtoMapper.toBookingDto(booking);
    }

    @Transactional(readOnly = true)
    public List<AuthDtos.UserDto> listUsers() {
        return userRepository.findAll().stream()
                .map(DtoMapper::toUserDto)
                .toList();
    }

    @Transactional
    public AuthDtos.UserDto updateUserStatus(Long userId, User.UserStatus status) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "User not found."));
        user.setStatus(status);
        return DtoMapper.toUserDto(userRepository.save(user));
    }
}
