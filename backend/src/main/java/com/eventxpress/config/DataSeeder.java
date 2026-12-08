package com.eventxpress.config;

import com.eventxpress.model.Booking;
import com.eventxpress.model.Category;
import com.eventxpress.model.Event;
import com.eventxpress.model.Notification;
import com.eventxpress.model.Payment;
import com.eventxpress.model.Review;
import com.eventxpress.model.RoleEntity;
import com.eventxpress.model.SystemSetting;
import com.eventxpress.model.Ticket;
import com.eventxpress.model.User;
import com.eventxpress.model.Venue;
import com.eventxpress.repository.BookingRepository;
import com.eventxpress.repository.CategoryRepository;
import com.eventxpress.repository.EventRepository;
import com.eventxpress.repository.NotificationRepository;
import com.eventxpress.repository.PaymentRepository;
import com.eventxpress.repository.ReviewRepository;
import com.eventxpress.repository.RoleRepository;
import com.eventxpress.repository.SystemSettingRepository;
import com.eventxpress.repository.TicketRepository;
import com.eventxpress.repository.UserRepository;
import com.eventxpress.repository.VenueRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

/**
 * Seeds realistic roles, categories, venues, events, users, bookings, QR tickets, sandbox payments,
 * and sample reviews on first startup.
 */
@Slf4j
@Component
public class DataSeeder implements CommandLineRunner {

    private final boolean seedEnabled;
    private final RoleRepository roleRepository;
    private final CategoryRepository categoryRepository;
    private final UserRepository userRepository;
    private final VenueRepository venueRepository;
    private final EventRepository eventRepository;
    private final BookingRepository bookingRepository;
    private final TicketRepository ticketRepository;
    private final PaymentRepository paymentRepository;
    private final ReviewRepository reviewRepository;
    private final NotificationRepository notificationRepository;
    private final SystemSettingRepository settingRepository;
    private final PasswordEncoder passwordEncoder;

    public DataSeeder(
            @Value("${eventxpress.seed-demo-data:true}") boolean seedEnabled,
            RoleRepository roleRepository,
            CategoryRepository categoryRepository,
            UserRepository userRepository,
            VenueRepository venueRepository,
            EventRepository eventRepository,
            BookingRepository bookingRepository,
            TicketRepository ticketRepository,
            PaymentRepository paymentRepository,
            ReviewRepository reviewRepository,
            NotificationRepository notificationRepository,
            SystemSettingRepository settingRepository,
            PasswordEncoder passwordEncoder) {
        this.seedEnabled = seedEnabled;
        this.roleRepository = roleRepository;
        this.categoryRepository = categoryRepository;
        this.userRepository = userRepository;
        this.venueRepository = venueRepository;
        this.eventRepository = eventRepository;
        this.bookingRepository = bookingRepository;
        this.ticketRepository = ticketRepository;
        this.paymentRepository = paymentRepository;
        this.reviewRepository = reviewRepository;
        this.notificationRepository = notificationRepository;
        this.settingRepository = settingRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void run(String... args) {
        if (!seedEnabled || userRepository.count() > 0) return;

        RoleEntity roleAttendee = roleRepository.save(new RoleEntity("ATTENDEE", "Registered attendee with booking and QR ticket access"));
        RoleEntity roleOrganizer = roleRepository.save(new RoleEntity("ORGANIZER", "Event organizer with event management and check-in access"));
        RoleEntity roleAdmin = roleRepository.save(new RoleEntity("ADMIN", "Platform administrator with full access"));

        Map<Event.EventCategory, Category> categories = Map.of(
                Event.EventCategory.CONFERENCE, categoryRepository.save(new Category("CONFERENCE", "Conference", "Technical summits and enterprise forums", "10% group discount for 4+ seats")),
                Event.EventCategory.WORKSHOP, categoryRepository.save(new Category("WORKSHOP", "Workshop", "Hands-on bootcamps and certification labs", "10% off (4+ seats) + ₹150/seat lab kit fee")),
                Event.EventCategory.CONCERT, categoryRepository.save(new Category("CONCERT", "Concert", "Live music arenas and cultural nights", "5% venue convenience fee")),
                Event.EventCategory.HACKATHON, categoryRepository.save(new Category("HACKATHON", "Hackathon", "24-hour team builder challenges", "20% squad discount for 3+ seats"))
        );

        User aarav = createUser("Aarav Sharma", "aarav.s@example.com", "+91-9876501101", "Attendee@123", User.Role.ATTENDEE, roleAttendee, "Galgotias University");
        User priya = createUser("Priya Verma", "priya.v@example.com", "+91-9876501102", "Attendee@123", User.Role.ATTENDEE, roleAttendee, "Delhi Tech Circle");
        User rohan = createUser("Rohan Mehta", "rohan.m@example.com", "+91-9876501103", "Attendee@123", User.Role.ATTENDEE, roleAttendee, "CloudGuild");
        rohan.setStatus(User.UserStatus.SUSPENDED);
        userRepository.save(rohan);

        User organizer = createUser("Neha Kapoor", "organizer@eventxpress.com", "+91-9876502201", "Organizer@123", User.Role.ORGANIZER, roleOrganizer, "EventXpress Studios");
        User admin = createUser("Vikram Singh", "admin@eventxpress.com", "+91-9876509901", "Admin@123", User.Role.ADMIN, roleAdmin, "EventXpress HQ");

        Venue auditorium = createVenue("Galgotias Grand Auditorium", "Greater Noida", "Plot 2, Sector 17A, Yamuna Expressway", 800, true, "4K LED Wall, Dolby Atmos, High-Speed Wi-Fi");
        Venue innovationLab = createVenue("HCL Tech Innovation Lab", "Noida", "Sector 126 Tech Park, Tower B", 160, true, "Workstations, Dual Projectors, Breakout Pods");
        Venue amphitheatre = createVenue("JLN Open Air Amphitheatre", "New Delhi", "Pragati Vihar, Lodhi Road", 2500, false, "Festival Stage, VIP Lounge, Food Court");
        Venue cyberHub = createVenue("CyberHub Startup Arena", "Gurugram", "DLF Cyber City, Phase II", 400, true, "24/7 Power Backup, Hackathon Pods, Espresso Bar");

        LocalDateTime base = LocalDateTime.now().plusDays(7).withHour(10).withMinute(0).withSecond(0).withNano(0);

        Event conf = createEvent("EXP-2026-101", "Java & Cloud Architecture Summit 2026",
                "Full-day engineering summit covering Java 21 virtual threads, Spring Boot microservices, distributed databases, and real-world scalability stories.",
                Event.EventCategory.CONFERENCE, categories.get(Event.EventCategory.CONFERENCE), organizer, auditorium, base, base.plusHours(8),
                500, 442, new BigDecimal("1499.00"), true);

        Event workshop = createEvent("EXP-2026-102", "Spring Boot + React Full-Stack Bootcamp",
                "Intensive hands-on lab building REST APIs, JDBC transaction pipelines, and TypeScript dashboards from scratch. Lab kit and certificate included.",
                Event.EventCategory.WORKSHOP, categories.get(Event.EventCategory.WORKSHOP), organizer, innovationLab, base.plusDays(4), base.plusDays(4).plusHours(6),
                120, 88, new BigDecimal("999.00"), true);

        Event concert = createEvent("EXP-2026-103", "Echoes of Indie — Live Arena Night",
                "An electrifying evening of indie rock, synth-pop, and orchestral fusion under the stars at JLN Amphitheatre.",
                Event.EventCategory.CONCERT, categories.get(Event.EventCategory.CONCERT), organizer, amphitheatre, base.plusDays(11).withHour(18), base.plusDays(11).withHour(22),
                1500, 1120, new BigDecimal("1299.00"), true);

        Event hackathon = createEvent("EXP-2026-104", "Build4Campus 24-Hour AI & FinTech Hackathon",
                "Team up in squads of 3–4 builders to prototype campus utilities, win cash grants, and pitch directly to engineering mentors.",
                Event.EventCategory.HACKATHON, categories.get(Event.EventCategory.HACKATHON), organizer, cyberHub, base.plusDays(16).withHour(9), base.plusDays(17).withHour(11),
                320, 245, new BigDecimal("499.00"), true);

        Event aiConf = createEvent("EXP-2026-105", "Applied GenAI Systems Forum",
                "Practical sessions on RAG architectures, tool-calling agents, evaluation harnesses, and enterprise AI deployment.",
                Event.EventCategory.CONFERENCE, categories.get(Event.EventCategory.CONFERENCE), organizer, auditorium, base.plusDays(22), base.plusDays(22).plusHours(7),
                450, 410, new BigDecimal("1799.00"), false);

        createBookingWithTicketAndPayment("BKG-DEMO1001", "TKT-DEMO1001", "PAY-DEMO1001", aarav, conf, 2, new BigDecimal("1499.00"), BigDecimal.ZERO, new BigDecimal("2998.00"),
                Booking.BookingStatus.CONFIRMED, Booking.PaymentChannel.UPI, "Front-row engineering track", LocalDateTime.now().minusDays(6));
        createBookingWithTicketAndPayment("BKG-DEMO1002", "TKT-DEMO1002", "PAY-DEMO1002", aarav, workshop, 1, new BigDecimal("999.00"), BigDecimal.ZERO, new BigDecimal("1149.00"),
                Booking.BookingStatus.CHECKED_IN, Booking.PaymentChannel.CARD, "Bringing personal laptop", LocalDateTime.now().minusDays(4));
        createBookingWithTicketAndPayment("BKG-DEMO1003", "TKT-DEMO1003", "PAY-DEMO1003", aarav, hackathon, 4, new BigDecimal("499.00"), new BigDecimal("399.20"), new BigDecimal("1596.80"),
                Booking.BookingStatus.CONFIRMED, Booking.PaymentChannel.UPI, "Team ByteBuilders", LocalDateTime.now().minusDays(2));
        createBookingWithTicketAndPayment("BKG-DEMO1004", "TKT-DEMO1004", "PAY-DEMO1004", aarav, concert, 2, new BigDecimal("1299.00"), BigDecimal.ZERO, new BigDecimal("2727.90"),
                Booking.BookingStatus.CONFIRMED, Booking.PaymentChannel.NETBANKING, "Zone A seating", LocalDateTime.now().minusDays(1));
        createBookingWithTicketAndPayment("BKG-DEMO1005", "TKT-DEMO1005", "PAY-DEMO1005", priya, conf, 4, new BigDecimal("1499.00"), new BigDecimal("599.60"), new BigDecimal("5396.40"),
                Booking.BookingStatus.CONFIRMED, Booking.PaymentChannel.CARD, "Corporate group pass", LocalDateTime.now().minusDays(3));
        createBookingWithTicketAndPayment("BKG-DEMO1006", "TKT-DEMO1006", "PAY-DEMO1006", priya, aiConf, 1, new BigDecimal("1799.00"), BigDecimal.ZERO, new BigDecimal("1799.00"),
                Booking.BookingStatus.CANCELLED, Booking.PaymentChannel.WALLET, "Schedule conflict", LocalDateTime.now().minusDays(2));

        createReview(aarav, workshop, 5, "Excellent hands-on Spring Boot + JDBC labs! The lab kit and mentor support were top-notch.");
        createReview(priya, conf, 5, "Great architecture sessions and smooth group ticket booking.");

        notify(aarav, "Welcome to EventXpress", "Your 4 upcoming event passes are ready in My Bookings.");
        notify(aarav, "Group discount unlocked", "You saved ₹399.20 on Build4Campus 24-Hour Hackathon with a 4-member squad pass.");
        notify(priya, "Booking confirmed", "4 group passes issued for Java & Cloud Architecture Summit 2026.");
        notify(admin, "Demo environment initialized", "5 published events across 4 venues seeded.");

        settingRepository.saveAll(List.of(
                new SystemSetting("MAX_SEATS_PER_BOOKING", "20", "Maximum seats allowed in a single attendee booking"),
                new SystemSetting("PLATFORM_CURRENCY", "INR", "Default currency for event ticket pricing"),
                new SystemSetting("PORTAL_SESSION_MINUTES", "15", "Idle session timeout for the Servlet Portal")
        ));

        log.info("Seeded EventXpress demo data: 5 users, 4 venues, 5 events, 6 bookings.");
    }

    private User createUser(String name, String email, String phone, String rawPassword, User.Role role, RoleEntity roleEntity, String org) {
        User u = new User();
        u.setFullName(name);
        u.setEmail(email);
        u.setPhone(phone);
        u.setPasswordHash(passwordEncoder.encode(rawPassword));
        u.setRole(role);
        u.setRoleEntity(roleEntity);
        u.setStatus(User.UserStatus.ACTIVE);
        u.setOrganization(org);
        return userRepository.save(u);
    }

    private Venue createVenue(String name, String city, String address, int capacity, boolean indoor, String amenities) {
        Venue v = new Venue();
        v.setName(name);
        v.setCity(city);
        v.setAddress(address);
        v.setMaxCapacity(capacity);
        v.setIndoor(indoor);
        v.setAmenities(amenities);
        return venueRepository.save(v);
    }

    private Event createEvent(String code, String title, String description, Event.EventCategory category,
                              Category categoryEntity, User organizer, Venue venue, LocalDateTime start, LocalDateTime end,
                              int totalSeats, int availableSeats, BigDecimal price, boolean featured) {
        Event e = new Event();
        e.setEventCode(code);
        e.setTitle(title);
        e.setDescription(description);
        e.setCategory(category);
        e.setCategoryEntity(categoryEntity);
        e.setOrganizer(organizer);
        e.setVenue(venue);
        e.setStartTime(start);
        e.setEndTime(end);
        e.setTotalSeats(totalSeats);
        e.setAvailableSeats(availableSeats);
        e.setTicketPrice(price);
        e.setStatus(Event.EventStatus.PUBLISHED);
        e.setFeatured(featured);
        return eventRepository.save(e);
    }

    private void createBookingWithTicketAndPayment(String ref, String ticketCode, String txRef, User user, Event event,
                                                   int seats, BigDecimal unitPrice, BigDecimal discount, BigDecimal total,
                                                   Booking.BookingStatus status, Booking.PaymentChannel channel,
                                                   String notes, LocalDateTime createdAt) {
        Booking b = new Booking();
        b.setBookingReference(ref);
        b.setUser(user);
        b.setEvent(event);
        b.setSeatCount(seats);
        b.setUnitPrice(unitPrice);
        b.setDiscountAmount(discount);
        b.setTotalAmount(total);
        b.setStatus(status);
        b.setPaymentChannel(channel);
        b.setAttendeeNotes(notes);
        b.setCreatedAt(createdAt);
        Booking saved = bookingRepository.save(b);

        Ticket t = new Ticket();
        t.setTicketCode(ticketCode);
        t.setQrPayload("EVENTXPRESS|" + ref + "|" + ticketCode + "|" + event.getEventCode());
        t.setBooking(saved);
        t.setEvent(event);
        t.setUser(user);
        t.setHolderName(user.getFullName());
        t.setSeatNumber(seats == 1 ? "S-01" : "S-01..S-" + String.format("%02d", seats));
        t.setStatus(status == Booking.BookingStatus.CANCELLED ? Ticket.TicketStatus.CANCELLED
                : status == Booking.BookingStatus.CHECKED_IN ? Ticket.TicketStatus.USED : Ticket.TicketStatus.VALID);
        t.setIssuedAt(createdAt);
        if (status == Booking.BookingStatus.CHECKED_IN) {
            t.setCheckedInAt(createdAt.plusHours(1));
        }
        ticketRepository.save(t);

        Payment p = new Payment();
        p.setTransactionRef(txRef);
        p.setBooking(saved);
        p.setUser(user);
        p.setAmount(total);
        p.setCurrency("INR");
        p.setChannel(channel);
        p.setGatewayMode("SANDBOX");
        p.setMaskedAccount(channel.name() + " ••••1101");
        p.setStatus(status == Booking.BookingStatus.CANCELLED ? Payment.PaymentStatus.REFUNDED : Payment.PaymentStatus.SUCCESS);
        p.setPaidAt(createdAt);
        paymentRepository.save(p);
    }

    private void createReview(User user, Event event, int rating, String comment) {
        Review r = new Review();
        r.setUser(user);
        r.setEvent(event);
        r.setRating(rating);
        r.setComment(comment);
        reviewRepository.save(r);
    }

    private void notify(User user, String title, String message) {
        Notification n = new Notification();
        n.setUser(user);
        n.setTitle(title);
        n.setMessage(message);
        notificationRepository.save(n);
    }
}
