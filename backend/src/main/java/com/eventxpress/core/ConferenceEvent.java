package com.eventxpress.core;

import com.eventxpress.model.Event;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;

/**
 * Multi-track conference with a 10% group discount when booking 4 or more passes.
 */
public class ConferenceEvent extends BookableEvent {

    private static final BigDecimal GROUP_DISCOUNT_RATE = new BigDecimal("0.90");

    public ConferenceEvent(long id, long organizerId, String eventCode, String title, String venueName,
                           LocalDateTime startTime, int totalSeats, int availableSeats,
                           BigDecimal basePrice, Event.EventStatus status) {
        super(id, organizerId, eventCode, title, venueName, startTime, totalSeats, availableSeats, basePrice, status);
    }

    @Override
    public Event.EventCategory category() {
        return Event.EventCategory.CONFERENCE;
    }

    @Override
    public String formatName() {
        return "Tech Conference";
    }

    @Override
    public String highlights() {
        return "Keynote tracks, networking lunch, 10% group discount (4+ seats)";
    }

    @Override
    public BigDecimal calculateTotal(int seatCount) {
        if (seatCount <= 0) return BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);
        BigDecimal gross = getBasePrice().multiply(BigDecimal.valueOf(seatCount));
        if (seatCount >= 4) {
            return gross.multiply(GROUP_DISCOUNT_RATE).setScale(2, RoundingMode.HALF_UP);
        }
        return gross.setScale(2, RoundingMode.HALF_UP);
    }
}
