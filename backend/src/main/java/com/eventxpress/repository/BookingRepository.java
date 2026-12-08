package com.eventxpress.repository;

import com.eventxpress.model.Booking;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface BookingRepository extends JpaRepository<Booking, Long> {

    @Query("SELECT b FROM Booking b JOIN FETCH b.event e JOIN FETCH e.venue JOIN FETCH b.user WHERE b.user.id = :userId ORDER BY b.createdAt DESC")
    List<Booking> findByUserIdWithDetails(@Param("userId") Long userId);

    @Query("SELECT b FROM Booking b JOIN FETCH b.event e JOIN FETCH e.venue JOIN FETCH b.user ORDER BY b.createdAt DESC")
    List<Booking> findAllWithDetails();

    @Query("SELECT b FROM Booking b JOIN FETCH b.event e JOIN FETCH e.venue JOIN FETCH b.user WHERE b.id = :id")
    Optional<Booking> findByIdWithDetails(@Param("id") Long id);

    @Query("SELECT b FROM Booking b JOIN FETCH b.event e JOIN FETCH e.venue JOIN FETCH b.user WHERE b.bookingReference = :ref")
    Optional<Booking> findByBookingReferenceWithDetails(@Param("ref") String ref);

    long countByEventIdAndStatusNot(Long eventId, Booking.BookingStatus status);
}
