package com.eventxpress.repository;

import com.eventxpress.model.Ticket;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface TicketRepository extends JpaRepository<Ticket, Long> {

    @Query("SELECT t FROM Ticket t JOIN FETCH t.event e JOIN FETCH e.venue JOIN FETCH t.booking b WHERE t.user.id = :userId ORDER BY t.issuedAt DESC")
    List<Ticket> findByUserIdWithDetails(@Param("userId") Long userId);

    @Query("SELECT t FROM Ticket t JOIN FETCH t.event e JOIN FETCH e.venue JOIN FETCH t.booking b WHERE b.id = :bookingId ORDER BY t.id ASC")
    List<Ticket> findByBookingIdWithDetails(@Param("bookingId") Long bookingId);

    @Query("SELECT t FROM Ticket t JOIN FETCH t.event e JOIN FETCH e.venue JOIN FETCH t.booking b JOIN FETCH t.user WHERE t.qrPayload = :qr")
    Optional<Ticket> findByQrPayloadWithDetails(@Param("qr") String qr);

    @Query("SELECT t FROM Ticket t JOIN FETCH t.event e JOIN FETCH e.venue JOIN FETCH t.booking b JOIN FETCH t.user WHERE t.ticketCode = :code")
    Optional<Ticket> findByTicketCodeWithDetails(@Param("code") String code);

    long countByEventIdAndStatus(Long eventId, Ticket.TicketStatus status);
}
