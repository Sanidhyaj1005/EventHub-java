package com.eventhub.exception;

/**
 * Custom checked security exception thrown when an unauthenticated or
 * insufficiently privileged user attempts a restricted action (e.g., Admin approval,
 * Organizer event creation, or self-registering with ADMIN privileges).
 */
public class UnauthorizedAccessException extends Exception {
    private final int httpStatusCode;

    public UnauthorizedAccessException(String message) {
        this(message, 403);
    }

    public UnauthorizedAccessException(String message, int httpStatusCode) {
        super(message);
        this.httpStatusCode = httpStatusCode;
    }

    public int getHttpStatusCode() {
        return httpStatusCode;
    }
}
