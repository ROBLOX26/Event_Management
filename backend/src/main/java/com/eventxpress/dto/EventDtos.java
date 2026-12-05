package com.eventxpress.dto;

import com.eventxpress.model.Booking;
import com.eventxpress.model.Event;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

public final class EventDtos {

    private EventDtos() {
    }

    public record VenueDto(Long id, String name, String city, String address, int maxCapacity, boolean indoor, String amenities) {
    }

    public record EventDto(
            Long id,
            String eventCode,
            String title,
            String description,
            Event.EventCategory category,
            String formatName,
            String highlights,
            String organizerName,
            VenueDto venue,
            LocalDateTime startTime,
            LocalDateTime endTime,
            int totalSeats,
            int availableSeats,
            BigDecimal ticketPrice,
            Event.EventStatus status,
            boolean featured
    ) {
    }

    public record BookingRequest(
            @NotNull Long eventId,
            @Min(1) @Max(20) int seatCount,
            @NotNull Booking.PaymentChannel paymentChannel,
            @Size(max = 255) String attendeeNotes
    ) {
    }

    public record BookingDto(
            Long id,
            String bookingReference,
            Long eventId,
            String eventCode,
            String eventTitle,
            Event.EventCategory category,
            String venueName,
            String venueCity,
            LocalDateTime eventStartTime,
            String attendeeName,
            String attendeeEmail,
            int seatCount,
            BigDecimal unitPrice,
            BigDecimal discountAmount,
            BigDecimal totalAmount,
            Booking.BookingStatus status,
            Booking.PaymentChannel paymentChannel,
            String attendeeNotes,
            LocalDateTime createdAt
    ) {
    }

    public record NotificationDto(Long id, String title, String message, boolean readFlag, LocalDateTime createdAt) {
    }

    public record DashboardDto(
            long upcomingEventsCount,
            long myActiveBookingsCount,
            long totalTicketsBooked,
            BigDecimal totalSpent,
            long unreadNotifications,
            List<EventDto> featuredEvents,
            List<BookingDto> recentBookings,
            Map<String, BigDecimal> spendByCategory
    ) {
    }
}
