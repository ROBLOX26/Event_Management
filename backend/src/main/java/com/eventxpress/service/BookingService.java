package com.eventxpress.service;

import com.eventxpress.core.BookableEvent;
import com.eventxpress.dto.EventDtos;
import com.eventxpress.exception.ApiException;
import com.eventxpress.model.Booking;
import com.eventxpress.model.Event;
import com.eventxpress.model.Payment;
import com.eventxpress.model.Ticket;
import com.eventxpress.model.User;
import com.eventxpress.repository.BookingRepository;
import com.eventxpress.repository.EventRepository;
import com.eventxpress.repository.PaymentRepository;
import com.eventxpress.repository.TicketRepository;
import com.eventxpress.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;
import java.util.UUID;

/**
 * Handles atomic ticket booking and cancellation with pessimistic database locking
 * and polymorphic pricing via {@link BookableEvent}.
 */
@Service
public class BookingService {

    private final BookingRepository bookingRepository;
    private final EventRepository eventRepository;
    private final UserRepository userRepository;
    private final TicketRepository ticketRepository;
    private final PaymentRepository paymentRepository;
    private final NotificationService notificationService;
    private final EmailService emailService;

    public BookingService(BookingRepository bookingRepository, EventRepository eventRepository,
                          UserRepository userRepository, TicketRepository ticketRepository,
                          PaymentRepository paymentRepository, NotificationService notificationService,
                          EmailService emailService) {
        this.bookingRepository = bookingRepository;
        this.eventRepository = eventRepository;
        this.userRepository = userRepository;
        this.ticketRepository = ticketRepository;
        this.paymentRepository = paymentRepository;
        this.notificationService = notificationService;
        this.emailService = emailService;
    }

    @Transactional(readOnly = true)
    public List<EventDtos.BookingDto> listForUser(Long userId) {
        return bookingRepository.findByUserIdWithDetails(userId).stream()
                .map(DtoMapper::toBookingDto)
                .toList();
    }

    @Transactional
    public EventDtos.BookingDto bookTickets(Long userId, EventDtos.BookingRequest req) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "User not found."));
        Event event = eventRepository.findByIdForUpdate(req.eventId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Event not found."));

        if (event.getStatus() != Event.EventStatus.PUBLISHED) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Bookings are only open for published events.");
        }
        if (event.getAvailableSeats() < req.seatCount()) {
            throw new ApiException(HttpStatus.CONFLICT,
                    "Only " + event.getAvailableSeats() + " seat(s) left for " + event.getTitle() + ".");
        }

        BookableEvent policyModel = BookableEvent.of(
                event.getCategory(), event.getId(), event.getOrganizer().getId(), event.getEventCode(),
                event.getTitle(), event.getVenue().getName(), event.getStartTime(),
                event.getTotalSeats(), event.getAvailableSeats(), event.getTicketPrice(), event.getStatus());

        BigDecimal gross = event.getTicketPrice().multiply(BigDecimal.valueOf(req.seatCount())).setScale(2, RoundingMode.HALF_UP);
        BigDecimal finalTotal = policyModel.calculateTotal(req.seatCount());
        BigDecimal discount = gross.compareTo(finalTotal) > 0 ? gross.subtract(finalTotal) : BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);

        event.setAvailableSeats(event.getAvailableSeats() - req.seatCount());
        eventRepository.save(event);

        Booking booking = new Booking();
        booking.setBookingReference("BKG-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        booking.setUser(user);
        booking.setEvent(event);
        booking.setSeatCount(req.seatCount());
        booking.setUnitPrice(event.getTicketPrice());
        booking.setDiscountAmount(discount);
        booking.setTotalAmount(finalTotal);
        booking.setStatus(Booking.BookingStatus.CONFIRMED);
        booking.setPaymentChannel(req.paymentChannel());
        booking.setAttendeeNotes(req.attendeeNotes() == null ? null : req.attendeeNotes().trim());
        bookingRepository.save(booking);

        String ticketCode = "TKT-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
        Ticket ticket = new Ticket();
        ticket.setTicketCode(ticketCode);
        ticket.setQrPayload("EVENTXPRESS|" + booking.getBookingReference() + "|" + ticketCode + "|" + event.getEventCode());
        ticket.setBooking(booking);
        ticket.setEvent(event);
        ticket.setUser(user);
        ticket.setHolderName(user.getFullName());
        ticket.setSeatNumber(req.seatCount() == 1 ? "S-01" : "S-01..S-" + String.format("%02d", req.seatCount()));
        ticket.setStatus(Ticket.TicketStatus.VALID);
        ticketRepository.save(ticket);

        Payment payment = new Payment();
        payment.setTransactionRef("PAY-" + UUID.randomUUID().toString().substring(0, 10).toUpperCase());
        payment.setBooking(booking);
        payment.setUser(user);
        payment.setAmount(finalTotal);
        payment.setCurrency("INR");
        payment.setChannel(req.paymentChannel());
        payment.setGatewayMode("SANDBOX");
        payment.setMaskedAccount(req.paymentChannel().name() + " ••••" + (1000 + Math.abs(user.getEmail().hashCode() % 9000)));
        payment.setStatus(Payment.PaymentStatus.SUCCESS);
        paymentRepository.save(payment);

        notificationService.notify(user,
                "Booking confirmed: " + event.getTitle(),
                "Reference " + booking.getBookingReference() + " (Pass " + ticketCode + ") for " + req.seatCount()
                        + " seat(s) — ₹" + finalTotal + " paid via " + req.paymentChannel() + ".");

        emailService.sendBookingConfirmation(user.getEmail(), user.getFullName(), event.getTitle(),
                booking.getBookingReference(), ticketCode, finalTotal);

        return DtoMapper.toBookingDto(bookingRepository.findByIdWithDetails(booking.getId()).orElse(booking));
    }

    @Transactional
    public EventDtos.BookingDto cancelBooking(Long userId, Long bookingId) {
        Booking booking = bookingRepository.findByIdWithDetails(bookingId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Booking not found."));
        if (!booking.getUser().getId().equals(userId)) {
            throw new ApiException(HttpStatus.FORBIDDEN, "You can only cancel your own bookings.");
        }
        if (booking.getStatus() == Booking.BookingStatus.CANCELLED) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "This booking is already cancelled.");
        }
        if (booking.getStatus() == Booking.BookingStatus.CHECKED_IN) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Checked-in tickets cannot be cancelled.");
        }

        Event event = eventRepository.findByIdForUpdate(booking.getEvent().getId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Event not found."));
        event.setAvailableSeats(Math.min(event.getTotalSeats(), event.getAvailableSeats() + booking.getSeatCount()));
        eventRepository.save(event);

        booking.setStatus(Booking.BookingStatus.CANCELLED);
        bookingRepository.save(booking);

        ticketRepository.findByBookingIdWithDetails(booking.getId()).forEach(t -> {
            t.setStatus(Ticket.TicketStatus.CANCELLED);
            ticketRepository.save(t);
        });
        paymentRepository.findByBookingId(booking.getId()).ifPresent(p -> {
            p.setStatus(Payment.PaymentStatus.REFUNDED);
            paymentRepository.save(p);
        });

        notificationService.notify(booking.getUser(),
                "Booking cancelled: " + event.getTitle(),
                "Reference " + booking.getBookingReference() + " cancelled and "
                        + booking.getSeatCount() + " seat(s) released.");

        emailService.sendCancellationNotice(booking.getUser().getEmail(), booking.getUser().getFullName(),
                event.getTitle(), booking.getBookingReference());

        return DtoMapper.toBookingDto(booking);
    }
}
