package com.eventxpress.repository;

import com.eventxpress.model.Payment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface PaymentRepository extends JpaRepository<Payment, Long> {

    @Query("SELECT p FROM Payment p JOIN FETCH p.booking b JOIN FETCH b.event JOIN FETCH p.user WHERE p.user.id = :userId ORDER BY p.paidAt DESC")
    List<Payment> findByUserIdWithDetails(@Param("userId") Long userId);

    @Query("SELECT p FROM Payment p JOIN FETCH p.booking b JOIN FETCH b.event JOIN FETCH p.user ORDER BY p.paidAt DESC")
    List<Payment> findAllWithDetails();

    Optional<Payment> findByBookingId(Long bookingId);
}
