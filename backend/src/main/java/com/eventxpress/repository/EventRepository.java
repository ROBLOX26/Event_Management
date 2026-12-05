package com.eventxpress.repository;

import com.eventxpress.model.Event;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface EventRepository extends JpaRepository<Event, Long> {

    @Query("SELECT e FROM Event e JOIN FETCH e.venue JOIN FETCH e.organizer ORDER BY e.startTime ASC")
    List<Event> findAllWithDetails();

    @Query("SELECT e FROM Event e JOIN FETCH e.venue JOIN FETCH e.organizer WHERE e.status = :status ORDER BY e.startTime ASC")
    List<Event> findByStatusWithDetails(@Param("status") Event.EventStatus status);

    @Query("SELECT e FROM Event e JOIN FETCH e.venue JOIN FETCH e.organizer WHERE e.id = :id")
    Optional<Event> findByIdWithDetails(@Param("id") Long id);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT e FROM Event e WHERE e.id = :id")
    Optional<Event> findByIdForUpdate(@Param("id") Long id);

    boolean existsByEventCode(String eventCode);
}
