package com.eventhub.model;

/**
 * Concrete Attendee user role (e.g., University Students).
 * Authorized to browse approved events and book tickets, but cannot create or approve events.
 */
public class AttendeeUser extends User {

    public AttendeeUser() {
        super();
        setRole("ATTENDEE");
    }

    public AttendeeUser(int id, String fullName, String email, String passwordHash,
                        String clubName, String phone, String status, String createdAt) {
        super(id, fullName, email, passwordHash, "ATTENDEE", clubName, phone, status, createdAt);
    }

    @Override
    public boolean canApproveEvents() {
        return false;
    }

    @Override
    public boolean canCreateEvents() {
        return false;
    }
}
