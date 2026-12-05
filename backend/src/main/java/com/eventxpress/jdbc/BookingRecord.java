package com.eventxpress.jdbc;

import com.eventxpress.model.Booking;
import com.eventxpress.model.Event;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * Immutable row projection of a ticket booking returned by {@link BookingDao}.
 */
public record BookingRecord(
        long id,
        String bookingReference,
        long userId,
        long eventId,
        String eventCode,
        String eventTitle,
        Event.EventCategory category,
        int seatCount,
        BigDecimal totalAmount,
        Booking.BookingStatus status,
        Booking.PaymentChannel paymentChannel,
        LocalDateTime createdAt
) {
}
