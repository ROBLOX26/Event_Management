package com.eventxpress.core;

import com.eventxpress.model.Event;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;

/**
 * Team hackathon where squads of 3 or more get a 20% student team discount.
 */
public class HackathonEvent extends BookableEvent {

    private static final BigDecimal TEAM_DISCOUNT_MULTIPLIER = new BigDecimal("0.80");

    public HackathonEvent(long id, long organizerId, String eventCode, String title, String venueName,
                          LocalDateTime startTime, int totalSeats, int availableSeats,
                          BigDecimal basePrice, Event.EventStatus status) {
        super(id, organizerId, eventCode, title, venueName, startTime, totalSeats, availableSeats, basePrice, status);
    }

    @Override
    public Event.EventCategory category() {
        return Event.EventCategory.HACKATHON;
    }

    @Override
    public String formatName() {
        return "Campus Hackathon";
    }

    @Override
    public String highlights() {
        return "24-hour sprint, mentor hours, meals & swag, 20% off for squads of 3+";
    }

    @Override
    public BigDecimal calculateTotal(int seatCount) {
        if (seatCount <= 0) return BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);
        BigDecimal gross = getBasePrice().multiply(BigDecimal.valueOf(seatCount));
        if (seatCount >= 3) {
            return gross.multiply(TEAM_DISCOUNT_MULTIPLIER).setScale(2, RoundingMode.HALF_UP);
        }
        return gross.setScale(2, RoundingMode.HALF_UP);
    }
}
