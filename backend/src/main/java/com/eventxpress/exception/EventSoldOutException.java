package com.eventxpress.exception;

/**
 * Thrown when an attendee tries to reserve more seats than are currently available.
 */
public class EventSoldOutException extends EventXpressException {

    private final String eventCode;
    private final int availableSeats;
    private final int requestedSeats;

    public EventSoldOutException(String eventCode, int availableSeats, int requestedSeats) {
        super("Event " + eventCode + " only has " + availableSeats + " seat(s) left (requested " + requestedSeats + ").");
        this.eventCode = eventCode;
        this.availableSeats = availableSeats;
        this.requestedSeats = requestedSeats;
    }

    public String getEventCode() {
        return eventCode;
    }

    public int getAvailableSeats() {
        return availableSeats;
    }

    public int getRequestedSeats() {
        return requestedSeats;
    }
}
