package com.eventhub.service;

import com.eventhub.dao.EventDAO;
import com.eventhub.dao.NotificationDAO;
import com.eventhub.model.Event;
import jakarta.servlet.ServletContextEvent;
import jakarta.servlet.ServletContextListener;
import jakarta.servlet.annotation.WebListener;

import java.sql.SQLException;
import java.util.List;
import java.util.concurrent.Executors;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.TimeUnit;
import java.util.logging.Level;
import java.util.logging.Logger;

/**
 * Background concurrency service demonstrating multithreading via {@link ScheduledExecutorService}.
 * Starts automatically with the Tomcat web application lifecycle via {@link ServletContextListener}
 * and periodically generates simulated event reminder notifications for upcoming approved campus events.
 */
@WebListener
public class NotificationWorker implements ServletContextListener {

    private static final Logger LOGGER = Logger.getLogger(NotificationWorker.class.getName());
    private static final long INITIAL_DELAY_MINUTES = 1L;
    private static final long INTERVAL_MINUTES = 15L;

    private ScheduledExecutorService scheduler;
    private final EventDAO eventDAO = new EventDAO();
    private final NotificationDAO notificationDAO = new NotificationDAO();

    @Override
    public void contextInitialized(ServletContextEvent sce) {
        this.scheduler = Executors.newSingleThreadScheduledExecutor(runnable -> {
            Thread thread = new Thread(runnable, "eventhub-notification-worker");
            thread.setDaemon(true);
            return thread;
        });

        this.scheduler.scheduleAtFixedRate(
                this::dispatchUpcomingEventReminders,
                INITIAL_DELAY_MINUTES,
                INTERVAL_MINUTES,
                TimeUnit.MINUTES
        );

        LOGGER.info("EventHub NotificationWorker background scheduler started.");
    }

    /**
     * Background task executed on the worker thread to emit simulated campus event reminders.
     */
    public void dispatchUpcomingEventReminders() {
        try {
            List<Event> upcomingEvents = eventDAO.findUpcomingApproved();
            for (Event event : upcomingEvents) {
                if (!notificationDAO.hasRecentReminder(event.getTitle())) {
                    String reminderMessage = "Reminder: " + event.getTitle()
                            + " hosted by " + event.getClubName()
                            + " is scheduled for " + event.getEventDate()
                            + " at " + event.getStartTime()
                            + " (" + event.getVenueName() + "). "
                            + event.getAvailableTickets() + " seat(s) still open.";
                    notificationDAO.createNotification(null, event.getTitle(), reminderMessage);
                }
            }
        } catch (SQLException e) {
            LOGGER.log(Level.WARNING, "NotificationWorker skipped cycle (database unavailable): {0}", e.getMessage());
        } catch (Exception e) {
            LOGGER.log(Level.SEVERE, "Unexpected error in NotificationWorker background task", e);
        }
    }

    @Override
    public void contextDestroyed(ServletContextEvent sce) {
        if (this.scheduler != null) {
            this.scheduler.shutdown();
            try {
                if (!this.scheduler.awaitTermination(5, TimeUnit.SECONDS)) {
                    this.scheduler.shutdownNow();
                }
            } catch (InterruptedException e) {
                this.scheduler.shutdownNow();
                Thread.currentThread().interrupt();
            }
            LOGGER.info("EventHub NotificationWorker background scheduler stopped cleanly.");
        }
    }
}
