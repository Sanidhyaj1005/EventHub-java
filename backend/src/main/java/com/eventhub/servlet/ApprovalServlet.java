package com.eventhub.servlet;

import com.eventhub.dao.EventDAO;
import com.eventhub.dao.NotificationDAO;
import com.eventhub.exception.UnauthorizedAccessException;
import com.eventhub.model.ApiResponse;
import com.eventhub.model.Event;
import com.eventhub.model.User;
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
import java.util.LinkedHashMap;
import java.util.Map;

/**
 * Admin-only verification endpoint:
 * - POST /api/admin/approve -> approves or rejects a submitted event with an optional rejection reason.
 * Enforces ADMIN role via {@code HttpSession} and polymorphic {@link User#canApproveEvents()}.
 */
@WebServlet("/api/admin/approve")
public class ApprovalServlet extends HttpServlet {

    private final EventDAO eventDAO = new EventDAO();
    private final NotificationDAO notificationDAO = new NotificationDAO();
    private final Gson gson = new Gson();

    @Override
    protected void doPost(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        resp.setContentType("application/json;charset=UTF-8");
        try {
            HttpSession session = req.getSession(false);
            if (session == null || session.getAttribute("userId") == null) {
                throw new UnauthorizedAccessException("Admin sign-in is required.", HttpServletResponse.SC_UNAUTHORIZED);
            }

            String sessionRole = String.valueOf(session.getAttribute("userRole"));
            Object sessionUserObj = session.getAttribute("currentUser");
            boolean canApprove = "ADMIN".equalsIgnoreCase(sessionRole)
                    && (!(sessionUserObj instanceof User) || ((User) sessionUserObj).canApproveEvents());

            if (!canApprove) {
                throw new UnauthorizedAccessException(
                        "Access denied: Only ADMIN users can approve or reject campus events.",
                        HttpServletResponse.SC_FORBIDDEN
                );
            }

            JsonObject body = readJsonBody(req);
            int eventId = parseEventId(body);
            String rawStatus = getString(body, "status");
            String rejectionReason = getString(body, "rejectionReason");

            if (rawStatus == null || (!"APPROVED".equalsIgnoreCase(rawStatus) && !"REJECTED".equalsIgnoreCase(rawStatus))) {
                throw new IllegalArgumentException("Status must be either 'APPROVED' or 'REJECTED'.");
            }
            String normalizedStatus = rawStatus.toUpperCase();

            if ("REJECTED".equals(normalizedStatus) && (rejectionReason == null || rejectionReason.isBlank())) {
                rejectionReason = "Event did not meet campus verification requirements.";
            }

            Event existing = eventDAO.findById(eventId);
            if (existing == null) {
                writeError(resp, HttpServletResponse.SC_NOT_FOUND, "Event not found for ID: " + eventId);
                return;
            }

            boolean updated = eventDAO.updateApprovalStatus(eventId, normalizedStatus, rejectionReason);
            if (!updated) {
                writeError(resp, HttpServletResponse.SC_INTERNAL_SERVER_ERROR, "Could not update event status.");
                return;
            }

            // Notify the event organizer about the Admin decision
            try {
                String notifMsg = "APPROVED".equals(normalizedStatus)
                        ? "Your event \"" + existing.getTitle() + "\" has been APPROVED and published to students."
                        : "Your event \"" + existing.getTitle() + "\" was REJECTED. Reason: " + rejectionReason;
                notificationDAO.createNotification(existing.getOrganizerId(), existing.getTitle(), notifMsg);
            } catch (SQLException ignored) {
                // Non-fatal notification failure
            }

            Map<String, Object> result = new LinkedHashMap<>();
            result.put("eventId", String.valueOf(eventId));
            result.put("status", "APPROVED".equals(normalizedStatus) ? "Approved" : "Rejected");
            if ("REJECTED".equals(normalizedStatus)) {
                result.put("rejectionReason", rejectionReason);
            }

            ApiResponse<Map<String, Object>> envelope = ApiResponse.ok(
                    "Event status updated to " + normalizedStatus,
                    result
            );
            JsonObject responseJson = gson.toJsonTree(envelope).getAsJsonObject();
            responseJson.addProperty("eventId", String.valueOf(eventId));
            responseJson.addProperty("status", "APPROVED".equals(normalizedStatus) ? "Approved" : "Rejected");

            resp.setStatus(HttpServletResponse.SC_OK);
            resp.getWriter().write(gson.toJson(responseJson));

        } catch (UnauthorizedAccessException e) {
            writeError(resp, e.getHttpStatusCode(), e.getMessage());
        } catch (IllegalArgumentException | JsonParseException e) {
            writeError(resp, HttpServletResponse.SC_BAD_REQUEST, e.getMessage());
        } catch (SQLException e) {
            writeError(resp, HttpServletResponse.SC_INTERNAL_SERVER_ERROR, "Database error while reviewing event.");
        }
    }

    private int parseEventId(JsonObject body) {
        if (body == null || !body.has("eventId") || body.get("eventId").isJsonNull()) {
            throw new IllegalArgumentException("Valid numeric eventId is required.");
        }
        try {
            String raw = body.get("eventId").getAsString().trim();
            int id = Integer.parseInt(raw);
            if (id <= 0) {
                throw new IllegalArgumentException("eventId must be a positive integer.");
            }
            return id;
        } catch (NumberFormatException ex) {
            throw new IllegalArgumentException("eventId must be a valid integer.");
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
