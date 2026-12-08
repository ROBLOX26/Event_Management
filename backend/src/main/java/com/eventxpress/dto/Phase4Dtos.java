package com.eventxpress.dto;

import com.eventxpress.model.Booking;
import com.eventxpress.model.ContactMessage;
import com.eventxpress.model.Payment;
import com.eventxpress.model.Ticket;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public final class Phase4Dtos {

    private Phase4Dtos() {
    }

    public record CategoryDto(
            Long id,
            String code,
            String name,
            String description,
            String pricingNote,
            boolean active
    ) {
    }

    public record CategoryRequest(
            @NotBlank @Size(min = 2, max = 30) String code,
            @NotBlank @Size(min = 2, max = 80) String name,
            @Size(max = 300) String description,
            @Size(max = 200) String pricingNote,
            boolean active
    ) {
    }

    public record TicketDto(
            Long id,
            String ticketCode,
            String qrPayload,
            Long bookingId,
            String bookingReference,
            Long eventId,
            String eventCode,
            String eventTitle,
            String venueName,
            String venueCity,
            LocalDateTime eventStartTime,
            String holderName,
            String seatNumber,
            Ticket.TicketStatus status,
            LocalDateTime issuedAt,
            LocalDateTime checkedInAt
    ) {
    }

    public record PaymentDto(
            Long id,
            String transactionRef,
            Long bookingId,
            String bookingReference,
            String eventTitle,
            String attendeeName,
            BigDecimal amount,
            String currency,
            Booking.PaymentChannel channel,
            String gatewayMode,
            String maskedAccount,
            Payment.PaymentStatus status,
            LocalDateTime paidAt
    ) {
    }

    public record ReviewRequest(
            @Min(1) @Max(5) int rating,
            @NotBlank @Size(min = 5, max = 800) String comment
    ) {
    }

    public record ReviewDto(
            Long id,
            Long eventId,
            String eventTitle,
            String userName,
            int rating,
            String comment,
            LocalDateTime createdAt
    ) {
    }

    public record ContactRequest(
            @NotBlank @Size(min = 2, max = 120) String fullName,
            @NotBlank @Email String email,
            @NotBlank @Size(min = 3, max = 160) String subject,
            @NotBlank @Size(min = 10, max = 1500) String message
    ) {
    }

    public record ContactDto(
            Long id,
            String fullName,
            String email,
            String subject,
            String message,
            ContactMessage.MessageStatus status,
            LocalDateTime createdAt
    ) {
    }

    /** Android Staff Occupancy & QR Check-In contracts */
    public record StationSummaryDto(
            Long stationId,
            String name,
            String stationType,
            int maxCapacity,
            int currentOccupancy
    ) {
    }

    public record ScanTicketRequest(
            @NotBlank String qrPayload,
            Long stationId
    ) {
    }

    public record ScanTicketResponse(
            boolean accessGranted,
            String status,
            String message,
            String ticketCode,
            String eventName,
            String attendeeName,
            String ticketType,
            boolean availability,
            String checkedInAt
    ) {
    }
}
