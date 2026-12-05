package com.eventxpress.jdbc;

import com.eventxpress.exception.DatabaseException;
import com.eventxpress.model.Booking;
import com.eventxpress.model.Event;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Optional;

/**
 * JDBC operations for reading booking records and aggregate spending/revenue metrics.
 */
public interface BookingDao extends GenericDao<BookingRecord, Long> {

    Optional<BookingRecord> findByIdForUser(long bookingId, long userId) throws DatabaseException;

    List<BookingRecord> findRecentByUser(long userId, int limit) throws DatabaseException;

    List<BookingRecord> findByEventForUser(long eventId, long userId, int limit) throws DatabaseException;

    Map<Booking.BookingStatus, Map<Booking.PaymentChannel, BigDecimal>> totalsByChannelForUser(long userId, LocalDateTime from)
            throws DatabaseException;

    Map<Event.EventCategory, BigDecimal> confirmedSpendByCategory(long userId, LocalDateTime from)
            throws DatabaseException;
}
