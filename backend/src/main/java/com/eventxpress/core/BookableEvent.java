package com.eventxpress.core;

import com.eventxpress.exception.EventSoldOutException;
import com.eventxpress.exception.EventXpressException;
import com.eventxpress.model.Event;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.Objects;

/**
 * Plain-Java domain model for bookable events used by the JDBC layer, servlet portal, and unit tests.
 * Subclasses define format-specific pricing and highlights, while this base class encapsulates seat
 * inventory and keeps concurrent reservations and seat transfers deadlock-free.
 */
public abstract class BookableEvent implements PricingPolicy, Comparable<BookableEvent> {

    private final long id;
    private final long organizerId;
    private final String eventCode;
    private final String title;
    private final String venueName;
    private final LocalDateTime startTime;
    private final int totalSeats;
    private final BigDecimal basePrice;
    private final Event.EventStatus status;
    private int availableSeats;

    protected BookableEvent(long id, long organizerId, String eventCode, String title, String venueName,
                            LocalDateTime startTime, int totalSeats, int availableSeats,
                            BigDecimal basePrice, Event.EventStatus status) {
        this.id = id;
        this.organizerId = organizerId;
        this.eventCode = Objects.requireNonNull(eventCode);
        this.title = Objects.requireNonNull(title);
        this.venueName = venueName == null ? "Main Venue" : venueName;
        this.startTime = Objects.requireNonNull(startTime);
        this.totalSeats = totalSeats;
        this.availableSeats = availableSeats;
        this.basePrice = (basePrice == null ? BigDecimal.ZERO : basePrice).setScale(2, RoundingMode.HALF_UP);
        this.status = Objects.requireNonNull(status);
    }

    /**
     * Factory method instantiating the concrete event subclass matching the persisted category.
     */
    public static BookableEvent of(Event.EventCategory category, long id, long organizerId, String eventCode,
                                   String title, String venueName, LocalDateTime startTime,
                                   int totalSeats, int availableSeats, BigDecimal basePrice,
                                   Event.EventStatus status) {
        return switch (category) {
            case CONFERENCE -> new ConferenceEvent(id, organizerId, eventCode, title, venueName, startTime, totalSeats, availableSeats, basePrice, status);
            case WORKSHOP -> new WorkshopEvent(id, organizerId, eventCode, title, venueName, startTime, totalSeats, availableSeats, basePrice, status);
            case CONCERT -> new ConcertEvent(id, organizerId, eventCode, title, venueName, startTime, totalSeats, availableSeats, basePrice, status);
            case HACKATHON -> new HackathonEvent(id, organizerId, eventCode, title, venueName, startTime, totalSeats, availableSeats, basePrice, status);
        };
    }

    public abstract Event.EventCategory category();

    /** Human-readable format label displayed to attendees, e.g. "Hands-on Workshop". */
    public abstract String formatName();

    /** One-line summary of included perks and pricing rules for this event type. */
    public abstract String highlights();

    public synchronized int getAvailableSeats() {
        return availableSeats;
    }

    public synchronized int getBookedSeats() {
        return Math.max(0, totalSeats - availableSeats);
    }

    /** Atomically reserves {@code seats} if the event is open and has capacity. */
    public synchronized void reserveSeats(int seats) throws EventXpressException {
        validSeats(seats);
        requireBookable();
        if (availableSeats < seats) {
            throw new EventSoldOutException(eventCode, availableSeats, seats);
        }
        availableSeats -= seats;
    }

    /** Releases previously reserved {@code seats} back to the inventory, capped at {@code totalSeats}. */
    public synchronized void releaseSeats(int seats) throws EventXpressException {
        validSeats(seats);
        if (availableSeats + seats > totalSeats) {
            throw new EventXpressException("Cannot release " + seats + " seats beyond capacity " + totalSeats + " for " + eventCode + ".");
        }
        availableSeats += seats;
    }

    /**
     * Moves {@code seats} from this event's available capacity to {@code target} (e.g., session reallocation).
     * Acquires monitors in {@link #compareTo(BookableEvent)} order so concurrent opposite transfers cannot deadlock.
     */
    public void transferCapacityTo(BookableEvent target, int seats) throws EventXpressException {
        if (target == this) throw new EventXpressException("Choose a different event to reallocate seats to.");
        BookableEvent first = compareTo(target) <= 0 ? this : target;
        BookableEvent second = first == this ? target : this;
        synchronized (first) {
            synchronized (second) {
                if (target.status == Event.EventStatus.CANCELLED) {
                    throw new EventXpressException("Destination event " + target.eventCode + " is cancelled.");
                }
                reserveSeats(seats);
                try {
                    target.releaseSeats(seats);
                } catch (EventXpressException ex) {
                    availableSeats += seats; // roll back source reservation on failure
                    throw ex;
                }
            }
        }
    }

    private void requireBookable() throws EventXpressException {
        switch (status) {
            case CANCELLED -> throw new EventXpressException("Event " + eventCode + " has been cancelled.");
            case COMPLETED -> throw new EventXpressException("Event " + eventCode + " has already ended.");
            case DRAFT -> throw new EventXpressException("Event " + eventCode + " is not published yet.");
            case PUBLISHED -> { }
        }
    }

    private static void validSeats(int seats) throws EventXpressException {
        if (seats <= 0) throw new EventXpressException("Seat count must be greater than zero.");
    }

    public long getId() {
        return id;
    }

    public long getOrganizerId() {
        return organizerId;
    }

    public String getEventCode() {
        return eventCode;
    }

    public String getTitle() {
        return title;
    }

    public String getVenueName() {
        return venueName;
    }

    public LocalDateTime getStartTime() {
        return startTime;
    }

    public int getTotalSeats() {
        return totalSeats;
    }

    public BigDecimal getBasePrice() {
        return basePrice;
    }

    public Event.EventStatus getStatus() {
        return status;
    }

    /** Natural order is by event code, which also defines the deadlock-free lock order. */
    @Override
    public int compareTo(BookableEvent other) {
        return eventCode.compareTo(other.eventCode);
    }

    @Override
    public boolean equals(Object o) {
        return o instanceof BookableEvent other && eventCode.equals(other.eventCode);
    }

    @Override
    public int hashCode() {
        return eventCode.hashCode();
    }

    @Override
    public String toString() {
        return formatName() + " [" + eventCode + "] " + title + " (" + getAvailableSeats() + "/" + totalSeats + " seats left)";
    }
}
