package com.eventxpress.core;

import com.eventxpress.model.Event;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;

/**
 * Hands-on workshop extending {@link ConferenceEvent} (multi-level inheritance).
 * Inherits conference group discounts and adds a flat lab-kit and certification fee per seat.
 */
public class WorkshopEvent extends ConferenceEvent {

    public static final BigDecimal LAB_KIT_FEE = new BigDecimal("150.00");

    public WorkshopEvent(long id, long organizerId, String eventCode, String title, String venueName,
                         LocalDateTime startTime, int totalSeats, int availableSeats,
                         BigDecimal basePrice, Event.EventStatus status) {
        super(id, organizerId, eventCode, title, venueName, startTime, totalSeats, availableSeats, basePrice, status);
    }

    @Override
    public Event.EventCategory category() {
        return Event.EventCategory.WORKSHOP;
    }

    @Override
    public String formatName() {
        return "Hands-On Workshop";
    }

    @Override
    public String highlights() {
        return super.highlights() + " + lab kit & verified certificate (+₹150/seat)";
    }

    @Override
    public BigDecimal calculateTotal(int seatCount) {
        if (seatCount <= 0) return BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);
        BigDecimal baseConferenceTotal = super.calculateTotal(seatCount);
        BigDecimal kitTotal = LAB_KIT_FEE.multiply(BigDecimal.valueOf(seatCount));
        return baseConferenceTotal.add(kitTotal).setScale(2, RoundingMode.HALF_UP);
    }
}
