package com.eventxpress.controller;

import com.eventxpress.dto.EventDtos;
import com.eventxpress.model.Event;
import com.eventxpress.security.AuthUser;
import com.eventxpress.service.BookingService;
import com.eventxpress.service.EventService;
import com.eventxpress.service.NotificationService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/**
 * Public event catalog and authenticated attendee endpoints ({@code /api/events/**}, {@code /api/bookings/**}).
 */
@RestController
@RequestMapping("/api")
public class EventApiController {

    private final EventService eventService;
    private final BookingService bookingService;
    private final NotificationService notificationService;

    public EventApiController(EventService eventService, BookingService bookingService,
                              NotificationService notificationService) {
        this.eventService = eventService;
        this.bookingService = bookingService;
        this.notificationService = notificationService;
    }

    @GetMapping("/events")
    public List<EventDtos.EventDto> listEvents(
            @RequestParam(required = false) Event.EventCategory category,
            @RequestParam(required = false) String q) {
        return eventService.listPublished(category, q);
    }

    @GetMapping("/events/{id}")
    public EventDtos.EventDto getEvent(@PathVariable Long id) {
        return eventService.getEvent(id);
    }

    @GetMapping("/venues")
    public List<EventDtos.VenueDto> listVenues() {
        return eventService.listVenues();
    }

    @GetMapping("/dashboard")
    public EventDtos.DashboardDto getDashboard(@AuthenticationPrincipal AuthUser user) {
        return eventService.getDashboard(user.id());
    }

    @GetMapping("/bookings")
    public List<EventDtos.BookingDto> myBookings(@AuthenticationPrincipal AuthUser user) {
        return bookingService.listForUser(user.id());
    }

    @PostMapping("/bookings")
    public ResponseEntity<EventDtos.BookingDto> createBooking(@AuthenticationPrincipal AuthUser user,
                                                              @Valid @RequestBody EventDtos.BookingRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(bookingService.bookTickets(user.id(), req));
    }

    @PostMapping("/bookings/{id}/cancel")
    public EventDtos.BookingDto cancelBooking(@AuthenticationPrincipal AuthUser user, @PathVariable Long id) {
        return bookingService.cancelBooking(user.id(), id);
    }

    @GetMapping("/notifications")
    public List<EventDtos.NotificationDto> listNotifications(@AuthenticationPrincipal AuthUser user) {
        return notificationService.listForUser(user.id());
    }

    @PostMapping("/notifications/{id}/read")
    public ResponseEntity<Void> markRead(@AuthenticationPrincipal AuthUser user, @PathVariable Long id) {
        notificationService.markRead(user.id(), id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/notifications/read-all")
    public ResponseEntity<Void> markAllRead(@AuthenticationPrincipal AuthUser user) {
        notificationService.markAllRead(user.id());
        return ResponseEntity.noContent().build();
    }
}
