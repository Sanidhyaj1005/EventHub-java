package com.eventhub.dao;

import com.eventhub.model.Event;
import com.eventhub.util.DBConnection;

import java.math.BigDecimal;
import java.sql.Connection;
import java.sql.Date;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Statement;
import java.sql.Timestamp;
import java.util.ArrayList;
import java.util.List;

/**
 * JDBC Data Access Object for the {@code events} table using parameterized PreparedStatements.
 */
public class EventDAO {

    public List<Event> findAll() throws SQLException {
        List<Event> events = new ArrayList<>();
        String sql = "SELECT e.id, e.title, e.description, e.category, e.club_name, e.event_date, "
                + "e.start_time, e.venue_name, e.full_address, e.faculty_coordinator, e.noc_reference_id, "
                + "e.total_tickets, e.available_tickets, e.price, e.status, e.rejection_reason, "
                + "e.organizer_id, e.created_at, u.full_name AS organizer_name, u.email AS organizer_email "
                + "FROM events e "
                + "JOIN users u ON e.organizer_id = u.id "
                + "ORDER BY e.created_at DESC, e.id DESC";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql);
             ResultSet rs = stmt.executeQuery()) {
            while (rs.next()) {
                events.add(mapRowToEvent(rs));
            }
        }
        return events;
    }

    public Event findById(int eventId) throws SQLException {
        String sql = "SELECT e.id, e.title, e.description, e.category, e.club_name, e.event_date, "
                + "e.start_time, e.venue_name, e.full_address, e.faculty_coordinator, e.noc_reference_id, "
                + "e.total_tickets, e.available_tickets, e.price, e.status, e.rejection_reason, "
                + "e.organizer_id, e.created_at, u.full_name AS organizer_name, u.email AS organizer_email "
                + "FROM events e "
                + "JOIN users u ON e.organizer_id = u.id "
                + "WHERE e.id = ? LIMIT 1";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql)) {
            stmt.setInt(1, eventId);
            try (ResultSet rs = stmt.executeQuery()) {
                if (rs.next()) {
                    return mapRowToEvent(rs);
                }
            }
        }
        return null;
    }

    public List<Event> findUpcomingApproved() throws SQLException {
        List<Event> events = new ArrayList<>();
        String sql = "SELECT e.id, e.title, e.description, e.category, e.club_name, e.event_date, "
                + "e.start_time, e.venue_name, e.full_address, e.faculty_coordinator, e.noc_reference_id, "
                + "e.total_tickets, e.available_tickets, e.price, e.status, e.rejection_reason, "
                + "e.organizer_id, e.created_at, u.full_name AS organizer_name, u.email AS organizer_email "
                + "FROM events e "
                + "JOIN users u ON e.organizer_id = u.id "
                + "WHERE e.status = 'APPROVED' AND e.event_date >= CURDATE() "
                + "ORDER BY e.event_date ASC LIMIT 5";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql);
             ResultSet rs = stmt.executeQuery()) {
            while (rs.next()) {
                events.add(mapRowToEvent(rs));
            }
        }
        return events;
    }

    /**
     * Persists a newly submitted campus event with status forced to PENDING for Admin verification.
     */
    public Event createEvent(Event event) throws SQLException {
        String sql = "INSERT INTO events (title, description, category, club_name, event_date, start_time, "
                + "venue_name, full_address, faculty_coordinator, noc_reference_id, total_tickets, "
                + "available_tickets, price, status, organizer_id) "
                + "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'PENDING', ?)";

        try (Connection conn = DBConnection.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS)) {
            stmt.setString(1, event.getTitle().trim());
            stmt.setString(2, event.getDescription().trim());
            stmt.setString(3, event.getCategory().trim());
            stmt.setString(4, event.getClubName().trim());
            stmt.setDate(5, Date.valueOf(event.getEventDate()));
            stmt.setString(6, event.getStartTime().trim());
            stmt.setString(7, event.getVenueName().trim());
            stmt.setString(8, event.getFullAddress() != null && !event.getFullAddress().isBlank()
                    ? event.getFullAddress().trim()
                    : "Plot No. 2, Sector 17-A, Yamuna Expressway, Greater Noida, UP 203201");
            stmt.setString(9, event.getFacultyCoordinator());
            stmt.setString(10, event.getNocReferenceId());
            stmt.setInt(11, event.getTotalTickets());
            stmt.setInt(12, event.getTotalTickets());
            stmt.setBigDecimal(13, event.getPrice() != null ? event.getPrice() : BigDecimal.ZERO);
            stmt.setInt(14, event.getOrganizerId());

            stmt.executeUpdate();
            try (ResultSet keys = stmt.getGeneratedKeys()) {
                if (keys.next()) {
                    return findById(keys.getInt(1));
                }
            }
        }
        throw new SQLException("Failed to create event record.");
    }

    /**
     * Updates an event's verification status to APPROVED or REJECTED along with an optional rejection reason.
     */
    public boolean updateApprovalStatus(int eventId, String status, String rejectionReason) throws SQLException {
        String normalizedStatus = "APPROVED".equalsIgnoreCase(status) ? "APPROVED" : "REJECTED";
        String reasonToStore = "REJECTED".equals(normalizedStatus) && rejectionReason != null
                ? rejectionReason.trim()
                : null;

        String sql = "UPDATE events SET status = ?, rejection_reason = ? WHERE id = ?";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql)) {
            stmt.setString(1, normalizedStatus);
            stmt.setString(2, reasonToStore);
            stmt.setInt(3, eventId);
            return stmt.executeUpdate() > 0;
        }
    }

    private Event mapRowToEvent(ResultSet rs) throws SQLException {
        Event event = new Event();
        event.setId(rs.getInt("id"));
        event.setTitle(rs.getString("title"));
        event.setDescription(rs.getString("description"));
        event.setCategory(rs.getString("category"));
        event.setClubName(rs.getString("club_name"));
        Date sqlDate = rs.getDate("event_date");
        event.setEventDate(sqlDate != null ? sqlDate.toString() : null);
        event.setStartTime(rs.getString("start_time"));
        event.setVenueName(rs.getString("venue_name"));
        event.setFullAddress(rs.getString("full_address"));
        event.setFacultyCoordinator(rs.getString("faculty_coordinator"));
        event.setNocReferenceId(rs.getString("noc_reference_id"));
        event.setTotalTickets(rs.getInt("total_tickets"));
        event.setAvailableTickets(rs.getInt("available_tickets"));
        event.setPrice(rs.getBigDecimal("price"));
        event.setStatus(rs.getString("status"));
        event.setRejectionReason(rs.getString("rejection_reason"));
        event.setOrganizerId(rs.getInt("organizer_id"));
        event.setOrganizerName(rs.getString("organizer_name"));
        event.setOrganizerEmail(rs.getString("organizer_email"));
        Timestamp createdTs = rs.getTimestamp("created_at");
        event.setCreatedAt(createdTs != null ? createdTs.toInstant().toString() : null);
        return event;
    }
}
