package com.eventxpress.service;

import com.eventxpress.dto.Phase4Dtos;
import com.eventxpress.exception.ApiException;
import com.eventxpress.model.Booking;
import com.eventxpress.model.Event;
import com.eventxpress.model.Ticket;
import com.eventxpress.repository.BookingRepository;
import com.eventxpress.repository.EventRepository;
import com.eventxpress.repository.TicketRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Optional;

/**
 * Manages Digital QR Tickets and Android/Admin venue check-in scanning.
 */
@Service
public class TicketAndCheckInService {

    private static final DateTimeFormatter CHECKIN_FMT = DateTimeFormatter.ofPattern("dd MMM yyyy, hh:mm a");

    private final TicketRepository ticketRepository;
    private final BookingRepository bookingRepository;
    private final EventRepository eventRepository;
    private final NotificationService notificationService;

    public TicketAndCheckInService(TicketRepository ticketRepository, BookingRepository bookingRepository,
                                   EventRepository eventRepository, NotificationService notificationService) {
        this.ticketRepository = ticketRepository;
        this.bookingRepository = bookingRepository;
        this.eventRepository = eventRepository;
        this.notificationService = notificationService;
    }

    @Transactional(readOnly = true)
    public List<Phase4Dtos.TicketDto> listForUser(Long userId) {
        return ticketRepository.findByUserIdWithDetails(userId).stream()
                .map(DtoMapper::toTicketDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<Phase4Dtos.TicketDto> listForBooking(Long userId, Long bookingId) {
        Booking booking = bookingRepository.findByIdWithDetails(bookingId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Booking not found."));
        if (!booking.getUser().getId().equals(userId)) {
            throw new ApiException(HttpStatus.FORBIDDEN, "You can only view tickets for your own bookings.");
        }
        return ticketRepository.findByBookingIdWithDetails(bookingId).stream()
                .map(DtoMapper::toTicketDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<Phase4Dtos.StationSummaryDto> getStationsOccupancy() {
        return eventRepository.findByStatusWithDetails(Event.EventStatus.PUBLISHED).stream()
                .map(ev -> {
                    int checkedIn = (int) ticketRepository.countByEventIdAndStatus(ev.getId(), Ticket.TicketStatus.USED);
                    return new Phase4Dtos.StationSummaryDto(
                            ev.getId(),
                            ev.getTitle(),
                            ev.getCategory().name(),
                            ev.getTotalSeats(),
                            checkedIn
                    );
                })
                .toList();
    }

    @Transactional
    public Phase4Dtos.ScanTicketResponse scanQrCheckIn(Phase4Dtos.ScanTicketRequest req) {
        String raw = req.qrPayload().trim();

        Optional<Ticket> ticketOpt = ticketRepository.findByQrPayloadWithDetails(raw);
        if (ticketOpt.isEmpty()) {
            ticketOpt = ticketRepository.findByTicketCodeWithDetails(raw);
        }

        if (ticketOpt.isPresent()) {
            Ticket ticket = ticketOpt.get();
            Booking booking = ticket.getBooking();
            Event event = ticket.getEvent();

            if (ticket.getStatus() == Ticket.TicketStatus.CANCELLED || booking.getStatus() == Booking.BookingStatus.CANCELLED) {
                return new Phase4Dtos.ScanTicketResponse(
                        false, "CANCELLED", "Ticket was cancelled and is no longer valid.",
                        ticket.getTicketCode(), event.getTitle(), ticket.getHolderName(),
                        event.getCategory().name(), false, null
                );
            }
            if (ticket.getStatus() == Ticket.TicketStatus.USED) {
                return new Phase4Dtos.ScanTicketResponse(
                        false, "ALREADY_CHECKED_IN", "Ticket already checked in.",
                        ticket.getTicketCode(), event.getTitle(), ticket.getHolderName(),
                        event.getCategory().name(), false,
                        ticket.getCheckedInAt() == null ? null : ticket.getCheckedInAt().format(CHECKIN_FMT)
                );
            }

            LocalDateTime now = LocalDateTime.now();
            ticket.setStatus(Ticket.TicketStatus.USED);
            ticket.setCheckedInAt(now);
            ticketRepository.save(ticket);

            booking.setStatus(Booking.BookingStatus.CHECKED_IN);
            bookingRepository.save(booking);

            notificationService.notify(ticket.getUser(),
                    "Checked in: " + event.getTitle(),
                    "Pass " + ticket.getTicketCode() + " scanned at venue entry.");

            return new Phase4Dtos.ScanTicketResponse(
                    true, "CHECKED_IN", "Access granted! Attendee checked in.",
                    ticket.getTicketCode(), event.getTitle(), ticket.getHolderName(),
                    event.getCategory().name(), true, now.format(CHECKIN_FMT)
            );
        }

        // Fallback: allow scanning a bookingReference directly (e.g., BKG-DEMO1001)
        Optional<Booking> bookingOpt = bookingRepository.findByBookingReferenceWithDetails(raw);
        if (bookingOpt.isPresent()) {
            Booking booking = bookingOpt.get();
            Event event = booking.getEvent();
            if (booking.getStatus() == Booking.BookingStatus.CANCELLED) {
                return new Phase4Dtos.ScanTicketResponse(
                        false, "CANCELLED", "Booking was cancelled.",
                        booking.getBookingReference(), event.getTitle(), booking.getUser().getFullName(),
                        event.getCategory().name(), false, null
                );
            }
            if (booking.getStatus() == Booking.BookingStatus.CHECKED_IN) {
                return new Phase4Dtos.ScanTicketResponse(
                        false, "ALREADY_CHECKED_IN", "Booking already checked in.",
                        booking.getBookingReference(), event.getTitle(), booking.getUser().getFullName(),
                        event.getCategory().name(), false, null
                );
            }
            LocalDateTime now = LocalDateTime.now();
            booking.setStatus(Booking.BookingStatus.CHECKED_IN);
            bookingRepository.save(booking);
            ticketRepository.findByBookingIdWithDetails(booking.getId()).forEach(t -> {
                t.setStatus(Ticket.TicketStatus.USED);
                t.setCheckedInAt(now);
                ticketRepository.save(t);
            });
            return new Phase4Dtos.ScanTicketResponse(
                    true, "CHECKED_IN", "Access granted! Booking reference checked in.",
                    booking.getBookingReference(), event.getTitle(), booking.getUser().getFullName(),
                    event.getCategory().name(), true, now.format(CHECKIN_FMT)
            );
        }

        return new Phase4Dtos.ScanTicketResponse(
                false, "INVALID", "Unrecognized QR code or ticket reference.",
                raw, "Unknown Event", "Unknown", "GENERAL", false, null
        );
    }
}
