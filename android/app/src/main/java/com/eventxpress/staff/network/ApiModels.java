package com.eventxpress.staff.network;

import java.util.List;

public final class ApiModels {

    private ApiModels() {}

    public static class LoginRequest {
        public final String email;
        public final String password;

        public LoginRequest(String email, String password) {
            this.email = email;
            this.password = password;
        }
    }

    public static class RegisterRequest {
        public final String fullName;
        public final String email;
        public final String phone;
        public final String password;
        public final String organization;

        public RegisterRequest(String fullName, String email, String phone, String password, String organization) {
            this.fullName = fullName;
            this.email = email;
            this.phone = phone;
            this.password = password;
            this.organization = organization;
        }
    }

    public static class UserDto {
        public long id;
        public String fullName;
        public String email;
        public String phone;
        public String role;
        public String status;
        public String organization;
        public String createdAt;
    }

    public static class AuthResponse {
        public String token;
        public UserDto user;
        public long userId;
        public String fullName;
        public String email;
        public String role;
        public List<String> authorities;
    }

    public static class ProfileUpdateRequest {
        public final String fullName;
        public final String phone;
        public final String organization;

        public ProfileUpdateRequest(String fullName, String phone, String organization) {
            this.fullName = fullName;
            this.phone = phone;
            this.organization = organization;
        }
    }

    public static class VenueDto {
        public long id;
        public String name;
        public String city;
        public String address;
        public int maxCapacity;
        public boolean indoor;
        public String amenities;
    }

    public static class CategoryDto {
        public long id;
        public String code;
        public String name;
        public String description;
        public String pricingNote;
        public boolean active;
    }

    public static class EventDto {
        public long id;
        public String eventCode;
        public String title;
        public String description;
        public String category;
        public String formatName;
        public String highlights;
        public String organizerName;
        public VenueDto venue;
        public String startTime;
        public String endTime;
        public int totalSeats;
        public int availableSeats;
        public double ticketPrice;
        public String status;
        public boolean featured;
    }

    public static class BookingRequest {
        public final long eventId;
        public final int seatCount;
        public final String paymentChannel;
        public final String attendeeNotes;

        public BookingRequest(long eventId, int seatCount, String paymentChannel, String attendeeNotes) {
            this.eventId = eventId;
            this.seatCount = seatCount;
            this.paymentChannel = paymentChannel;
            this.attendeeNotes = attendeeNotes;
        }
    }

    public static class BookingDto {
        public long id;
        public String bookingReference;
        public long eventId;
        public String eventCode;
        public String eventTitle;
        public String category;
        public String venueName;
        public String venueCity;
        public String eventStartTime;
        public String attendeeName;
        public int seatCount;
        public double totalAmount;
        public String status;
        public String paymentChannel;
        public String createdAt;
    }

    public static class TicketDto {
        public long id;
        public String ticketCode;
        public String qrPayload;
        public long bookingId;
        public String bookingReference;
        public long eventId;
        public String eventCode;
        public String eventTitle;
        public String venueName;
        public String venueCity;
        public String eventStartTime;
        public String holderName;
        public String seatNumber;
        public String status;
        public String issuedAt;
    }

    public static class PaymentDto {
        public long id;
        public String transactionRef;
        public String bookingReference;
        public String eventTitle;
        public double amount;
        public String currency;
        public String channel;
        public String gatewayMode;
        public String maskedAccount;
        public String status;
        public String paidAt;
    }

    public static class ReviewDto {
        public long id;
        public long eventId;
        public String eventTitle;
        public String userName;
        public int rating;
        public String comment;
        public String createdAt;
    }

    public static class ReviewRequest {
        public final int rating;
        public final String comment;

        public ReviewRequest(int rating, String comment) {
            this.rating = rating;
            this.comment = comment;
        }
    }

    public static class NotificationDto {
        public long id;
        public String title;
        public String message;
        public boolean readFlag;
        public String createdAt;
    }

    public static class StationSummary {
        public long stationId;
        public String name;
        public String stationType;
        public int maxCapacity;
        public int currentOccupancy;
    }

    public static class ScanTicketRequest {
        public final String qrPayload;
        public final Long stationId;

        public ScanTicketRequest(String qrPayload, Long stationId) {
            this.qrPayload = qrPayload;
            this.stationId = stationId;
        }
    }

    public static class ScanTicketResponse {
        public boolean accessGranted;
        public String status;
        public String message;
        public String ticketCode;
        public String eventName;
        public String attendeeName;
        public String ticketType;
        public boolean availability;
        public String checkedInAt;
    }

    public static class MealClaimRequest {
        public final String qrPayload;
        public final long stationId;
        public final String claimType;

        public MealClaimRequest(String qrPayload, long stationId, String claimType) {
            this.qrPayload = qrPayload;
            this.stationId = stationId;
            this.claimType = claimType;
        }
    }

    public static class MealClaimResponse {
        public boolean valid;
        public String status;
        public String message;
        public String ticketCode;
        public String attendeeName;
        public String stationName;
        public String timestamp;
    }
}
