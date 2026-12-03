package com.eventhub.servlet;

import com.eventhub.dao.EventDAO;
import com.eventhub.dao.NotificationDAO;
import com.eventhub.exception.UnauthorizedAccessException;
import com.eventhub.model.ApiResponse;
import com.eventhub.model.Event;
import com.eventhub.model.User;
import com.google.gson.Gson;
import com.google.gson.JsonArray;
import com.google.gson.JsonObject;
import com.google.gson.JsonParseException;
import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;

import java.io.BufferedReader;
import java.io.IOException;
import java.math.BigDecimal;
import java.sql.SQLException;
import java.time.LocalDate;
import java.time.format.DateTimeParseException;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * Servlet managing campus events:
 * - GET  /api/events -> lists all campus events from MySQL
 * - POST /api/events -> creates a new event (enforcing ORGANIZER role in HttpSession, forced PENDING status)
 */
@WebServlet("/api/events")
public class EventServlet extends HttpServlet {

    private final EventDAO eventDAO = new EventDAO();
    private final NotificationDAO notificationDAO = new NotificationDAO();
    private final Gson gson = new Gson();

    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        resp.setContentType("application/json;charset=UTF-8");
        try {
            List<Event> events = eventDAO.findAll();
            List<Map<String, Object>> serializedEvents = new ArrayList<>();
            for (Event event : events) {
                serializedEvents.add(toFrontendEventMap(event));
            }

            ApiResponse<List<Event>> envelope = ApiResponse.ok("Events retrieved successfully", events);
            JsonObject responseJson = gson.toJsonTree(envelope).getAsJsonObject();
            responseJson.add("events", gson.toJsonTree(serializedEvents));

            resp.setStatus(HttpServletResponse.SC_OK);
            resp.getWriter().write(gson.toJson(responseJson));
        } catch (SQLException e) {
            writeError(resp, HttpServletResponse.SC_INTERNAL_SERVER_ERROR, "Failed to retrieve events from database.");
        }
    }

    @Override
    protected void doPost(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        resp.setContentType("application/json;charset=UTF-8");
        try {
            HttpSession session = req.getSession(false);
            if (session == null || session.getAttribute("userId") == null) {
                throw new UnauthorizedAccessException("Authentication required to create an event.",
                        HttpServletResponse.SC_UNAUTHORIZED);
            }

            String sessionRole = String.valueOf(session.getAttribute("userRole"));
            Object sessionUserObj = session.getAttribute("currentUser");
            boolean isOrganizer = "ORGANIZER".equalsIgnoreCase(sessionRole)
                    && (!(sessionUserObj instanceof User) || ((User) sessionUserObj).canCreateEvents());

            if (!isOrganizer) {
                throw new UnauthorizedAccessException(
                        "Only authenticated Organizers may submit new campus events.",
                        HttpServletResponse.SC_FORBIDDEN
                );
            }

            int organizerId = (Integer) session.getAttribute("userId");
            JsonObject body = readJsonBody(req);

            String title = getString(body, "title");
            String description = getString(body, "description");
            String category = getString(body, "category");
            String clubName = getString(body, "clubName");
            String eventDate = getString(body, "eventDate");
            if (eventDate == null) {
                eventDate = getString(body, "date");
            }
            String startTime = getString(body, "startTime");
            if (startTime == null) {
                startTime = getString(body, "time");
            }
            String venueName = getString(body, "venueName");
            if (venueName == null) {
                venueName = getString(body, "venue");
            }
            String fullAddress = getString(body, "fullAddress");
            if (fullAddress == null) {
                fullAddress = getString(body, "address");
            }

            if (title == null || title.length() < 3) {
                throw new IllegalArgumentException("Event title must be at least 3 characters.");
            }
            if (description == null || description.length() < 10) {
                throw new IllegalArgumentException("Event description must be at least 10 characters.");
            }
            if (eventDate == null) {
                throw new IllegalArgumentException("Event date (YYYY-MM-DD) is required.");
            }
            try {
                LocalDate.parse(eventDate);
            } catch (DateTimeParseException ex) {
                throw new IllegalArgumentException("Event date must use ISO format YYYY-MM-DD.");
            }
            if (venueName == null) {
                throw new IllegalArgumentException("Event venue name is required.");
            }

            // Optional verification metadata nested under "verification" or flat fields
            String facultyCoordinator = getString(body, "facultyCoordinator");
            String nocReferenceId = getString(body, "nocReferenceId");
            if (body.has("verification") && body.get("verification").isJsonObject()) {
                JsonObject verification = body.getAsJsonObject("verification");
                if (facultyCoordinator == null) {
                    facultyCoordinator = getString(verification, "facultyCoordinatorName");
                }
                if (nocReferenceId == null) {
                    nocReferenceId = getString(verification, "nocReferenceId");
                }
            }

            // Determine ticket capacity and price from either flat fields or ticketTiers[]
            int totalTickets = getInt(body, "totalTickets", getInt(body, "capacity", 0));
            BigDecimal price = getBigDecimal(body, "price", null);

            if (body.has("ticketTiers") && body.get("ticketTiers").isJsonArray()) {
                JsonArray tiers = body.getAsJsonArray("ticketTiers");
                int tierQtySum = 0;
                BigDecimal lowestPrice = null;
                for (int i = 0; i < tiers.size(); i++) {
                    if (!tiers.get(i).isJsonObject()) {
                        continue;
                    }
                    JsonObject tier = tiers.get(i).getAsJsonObject();
                    tierQtySum += Math.max(0, getInt(tier, "quantity", 0));
                    BigDecimal tierPrice = getBigDecimal(tier, "price", BigDecimal.ZERO);
                    if (lowestPrice == null || tierPrice.compareTo(lowestPrice) < 0) {
                        lowestPrice = tierPrice;
                    }
                }
                if (totalTickets <= 0) {
                    totalTickets = tierQtySum;
                }
                if (price == null && lowestPrice != null) {
                    price = lowestPrice;
                }
            }

            if (totalTickets <= 0) {
                totalTickets = 100;
            }
            if (price == null) {
                price = BigDecimal.ZERO;
            }
            if (price.compareTo(BigDecimal.ZERO) < 0) {
                throw new IllegalArgumentException("Ticket price cannot be negative.");
            }

            Event newEvent = new Event();
            newEvent.setTitle(title);
            newEvent.setDescription(description);
            newEvent.setCategory(category != null ? category : "Campus Activity");
            newEvent.setClubName(clubName != null ? clubName : "Galgotias Student Council");
            newEvent.setEventDate(eventDate);
            newEvent.setStartTime(startTime != null ? startTime : "10:00 AM");
            newEvent.setVenueName(venueName);
            newEvent.setFullAddress(fullAddress != null ? fullAddress
                    : "Plot No. 2, Sector 17-A, Yamuna Expressway, Greater Noida, UP 203201");
            newEvent.setFacultyCoordinator(facultyCoordinator);
            newEvent.setNocReferenceId(nocReferenceId);
            newEvent.setTotalTickets(totalTickets);
            newEvent.setAvailableTickets(totalTickets);
            newEvent.setPrice(price);
            newEvent.setStatus("PENDING");
            newEvent.setOrganizerId(organizerId);

            Event savedEvent = eventDAO.createEvent(newEvent);

            // Notify Admin queue of pending event verification
            try {
                notificationDAO.createNotification(
                        1,
                        savedEvent.getTitle(),
                        "New event submitted by " + savedEvent.getClubName() + " is awaiting Admin approval."
                );
            } catch (SQLException ignored) {
                // Non-fatal notification insert
            }

            ApiResponse<Event> envelope = ApiResponse.ok("Event submitted for Admin approval", savedEvent);
            JsonObject responseJson = gson.toJsonTree(envelope).getAsJsonObject();
            responseJson.add("event", gson.toJsonTree(toFrontendEventMap(savedEvent)));

            resp.setStatus(HttpServletResponse.SC_CREATED);
            resp.getWriter().write(gson.toJson(responseJson));

        } catch (UnauthorizedAccessException e) {
            writeError(resp, e.getHttpStatusCode(), e.getMessage());
        } catch (IllegalArgumentException | JsonParseException e) {
            writeError(resp, HttpServletResponse.SC_BAD_REQUEST, e.getMessage());
        } catch (SQLException e) {
            writeError(resp, HttpServletResponse.SC_INTERNAL_SERVER_ERROR, "Database error while creating event.");
        }
    }

    private Map<String, Object> toFrontendEventMap(Event e) {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("id", String.valueOf(e.getId()));
        map.put("title", e.getTitle());
        map.put("description", e.getDescription());
        map.put("category", e.getCategory());
        map.put("clubName", e.getClubName());
        map.put("date", e.getEventDate());
        map.put("eventDate", e.getEventDate());
        map.put("time", e.getStartTime());
        map.put("startTime", e.getStartTime());
        map.put("venue", e.getVenueName());
        map.put("venueName", e.getVenueName());
        map.put("address", e.getFullAddress());
        map.put("fullAddress", e.getFullAddress());
        map.put("capacity", e.getTotalTickets());
        map.put("totalTickets", e.getTotalTickets());
        map.put("availableTickets", e.getAvailableTickets());
        map.put("price", e.getPrice());
        map.put("status", toFrontendStatus(e.getStatus()));
        map.put("rejectionReason", e.getRejectionReason());
        map.put("organizerId", String.valueOf(e.getOrganizerId()));
        map.put("organizerName", e.getOrganizerName());
        map.put("organizerEmail", e.getOrganizerEmail());
        map.put("createdAt", e.getCreatedAt());

        int sold = Math.max(0, e.getTotalTickets() - e.getAvailableTickets());
        Map<String, Object> defaultTier = new LinkedHashMap<>();
        defaultTier.put("id", "tier-" + e.getId());
        defaultTier.put("eventId", String.valueOf(e.getId()));
        defaultTier.put("name", e.getPrice().compareTo(BigDecimal.ZERO) == 0 ? "Free Campus Pass" : "Standard Campus Pass");
        defaultTier.put("price", e.getPrice());
        defaultTier.put("quantity", e.getTotalTickets());
        defaultTier.put("sold", sold);
        defaultTier.put("description", "Official EventHub verified campus entry ticket");
        map.put("ticketTiers", List.of(defaultTier));

        return map;
    }

    private String toFrontendStatus(String dbStatus) {
        if ("APPROVED".equalsIgnoreCase(dbStatus)) {
            return "Approved";
        }
        if ("REJECTED".equalsIgnoreCase(dbStatus)) {
            return "Rejected";
        }
        return "Pending";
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

    private int getInt(JsonObject obj, String key, int defaultValue) {
        if (obj == null || !obj.has(key) || obj.get(key).isJsonNull()) {
            return defaultValue;
        }
        try {
            return obj.get(key).getAsInt();
        } catch (RuntimeException e) {
            return defaultValue;
        }
    }

    private BigDecimal getBigDecimal(JsonObject obj, String key, BigDecimal defaultValue) {
        if (obj == null || !obj.has(key) || obj.get(key).isJsonNull()) {
            return defaultValue;
        }
        try {
            return obj.get(key).getAsBigDecimal();
        } catch (RuntimeException e) {
            return defaultValue;
        }
    }

    private void writeError(HttpServletResponse resp, int statusCode, String message) throws IOException {
        resp.setStatus(statusCode);
        resp.getWriter().write(gson.toJson(ApiResponse.error(message)));
    }
}
