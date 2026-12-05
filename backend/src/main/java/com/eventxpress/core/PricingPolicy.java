package com.eventxpress.core;

import java.math.BigDecimal;
import java.math.RoundingMode;

/**
 * Contract for calculating ticket pricing and group discounts across event formats.
 */
public interface PricingPolicy {

    /**
     * Computes the final payable amount for the requested number of seats.
     */
    BigDecimal calculateTotal(int seatCount);

    /**
     * Convenience default method computing the average effective price per seat.
     */
    default BigDecimal effectiveUnitPrice(int seatCount) {
        if (seatCount <= 0) return BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);
        return calculateTotal(seatCount).divide(BigDecimal.valueOf(seatCount), 2, RoundingMode.HALF_UP);
    }
}
