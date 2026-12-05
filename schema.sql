-- =============================================================================
-- EventXpress - Online Event Management System (MySQL setup)
-- =============================================================================
-- Tables are created and updated automatically by Hibernate from the entity
-- classes in backend/src/main/java/com/eventxpress/model (spring.jpa.hibernate.ddl-auto=update),
-- and demo data is inserted by DataSeeder on first start with real BCrypt hashes.
-- The JDBC audit log table (portal_audit_log) is created via JDBC DDL in JdbcAuditLogDao.
--
-- The JDBC URL already uses createDatabaseIfNotExist=true, so this script is only
-- needed if your MySQL user can't create databases.

CREATE DATABASE IF NOT EXISTS eventxpress_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
