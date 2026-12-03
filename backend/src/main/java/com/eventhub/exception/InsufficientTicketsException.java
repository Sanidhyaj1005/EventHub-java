package com.eventhub.exception;

/**
 * Custom checked business exception thrown when a ticket booking request
 * exceeds the remaining seat inventory for a campus event.
 */
public class InsufficientTicketsException extends Exception {
    private final int requestedQuantity;
    private final int availableTickets;

    public InsufficientTicketsException(String message) {
        super(message);
        this.requestedQuantity = 0;
        this.availableTickets = 0;
    }

    public InsufficientTicketsException(int requestedQuantity, int availableTickets) {
        super("Insufficient tickets available: requested " + requestedQuantity
                + ", but only " + availableTickets + " seat(s) remain.");
        this.requestedQuantity = requestedQuantity;
        this.availableTickets = availableTickets;
    }

    public int getRequestedQuantity() {
        return requestedQuantity;
    }

    public int getAvailableTickets() {
        return availableTickets;
    }
}
