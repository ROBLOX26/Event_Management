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

    public static class AuthResponse {
        public String token;
        public long userId;
        public String fullName;
        public String email;
        public String role;
        public List<String> authorities;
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
