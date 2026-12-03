package com.eventhub.model;

/**
 * Concrete Organizer user role (e.g., Campus Club Leads and Society Coordinators).
 * Authorized to create and submit events for Admin verification, but cannot self-approve events.
 */
public class OrganizerUser extends User {

    public OrganizerUser() {
        super();
        setRole("ORGANIZER");
    }

    public OrganizerUser(int id, String fullName, String email, String passwordHash,
                         String clubName, String phone, String status, String createdAt) {
        super(id, fullName, email, passwordHash, "ORGANIZER", clubName, phone, status, createdAt);
    }

    @Override
    public boolean canApproveEvents() {
        return false;
    }

    @Override
    public boolean canCreateEvents() {
        return true;
    }
}
