package com.eventxpress.exception;

/**
 * Checked exception wrapping low-level {@link java.sql.SQLException} failures in the JDBC layer.
 */
public class DatabaseException extends EventXpressException {

    public DatabaseException(String message, Throwable cause) {
        super(message, cause);
    }
}
