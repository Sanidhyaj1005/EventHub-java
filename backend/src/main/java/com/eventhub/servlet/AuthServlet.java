package com.eventhub.servlet;

import com.eventhub.dao.UserDAO;
import com.eventhub.exception.UnauthorizedAccessException;
import com.eventhub.model.ApiResponse;
import com.eventhub.model.User;
import com.eventhub.util.PasswordUtil;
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
 * Handles session-based authentication endpoints:
 * - POST /api/auth/login
 * - POST /api/auth/register (strictly blocks self-registration as ADMIN)
 * - POST /api/auth/logout
 */
@WebServlet("/api/auth/*")
public class AuthServlet extends HttpServlet {

    private final UserDAO userDAO = new UserDAO();
    private final Gson gson = new Gson();

    @Override
    protected void doPost(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        resp.setContentType("application/json;charset=UTF-8");
        String pathInfo = req.getPathInfo() != null ? req.getPathInfo() : "";

        try {
            switch (pathInfo) {
                case "/login" -> handleLogin(req, resp);
                case "/register" -> handleRegister(req, resp);
                case "/logout" -> handleLogout(req, resp);
                default -> writeError(resp, HttpServletResponse.SC_NOT_FOUND, "Auth endpoint not found.");
            }
        } catch (UnauthorizedAccessException e) {
            writeError(resp, e.getHttpStatusCode(), e.getMessage());
        } catch (IllegalArgumentException | JsonParseException e) {
            writeError(resp, HttpServletResponse.SC_BAD_REQUEST, e.getMessage());
        } catch (SQLException e) {
            writeError(resp, HttpServletResponse.SC_INTERNAL_SERVER_ERROR, "Database error during authentication.");
        }
    }

    private void handleLogin(HttpServletRequest req, HttpServletResponse resp)
            throws IOException, SQLException, UnauthorizedAccessException {

        JsonObject body = readJsonBody(req);
        String email = getString(body, "email");
        String password = getString(body, "password");

        if (email == null || !email.contains("@") || !email.contains(".")) {
            throw new IllegalArgumentException("A valid email address is required.");
        }
        if (password == null || password.length() < 6) {
            throw new IllegalArgumentException("Password must be at least 6 characters.");
        }

        User user = userDAO.findByEmail(email);
        if (user == null || !PasswordUtil.verifyPassword(password, user.getPasswordHash())) {
            throw new UnauthorizedAccessException("Invalid email or password.", HttpServletResponse.SC_UNAUTHORIZED);
        }
        if (!user.isActive()) {
            throw new UnauthorizedAccessException("This account is deactivated. Contact campus administration.",
                    HttpServletResponse.SC_FORBIDDEN);
        }

        // Prevent session fixation by invalidating any prior session before issuing a new one
        HttpSession existingSession = req.getSession(false);
        if (existingSession != null) {
            existingSession.invalidate();
        }
        HttpSession session = req.getSession(true);
        bindUserToSession(session, user);

        ApiResponse<User> envelope = ApiResponse.ok("Login successful", user);
        JsonObject responseJson = gson.toJsonTree(envelope).getAsJsonObject();
        responseJson.add("user", gson.toJsonTree(toSafeUserMap(user)));

        resp.setStatus(HttpServletResponse.SC_OK);
        resp.getWriter().write(gson.toJson(responseJson));
    }

    private void handleRegister(HttpServletRequest req, HttpServletResponse resp)
            throws IOException, SQLException, UnauthorizedAccessException {

        JsonObject body = readJsonBody(req);
        String name = getString(body, "name");
        if (name == null) {
            name = getString(body, "fullName");
        }
        String email = getString(body, "email");
        String password = getString(body, "password");
        String requestedRole = getString(body, "role");
        String clubName = getString(body, "organization");
        if (clubName == null) {
            clubName = getString(body, "clubName");
        }
        String phone = getString(body, "phone");

        if (name == null || name.trim().length() < 2) {
            throw new IllegalArgumentException("Full name must be at least 2 characters.");
        }
        if (email == null || !email.contains("@") || !email.contains(".")) {
            throw new IllegalArgumentException("Please enter a valid email address.");
        }
        if (password == null || password.length() < 6) {
            throw new IllegalArgumentException("Password must be at least 6 characters.");
        }

        // Security rule: explicitly block self-registration as ADMIN
        validateRegistrableRole(requestedRole);

        if (userDAO.emailExists(email)) {
            writeError(resp, HttpServletResponse.SC_CONFLICT, "An account with this email already exists.");
            return;
        }

        String safeRole = "ORGANIZER".equalsIgnoreCase(requestedRole) ? "ORGANIZER" : "ATTENDEE";
        String passwordHash = PasswordUtil.hashPassword(password);
        User createdUser = userDAO.createUser(name, email, passwordHash, safeRole, clubName, phone);

        HttpSession existingSession = req.getSession(false);
        if (existingSession != null) {
            existingSession.invalidate();
        }
        HttpSession session = req.getSession(true);
        bindUserToSession(session, createdUser);

        ApiResponse<User> envelope = ApiResponse.ok("Account registered successfully", createdUser);
        JsonObject responseJson = gson.toJsonTree(envelope).getAsJsonObject();
        responseJson.add("user", gson.toJsonTree(toSafeUserMap(createdUser)));

        resp.setStatus(HttpServletResponse.SC_CREATED);
        resp.getWriter().write(gson.toJson(responseJson));
    }

    private void handleLogout(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        HttpSession session = req.getSession(false);
        if (session != null) {
            session.invalidate();
        }
        ApiResponse<Map<String, Boolean>> envelope = ApiResponse.ok(
                "Session terminated successfully",
                Map.of("success", true)
        );
        resp.setStatus(HttpServletResponse.SC_OK);
        resp.getWriter().write(gson.toJson(envelope));
    }

    /**
     * Validates that self-registration cannot assign privileged ADMIN access.
     */
    public static void validateRegistrableRole(String requestedRole) throws UnauthorizedAccessException {
        if (requestedRole != null && "ADMIN".equalsIgnoreCase(requestedRole.trim())) {
            throw new UnauthorizedAccessException(
                    "Self-registration with ADMIN privileges is not allowed.",
                    HttpServletResponse.SC_FORBIDDEN
            );
        }
    }

    private void bindUserToSession(HttpSession session, User user) {
        session.setAttribute("userId", user.getId());
        session.setAttribute("userRole", user.getRole());
        session.setAttribute("userEmail", user.getEmail());
        session.setAttribute("userName", user.getFullName());
        session.setAttribute("currentUser", user);
    }

    private Map<String, Object> toSafeUserMap(User user) {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("id", String.valueOf(user.getId()));
        map.put("name", user.getFullName());
        map.put("fullName", user.getFullName());
        map.put("email", user.getEmail());
        map.put("role", user.getRole().toLowerCase());
        map.put("organization", user.getClubName());
        map.put("clubName", user.getClubName());
        map.put("phone", user.getPhone());
        map.put("status", "ACTIVE".equalsIgnoreCase(user.getStatus()) ? "active" : "deactivated");
        map.put("canApproveEvents", user.canApproveEvents());
        map.put("canCreateEvents", user.canCreateEvents());
        map.put("createdAt", user.getCreatedAt());
        return map;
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
