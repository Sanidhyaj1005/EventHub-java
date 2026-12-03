package com.eventhub.dao;

import com.eventhub.model.AdminUser;
import com.eventhub.model.AttendeeUser;
import com.eventhub.model.OrganizerUser;
import com.eventhub.model.User;
import com.eventhub.util.DBConnection;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Statement;
import java.sql.Timestamp;
import java.util.ArrayList;
import java.util.List;

/**
 * JDBC Data Access Object for the {@code users} table using parameterized PreparedStatements.
 * Instantiates concrete polymorphic {@link User} subclasses based on the stored role.
 */
public class UserDAO {

    public User findByEmail(String email) throws SQLException {
        String sql = "SELECT id, full_name, email, password_hash, role, club_name, phone, status, created_at "
                + "FROM users WHERE LOWER(email) = LOWER(?) LIMIT 1";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql)) {
            stmt.setString(1, email.trim());
            try (ResultSet rs = stmt.executeQuery()) {
                if (rs.next()) {
                    return mapRowToUser(rs);
                }
            }
        }
        return null;
    }

    public User findById(int userId) throws SQLException {
        String sql = "SELECT id, full_name, email, password_hash, role, club_name, phone, status, created_at "
                + "FROM users WHERE id = ? LIMIT 1";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql)) {
            stmt.setInt(1, userId);
            try (ResultSet rs = stmt.executeQuery()) {
                if (rs.next()) {
                    return mapRowToUser(rs);
                }
            }
        }
        return null;
    }

    public boolean emailExists(String email) throws SQLException {
        String sql = "SELECT 1 FROM users WHERE LOWER(email) = LOWER(?) LIMIT 1";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql)) {
            stmt.setString(1, email.trim());
            try (ResultSet rs = stmt.executeQuery()) {
                return rs.next();
            }
        }
    }

    public User createUser(String fullName, String email, String passwordHash,
                           String role, String clubName, String phone) throws SQLException {
        String normalizedRole = "ORGANIZER".equalsIgnoreCase(role) ? "ORGANIZER" : "ATTENDEE";
        String sql = "INSERT INTO users (full_name, email, password_hash, role, club_name, phone, status) "
                + "VALUES (?, ?, ?, ?, ?, ?, 'ACTIVE')";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS)) {
            stmt.setString(1, fullName.trim());
            stmt.setString(2, email.trim().toLowerCase());
            stmt.setString(3, passwordHash);
            stmt.setString(4, normalizedRole);
            stmt.setString(5, (clubName != null && !clubName.isBlank()) ? clubName.trim() : null);
            stmt.setString(6, (phone != null && !phone.isBlank()) ? phone.trim() : null);

            stmt.executeUpdate();
            try (ResultSet keys = stmt.getGeneratedKeys()) {
                if (keys.next()) {
                    int generatedId = keys.getInt(1);
                    return findById(generatedId);
                }
            }
        }
        throw new SQLException("Failed to insert user record into database.");
    }

    public List<User> findAll() throws SQLException {
        List<User> list = new ArrayList<>();
        String sql = "SELECT id, full_name, email, password_hash, role, club_name, phone, status, created_at "
                + "FROM users ORDER BY created_at DESC";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql);
             ResultSet rs = stmt.executeQuery()) {
            while (rs.next()) {
                list.add(mapRowToUser(rs));
            }
        }
        return list;
    }

    /**
     * Maps a database row into the appropriate polymorphic User subclass.
     */
    public static User createPolymorphicUser(int id, String fullName, String email, String passwordHash,
                                             String role, String clubName, String phone,
                                             String status, String createdAt) {
        if ("ADMIN".equalsIgnoreCase(role)) {
            return new AdminUser(id, fullName, email, passwordHash, clubName, phone, status, createdAt);
        }
        if ("ORGANIZER".equalsIgnoreCase(role)) {
            return new OrganizerUser(id, fullName, email, passwordHash, clubName, phone, status, createdAt);
        }
        return new AttendeeUser(id, fullName, email, passwordHash, clubName, phone, status, createdAt);
    }

    private User mapRowToUser(ResultSet rs) throws SQLException {
        Timestamp createdTs = rs.getTimestamp("created_at");
        String createdAt = createdTs != null ? createdTs.toInstant().toString() : null;
        return createPolymorphicUser(
                rs.getInt("id"),
                rs.getString("full_name"),
                rs.getString("email"),
                rs.getString("password_hash"),
                rs.getString("role"),
                rs.getString("club_name"),
                rs.getString("phone"),
                rs.getString("status"),
                createdAt
        );
    }
}
