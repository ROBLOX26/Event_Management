package com.eventxpress.core;

import com.eventxpress.model.Event;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;

/**
 * Live concert or cultural night with a 5% venue convenience fee.
 */
public class ConcertEvent extends BookableEvent {

    private static final BigDecimal CONVENIENCE_MULTIPLIER = new BigDecimal("1.05");

    public ConcertEvent(long id, long organizerId, String eventCode, String title, String venueName,
                        LocalDateTime startTime, int totalSeats, int availableSeats,
                        BigDecimal basePrice, Event.EventStatus status) {
        super(id, organizerId, eventCode, title, venueName, startTime, totalSeats, availableSeats, basePrice, status);
    }

    @Override
    public Event.EventCategory category() {
        return Event.EventCategory.CONCERT;
    }

    @Override
    public String formatName() {
        return "Live Concert";
    }

    @Override
    public String highlights() {
        return "Assigned seating, stage light show, 5% venue convenience fee";
    }

    @Override
    public BigDecimal calculateTotal(int seatCount) {
        if (seatCount <= 0) return BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);
        return getBasePrice()
                .multiply(BigDecimal.valueOf(seatCount))
                .multiply(CONVENIENCE_MULTIPLIER)
                .setScale(2, RoundingMode.HALF_UP);
    }
}
