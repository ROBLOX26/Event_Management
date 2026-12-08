package com.eventxpress.controller;

import com.eventxpress.dto.AdminDtos;
import com.eventxpress.dto.AuthDtos;
import com.eventxpress.dto.EventDtos;
import com.eventxpress.dto.Phase4Dtos;
import com.eventxpress.security.AuthUser;
import com.eventxpress.service.AdminService;
import com.eventxpress.service.CategoryService;
import com.eventxpress.service.ContactService;
import com.eventxpress.service.PaymentService;
import jakarta.validation.Valid;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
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
    private final CategoryService categoryService;
    private final PaymentService paymentService;
    private final ContactService contactService;

    public AdminController(AdminService adminService, CategoryService categoryService,
                           PaymentService paymentService, ContactService contactService) {
        this.adminService = adminService;
        this.categoryService = categoryService;
        this.paymentService = paymentService;
        this.contactService = contactService;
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

    @PutMapping("/events/{id}")
    public EventDtos.EventDto updateEvent(@PathVariable Long id,
                                          @Valid @RequestBody AdminDtos.CreateEventRequest req) {
        return adminService.updateEvent(id, req);
    }

    @DeleteMapping("/events/{id}")
    public ResponseEntity<Void> deleteEvent(@PathVariable Long id) {
        adminService.deleteEvent(id);
        return ResponseEntity.noContent().build();
    }

    @PatchMapping("/events/{id}/status")
    public EventDtos.EventDto updateEventStatus(@PathVariable Long id,
                                                @Valid @RequestBody AdminDtos.UpdateEventStatusRequest req) {
        return adminService.updateEventStatus(id, req.status());
    }

    @GetMapping("/categories")
    public List<Phase4Dtos.CategoryDto> listCategories() {
        return categoryService.listAll();
    }

    @PostMapping("/categories")
    public ResponseEntity<Phase4Dtos.CategoryDto> createCategory(@Valid @RequestBody Phase4Dtos.CategoryRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(categoryService.create(req));
    }

    @PutMapping("/categories/{id}")
    public Phase4Dtos.CategoryDto updateCategory(@PathVariable Long id,
                                                 @Valid @RequestBody Phase4Dtos.CategoryRequest req) {
        return categoryService.update(id, req);
    }

    @GetMapping("/bookings")
    public List<EventDtos.BookingDto> listBookings() {
        return adminService.listAllBookings();
    }

    @PostMapping("/bookings/{id}/checkin")
    public EventDtos.BookingDto checkIn(@PathVariable Long id) {
        return adminService.checkInBooking(id);
    }

    @GetMapping("/payments")
    public List<Phase4Dtos.PaymentDto> listPayments() {
        return paymentService.listAll();
    }

    @GetMapping("/contacts")
    public List<Phase4Dtos.ContactDto> listContacts() {
        return contactService.listAll();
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

    @GetMapping(value = "/reports/csv", produces = "text/csv")
    public ResponseEntity<String> exportBookingsCsv() {
        List<EventDtos.BookingDto> bookings = adminService.listAllBookings();
        StringBuilder csv = new StringBuilder("Reference,Event,Category,Attendee,Seats,Total,Channel,Status,CreatedAt\n");
        for (EventDtos.BookingDto b : bookings) {
            csv.append(safeCsv(b.bookingReference())).append(',')
                    .append(safeCsv(b.eventTitle())).append(',')
                    .append(b.category()).append(',')
                    .append(safeCsv(b.attendeeName())).append(',')
                    .append(b.seatCount()).append(',')
                    .append(b.totalAmount()).append(',')
                    .append(b.paymentChannel()).append(',')
                    .append(b.status()).append(',')
                    .append(b.createdAt()).append('\n');
        }
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"eventxpress-bookings-report.csv\"")
                .contentType(MediaType.parseMediaType("text/csv"))
                .body(csv.toString());
    }

    private static String safeCsv(String value) {
        if (value == null) return "";
        String escaped = value.replace("\"", "\"\"");
        return "\"" + escaped + "\"";
    }
}
