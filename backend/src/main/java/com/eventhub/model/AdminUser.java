package com.eventhub.model;

/**
 * Concrete Admin user role (e.g., Office of Dean Student Welfare).
 * Authorized to approve/reject submitted events and manage platform governance.
 */
public class AdminUser extends User {

    public AdminUser() {
        super();
        setRole("ADMIN");
    }

    public AdminUser(int id, String fullName, String email, String passwordHash,
                     String clubName, String phone, String status, String createdAt) {
        super(id, fullName, email, passwordHash, "ADMIN", clubName, phone, status, createdAt);
    }

    @Override
    public boolean canApproveEvents() {
        return true;
    }

    @Override
    public boolean canCreateEvents() {
        return true;
    }
}
