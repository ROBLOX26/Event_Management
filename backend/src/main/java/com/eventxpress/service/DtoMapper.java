package com.eventxpress.service;

import com.eventxpress.core.BookableEvent;
import com.eventxpress.dto.AuthDtos;
import com.eventxpress.dto.EventDtos;
import com.eventxpress.model.Booking;
import com.eventxpress.model.Event;
import com.eventxpress.model.Notification;
import com.eventxpress.model.User;
import com.eventxpress.model.Venue;

/**
 * Maps JPA entities to API DTO records.
 */
public final class DtoMapper {

    private DtoMapper() {
    }

    public static AuthDtos.UserDto toUserDto(User u) {
        return new AuthDtos.UserDto(
                u.getId(),
                u.getFullName(),
                u.getEmail(),
                u.getPhone(),
                u.getRole(),
                u.getStatus(),
                u.getOrganization(),
                u.getCreatedAt());
    }

    public static EventDtos.VenueDto toVenueDto(Venue v) {
        return new EventDtos.VenueDto(
                v.getId(),
                v.getName(),
                v.getCity(),
                v.getAddress(),
                v.getMaxCapacity(),
                v.isIndoor(),
                v.getAmenities());
    }

    public static EventDtos.EventDto toEventDto(Event e) {
        BookableEvent model = BookableEvent.of(
                e.getCategory(),
                e.getId(),
                e.getOrganizer().getId(),
                e.getEventCode(),
                e.getTitle(),
                e.getVenue().getName(),
                e.getStartTime(),
                e.getTotalSeats(),
                e.getAvailableSeats(),
                e.getTicketPrice(),
                e.getStatus());
        return new EventDtos.EventDto(
                e.getId(),
                e.getEventCode(),
                e.getTitle(),
                e.getDescription(),
                e.getCategory(),
                model.formatName(),
                model.highlights(),
                e.getOrganizer().getFullName(),
                toVenueDto(e.getVenue()),
                e.getStartTime(),
                e.getEndTime(),
                e.getTotalSeats(),
                e.getAvailableSeats(),
                e.getTicketPrice(),
                e.getStatus(),
                e.isFeatured());
    }

    public static EventDtos.BookingDto toBookingDto(Booking b) {
        return new EventDtos.BookingDto(
                b.getId(),
                b.getBookingReference(),
                b.getEvent().getId(),
                b.getEvent().getEventCode(),
                b.getEvent().getTitle(),
                b.getEvent().getCategory(),
                b.getEvent().getVenue().getName(),
                b.getEvent().getVenue().getCity(),
                b.getEvent().getStartTime(),
                b.getUser().getFullName(),
                b.getUser().getEmail(),
                b.getSeatCount(),
                b.getUnitPrice(),
                b.getDiscountAmount(),
                b.getTotalAmount(),
                b.getStatus(),
                b.getPaymentChannel(),
                b.getAttendeeNotes(),
                b.getCreatedAt());
    }

    public static EventDtos.NotificationDto toNotificationDto(Notification n) {
        return new EventDtos.NotificationDto(
                n.getId(),
                n.getTitle(),
                n.getMessage(),
                n.isReadFlag(),
                n.getCreatedAt());
    }
}
