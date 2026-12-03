package com.eventhub.model;

/**
 * Abstract base domain model representing a campus user in EventHub.
 * Demonstrates OOP inheritance and polymorphism through role-specific
 * capability methods implemented by concrete subclasses.
 */
public abstract class User {
    private int id;
    private String fullName;
    private String email;
    private transient String passwordHash; // Excluded from JSON serialization
    private String role;
    private String clubName;
    private String phone;
    private String status;
    private String createdAt;

    protected User() {
        this.status = "ACTIVE";
    }

    protected User(int id, String fullName, String email, String passwordHash, String role,
                   String clubName, String phone, String status, String createdAt) {
        this.id = id;
        this.fullName = fullName;
        this.email = email;
        this.passwordHash = passwordHash;
        this.role = role;
        this.clubName = clubName;
        this.phone = phone;
        this.status = status != null ? status : "ACTIVE";
        this.createdAt = createdAt;
    }

    /**
     * Polymorphic authorization check: can this user approve or reject pending campus events?
     */
    public abstract boolean canApproveEvents();

    /**
     * Polymorphic authorization check: can this user create and submit new campus events?
     */
    public abstract boolean canCreateEvents();

    public boolean isActive() {
        return "ACTIVE".equalsIgnoreCase(this.status);
    }

    public int getId() {
        return id;
    }

    public void setId(int id) {
        this.id = id;
    }

    public String getFullName() {
        return fullName;
    }

    public void setFullName(String fullName) {
        this.fullName = fullName;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getPasswordHash() {
        return passwordHash;
    }

    public void setPasswordHash(String passwordHash) {
        this.passwordHash = passwordHash;
    }

    public String getRole() {
        return role;
    }

    public void setRole(String role) {
        this.role = role;
    }

    public String getClubName() {
        return clubName;
    }

    public void setClubName(String clubName) {
        this.clubName = clubName;
    }

    public String getPhone() {
        return phone;
    }

    public void setPhone(String phone) {
        this.phone = phone;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public String getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(String createdAt) {
        this.createdAt = createdAt;
    }
}
