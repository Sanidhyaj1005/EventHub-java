package com.eventhub;

import com.eventhub.dao.BookingDAO;
import com.eventhub.dao.UserDAO;
import com.eventhub.exception.InsufficientTicketsException;
import com.eventhub.exception.UnauthorizedAccessException;
import com.eventhub.model.AdminUser;
import com.eventhub.model.ApiResponse;
import com.eventhub.model.AttendeeUser;
import com.eventhub.model.OrganizerUser;
import com.eventhub.model.User;
import com.eventhub.servlet.AuthServlet;
import com.eventhub.util.PasswordUtil;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertInstanceOf;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

/**
 * JUnit 5 automated test suite verifying EventHub's core OOP polymorphism,
 * SHA-256 password security, RBAC guards, generic API envelope, and booking validation exceptions.
 */
class EventHubTest {

    private static final String SEED_PASSWORD = "password123";
    private static final String SEED_PASSWORD_SHA256 =
            "ef92b778bafe771e89245b89ecbc08a44a4e166c06659911881f383d4473e94f";

    @Test
    @DisplayName("Role Polymorphism: AdminUser, OrganizerUser, and AttendeeUser enforce distinct permissions")
    void testRolePolymorphism() {
        User admin = new AdminUser(1, "Dr. Arvind Verma", "admin@eventhub.com", SEED_PASSWORD_SHA256,
                "Office of Dean Student Welfare", "+91-9811001001", "ACTIVE", null);
        User organizer = new OrganizerUser(2, "Priya Singh", "organizer@eventhub.com", SEED_PASSWORD_SHA256,
                "TechnoJam", "+91-9811002002", "ACTIVE", null);
        User attendee = new AttendeeUser(3, "Himanshu Sharma", "student@eventhub.com", SEED_PASSWORD_SHA256,
                "B.Tech CSE", "+91-9811003003", "ACTIVE", null);

        // Admin can both approve and create events
        assertTrue(admin.canApproveEvents());
        assertTrue(admin.canCreateEvents());
        assertEquals("ADMIN", admin.getRole());

        // Organizer can create events but CANNOT self-approve events
        assertFalse(organizer.canApproveEvents());
        assertTrue(organizer.canCreateEvents());
        assertEquals("ORGANIZER", organizer.getRole());

        // Attendee can neither approve nor create events
        assertFalse(attendee.canApproveEvents());
        assertFalse(attendee.canCreateEvents());
        assertEquals("ATTENDEE", attendee.getRole());

        // Factory method returns proper concrete subclass
        User mapped = UserDAO.createPolymorphicUser(
                9, "Club Lead", "lead@eventhub.com", SEED_PASSWORD_SHA256,
                "ORGANIZER", "Robotics Club", null, "ACTIVE", null
        );
        assertInstanceOf(OrganizerUser.class, mapped);
        assertTrue(mapped.canCreateEvents());
        assertFalse(mapped.canApproveEvents());
    }

    @Test
    @DisplayName("SHA-256 Password Security: hashPassword and verifyPassword match seeded MySQL hash")
    void testSha256PasswordHashingAndVerification() {
        String computedHash = PasswordUtil.hashPassword(SEED_PASSWORD);

        assertNotNull(computedHash);
        assertEquals(64, computedHash.length());
        assertEquals(SEED_PASSWORD_SHA256, computedHash);
        assertTrue(PasswordUtil.verifyPassword(SEED_PASSWORD, SEED_PASSWORD_SHA256));
        assertFalse(PasswordUtil.verifyPassword("wrongPassword!", SEED_PASSWORD_SHA256));
        assertFalse(PasswordUtil.verifyPassword("", SEED_PASSWORD_SHA256));
        assertFalse(PasswordUtil.verifyPassword(null, SEED_PASSWORD_SHA256));

        assertThrows(IllegalArgumentException.class, () -> PasswordUtil.hashPassword(""));
        assertThrows(IllegalArgumentException.class, () -> PasswordUtil.hashPassword(null));
    }

    @Test
    @DisplayName("Booking Validation: throws InsufficientTicketsException when requested exceeds available seats")
    void testBookingValidationThrowsInsufficientTicketsException() {
        InsufficientTicketsException ex = assertThrows(
                InsufficientTicketsException.class,
                () -> BookingDAO.validateBookingRequest(2, 5)
        );

        assertEquals(5, ex.getRequestedQuantity());
        assertEquals(2, ex.getAvailableTickets());
        assertTrue(ex.getMessage().contains("Insufficient tickets"));

        // Invalid quantities rejected cleanly
        assertThrows(IllegalArgumentException.class, () -> BookingDAO.validateBookingRequest(50, 0));
        assertThrows(IllegalArgumentException.class, () -> BookingDAO.validateBookingRequest(50, -3));
        assertThrows(IllegalArgumentException.class, () -> BookingDAO.validateBookingRequest(50, 11));

        // Valid booking passes without throwing
        assertDoesNotThrow(() -> BookingDAO.validateBookingRequest(10, 3));
    }

    @Test
    @DisplayName("RBAC Guard: AuthServlet blocks self-registration as ADMIN with UnauthorizedAccessException")
    void testBlockAdminSelfRegistration() {
        UnauthorizedAccessException ex = assertThrows(
                UnauthorizedAccessException.class,
                () -> AuthServlet.validateRegistrableRole("ADMIN")
        );
        assertEquals(403, ex.getHttpStatusCode());

        assertThrows(UnauthorizedAccessException.class, () -> AuthServlet.validateRegistrableRole("admin"));
        assertDoesNotThrow(() -> AuthServlet.validateRegistrableRole("ATTENDEE"));
        assertDoesNotThrow(() -> AuthServlet.validateRegistrableRole("ORGANIZER"));
    }

    @Test
    @DisplayName("Generics: ApiResponse<T> wraps typed payloads and errors consistently")
    void testGenericApiResponse() {
        ApiResponse<String> okResponse = ApiResponse.ok("Verified", "GU-UNIFEST-2026-0001");
        assertTrue(okResponse.isSuccess());
        assertEquals("GU-UNIFEST-2026-0001", okResponse.getData());
        assertNotNull(okResponse.getTimestamp());

        ApiResponse<Void> errResponse = ApiResponse.error("Insufficient seats");
        assertFalse(errResponse.isSuccess());
        assertEquals("Insufficient seats", errResponse.getError());
    }
}
