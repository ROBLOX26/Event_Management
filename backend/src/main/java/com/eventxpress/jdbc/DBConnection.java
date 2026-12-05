package com.eventxpress.jdbc;

import com.eventxpress.exception.DatabaseException;
import org.springframework.stereotype.Component;

import javax.sql.DataSource;
import java.sql.Connection;
import java.sql.SQLException;

/**
 * Single entry point for raw JDBC connections backed by the application's pooled {@link DataSource}.
 * Callers must close each connection using try-with-resources.
 */
@Component
public class DBConnection {

    private final DataSource dataSource;

    public DBConnection(DataSource dataSource) {
        this.dataSource = dataSource;
    }

    public Connection getConnection() throws DatabaseException {
        try {
            return dataSource.getConnection();
        } catch (SQLException e) {
            throw new DatabaseException("Could not connect to the EventXpress database", e);
        }
    }
}
