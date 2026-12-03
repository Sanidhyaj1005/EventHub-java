package com.eventhub.servlet;

import com.eventhub.dao.BookingDAO;
import com.eventhub.exception.InsufficientTicketsException;
import com.eventhub.exception.UnauthorizedAccessException;
import com.eventhub.model.ApiResponse;
import com.eventhub.model.Registration;
import com.google.gson.Gson;
import com.google.gson.JsonObject;
import com.google.gson.JsonParseException;
import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;

import java.io.BufferedReader;
import java.io.IOException;
import java.sql.SQLException;

/**
 * Ticket booking endpoint:
 * - POST /api/tickets/book -> books tickets for the logged-in user via ACID transaction
 *   in {@link BookingDAO#bookTicketTransaction(int, int, String, int)}.
 */
@WebServlet("/api/tickets/book")
public class BookingServlet extends HttpServlet {

    private final BookingDAO bookingDAO = new BookingDAO();
    private final Gson gson = new Gson();

    @Override
    protected void doPost(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        resp.setContentType("application/json;charset=UTF-8");
        try {
            HttpSession session = req.getSession(false);
            if (session == null || session.getAttribute("userId") == null) {
                throw new UnauthorizedAccessException(
                        "You must be signed in to book campus event tickets.",
                        HttpServletResponse.SC_UNAUTHORIZED
                );
            }

            // Always derive studentId from the server-side HttpSession (never trust client-supplied userId)
            int studentId = (Integer) session.getAttribute("userId");

            JsonObject body = readJsonBody(req);
            int eventId = parsePositiveInt(body, "eventId");
            int quantity = parsePositiveInt(body, "quantity");
            String tierName = getString(body, "tierName");

            Registration registration = bookingDAO.bookTicketTransaction(eventId, studentId, tierName, quantity);

            ApiResponse<Registration> envelope = ApiResponse.ok(
                    "Ticket booked successfully (Payment Status: Simulated / Verified)",
                    registration
            );
            JsonObject responseJson = gson.toJsonTree(envelope).getAsJsonObject();
            responseJson.addProperty("orderId", "ORD-" + registration.getId());
            responseJson.addProperty("ticketCode", registration.getTicketCode());
            responseJson.addProperty("paymentStatus", registration.getPaymentStatus());
            responseJson.add("order", gson.toJsonTree(registration));

            resp.setStatus(HttpServletResponse.SC_CREATED);
            resp.getWriter().write(gson.toJson(responseJson));

        } catch (UnauthorizedAccessException e) {
            writeError(resp, e.getHttpStatusCode(), e.getMessage());
        } catch (InsufficientTicketsException e) {
            writeError(resp, HttpServletResponse.SC_CONFLICT, e.getMessage());
        } catch (IllegalArgumentException | IllegalStateException | JsonParseException e) {
            writeError(resp, HttpServletResponse.SC_BAD_REQUEST, e.getMessage());
        } catch (SQLException e) {
            writeError(resp, HttpServletResponse.SC_INTERNAL_SERVER_ERROR, "Database error during ticket booking.");
        }
    }

    private int parsePositiveInt(JsonObject body, String key) {
        if (body == null || !body.has(key) || body.get(key).isJsonNull()) {
            throw new IllegalArgumentException(key + " is required.");
        }
        try {
            int val = Integer.parseInt(body.get(key).getAsString().trim());
            if (val <= 0) {
                throw new IllegalArgumentException(key + " must be greater than zero.");
            }
            return val;
        } catch (NumberFormatException ex) {
            throw new IllegalArgumentException(key + " must be a valid integer.");
        }
    }

    private JsonObject readJsonBody(HttpServletRequest req) throws IOException {
        StringBuilder sb = new StringBuilder();
        try (BufferedReader reader = req.getReader()) {
            String line;
            while ((line = reader.readLine()) != null) {
                sb.append(line);
            }
        }
        if (sb.isEmpty()) {
            return new JsonObject();
        }
        return gson.fromJson(sb.toString(), JsonObject.class);
    }

    private String getString(JsonObject obj, String key) {
        if (obj == null || !obj.has(key) || obj.get(key).isJsonNull()) {
            return null;
        }
        String value = obj.get(key).getAsString();
        return value != null && !value.isBlank() ? value.trim() : null;
    }

    private void writeError(HttpServletResponse resp, int statusCode, String message) throws IOException {
        resp.setStatus(statusCode);
        resp.getWriter().write(gson.toJson(ApiResponse.error(message)));
    }
}
