package com.eventxpress.jdbc;

import java.time.LocalDateTime;

/**
 * Portal activity audit entry persisted in batches via {@link AuditLogDao}.
 */
public record AuditEvent(long userId, String action, String detail, String ipAddress, LocalDateTime createdAt) {
}
