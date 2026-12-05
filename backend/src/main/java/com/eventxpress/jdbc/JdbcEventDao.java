package com.eventxpress.jdbc;

import com.eventxpress.core.BookableEvent;
import com.eventxpress.exception.DatabaseException;
import com.eventxpress.model.Event;
import org.springframework.stereotype.Repository;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

/**
 * Raw JDBC implementation of {@link EventDao} using {@link PreparedStatement} queries
 * and {@link BookableEvent#of} to instantiate polymorphic subclasses.
 */
@Repository
public class JdbcEventDao implements EventDao {

    private static final String BASE_SELECT = """
            SELECT e.id, e.organizer_id, e.event_code, e.title, v.name AS venue_name,
                   e.category, e.start_time, e.total_seats, e.available_seats, e.ticket_price, e.status
            FROM events e
            JOIN venues v ON v.id = e.venue_id
            """;

    private final DBConnection db;

    public JdbcEventDao(DBConnection db) {
        this.db = db;
    }

    @Override
    public Optional<BookableEvent> findById(Long id) throws DatabaseException {
        String sql = BASE_SELECT + "WHERE e.id = ?";
        try (Connection conn = db.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setLong(1, id);
            try (ResultSet rs = ps.executeQuery()) {
                return rs.next() ? Optional.of(map(rs)) : Optional.empty();
            }
        } catch (SQLException e) {
            throw new DatabaseException("Could not load event " + id, e);
        }
    }

    @Override
    public Optional<BookableEvent> findPublishedById(long eventId) throws DatabaseException {
        String sql = BASE_SELECT + "WHERE e.id = ? AND e.status = 'PUBLISHED'";
        try (Connection conn = db.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setLong(1, eventId);
            try (ResultSet rs = ps.executeQuery()) {
                return rs.next() ? Optional.of(map(rs)) : Optional.empty();
            }
        } catch (SQLException e) {
            throw new DatabaseException("Could not load published event " + eventId, e);
        }
    }

    @Override
    public List<BookableEvent> findAllPublished() throws DatabaseException {
        String sql = BASE_SELECT + "WHERE e.status = 'PUBLISHED' ORDER BY e.start_time ASC";
        try (Connection conn = db.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql);
             ResultSet rs = ps.executeQuery()) {
            List<BookableEvent> events = new ArrayList<>();
            while (rs.next()) {
                events.add(map(rs));
            }
            return events;
        } catch (SQLException e) {
            throw new DatabaseException("Could not list published events", e);
        }
    }

    @Override
    public List<BookableEvent> findByOrganizer(long organizerId) throws DatabaseException {
        String sql = BASE_SELECT + "WHERE e.organizer_id = ? ORDER BY e.start_time ASC";
        try (Connection conn = db.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setLong(1, organizerId);
            try (ResultSet rs = ps.executeQuery()) {
                List<BookableEvent> events = new ArrayList<>();
                while (rs.next()) {
                    events.add(map(rs));
                }
                return events;
            }
        } catch (SQLException e) {
            throw new DatabaseException("Could not load organizer events", e);
        }
    }

    private static BookableEvent map(ResultSet rs) throws SQLException {
        return BookableEvent.of(
                Event.EventCategory.valueOf(rs.getString("category")),
                rs.getLong("id"),
                rs.getLong("organizer_id"),
                rs.getString("event_code"),
                rs.getString("title"),
                rs.getString("venue_name"),
                rs.getTimestamp("start_time").toLocalDateTime(),
                rs.getInt("total_seats"),
                rs.getInt("available_seats"),
                rs.getBigDecimal("ticket_price"),
                Event.EventStatus.valueOf(rs.getString("status")));
    }
}
