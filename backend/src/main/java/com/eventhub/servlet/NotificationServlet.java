package com.eventhub.servlet;

import com.eventhub.dao.NotificationDAO;
import com.eventhub.model.ApiResponse;
import com.eventhub.model.Notification;
import com.google.gson.Gson;
import com.google.gson.JsonObject;
import jakarta.servlet.annotation.WebServlet;
import jakarta.servlet.http.HttpServlet;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;

import java.io.IOException;
import java.sql.SQLException;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * Notification feed endpoint:
 * - GET /api/notifications -> returns notifications scoped to the active HttpSession user
 *   (plus campus-wide broadcasts), or public campus broadcasts when not signed in.
 */
@WebServlet("/api/notifications")
public class NotificationServlet extends HttpServlet {

    private final NotificationDAO notificationDAO = new NotificationDAO();
    private final Gson gson = new Gson();

    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        resp.setContentType("application/json;charset=UTF-8");
        try {
            HttpSession session = req.getSession(false);
            Integer userId = (session != null && session.getAttribute("userId") instanceof Integer)
                    ? (Integer) session.getAttribute("userId")
                    : null;

            List<Notification> notifications = notificationDAO.findByUserId(userId);
            List<Map<String, Object>> serialized = new ArrayList<>();
            for (Notification n : notifications) {
                Map<String, Object> item = new LinkedHashMap<>();
                item.put("id", "notif-" + n.getId());
                item.put("userId", n.getUserId() != null ? String.valueOf(n.getUserId()) : "all");
                item.put("title", n.getEventTitle());
                item.put("eventTitle", n.getEventTitle());
                item.put("message", n.getMessage());
                item.put("type", "event");
                item.put("read", n.isRead());
                item.put("createdAt", n.getCreatedAt());
                serialized.add(item);
            }

            ApiResponse<List<Notification>> envelope = ApiResponse.ok(
                    "Notifications retrieved successfully",
                    notifications
            );
            JsonObject responseJson = gson.toJsonTree(envelope).getAsJsonObject();
            responseJson.add("notifications", gson.toJsonTree(serialized));

            resp.setStatus(HttpServletResponse.SC_OK);
            resp.getWriter().write(gson.toJson(responseJson));
        } catch (SQLException e) {
            resp.setStatus(HttpServletResponse.SC_INTERNAL_SERVER_ERROR);
            resp.getWriter().write(gson.toJson(ApiResponse.error("Failed to fetch notifications from database.")));
        }
    }
}
