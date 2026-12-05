# Marking Rubric: Where Each Criterion Is Implemented

**Project:** EventXpress — Online Event Management System  
**Stack:** Java 17, Spring Boot 3.3 (embedded Tomcat), Jakarta Servlets, JDBC, MySQL (H2 for `dev` profile), React + TypeScript frontend  

This document maps every criterion from the *Java Web Based Projects Marking Rubric* (and the Core Java criteria from Rubric A) in the Project Submission Guidelines PDF to the exact EventXpress classes. All Java paths are relative to `backend/src/main/java/com/eventxpress/`.

---

## 1. Problem Understanding & Solution Design

**Problem.** Attendees need a reliable way to browse events, calculate format-specific pricing (group discounts, lab kits, convenience fees), reserve seats without overselling under concurrent traffic, and track passes. Organizers and admins need tools to publish events within venue limits, check in attendees, and view category/channel analytics.

**Solution.** A layered web application with two web entry points sharing one relational database:

```text
Browser ──► Servlet portal (/portal/*)   ──► DAO interfaces ──► JDBC (PreparedStatement) ──┐
   │        HttpServlet + Filter + Listener     (jdbc/)                                    ├──► MySQL / H2
   └──────► React app ──► REST API (/api/*) ──► Services ──► Spring Data JPA ──────────────┘
                                                (service/)
```

| Layer | Package | Responsibility |
|---|---|---|
| Presentation | `web/` (servlets), `controller/` (REST) | HTTP requests, `HttpSession` / JWT auth, HTML/JSON responses |
| Business logic | `service/`, `core/` | Polymorphic pricing, seat reservations, concurrency, worker-thread reports, audit logging |
| Data access | `jdbc/` (raw JDBC), `repository/` (JPA) | Parameterised SQL, explicit JDBC transactions, batching, row-to-object mapping |
| Database | `schema.sql`, `model/` | `users`, `venues`, `events`, `bookings`, `notifications`, `system_settings`, `portal_audit_log` |

**Main entities:** `User` 1─* `Event` (organizer) and `Venue` 1─* `Event`; `User` 1─* `Booking` *─1 `Event`; `User` 1─* `Notification`.

---

## 2. Core Java Concepts

### OOP: Inheritance, Polymorphism, Abstraction, Encapsulation

| Concept | Where | What it shows |
|---|---|---|
| Abstract class | [core/BookableEvent.java](backend/src/main/java/com/eventxpress/core/BookableEvent.java) | Abstract `category()`, `formatName()`, `highlights()`; private `availableSeats` protected by `synchronized` methods |
| Multi-level inheritance | [ConferenceEvent](backend/src/main/java/com/eventxpress/core/ConferenceEvent.java) → [WorkshopEvent](backend/src/main/java/com/eventxpress/core/WorkshopEvent.java); [ConcertEvent](backend/src/main/java/com/eventxpress/core/ConcertEvent.java), [HackathonEvent](backend/src/main/java/com/eventxpress/core/HackathonEvent.java) | `BookableEvent → ConferenceEvent → WorkshopEvent`; `WorkshopEvent.highlights()` and `calculateTotal()` call `super` |
| Polymorphism (overriding) | `calculateTotal(int seatCount)` in each subclass | Conferences apply 10% off (4+), Workshops add ₹150 lab kit, Concerts add 5% fee, Hackathons apply 20% off (3+). [EventsServlet](backend/src/main/java/com/eventxpress/web/EventsServlet.java), [EventReportService](backend/src/main/java/com/eventxpress/service/EventReportService.java), and [BookingService](backend/src/main/java/com/eventxpress/service/BookingService.java) invoke it via a `BookableEvent` reference |
| Factory method | `BookableEvent.of(category, …)` | Instantiates the concrete subclass from a database row |
| Template method | [web/PortalServlet.java](backend/src/main/java/com/eventxpress/web/PortalServlet.java) | `final doGet()` enforces session check, error mapping, and audit logging; subclasses implement `render()` |
| `equals` / `hashCode` / `compareTo` / `toString` | `BookableEvent` | Events compared and ordered deterministically by `eventCode` |

### Interfaces

| Interface | Implemented by |
|---|---|
| [core/PricingPolicy](backend/src/main/java/com/eventxpress/core/PricingPolicy.java) (with `default` method `effectiveUnitPrice`) | `BookableEvent` and all subclasses |
| [jdbc/GenericDao&lt;T, ID&gt;](backend/src/main/java/com/eventxpress/jdbc/GenericDao.java) | Extended by `EventDao` and `BookingDao` |
| [jdbc/EventDao](backend/src/main/java/com/eventxpress/jdbc/EventDao.java), [BookingDao](backend/src/main/java/com/eventxpress/jdbc/BookingDao.java), [AuditLogDao](backend/src/main/java/com/eventxpress/jdbc/AuditLogDao.java) | `JdbcEventDao`, `JdbcBookingDao`, `JdbcAuditLogDao` |
| `Comparable<BookableEvent>`, `Filter`, `ServletContextListener`, `HttpSessionListener`, `Serializable` | `BookableEvent`, `PortalAuthFilter`, `PortalLifecycleListener`, `PortalUser` |

### Exception Handling

| Where | What it shows |
|---|---|
| [exception/EventXpressException](backend/src/main/java/com/eventxpress/exception/EventXpressException.java) | Custom **checked** base exception |
| [EventSoldOutException](backend/src/main/java/com/eventxpress/exception/EventSoldOutException.java), [EventNotFoundException](backend/src/main/java/com/eventxpress/exception/EventNotFoundException.java), [DatabaseException](backend/src/main/java/com/eventxpress/exception/DatabaseException.java) | Domain exception hierarchy; `DatabaseException` wraps `SQLException` (exception chaining) |
| `JdbcAuditLogDao.insertAll` | `try / catch / finally` with `rollback()` on failure; try-with-resources closes every `Connection`, `PreparedStatement`, and `ResultSet` |
| `PortalServlet.doGet` | Multi-catch mapping `IllegalArgumentException` → 400, `EventNotFoundException` → 404, `EventXpressException` → 500 |
| `EventReportService.build` | Unwraps `ExecutionException`, handles `InterruptedException` and `CancellationException` timeouts |
| [exception/GlobalExceptionHandler](backend/src/main/java/com/eventxpress/exception/GlobalExceptionHandler.java) | Consistent JSON error responses for the REST API |

### Collections & Generics

| Where | Collections / Generics used |
|---|---|
| [core/Rankings.topN](backend/src/main/java/com/eventxpress/core/Rankings.java) | Generic `<T>` method with wildcards `Collection<? extends T>`, `Comparator<? super T>`; `PriorityQueue` min-heap |
| [jdbc/JdbcBookingDao](backend/src/main/java/com/eventxpress/jdbc/JdbcBookingDao.java) | Nested `EnumMap<BookingStatus, EnumMap<PaymentChannel, BigDecimal>>` and `EnumMap<EventCategory, BigDecimal>` |
| [service/EventReportService](backend/src/main/java/com/eventxpress/service/EventReportService.java) | `ArrayList`, `EnumMap.merge`, `LinkedHashMap` sorted by value, `TreeSet`, `ConcurrentHashMap.newKeySet()`, `Collections.unmodifiableList`, generic `sortedByValueDesc<K>` |
| [service/AuditLogger](backend/src/main/java/com/eventxpress/service/AuditLogger.java) | `BlockingQueue` / `LinkedBlockingQueue`, `drainTo` |

### Multithreading & Synchronization

| Where | What it shows |
|---|---|
| `BookableEvent.reserveSeats / releaseSeats / getAvailableSeats` | `synchronized` methods protecting seat inventory |
| `BookableEvent.transferCapacityTo` | Nested `synchronized` blocks acquired in `eventCode` order so concurrent transfers cannot **deadlock** |
| [EventReportService](backend/src/main/java/com/eventxpress/service/EventReportService.java) | `ExecutorService` fixed thread pool with custom `ThreadFactory`; `Callable` tasks, `invokeAll` with timeout, `Future.get` |
| [AuditLogger](backend/src/main/java/com/eventxpress/service/AuditLogger.java) | **Producer-consumer** background daemon thread draining batches; `wait()` / `notifyAll()` in `flush()`; `volatile` flag; `AtomicLong` |
| [web/PortalLifecycleListener](backend/src/main/java/com/eventxpress/web/PortalLifecycleListener.java) | `AtomicInteger` active-session counter shared across servlet threads |
| [BookingService](backend/src/main/java/com/eventxpress/service/BookingService.java) | Database pessimistic write lock (`findByIdForUpdate`) preventing overselling |
| [BookableEventTest](backend/src/test/java/com/eventxpress/core/BookableEventTest.java) | 8 threads × 1,500 opposite capacity transfers conserving total seats without deadlock |

---

## 3. Database Integration (JDBC)

| Requirement | Where |
|---|---|
| Connection class | [jdbc/DBConnection.java](backend/src/main/java/com/eventxpress/jdbc/DBConnection.java): pooled `DataSource` connections (MySQL default, H2 in `dev`) |
| DAO pattern | `GenericDao`, `EventDao`, `BookingDao`, `AuditLogDao` implemented by `JdbcEventDao`, `JdbcBookingDao`, `JdbcAuditLogDao` |
| `PreparedStatement` (SQL injection protection) | Every DAO query and insert |
| `ResultSet` → Java objects | `JdbcEventDao.map` constructs polymorphic `BookableEvent` subclasses; `JdbcBookingDao.map` constructs `BookingRecord` |
| Aggregate SQL | `SUM(total_amount) … GROUP BY status, payment_channel` and `GROUP BY e.category` in `JdbcBookingDao` |
| DDL via JDBC | `JdbcAuditLogDao.createTableIfMissing` runs `CREATE TABLE IF NOT EXISTS portal_audit_log` via `Statement` |
| Transactions & batching | `JdbcAuditLogDao.insertAll`: `setAutoCommit(false)` → `addBatch()` / `executeBatch()` → `commit()`, `rollback()` on error |
| Data security | `JdbcBookingDao.findByIdForUser` (`WHERE b.id = ? AND b.user_id = ?`) and `findByEventForUser` isolate attendee records |

---

## 4. Servlets & Web Integration

All servlets extend `jakarta.servlet.http.HttpServlet` and are registered programmatically in [web/PortalWebConfig.java](backend/src/main/java/com/eventxpress/web/PortalWebConfig.java).

| URL | Servlet | Method(s) | What it does |
|---|---|---|---|
| `/portal/login` | [LoginServlet](backend/src/main/java/com/eventxpress/web/LoginServlet.java) | GET, POST | Sign-in form, `HttpSession` creation, `request.changeSessionId()`, 15-min timeout |
| `/portal/logout` | [LogoutServlet](backend/src/main/java/com/eventxpress/web/LogoutServlet.java) | POST | `session.invalidate()` and redirect |
| `/portal/events` | [EventsServlet](backend/src/main/java/com/eventxpress/web/EventsServlet.java) | GET | Published events table (JDBC + polymorphic pricing) |
| `/portal/bookings?eventId=` | [BookingsServlet](backend/src/main/java/com/eventxpress/web/BookingsServlet.java) | GET | User-scoped event bookings; 400 for invalid input, 404 for unknown event |
| `/portal/report` | [ReportServlet](backend/src/main/java/com/eventxpress/web/ReportServlet.java) | GET | 30-day report built concurrently on worker threads |
| `/portal/activity` | [ActivityServlet](backend/src/main/java/com/eventxpress/web/ActivityServlet.java) | GET | Activity log read from JDBC batch audit table |

| Servlet API feature | Where |
|---|---|
| `Filter` (authentication) | [PortalAuthFilter](backend/src/main/java/com/eventxpress/web/PortalAuthFilter.java) |
| `ServletContextListener` + `HttpSessionListener` | [PortalLifecycleListener](backend/src/main/java/com/eventxpress/web/PortalLifecycleListener.java) |
| `HttpSession` attributes | `PortalUser` (Serializable) stored under `portalUser` |
| Output encoding against XSS | `Html.esc` escapes all dynamic HTML content |
| Secure session cookie | `HttpOnly` and `SameSite=Lax` in [application.properties](backend/src/main/resources/application.properties) |

---

## 5. How to Demo & Test

```powershell
cd backend
.\mvnw.cmd test
```

- `BookableEventTest` verifies OOP polymorphism, multi-level inheritance, custom exceptions, thread-safe seat transfers, and `Rankings.topN`.
- `ServletPortalIntegrationTest` boots the embedded server on H2 (`dev` profile) and verifies JDBC DAOs, worker-thread reports, batch audit logs, the Servlet Portal, and the REST API.
