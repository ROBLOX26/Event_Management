package com.eventxpress.repository;

import com.eventxpress.model.Review;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface ReviewRepository extends JpaRepository<Review, Long> {

    @Query("SELECT r FROM Review r JOIN FETCH r.user JOIN FETCH r.event WHERE r.event.id = :eventId ORDER BY r.createdAt DESC")
    List<Review> findByEventIdWithDetails(@Param("eventId") Long eventId);

    @Query("SELECT r FROM Review r JOIN FETCH r.user JOIN FETCH r.event WHERE r.user.id = :userId ORDER BY r.createdAt DESC")
    List<Review> findByUserIdWithDetails(@Param("userId") Long userId);

    boolean existsByUserIdAndEventId(Long userId, Long eventId);
}
