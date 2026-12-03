package com.eventhub.dao;

import com.eventhub.exception.InsufficientTicketsException;
import com.eventhub.model.Registration;
import com.eventhub.util.DBConnection;

import java.math.BigDecimal;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Statement;
import java.time.Instant;
import java.util.UUID;

/**
 * JDBC Data Access Object handling ACID-compliant ticket booking transactions.
 * Uses pessimistic row locking ({@code SELECT ... FOR UPDATE}) to prevent overbooking
 * under concurrent student checkout requests.
 */
public class BookingDAO {

    public static final int MAX_TICKETS_PER_BOOKING = 10;

    /**
     * Pure domain validation helper checked before mutating seat inventory.
     *
     * @param availableTickets remaining seat count locked in the database
     * @param quantity         number of tickets requested
     * @throws InsufficientTicketsException if requested quantity exceeds remaining seats
     * @throws IllegalArgumentException     if requested quantity is out of allowed bounds
     */
    public static void validateBookingRequest(int availableTickets, int quantity)
            throws InsufficientTicketsException {
        if (quantity <= 0) {
            throw new IllegalArgumentException("Ticket quantity must be at least 1.");
        }
        if (quantity > MAX_TICKETS_PER_BOOKING) {
            throw new IllegalArgumentException("Maximum " + MAX_TICKETS_PER_BOOKING + " tickets allowed per booking.");
        }
        if (availableTickets < quantity) {
            throw new InsufficientTicketsException(quantity, availableTickets);
        }
    }

    /**
     * Executes an atomic ACID transaction to book event tickets:
     * 1. Disables auto-commit ({@code conn.setAutoCommit(false)}).
     * 2. Locks the event row with {@code SELECT ... FOR UPDATE}.
     * 3. Validates APPROVED status and available seat inventory.
     * 4. Decrements {@code available_tickets} and inserts a verified {@code registrations} row.
     * 5. Inserts a booking confirmation row into {@code notifications}.
     * 6. Commits transaction on success, or rolls back completely on any exception.
     */
    public Registration bookTicketTransaction(int eventId, int studentId, String tierName, int quantity)
            throws SQLException, InsufficientTicketsException {

        if (quantity <= 0 || quantity > MAX_TICKETS_PER_BOOKING) {
            validateBookingRequest(Integer.MAX_VALUE, quantity);
        }

        String safeTier = (tierName != null && !tierName.isBlank()) ? tierName.trim() : "Standard Campus Pass";
        Connection conn = null;

        try {
            conn = DBConnection.getConnection();
            conn.setAutoCommit(false);

            // Step 1: Lock event row exclusively for this transaction
            String lockSql = "SELECT title, status, available_tickets, price FROM events WHERE id = ? FOR UPDATE";
            String eventTitle;
            String eventStatus;
            int availableTickets;
            BigDecimal unitPrice;

            try (PreparedStatement lockStmt = conn.prepareStatement(lockSql)) {
                lockStmt.setInt(1, eventId);
                try (ResultSet rs = lockStmt.executeQuery()) {
                    if (!rs.next()) {
                        throw new IllegalArgumentException("Event not found for ID: " + eventId);
                    }
                    eventTitle = rs.getString("title");
                    eventStatus = rs.getString("status");
                    availableTickets = rs.getInt("available_tickets");
                    unitPrice = rs.getBigDecimal("price") != null ? rs.getBigDecimal("price") : BigDecimal.ZERO;
                }
            }

            if (!"APPROVED".equalsIgnoreCase(eventStatus)) {
                throw new IllegalStateException("Only ADMIN-approved events are open for student ticket booking.");
            }

            // Step 2: Validate seat availability inside the locked critical section
            validateBookingRequest(availableTickets, quantity);

            // Step 3: Atomically decrement available tickets
            String updateSql = "UPDATE events SET available_tickets = available_tickets - ? WHERE id = ?";
            try (PreparedStatement updateStmt = conn.prepareStatement(updateSql)) {
                updateStmt.setInt(1, quantity);
                updateStmt.setInt(2, eventId);
                int updatedRows = updateStmt.executeUpdate();
                if (updatedRows != 1) {
                    throw new SQLException("Failed to decrement available ticket inventory.");
                }
            }

            // Step 4: Create registration record with simulated verified campus payment status
            BigDecimal totalAmount = unitPrice.multiply(BigDecimal.valueOf(quantity));
            String ticketCode = "GU-EVT" + eventId + "-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
            String paymentStatus = "SIMULATED_VERIFIED";

            String insertRegSql = "INSERT INTO registrations "
                    + "(event_id, student_id, tier_name, quantity, total_amount, ticket_code, payment_status) "
                    + "VALUES (?, ?, ?, ?, ?, ?, ?)";

            int registrationId;
            try (PreparedStatement regStmt = conn.prepareStatement(insertRegSql, Statement.RETURN_GENERATED_KEYS)) {
                regStmt.setInt(1, eventId);
                regStmt.setInt(2, studentId);
                regStmt.setString(3, safeTier);
                regStmt.setInt(4, quantity);
                regStmt.setBigDecimal(5, totalAmount);
                regStmt.setString(6, ticketCode);
                regStmt.setString(7, paymentStatus);
                regStmt.executeUpdate();

                try (ResultSet keys = regStmt.getGeneratedKeys()) {
                    if (!keys.next()) {
                        throw new SQLException("Failed to retrieve generated registration ID.");
                    }
                    registrationId = keys.getInt(1);
                }
            }

            // Step 5: Record confirmation notification inside the same ACID transaction
            String insertNotifSql = "INSERT INTO notifications (user_id, event_title, message, is_read) "
                    + "VALUES (?, ?, ?, FALSE)";
            try (PreparedStatement notifStmt = conn.prepareStatement(insertNotifSql)) {
                notifStmt.setInt(1, studentId);
                notifStmt.setString(2, eventTitle);
                notifStmt.setString(3, "Confirmed " + quantity + "x " + safeTier
                        + " pass (Ticket: " + ticketCode + " — Payment Status: Simulated / Verified).");
                notifStmt.executeUpdate();
            }

            // Step 6: Commit all changes atomically
            conn.commit();

            Registration registration = new Registration();
            registration.setId(registrationId);
            registration.setEventId(eventId);
            registration.setStudentId(studentId);
            registration.setEventTitle(eventTitle);
            registration.setTierName(safeTier);
            registration.setQuantity(quantity);
            registration.setTotalAmount(totalAmount);
            registration.setTicketCode(ticketCode);
            registration.setPaymentStatus(paymentStatus);
            registration.setBookedAt(Instant.now().toString());
            return registration;

        } catch (SQLException | InsufficientTicketsException | RuntimeException ex) {
            if (conn != null) {
                try {
                    conn.rollback();
                } catch (SQLException rollbackEx) {
                    ex.addSuppressed(rollbackEx);
                }
            }
            throw ex;
        } finally {
            if (conn != null) {
                try {
                    conn.setAutoCommit(true);
                } catch (SQLException ignored) {
                    // Best-effort reset before close
                }
                try {
                    conn.close();
                } catch (SQLException ignored) {
                    // Best-effort close
                }
            }
        }
    }
}
