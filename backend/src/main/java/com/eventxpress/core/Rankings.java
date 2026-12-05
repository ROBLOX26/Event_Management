package com.eventxpress.core;

import java.util.ArrayList;
import java.util.Collection;
import java.util.Comparator;
import java.util.List;
import java.util.PriorityQueue;

/**
 * Generic collection utilities for top-N analytics without sorting the entire dataset.
 */
public final class Rankings {

    private Rankings() {
    }

    /**
     * Returns up to {@code n} largest elements according to {@code order}, sorted largest-first.
     */
    public static <T> List<T> topN(Collection<? extends T> items, int n, Comparator<? super T> order) {
        if (n <= 0) return List.of();
        PriorityQueue<T> minHeap = new PriorityQueue<>(n + 1, order);
        for (T item : items) {
            minHeap.offer(item);
            if (minHeap.size() > n) minHeap.poll();
        }
        List<T> result = new ArrayList<>(minHeap);
        result.sort(order.reversed());
        return result;
    }
}
