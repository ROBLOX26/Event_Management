package com.eventxpress.dto;

import com.eventxpress.model.Event;
import com.eventxpress.model.User;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

public final class AdminDtos {

    private AdminDtos() {
    }

    public record CreateEventRequest(
            @NotBlank @Size(min = 3, max = 160) String title,
            @NotBlank @Size(min = 10, max = 1500) String description,
            @NotNull Event.EventCategory category,
            @NotNull Long venueId,
            @NotNull LocalDateTime startTime,
            @NotNull LocalDateTime endTime,
            @Min(5) int totalSeats,
            @NotNull @DecimalMin("0.00") BigDecimal ticketPrice,
            boolean featured
    ) {
    }

    public record UpdateEventStatusRequest(@NotNull Event.EventStatus status) {
    }

    public record UpdateUserStatusRequest(@NotNull User.UserStatus status) {
    }

    public record AdminOverviewDto(
            long totalUsers,
            long totalEvents,
            long publishedEvents,
            long totalBookings,
            long confirmedSeats,
            BigDecimal totalRevenue,
            Map<String, Long> bookingsByCategory,
            Map<String, BigDecimal> revenueByChannel,
            List<EventDtos.EventDto> topEvents
    ) {
    }
}
