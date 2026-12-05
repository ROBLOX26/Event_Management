package com.eventxpress.web;

import com.eventxpress.core.BookableEvent;
import com.eventxpress.core.ConferenceEvent;
import com.eventxpress.core.WorkshopEvent;
import com.eventxpress.jdbc.AuditEvent;
import com.eventxpress.jdbc.AuditLogDao;
import com.eventxpress.jdbc.BookingDao;
import com.eventxpress.jdbc.EventDao;
import com.eventxpress.repository.UserRepository;
import com.eventxpress.service.EventReportService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.test.context.ActiveProfiles;

import java.net.CookieManager;
import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

/**
 * Boots the real Spring Boot server on H2 ({@code dev} profile) and tests JDBC DAOs,
 * worker-thread reports, batch audit logging, the Servlet Portal, and the REST API.
 */
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@ActiveProfiles("dev")
class ServletPortalIntegrationTest {

    @LocalServerPort
    int port;

    @Autowired
    EventDao eventDao;
    @Autowired
    BookingDao bookingDao;
    @Autowired
    AuditLogDao auditLogDao;
    @Autowired
    EventReportService reportService;
    @Autowired
    UserRepository userRepository;

    private long userId(String email) {
        return userRepository.findByEmailIgnoreCase(email).orElseThrow().getId();
    }

    // ---------- JDBC layer ----------

    @Test
    void eventDaoMapsRowsToPolymorphicSubclasses() throws Exception {
        List<BookableEvent> events = eventDao.findAllPublished();
        assertThat(events).hasSizeGreaterThanOrEqualTo(5);
        assertThat(events.stream().anyMatch(ConferenceEvent.class::isInstance)).isTrue();
        assertThat(events.stream().anyMatch(WorkshopEvent.class::isInstance)).isTrue();
        assertThat(eventDao.findPublishedById(events.get(0).getId())).isPresent();
    }

    @Test
    void bookingDaoReadsUserScopedRecordsNewestFirst() throws Exception {
        long aarav = userId("aarav.s@example.com");
        long priya = userId("priya.v@example.com");

        var recent = bookingDao.findRecentByUser(aarav, 10);
        assertThat(recent).isNotEmpty();
        assertThat(recent.get(0).createdAt()).isAfterOrEqualTo(recent.get(recent.size() - 1).createdAt());

        long aaravBookingId = recent.get(0).id();
        assertThat(bookingDao.findByIdForUser(aaravBookingId, aarav)).isPresent();
        assertThat(bookingDao.findByIdForUser(aaravBookingId, priya)).isEmpty();
    }

    @Test
    void auditBatchIsWrittenAndReadBack() throws Exception {
        long priya = userId("priya.v@example.com");
        LocalDateTime now = LocalDateTime.now().withNano(0);
        auditLogDao.insertAll(List.of(
                new AuditEvent(priya, "TEST_A", "first", "127.0.0.1", now.minusSeconds(1)),
                new AuditEvent(priya, "TEST_B", "second", "127.0.0.1", now)));
        assertThat(auditLogDao.findRecentByUser(priya, 2))
                .extracting(AuditEvent::action)
                .containsExactly("TEST_B", "TEST_A");
    }

    @Test
    void reportSummarisesEventsOnWorkerThreads() throws Exception {
        long aarav = userId("aarav.s@example.com");
        var report = reportService.build(aarav);
        assertThat(report.eventSummaries()).hasSizeGreaterThanOrEqualTo(5);
        assertThat(report.workerThreads()).isNotEmpty().allMatch(name -> name.startsWith("report-worker-"));
        assertThat(report.totalSeatsBooked()).isGreaterThanOrEqualTo(1);
        assertThat(report.largestBookings()).hasSizeLessThanOrEqualTo(5);
    }

    // ---------- Servlets ----------

    private final HttpClient http = HttpClient.newBuilder()
            .cookieHandler(new CookieManager())
            .followRedirects(HttpClient.Redirect.NEVER)
            .build();

    private HttpResponse<String> get(String path) throws Exception {
        return http.send(HttpRequest.newBuilder(URI.create("http://localhost:" + port + path)).GET().build(),
                HttpResponse.BodyHandlers.ofString());
    }

    private HttpResponse<String> post(String path, String form) throws Exception {
        return http.send(HttpRequest.newBuilder(URI.create("http://localhost:" + port + path))
                .header("Content-Type", "application/x-www-form-urlencoded")
                .POST(HttpRequest.BodyPublishers.ofString(form)).build(), HttpResponse.BodyHandlers.ofString());
    }

    private static String form(String username, String password) {
        return "username=" + URLEncoder.encode(username, StandardCharsets.UTF_8)
                + "&password=" + URLEncoder.encode(password, StandardCharsets.UTF_8);
    }

    @Test
    void portalRequiresLoginAndServesJdbcPages() throws Exception {
        HttpResponse<String> anonymous = get("/portal/events");
        assertThat(anonymous.statusCode()).isEqualTo(302);
        assertThat(anonymous.headers().firstValue("Location")).hasValueSatisfying(l -> assertThat(l).endsWith("/portal/login"));

        assertThat(get("/portal/login").body()).contains("Sign in to EventXpress Portal");

        HttpResponse<String> login = post("/portal/login", form("aarav.s@example.com", "Attendee@123"));
        assertThat(login.statusCode()).isEqualTo(302);

        BookableEvent firstEvent = eventDao.findAllPublished().get(0);
        HttpResponse<String> eventsPage = get("/portal/events");
        assertThat(eventsPage.statusCode()).isEqualTo(200);
        assertThat(eventsPage.body()).contains("Aarav Sharma", firstEvent.getEventCode(), "Active portal sessions: ");

        HttpResponse<String> bookingsPage = get("/portal/bookings?eventId=" + firstEvent.getId());
        assertThat(bookingsPage.statusCode()).isEqualTo(200);
        assertThat(bookingsPage.body()).contains("My Bookings", firstEvent.getEventCode());

        assertThat(get("/portal/bookings?eventId=999999").statusCode()).isEqualTo(404);
        assertThat(get("/portal/bookings?eventId=abc").statusCode()).isEqualTo(400);

        HttpResponse<String> reportPage = get("/portal/report");
        assertThat(reportPage.statusCode()).isEqualTo(200);
        assertThat(reportPage.body()).contains("report-worker-");

        HttpResponse<String> activityPage = get("/portal/activity");
        assertThat(activityPage.statusCode()).isEqualTo(200);
        assertThat(activityPage.body()).contains("LOGIN", "/portal/bookings");

        HttpResponse<String> logout = post("/portal/logout", "");
        assertThat(logout.statusCode()).isEqualTo(302);
        assertThat(get("/portal/events").statusCode()).isEqualTo(302);
    }

    @Test
    void wrongPasswordReturns401AndAdminIsRejectedWith403() throws Exception {
        HttpResponse<String> wrong = post("/portal/login", form("priya.v@example.com", "wrong-pass"));
        assertThat(wrong.statusCode()).isEqualTo(401);
        assertThat(wrong.body()).contains("Incorrect email or password");

        HttpResponse<String> admin = post("/portal/login", form("admin@eventxpress.com", "Admin@123"));
        assertThat(admin.statusCode()).isEqualTo(403);
        assertThat(get("/portal/events").statusCode()).isEqualTo(302);
    }

    @Test
    void restApiLoginAndBookTicketsRoundtrip() throws Exception {
        String loginJson = "{\"email\":\"priya.v@example.com\",\"password\":\"Attendee@123\"}";
        HttpResponse<String> loginRes = http.send(HttpRequest.newBuilder(URI.create("http://localhost:" + port + "/api/auth/login"))
                .header("Content-Type", "application/json")
                .POST(HttpRequest.BodyPublishers.ofString(loginJson)).build(), HttpResponse.BodyHandlers.ofString());
        assertThat(loginRes.statusCode()).isEqualTo(200);
        assertThat(loginRes.body()).contains("\"token\"");

        String token = loginRes.body().replaceAll(".*\"token\":\"([^\"]+)\".*", "$1");
        BookableEvent ev = eventDao.findAllPublished().get(0);
        String bookingJson = "{\"eventId\":" + ev.getId() + ",\"seatCount\":2,\"paymentChannel\":\"UPI\",\"attendeeNotes\":\"Integration test\"}";
        HttpResponse<String> bookRes = http.send(HttpRequest.newBuilder(URI.create("http://localhost:" + port + "/api/bookings"))
                .header("Content-Type", "application/json")
                .header("Authorization", "Bearer " + token)
                .POST(HttpRequest.BodyPublishers.ofString(bookingJson)).build(), HttpResponse.BodyHandlers.ofString());
        assertThat(bookRes.statusCode()).isEqualTo(201);
        assertThat(bookRes.body()).contains("CONFIRMED");
    }
}
