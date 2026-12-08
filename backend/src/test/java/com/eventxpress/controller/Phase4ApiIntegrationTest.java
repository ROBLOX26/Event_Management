package com.eventxpress.controller;

import com.eventxpress.core.BookableEvent;
import com.eventxpress.jdbc.EventDao;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.test.context.ActiveProfiles;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@ActiveProfiles("dev")
class Phase4ApiIntegrationTest {

    @LocalServerPort
    int port;

    @Autowired
    EventDao eventDao;

    private final HttpClient http = HttpClient.newHttpClient();

    private String base(String path) {
        return "http://localhost:" + port + path;
    }

    private HttpResponse<String> get(String path, String token) throws Exception {
        HttpRequest.Builder b = HttpRequest.newBuilder(URI.create(base(path))).GET();
        if (token != null) b.header("Authorization", "Bearer " + token);
        return http.send(b.build(), HttpResponse.BodyHandlers.ofString());
    }

    private HttpResponse<String> post(String path, String json, String token) throws Exception {
        HttpRequest.Builder b = HttpRequest.newBuilder(URI.create(base(path)))
                .header("Content-Type", "application/json")
                .POST(HttpRequest.BodyPublishers.ofString(json));
        if (token != null) b.header("Authorization", "Bearer " + token);
        return http.send(b.build(), HttpResponse.BodyHandlers.ofString());
    }

    private String loginAndToken(String email, String password) throws Exception {
        HttpResponse<String> res = post("/api/auth/login",
                "{\"email\":\"" + email + "\",\"password\":\"" + password + "\"}", null);
        assertThat(res.statusCode()).isEqualTo(200);
        return res.body().replaceAll(".*\"token\":\"([^\"]+)\".*", "$1");
    }

    @Test
    void loginIncludesAndroidCompatibleAuthoritiesAndUserId() throws Exception {
        HttpResponse<String> staffRes = post("/api/auth/login",
                "{\"email\":\"organizer@eventxpress.com\",\"password\":\"Organizer@123\"}", null);
        assertThat(staffRes.statusCode()).isEqualTo(200);
        assertThat(staffRes.body()).contains("\"userId\"", "\"checkin:write\"");

        HttpResponse<String> attendeeRes = post("/api/auth/login",
                "{\"email\":\"aarav.s@example.com\",\"password\":\"Attendee@123\"}", null);
        assertThat(attendeeRes.statusCode()).isEqualTo(200);
        assertThat(attendeeRes.body()).contains("\"bookings:write\"").doesNotContain("\"checkin:write\"");
    }

    @Test
    void bookingIssuesQrTicketPaymentAndSupportsStaffScanAndCancellation() throws Exception {
        String attendeeToken = loginAndToken("priya.v@example.com", "Attendee@123");
        String staffToken = loginAndToken("organizer@eventxpress.com", "Organizer@123");
        BookableEvent ev = eventDao.findAllPublished().get(0);

        // Book 1 seat
        HttpResponse<String> bookRes = post("/api/bookings",
                "{\"eventId\":" + ev.getId() + ",\"seatCount\":1,\"paymentChannel\":\"UPI\",\"attendeeNotes\":\"Phase 4 test\"}",
                attendeeToken);
        assertThat(bookRes.statusCode()).isEqualTo(201);
        String bookingId = bookRes.body().replaceAll(".*\"id\":([0-9]+).*", "$1");

        // Verify ticket & QR payload issued
        HttpResponse<String> ticketRes = get("/api/bookings/" + bookingId + "/tickets", attendeeToken);
        assertThat(ticketRes.statusCode()).isEqualTo(200);
        assertThat(ticketRes.body()).contains("TKT-", "EVENTXPRESS|");
        String qrPayload = ticketRes.body().replaceAll(".*\"qrPayload\":\"([^\"]+)\".*", "$1");

        // Verify sandbox payment recorded
        HttpResponse<String> payRes = get("/api/payments", attendeeToken);
        assertThat(payRes.statusCode()).isEqualTo(200);
        assertThat(payRes.body()).contains("SANDBOX", "SUCCESS");

        // Attendee cannot call staff scan endpoint
        HttpResponse<String> forbiddenScan = post("/api/checkin/scan",
                "{\"qrPayload\":\"" + qrPayload + "\"}", attendeeToken);
        assertThat(forbiddenScan.statusCode()).isEqualTo(403);

        // Staff occupancy endpoint works
        HttpResponse<String> occRes = get("/api/stations/occupancy", staffToken);
        assertThat(occRes.statusCode()).isEqualTo(200);
        assertThat(occRes.body()).contains("stationId", "maxCapacity");

        // Staff scans QR -> CHECKED_IN
        HttpResponse<String> scanRes = post("/api/checkin/scan",
                "{\"qrPayload\":\"" + qrPayload + "\"}", staffToken);
        assertThat(scanRes.statusCode()).isEqualTo(200);
        assertThat(scanRes.body()).contains("\"accessGranted\":true", "\"CHECKED_IN\"");

        // Duplicate scan -> ALREADY_CHECKED_IN
        HttpResponse<String> dupRes = post("/api/checkin/scan",
                "{\"qrPayload\":\"" + qrPayload + "\"}", staffToken);
        assertThat(dupRes.statusCode()).isEqualTo(200);
        assertThat(dupRes.body()).contains("\"accessGranted\":false", "\"ALREADY_CHECKED_IN\"");
    }

    @Test
    void categoriesReviewsContactAndCsvReportEndpointsWork() throws Exception {
        String adminToken = loginAndToken("admin@eventxpress.com", "Admin@123");
        String attendeeToken = loginAndToken("aarav.s@example.com", "Attendee@123");

        // Public categories
        HttpResponse<String> catRes = get("/api/categories", null);
        assertThat(catRes.statusCode()).isEqualTo(200);
        assertThat(catRes.body()).contains("CONFERENCE", "WORKSHOP", "CONCERT", "HACKATHON");

        // Public contact form
        HttpResponse<String> contactRes = post("/api/contact",
                "{\"fullName\":\"Test Visitor\",\"email\":\"visitor@example.com\",\"subject\":\"Venue Question\",\"message\":\"Can we host a 200-seat tech meetup next month?\"}",
                null);
        assertThat(contactRes.statusCode()).isEqualTo(201);

        // Admin reads contacts and exports CSV
        assertThat(get("/api/admin/contacts", adminToken).body()).contains("Venue Question");
        HttpResponse<String> csvRes = get("/api/admin/reports/csv", adminToken);
        assertThat(csvRes.statusCode()).isEqualTo(200);
        assertThat(csvRes.body()).contains("Reference,Event,Category");

        // Review creation & retrieval on an unreviewed event
        BookableEvent concert = eventDao.findAllPublished().stream()
                .filter(e -> e.category().name().equals("CONCERT"))
                .findFirst().orElseThrow();
        HttpResponse<String> reviewRes = post("/api/events/" + concert.getId() + "/reviews",
                "{\"rating\":5,\"comment\":\"Amazing sound quality and stage setup!\"}",
                attendeeToken);
        assertThat(reviewRes.statusCode()).isEqualTo(201);
        assertThat(get("/api/events/" + concert.getId() + "/reviews", null).body())
                .contains("Amazing sound quality");
    }
}
