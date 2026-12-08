package com.eventxpress.controller;

import com.eventxpress.dto.Phase4Dtos;
import com.eventxpress.service.TicketAndCheckInService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/**
 * Staff QR Check-In and Station Occupancy endpoints consumed by the Android Staff app
 * ({@code /api/stations/occupancy}, {@code /api/checkin/scan}).
 */
@RestController
@RequestMapping("/api")
public class StaffOpsController {

    private final TicketAndCheckInService ticketService;

    public StaffOpsController(TicketAndCheckInService ticketService) {
        this.ticketService = ticketService;
    }

    @GetMapping("/stations/occupancy")
    public List<Phase4Dtos.StationSummaryDto> stationsOccupancy() {
        return ticketService.getStationsOccupancy();
    }

    @PostMapping("/checkin/scan")
    public Phase4Dtos.ScanTicketResponse scanCheckIn(@Valid @RequestBody Phase4Dtos.ScanTicketRequest req) {
        return ticketService.scanQrCheckIn(req);
    }
}
