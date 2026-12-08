-- =============================================================================
-- EventXpress - Online Event Management System (MySQL 8+ Normalized Schema)
-- Tagline: "Plan. Manage. Celebrate."
-- =============================================================================
-- Includes all core and extended tables:
--   roles, users, categories, venues, events, bookings, tickets, payments,
--   reviews, notifications, contact_messages, system_settings, portal_audit_log
-- =============================================================================

CREATE DATABASE IF NOT EXISTS eventxpress_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE eventxpress_db;

-- 1. ROLES
CREATE TABLE IF NOT EXISTS roles (
    id          BIGINT AUTO_INCREMENT PRIMARY KEY,
    name        VARCHAR(30)  NOT NULL UNIQUE,
    description VARCHAR(255) NOT NULL,
    created_at  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 2. USERS
CREATE TABLE IF NOT EXISTS users (
    id                    BIGINT AUTO_INCREMENT PRIMARY KEY,
    full_name             VARCHAR(120) NOT NULL,
    email                 VARCHAR(150) NOT NULL UNIQUE,
    phone                 VARCHAR(20)  NOT NULL,
    password_hash         VARCHAR(255) NOT NULL,
    role                  VARCHAR(20)  NOT NULL DEFAULT 'ATTENDEE',
    role_id               BIGINT       NULL,
    status                VARCHAR(20)  NOT NULL DEFAULT 'ACTIVE',
    organization          VARCHAR(120) NULL,
    failed_login_attempts INT          NOT NULL DEFAULT 0,
    created_at            DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_users_role   FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE SET NULL,
    CONSTRAINT chk_users_role  CHECK (role IN ('ATTENDEE', 'ORGANIZER', 'ADMIN')),
    CONSTRAINT chk_users_stat  CHECK (status IN ('ACTIVE', 'SUSPENDED')),
    CONSTRAINT chk_users_fail  CHECK (failed_login_attempts >= 0)
) ENGINE=InnoDB;

-- 3. CATEGORIES
CREATE TABLE IF NOT EXISTS categories (
    id            BIGINT AUTO_INCREMENT PRIMARY KEY,
    code          VARCHAR(30)  NOT NULL UNIQUE,
    name          VARCHAR(80)  NOT NULL UNIQUE,
    description   VARCHAR(300) NULL,
    pricing_note  VARCHAR(200) NULL,
    active        BOOLEAN      NOT NULL DEFAULT TRUE,
    created_at    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 4. VENUES
CREATE TABLE IF NOT EXISTS venues (
    id           BIGINT AUTO_INCREMENT PRIMARY KEY,
    name         VARCHAR(120) NOT NULL,
    city         VARCHAR(80)  NOT NULL,
    address      VARCHAR(255) NOT NULL,
    max_capacity INT          NOT NULL,
    indoor       BOOLEAN      NOT NULL DEFAULT TRUE,
    amenities    VARCHAR(255) NULL,
    CONSTRAINT chk_venues_cap CHECK (max_capacity > 0)
) ENGINE=InnoDB;

-- 5. EVENTS
CREATE TABLE IF NOT EXISTS events (
    id              BIGINT AUTO_INCREMENT PRIMARY KEY,
    event_code      VARCHAR(30)    NOT NULL UNIQUE,
    title           VARCHAR(160)   NOT NULL,
    description     VARCHAR(1500)  NOT NULL,
    category        VARCHAR(20)    NOT NULL,
    category_id     BIGINT         NULL,
    organizer_id    BIGINT         NOT NULL,
    venue_id        BIGINT         NOT NULL,
    start_time      DATETIME       NOT NULL,
    end_time        DATETIME       NOT NULL,
    total_seats     INT            NOT NULL,
    available_seats INT            NOT NULL,
    ticket_price    DECIMAL(10, 2) NOT NULL,
    status          VARCHAR(20)    NOT NULL DEFAULT 'PUBLISHED',
    featured        BOOLEAN        NOT NULL DEFAULT FALSE,
    created_at      DATETIME       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_events_category  FOREIGN KEY (category_id)  REFERENCES categories(id) ON DELETE SET NULL,
    CONSTRAINT fk_events_organizer FOREIGN KEY (organizer_id) REFERENCES users(id)      ON DELETE RESTRICT,
    CONSTRAINT fk_events_venue     FOREIGN KEY (venue_id)     REFERENCES venues(id)     ON DELETE RESTRICT,
    CONSTRAINT chk_events_seats    CHECK (total_seats > 0 AND available_seats >= 0 AND available_seats <= total_seats),
    CONSTRAINT chk_events_price    CHECK (ticket_price >= 0),
    CONSTRAINT chk_events_dates    CHECK (end_time > start_time),
    CONSTRAINT chk_events_status   CHECK (status IN ('DRAFT', 'PUBLISHED', 'CANCELLED', 'COMPLETED')),
    INDEX idx_events_status_start (status, start_time),
    INDEX idx_events_category     (category)
) ENGINE=InnoDB;

-- 6. BOOKINGS
CREATE TABLE IF NOT EXISTS bookings (
    id                BIGINT AUTO_INCREMENT PRIMARY KEY,
    booking_reference VARCHAR(36)    NOT NULL UNIQUE,
    user_id           BIGINT         NOT NULL,
    event_id          BIGINT         NOT NULL,
    seat_count        INT            NOT NULL,
    unit_price        DECIMAL(10, 2) NOT NULL,
    discount_amount   DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    total_amount      DECIMAL(10, 2) NOT NULL,
    status            VARCHAR(20)    NOT NULL DEFAULT 'CONFIRMED',
    payment_channel   VARCHAR(20)    NOT NULL DEFAULT 'UPI',
    attendee_notes    VARCHAR(255)   NULL,
    created_at        DATETIME       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_bookings_user   FOREIGN KEY (user_id)  REFERENCES users(id)  ON DELETE RESTRICT,
    CONSTRAINT fk_bookings_event  FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE RESTRICT,
    CONSTRAINT chk_bookings_seats CHECK (seat_count > 0),
    CONSTRAINT chk_bookings_amt   CHECK (unit_price >= 0 AND discount_amount >= 0 AND total_amount >= 0),
    CONSTRAINT chk_bookings_stat  CHECK (status IN ('CONFIRMED', 'CANCELLED', 'CHECKED_IN')),
    CONSTRAINT chk_bookings_chan  CHECK (payment_channel IN ('UPI', 'CARD', 'NETBANKING', 'WALLET')),
    INDEX idx_bookings_user  (user_id, created_at),
    INDEX idx_bookings_event (event_id)
) ENGINE=InnoDB;

-- 7. TICKETS (Digital QR Passes)
CREATE TABLE IF NOT EXISTS tickets (
    id            BIGINT AUTO_INCREMENT PRIMARY KEY,
    ticket_code   VARCHAR(40)  NOT NULL UNIQUE,
    qr_payload    VARCHAR(180) NOT NULL UNIQUE,
    booking_id    BIGINT       NOT NULL,
    event_id      BIGINT       NOT NULL,
    user_id       BIGINT       NOT NULL,
    holder_name   VARCHAR(120) NOT NULL,
    seat_number   VARCHAR(20)  NOT NULL,
    status        VARCHAR(20)  NOT NULL DEFAULT 'VALID',
    issued_at     DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    checked_in_at DATETIME     NULL,
    CONSTRAINT fk_tickets_booking FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE,
    CONSTRAINT fk_tickets_event   FOREIGN KEY (event_id)   REFERENCES events(id)   ON DELETE RESTRICT,
    CONSTRAINT fk_tickets_user    FOREIGN KEY (user_id)    REFERENCES users(id)    ON DELETE RESTRICT,
    CONSTRAINT chk_tickets_status CHECK (status IN ('VALID', 'USED', 'CANCELLED')),
    INDEX idx_tickets_booking (booking_id),
    INDEX idx_tickets_user    (user_id)
) ENGINE=InnoDB;

-- 8. PAYMENTS (Sandbox Payment Transactions — never store raw card details)
CREATE TABLE IF NOT EXISTS payments (
    id              BIGINT AUTO_INCREMENT PRIMARY KEY,
    transaction_ref VARCHAR(48)    NOT NULL UNIQUE,
    booking_id      BIGINT         NOT NULL,
    user_id         BIGINT         NOT NULL,
    amount          DECIMAL(10, 2) NOT NULL,
    currency        VARCHAR(10)    NOT NULL DEFAULT 'INR',
    channel         VARCHAR(20)    NOT NULL,
    gateway_mode    VARCHAR(20)    NOT NULL DEFAULT 'SANDBOX',
    masked_account  VARCHAR(60)    NULL,
    status          VARCHAR(20)    NOT NULL DEFAULT 'SUCCESS',
    paid_at         DATETIME       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_payments_booking FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE,
    CONSTRAINT fk_payments_user    FOREIGN KEY (user_id)    REFERENCES users(id)    ON DELETE RESTRICT,
    CONSTRAINT chk_payments_amt    CHECK (amount >= 0),
    CONSTRAINT chk_payments_status CHECK (status IN ('PENDING', 'SUCCESS', 'FAILED', 'REFUNDED')),
    INDEX idx_payments_booking (booking_id),
    INDEX idx_payments_user    (user_id, paid_at)
) ENGINE=InnoDB;

-- 9. REVIEWS
CREATE TABLE IF NOT EXISTS reviews (
    id         BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id    BIGINT       NOT NULL,
    event_id   BIGINT       NOT NULL,
    rating     INT          NOT NULL,
    comment    VARCHAR(800) NOT NULL,
    created_at DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_reviews_user   FOREIGN KEY (user_id)  REFERENCES users(id)  ON DELETE CASCADE,
    CONSTRAINT fk_reviews_event  FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE,
    CONSTRAINT uq_reviews_user_event UNIQUE (user_id, event_id),
    CONSTRAINT chk_reviews_rating CHECK (rating BETWEEN 1 AND 5),
    INDEX idx_reviews_event (event_id, created_at)
) ENGINE=InnoDB;

-- 10. NOTIFICATIONS
CREATE TABLE IF NOT EXISTS notifications (
    id         BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id    BIGINT       NOT NULL,
    title      VARCHAR(140) NOT NULL,
    message    VARCHAR(500) NOT NULL,
    read_flag  BOOLEAN      NOT NULL DEFAULT FALSE,
    created_at DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_notifications_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_notifications_user (user_id, read_flag)
) ENGINE=InnoDB;

-- 11. CONTACT MESSAGES (Website Contact Us Form)
CREATE TABLE IF NOT EXISTS contact_messages (
    id         BIGINT AUTO_INCREMENT PRIMARY KEY,
    full_name  VARCHAR(120)  NOT NULL,
    email      VARCHAR(150)  NOT NULL,
    subject    VARCHAR(160)  NOT NULL,
    message    VARCHAR(1500) NOT NULL,
    status     VARCHAR(20)   NOT NULL DEFAULT 'NEW',
    created_at DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_contact_status CHECK (status IN ('NEW', 'REVIEWED', 'RESOLVED'))
) ENGINE=InnoDB;

-- 12. SYSTEM SETTINGS & AUDIT LOG
CREATE TABLE IF NOT EXISTS system_settings (
    setting_key   VARCHAR(80)  PRIMARY KEY,
    setting_value VARCHAR(255) NOT NULL,
    description   VARCHAR(255) NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS portal_audit_log (
    id         BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id    BIGINT       NULL,
    action     VARCHAR(60)  NOT NULL,
    detail     VARCHAR(300) NOT NULL,
    ip_address VARCHAR(64)  NOT NULL,
    created_at DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_portal_audit_user (user_id, created_at)
) ENGINE=InnoDB;

-- Default Lookup Seed Data (Idempotent)
INSERT IGNORE INTO roles (name, description) VALUES
    ('ATTENDEE', 'Registered event attendee with booking, ticketing and review access'),
    ('ORGANIZER', 'Event organizer with event creation and venue check-in access'),
    ('ADMIN', 'Platform administrator with full user, category, payment and report access');

INSERT IGNORE INTO categories (code, name, description, pricing_note, active) VALUES
    ('CONFERENCE', 'Conference', 'Technical summits, keynotes and enterprise forums', '10% group discount for 4+ seats', TRUE),
    ('WORKSHOP', 'Workshop', 'Hands-on bootcamps and technical certification labs', '10% off (4+ seats) + INR 150/seat lab kit fee', TRUE),
    ('CONCERT', 'Concert', 'Live music arenas, festivals and cultural nights', '5% venue convenience fee', TRUE),
    ('HACKATHON', 'Hackathon', '24-hour team builder sprints and innovation challenges', '20% squad discount for 3+ seats', TRUE);
