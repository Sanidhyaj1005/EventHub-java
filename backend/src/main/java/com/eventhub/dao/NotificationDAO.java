package com.eventhub.dao;

import com.eventhub.model.Notification;
import com.eventhub.util.DBConnection;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Timestamp;
import java.sql.Types;
import java.util.ArrayList;
import java.util.List;

/**
 * JDBC Data Access Object for the {@code notifications} table.
 */
public class NotificationDAO {

    /**
     * Fetches notifications visible to a given user (their personal notifications plus campus-wide broadcasts).
     * When {@code userId} is null, only public campus broadcasts ({@code user_id IS NULL}) are returned.
     */
    public List<Notification> findByUserId(Integer userId) throws SQLException {
        List<Notification> list = new ArrayList<>();
        String sql = userId != null
                ? "SELECT id, user_id, event_title, message, is_read, created_at "
                  + "FROM notifications WHERE user_id = ? OR user_id IS NULL "
                  + "ORDER BY created_at DESC, id DESC LIMIT 50"
                : "SELECT id, user_id, event_title, message, is_read, created_at "
                  + "FROM notifications WHERE user_id IS NULL "
                  + "ORDER BY created_at DESC, id DESC LIMIT 20";

        try (Connection conn = DBConnection.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql)) {
            if (userId != null) {
                stmt.setInt(1, userId);
            }
            try (ResultSet rs = stmt.executeQuery()) {
                while (rs.next()) {
                    list.add(mapRow(rs));
                }
            }
        }
        return list;
    }

    public void createNotification(Integer userId, String eventTitle, String message) throws SQLException {
        String sql = "INSERT INTO notifications (user_id, event_title, message, is_read) VALUES (?, ?, ?, FALSE)";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql)) {
            if (userId != null) {
                stmt.setInt(1, userId);
            } else {
                stmt.setNull(1, Types.INTEGER);
            }
            stmt.setString(2, eventTitle);
            stmt.setString(3, message);
            stmt.executeUpdate();
        }
    }

    /**
     * Checks whether a background reminder for the given event title was already generated within the last 6 hours.
     */
    public boolean hasRecentReminder(String eventTitle) throws SQLException {
        String sql = "SELECT 1 FROM notifications "
                + "WHERE user_id IS NULL AND event_title = ? "
                + "AND message LIKE 'Reminder:%' "
                + "AND created_at >= (NOW() - INTERVAL 6 HOUR) LIMIT 1";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql)) {
            stmt.setString(1, eventTitle);
            try (ResultSet rs = stmt.executeQuery()) {
                return rs.next();
            }
        }
    }

    private Notification mapRow(ResultSet rs) throws SQLException {
        int rawUid = rs.getInt("user_id");
        Integer uid = rs.wasNull() ? null : rawUid;
        Timestamp createdTs = rs.getTimestamp("created_at");
        String createdAt = createdTs != null ? createdTs.toInstant().toString() : null;
        return new Notification(
                rs.getInt("id"),
                uid,
                rs.getString("event_title"),
                rs.getString("message"),
                rs.getBoolean("is_read"),
                createdAt
        );
    }
}
