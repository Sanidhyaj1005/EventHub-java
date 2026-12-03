package com.eventhub.model;

import java.time.Instant;

/**
 * Generic API envelope demonstrating Java Generics for standardized JSON responses.
 *
 * @param <T> Payload type returned in the {@code data} field.
 */
public class ApiResponse<T> {
    private final boolean success;
    private final String message;
    private final T data;
    private final String error;
    private final String timestamp;

    public ApiResponse(boolean success, String message, T data, String error) {
        this.success = success;
        this.message = message;
        this.data = data;
        this.error = error;
        this.timestamp = Instant.now().toString();
    }

    public static <T> ApiResponse<T> ok(String message, T data) {
        return new ApiResponse<>(true, message, data, null);
    }

    public static <T> ApiResponse<T> error(String errorMessage) {
        return new ApiResponse<>(false, errorMessage, null, errorMessage);
    }

    public boolean isSuccess() {
        return success;
    }

    public String getMessage() {
        return message;
    }

    public T getData() {
        return data;
    }

    public String getError() {
        return error;
    }

    public String getTimestamp() {
        return timestamp;
    }
}
