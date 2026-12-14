package com.progescode.common;

import java.time.Instant;
import java.util.Map;

/** Uniform JSON error body returned by every endpoint. */
public record ApiError(Instant timestamp, int status, String message, Map<String, String> fieldErrors) {

    public static ApiError of(int status, String message) {
        return new ApiError(Instant.now(), status, message, Map.of());
    }
}
