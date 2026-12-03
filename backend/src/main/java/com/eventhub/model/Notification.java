package com.eventhub.model;

/**
 * Domain model representing a campus notification row stored in MySQL.
 */
public class Notification {
    private int id;
    private Integer userId;
    private String eventTitle;
    private String message;
    private boolean read;
    private String createdAt;

    public Notification() {
    }

    public Notification(int id, Integer userId, String eventTitle, String message, boolean read, String createdAt) {
        this.id = id;
        this.userId = userId;
        this.eventTitle = eventTitle;
        this.message = message;
        this.read = read;
        this.createdAt = createdAt;
    }

    public int getId() {
        return id;
    }

    public void setId(int id) {
        this.id = id;
    }

    public Integer getUserId() {
        return userId;
    }

    public void setUserId(Integer userId) {
        this.userId = userId;
    }

    public String getEventTitle() {
        return eventTitle;
    }

    public void setEventTitle(String eventTitle) {
        this.eventTitle = eventTitle;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }

    public boolean isRead() {
        return read;
    }

    public void setRead(boolean read) {
        this.read = read;
    }

    public String getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(String createdAt) {
        this.createdAt = createdAt;
    }
}
