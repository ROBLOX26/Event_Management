package com.eventxpress.exception;

/**
 * Thrown when a requested event does not exist or is outside the caller's scope.
 */
public class EventNotFoundException extends EventXpressException {

    public EventNotFoundException(long eventId) {
        super("Event #" + eventId + " was not found.");
    }

    public EventNotFoundException(String message) {
        super(message);
    }
}
