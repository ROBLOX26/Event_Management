# EventXpress — Online Event Management System

> **Tagline:** *Plan. Manage. Celebrate.*

A full-stack online event management and ticketing platform written in Java. Attendees can discover conferences, hands-on workshops, concerts, and hackathons, reserve seats with format-specific pricing and group discounts, pay via sandbox channels, generate scannable QR digital tickets, submit event reviews, and view analytics; organizers and admins get a management console and a native Java Android app to create events, manage categories & payments, export CSV reports, and scan QR passes at venue entry. The backend is Java 17 + Spring Boot with pessimistic seat-locking transactions, a Ventixe-styled Servlet Portal built on raw JDBC, a React + TypeScript website, an HTML5/CSS3/JS dashboard (`events-dashboard/`), and a Java Android mobile application (`android/`).

> **For evaluators:** [RUBRIC.md](RUBRIC.md) maps   every marking criterion from the *Java Programming — Project Submission Guidelines* (OOP, exceptions, collections, multithreading, JDBC, Servlets) to the exact classes that implement it.

## Contents

1. [Features](#features)
2. [Technology stack](#technology-stack)
3. [Requirements](#requirements)
4. [Project structure](#project-structure)
5. [Setup](#setup)
6. [Running the project](#running-the-project)
7. [Running the tests](#running-the-tests)
8. [Configuration](#configuration)
9. [Architecture](#architecture)
10. [Coding standards](#coding-standards)
11. [Troubleshooting](#troubleshooting)

## Features

**Attendees**
- Sign up online or sign in with email and password (JWT-secured React app or session-secured Servlet Portal)
- Attendee dashboard with active bookings, total tickets, category spending chart, and featured events
- Browse and search published events across 4 formats: **Conference**, **Workshop**, **Concert**, and **Hackathon**
- Polymorphic format pricing:
  - Conferences: 10% group discount for 4+ seats
  - Workshops: inherits conference group discount + ₹150/seat lab kit & certificate fee
  - Concerts: 5% venue convenience fee
  - Hackathons: 20% squad discount for 3+ seats
- Atomic seat booking with pessimistic row locking, payment channel selection (`UPI`, `CARD`, `NETBANKING`, `WALLET`), and self-service cancellation that restores seats
- Notifications and profile management

**Organizers & Administrators**
- Overview console with total revenue, confirmed seats, revenue by payment channel, and seats sold by category
- Create and publish events against registered venues (with capacity validation) or cancel/republish existing events
- Venue check-in console (`CONFIRMED` → `CHECKED_IN`) and user status moderation (`ACTIVE` / `SUSPENDED`)

**Servlet Portal (`/portal/*`)**
- Built with plain `HttpServlet`s, a `Filter`, a `ServletContextListener` / `HttpSessionListener`, and `HttpSession` login
- Published events catalog (`EventsServlet`), user-scoped event bookings (`BookingsServlet`), 30-day report computed concurrently on worker threads (`ReportServlet`), and a batch-persisted JDBC activity log (`ActivityServlet`)

## Technology stack

| Layer | Technology |
|---|---|
| Language | Java 17 |
| Backend framework | Spring Boot 3.3 (embedded Tomcat), Spring MVC, Spring Security |
| Web | Jakarta Servlet API (`HttpServlet`, `Filter`, `ServletContextListener`, `HttpSessionListener`) |
| Data access | JDBC (`PreparedStatement`, `Statement`, batches, manual transactions), Spring Data JPA / Hibernate |
| Database | MySQL 8 (default), H2 in-memory (`dev` profile) |
| Security | JWT (`jjwt` 0.12), BCrypt, role-based access (`ATTENDEE`, `ORGANIZER`, `ADMIN`) |
| Frontend | React 19, TypeScript, Vite, Tailwind CSS 4, Recharts, Lucide Icons |
| Build & test | Maven (wrapper included), JUnit 5, AssertJ, Spring Boot Test |

## Requirements

| Software | Version | Needed for |
|---|---|---|
| JDK | 17 or newer | Backend (required) |
| Node.js | 20 or newer (with npm) | React frontend (optional) |
| MySQL | 8.x | Only if you don't use the in-memory `dev` database |

Maven does **not** need to be installed: the project includes the Maven wrapper (`mvnw` / `mvnw.cmd`).

## Project structure

```text
EventXpress/
├── README.md                 This file
├── RUBRIC.md                 Marking rubric → class mapping
├── schema.sql                Optional MySQL database creation script
├── start-eventxpress.bat     1-click Windows launcher (backend + frontend + browser)
├── backend/                  Java / Spring Boot application
│   ├── pom.xml               Maven build file
│   ├── mvnw, mvnw.cmd        Maven wrapper scripts
│   └── src/
│       ├── main/java/com/eventxpress/
│       │   ├── EventXpressApplication.java   Entry point
│       │   ├── core/          Plain-Java OOP model: BookableEvent hierarchy, PricingPolicy, Rankings
│       │   ├── jdbc/          DBConnection, GenericDao, EventDao, BookingDao, AuditLogDao + JDBC impls
│       │   ├── web/           Servlet portal: servlets, auth filter, lifecycle listener, config
│       │   ├── controller/    REST controllers (/api/auth, /api/events, /api/bookings, /api/admin)
│       │   ├── service/       Business logic: bookings, events, admin, worker-thread reports, audit log
│       │   ├── model/         JPA entities (User, Venue, Event, Booking, Notification, SystemSetting)
│       │   ├── repository/    Spring Data JPA repositories
│       │   ├── dto/           Request and response records
│       │   ├── exception/     Custom checked exceptions and GlobalExceptionHandler
│       │   ├── security/      JWT service and JwtAuthFilter
│       │   └── config/        SecurityConfig and DataSeeder
│       ├── main/resources/
│       │   ├── application.properties      Default (MySQL) configuration
│       │   └── application-dev.properties  Demo profile (in-memory H2)
│       └── test/java/com/eventxpress/      Unit and end-to-end tests
└── frontend/                 React + TypeScript single-page app
    ├── package.json
    ├── vite.config.ts        Dev server; proxies /api to backend on port 8080
    └── src/
        ├── pages/            Attendee pages; pages/admin/ for the organizer/admin console
        ├── components/       Shared layout
        ├── providers/        Auth and Toast providers
        └── lib/              API client, types, and pricing/formatting helpers
```

## Setup

### 1. Choose a database

**Option A — No setup (recommended for a demo).** Run with the `dev` profile. It uses an in-memory H2 database and loads demo users, venues, events, and bookings on every start.

**Option B — MySQL.** Install MySQL 8 and start it on `localhost:3306`. The app creates `eventxpress_db` and all tables automatically on first start, or you can run [schema.sql](schema.sql) once. Override credentials if not `root` / `root`:

```powershell
$env:DB_USERNAME="your_user"
$env:DB_PASSWORD="your_password"
```

### 2. Install frontend dependencies (optional)

```bash
cd frontend
npm install
```

## Running the project

### Quick 1-Click Launch (Windows)

Double-click [`start-eventxpress.bat`](start-eventxpress.bat) in the project root to launch the backend (`dev` H2 profile on port 8080), the React dev server (port 5173), and open both portals in your browser.

### Manual Launch

#### Backend (port 8080)

From the `backend` folder:

```powershell
# Demo database (H2), Windows PowerShell
.\mvnw.cmd spring-boot:run "-Dspring-boot.run.profiles=dev"

# MySQL instead: leave out the profile
.\mvnw.cmd spring-boot:run
```

#### Servlet portal

With the backend running, open **http://localhost:8080/portal/login**.

#### React frontend (port 5173)

```bash
cd frontend
npm run dev
```

Open **http://localhost:5173**.

### Demo accounts

Created automatically on first start:

| Role | Email | Password | Access |
|---|---|---|---|
| Attendee | `aarav.s@example.com` | `Attendee@123` | React App + Servlet Portal |
| Attendee | `priya.v@example.com` | `Attendee@123` | React App + Servlet Portal |
| Attendee (Suspended) | `rohan.m@example.com` | `Attendee@123` | Blocked (test admin unlock) |
| Organizer | `organizer@eventxpress.com` | `Organizer@123` | React App + Organizer Console |
| Admin | `admin@eventxpress.com` | `Admin@123` | React App + Full Admin Console |

## Running the tests

From the `backend` folder:

```powershell
.\mvnw.cmd test
```

| Test class | Type | What it checks |
|---|---|---|
| `BookableEventTest` | Unit | Polymorphic pricing, multi-level inheritance, custom exceptions, 8-thread capacity-transfer stress test, generic `Rankings.topN` |
| `ServletPortalIntegrationTest` | End-to-end | Starts real server on H2; verifies JDBC DAOs, worker-thread reports, batch audit log, Servlet Portal session & error flows, and REST booking roundtrip |
| `Phase4ApiIntegrationTest` | End-to-end | Verifies Android-compatible `AuthResponse`, QR ticket generation, sandbox payments, staff QR scan (`POST /api/checkin/scan`) & duplicate prevention, categories, reviews, contact form, and CSV reports |

## Configuration

| Variable | Default | Purpose |
|---|---|---|
| `DB_USERNAME` / `DB_PASSWORD` | `root` / `root` | MySQL credentials |
| `JWT_SECRET` | development-only value | Base64 HMAC key (256+ bits) |
| `JWT_EXPIRATION_MINUTES` | `60` | JWT validity duration |
| `CORS_ORIGINS` | `http://localhost:5173` | Allowed frontend origins |

## Architecture

```mermaid
flowchart LR
    B[Browser] --> P["Servlet portal<br/>/portal/*"]
    B --> R["React app"] --> A["REST API<br/>/api/*"]
    P --> D["DAO layer (JDBC)"]
    A --> S["Services + JPA"]
    D --> DB[(MySQL / H2)]
    S --> DB
```

- **Two entry points, one database.** The servlet portal uses plain `HttpServlet`s and raw JDBC; the REST API serves the React app through Spring MVC and JPA.
- **No overselling under concurrency.** `BookingService` acquires a pessimistic write lock (`findByIdForUpdate`) on the `Event` row before deducting seats, while `BookableEvent.transferCapacityTo` acquires object monitors in `eventCode` order to prevent deadlocks.
- **User-scoped access.** REST bookings and JDBC queries (`findByIdForUser`, `findByEventForUser`) enforce ownership checks.

## Coding standards

- **Layered and modular.** Controllers and servlets handle HTTP; business logic lives in `service/` and `core/`; SQL lives in `jdbc/` and `repository/`.
- **Programming to interfaces.** `PricingPolicy`, `GenericDao<T, ID>`, `EventDao`, `BookingDao`, `AuditLogDao`.
- **Constructor injection** across all Spring components and servlets.
- **Checked exceptions & JSON errors.** Core/JDBC operations throw `EventXpressException` subclasses; REST endpoints throw `ApiException`, formatted uniformly by `GlobalExceptionHandler`.
- **Money as `BigDecimal`** with two decimal places (`RoundingMode.HALF_UP`).
- **Try-with-resources & `PreparedStatement`** throughout the JDBC layer.

## Troubleshooting

| Problem | Fix |
|---|---|
| `Port 8080 was already in use` | Stop the other process on port 8080. |
| `Communications link failure` | MySQL isn't running. Start MySQL or run with `-Dspring-boot.run.profiles=dev`. |
| `JAVA_HOME is not set` | Install JDK 17+ and set `JAVA_HOME`. |
| React app shows network errors | Ensure the Spring Boot backend is running on port 8080 before `npm run dev`. |
