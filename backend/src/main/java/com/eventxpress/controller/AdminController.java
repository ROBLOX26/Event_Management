package com.eventxpress.controller;

import com.eventxpress.dto.AdminDtos;
import com.eventxpress.dto.AuthDtos;
import com.eventxpress.dto.EventDtos;
import com.eventxpress.security.AuthUser;
import com.eventxpress.service.AdminService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/**
 * Organizer & Administrator console endpoints ({@code /api/admin/**}).
 */
@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final AdminService adminService;

    public AdminController(AdminService adminService) {
        this.adminService = adminService;
    }

    @GetMapping("/overview")
    public AdminDtos.AdminOverviewDto overview() {
        return adminService.getOverview();
    }

    @GetMapping("/events")
    public List<EventDtos.EventDto> listEvents() {
        return adminService.listAllEvents();
    }

    @PostMapping("/events")
    public ResponseEntity<EventDtos.EventDto> createEvent(@AuthenticationPrincipal AuthUser user,
                                                          @Valid @RequestBody AdminDtos.CreateEventRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(adminService.createEvent(user.id(), req));
    }

    @PatchMapping("/events/{id}/status")
    public EventDtos.EventDto updateEventStatus(@PathVariable Long id,
                                                @Valid @RequestBody AdminDtos.UpdateEventStatusRequest req) {
        return adminService.updateEventStatus(id, req.status());
    }

    @GetMapping("/bookings")
    public List<EventDtos.BookingDto> listBookings() {
        return adminService.listAllBookings();
    }

    @PostMapping("/bookings/{id}/checkin")
    public EventDtos.BookingDto checkIn(@PathVariable Long id) {
        return adminService.checkInBooking(id);
    }

    @GetMapping("/users")
    public List<AuthDtos.UserDto> listUsers() {
        return adminService.listUsers();
    }

    @PatchMapping("/users/{id}/status")
    public AuthDtos.UserDto updateUserStatus(@PathVariable Long id,
                                             @Valid @RequestBody AdminDtos.UpdateUserStatusRequest req) {
        return adminService.updateUserStatus(id, req.status());
    }
}
