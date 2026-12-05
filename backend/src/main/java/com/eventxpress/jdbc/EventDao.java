package com.eventxpress.jdbc;

import com.eventxpress.core.BookableEvent;
import com.eventxpress.exception.DatabaseException;

import java.util.List;
import java.util.Optional;

/**
 * JDBC operations for reading and updating {@link BookableEvent} rows.
 */
public interface EventDao extends GenericDao<BookableEvent, Long> {

    List<BookableEvent> findAllPublished() throws DatabaseException;

    List<BookableEvent> findByOrganizer(long organizerId) throws DatabaseException;

    Optional<BookableEvent> findPublishedById(long eventId) throws DatabaseException;
}
