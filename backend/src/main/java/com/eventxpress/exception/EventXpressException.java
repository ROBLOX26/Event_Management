package com.eventxpress.exception;

/**
 * Checked base exception for all EventXpress core domain and JDBC operations.
 */
public class EventXpressException extends Exception {

    public EventXpressException(String message) {
        super(message);
    }

    public EventXpressException(String message, Throwable cause) {
        super(message, cause);
    }
}
