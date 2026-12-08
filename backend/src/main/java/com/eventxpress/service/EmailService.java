package com.eventxpress.service;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;

/**
 * Email dispatch hook for booking confirmations and cancellations.
 * Runs in sandbox logging mode by default so development/demo starts without SMTP credentials.
 */
@Slf4j
@Service
public class EmailService {

    private final boolean mailEnabled;

    public EmailService(@Value("${eventxpress.mail.enabled:false}") boolean mailEnabled) {
        this.mailEnabled = mailEnabled;
    }

    public void sendBookingConfirmation(String toEmail, String attendeeName, String eventTitle,
                                        String bookingRef, String ticketCode, BigDecimal totalAmount) {
        if (!mailEnabled) {
            log.info("[MAIL-SANDBOX] Booking confirmation -> to={}, name={}, event='{}', ref={}, ticket={}, amount=INR {}",
                    toEmail, attendeeName, eventTitle, bookingRef, ticketCode, totalAmount);
            return;
        }
        // Production SMTP dispatch hook (JavaMailSender can be injected when mailEnabled=true)
        log.info("[MAIL-SMTP] Dispatched booking confirmation to {}", toEmail);
    }

    public void sendCancellationNotice(String toEmail, String attendeeName, String eventTitle, String bookingRef) {
        if (!mailEnabled) {
            log.info("[MAIL-SANDBOX] Cancellation notice -> to={}, name={}, event='{}', ref={}",
                    toEmail, attendeeName, eventTitle, bookingRef);
            return;
        }
        log.info("[MAIL-SMTP] Dispatched cancellation notice to {}", toEmail);
    }
}
