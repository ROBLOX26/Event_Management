package com.eventxpress.jdbc;

import com.eventxpress.exception.DatabaseException;

import java.util.Optional;

/**
 * Generic DAO contract parameterised by domain model type and primary key type.
 *
 * @param <T>  domain type managed by the DAO
 * @param <ID> primary key type
 */
public interface GenericDao<T, ID> {

    Optional<T> findById(ID id) throws DatabaseException;
}
