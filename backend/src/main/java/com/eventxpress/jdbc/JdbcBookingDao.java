package com.eventxpress.jdbc;

import com.eventxpress.exception.DatabaseException;
import com.eventxpress.model.Booking;
import com.eventxpress.model.Event;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Timestamp;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

/**
 * Raw JDBC implementation of {@link BookingDao} with parameterised queries,
 * user-scoped lookups, and SQL {@code GROUP BY} aggregations into {@link EnumMap}s.
 */
@Repository
public class JdbcBookingDao implements BookingDao {

    private static final String BASE_SELECT = """
            SELECT b.id, b.booking_reference, b.user_id, b.event_id,
                   e.event_code, e.title AS event_title, e.category,
                   b.seat_count, b.total_amount, b.status, b.payment_channel, b.created_at
            FROM bookings b
            JOIN events e ON e.id = b.event_id
            """;

    private final DBConnection db;

    public JdbcBookingDao(DBConnection db) {
        this.db = db;
    }

    @Override
    public Optional<BookingRecord> findById(Long id) throws DatabaseException {
        String sql = BASE_SELECT + "WHERE b.id = ?";
        try (Connection conn = db.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setLong(1, id);
            try (ResultSet rs = ps.executeQuery()) {
                return rs.next() ? Optional.of(map(rs)) : Optional.empty();
            }
        } catch (SQLException e) {
            throw new DatabaseException("Could not load booking " + id, e);
        }
    }

    @Override
    public Optional<BookingRecord> findByIdForUser(long bookingId, long userId) throws DatabaseException {
        String sql = BASE_SELECT + "WHERE b.id = ? AND b.user_id = ?";
        try (Connection conn = db.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setLong(1, bookingId);
            ps.setLong(2, userId);
            try (ResultSet rs = ps.executeQuery()) {
                return rs.next() ? Optional.of(map(rs)) : Optional.empty();
            }
        } catch (SQLException e) {
            throw new DatabaseException("Could not load booking " + bookingId, e);
        }
    }

    @Override
    public List<BookingRecord> findRecentByUser(long userId, int limit) throws DatabaseException {
        String sql = BASE_SELECT + "WHERE b.user_id = ? ORDER BY b.created_at DESC, b.id DESC LIMIT ?";
        try (Connection conn = db.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setLong(1, userId);
            ps.setInt(2, limit);
            try (ResultSet rs = ps.executeQuery()) {
                List<BookingRecord> results = new ArrayList<>();
                while (rs.next()) {
                    results.add(map(rs));
                }
                return results;
            }
        } catch (SQLException e) {
            throw new DatabaseException("Could not load bookings for user " + userId, e);
        }
    }

    @Override
    public List<BookingRecord> findByEventForUser(long eventId, long userId, int limit) throws DatabaseException {
        String sql = BASE_SELECT + "WHERE b.event_id = ? AND b.user_id = ? ORDER BY b.created_at DESC, b.id DESC LIMIT ?";
        try (Connection conn = db.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setLong(1, eventId);
            ps.setLong(2, userId);
            ps.setInt(3, limit);
            try (ResultSet rs = ps.executeQuery()) {
                List<BookingRecord> results = new ArrayList<>();
                while (rs.next()) {
                    results.add(map(rs));
                }
                return results;
            }
        } catch (SQLException e) {
            throw new DatabaseException("Could not load bookings for event " + eventId, e);
        }
    }

    @Override
    public Map<Booking.BookingStatus, Map<Booking.PaymentChannel, BigDecimal>> totalsByChannelForUser(
            long userId, LocalDateTime from) throws DatabaseException {
        Map<Booking.BookingStatus, Map<Booking.PaymentChannel, BigDecimal>> totals =
                new EnumMap<>(Booking.BookingStatus.class);
        for (Booking.BookingStatus status : Booking.BookingStatus.values()) {
            totals.put(status, new EnumMap<>(Booking.PaymentChannel.class));
        }

        String sql = """
                SELECT status, payment_channel, COALESCE(SUM(total_amount), 0) AS total
                FROM bookings
                WHERE user_id = ? AND created_at >= ?
                GROUP BY status, payment_channel
                """;
        try (Connection conn = db.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setLong(1, userId);
            ps.setTimestamp(2, Timestamp.valueOf(from));
            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) {
                    Booking.BookingStatus status = Booking.BookingStatus.valueOf(rs.getString("status"));
                    Booking.PaymentChannel channel = Booking.PaymentChannel.valueOf(rs.getString("payment_channel"));
                    totals.get(status).put(channel, rs.getBigDecimal("total"));
                }
            }
            return totals;
        } catch (SQLException e) {
            throw new DatabaseException("Could not aggregate booking totals by payment channel", e);
        }
    }

    @Override
    public Map<Event.EventCategory, BigDecimal> confirmedSpendByCategory(long userId, LocalDateTime from)
            throws DatabaseException {
        Map<Event.EventCategory, BigDecimal> byCategory = new EnumMap<>(Event.EventCategory.class);
        String sql = """
                SELECT e.category, COALESCE(SUM(b.total_amount), 0) AS total
                FROM bookings b
                JOIN events e ON e.id = b.event_id
                WHERE b.user_id = ? AND b.status <> 'CANCELLED' AND b.created_at >= ?
                GROUP BY e.category
                """;
        try (Connection conn = db.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setLong(1, userId);
            ps.setTimestamp(2, Timestamp.valueOf(from));
            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) {
                    byCategory.put(Event.EventCategory.valueOf(rs.getString("category")), rs.getBigDecimal("total"));
                }
            }
            return byCategory;
        } catch (SQLException e) {
            throw new DatabaseException("Could not aggregate spend by event category", e);
        }
    }

    private static BookingRecord map(ResultSet rs) throws SQLException {
        return new BookingRecord(
                rs.getLong("id"),
                rs.getString("booking_reference"),
                rs.getLong("user_id"),
                rs.getLong("event_id"),
                rs.getString("event_code"),
                rs.getString("event_title"),
                Event.EventCategory.valueOf(rs.getString("category")),
                rs.getInt("seat_count"),
                rs.getBigDecimal("total_amount"),
                Booking.BookingStatus.valueOf(rs.getString("status")),
                Booking.PaymentChannel.valueOf(rs.getString("payment_channel")),
                rs.getTimestamp("created_at").toLocalDateTime());
    }
}
