package com.eventxpress.jdbc;

import com.eventxpress.exception.DatabaseException;

import java.util.List;

/**
 * JDBC DAO for portal audit events (table DDL, batched inserts, recent activity lookups).
 */
public interface AuditLogDao {

    void createTableIfMissing() throws DatabaseException;

    void insertAll(List<AuditEvent> events) throws DatabaseException;

    List<AuditEvent> findRecentByUser(long userId, int limit) throws DatabaseException;
}
