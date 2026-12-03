-- ============================================================================
-- EventHub — Galgotias University Campus Event Management System
-- MySQL 8+ Database Schema & Initial Seed Data
-- ============================================================================

CREATE DATABASE IF NOT EXISTS eventhub_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE eventhub_db;

-- ----------------------------------------------------------------------------
-- 1. USERS TABLE
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(160) NOT NULL UNIQUE,
  password_hash CHAR(64) NOT NULL,
  role ENUM('ADMIN', 'ORGANIZER', 'ATTENDEE') NOT NULL DEFAULT 'ATTENDEE',
  club_name VARCHAR(120) DEFAULT NULL,
  phone VARCHAR(25) DEFAULT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_users_role (role),
  INDEX idx_users_status (status)
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 2. EVENTS TABLE
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS events (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(200) NOT NULL,
  description TEXT NOT NULL,
  category VARCHAR(80) NOT NULL,
  club_name VARCHAR(120) NOT NULL,
  event_date DATE NOT NULL,
  start_time VARCHAR(30) NOT NULL,
  venue_name VARCHAR(160) NOT NULL,
  full_address VARCHAR(255) NOT NULL DEFAULT 'Plot No. 2, Sector 17-A, Yamuna Expressway, Greater Noida, UP 203201',
  faculty_coordinator VARCHAR(120) DEFAULT NULL,
  noc_reference_id VARCHAR(80) DEFAULT NULL,
  total_tickets INT NOT NULL,
  available_tickets INT NOT NULL,
  price DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  status ENUM('PENDING', 'APPROVED', 'REJECTED') NOT NULL DEFAULT 'PENDING',
  rejection_reason VARCHAR(500) DEFAULT NULL,
  organizer_id INT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_events_organizer FOREIGN KEY (organizer_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT chk_events_tickets CHECK (total_tickets > 0 AND available_tickets >= 0 AND available_tickets <= total_tickets),
  CONSTRAINT chk_events_price CHECK (price >= 0.00),
  INDEX idx_events_status (status),
  INDEX idx_events_organizer (organizer_id),
  INDEX idx_events_date (event_date)
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 3. REGISTRATIONS TABLE
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS registrations (
  id INT AUTO_INCREMENT PRIMARY KEY,
  event_id INT NOT NULL,
  student_id INT NOT NULL,
  tier_name VARCHAR(100) NOT NULL DEFAULT 'Standard Campus Pass',
  quantity INT NOT NULL DEFAULT 1,
  total_amount DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  ticket_code VARCHAR(64) NOT NULL UNIQUE,
  payment_status VARCHAR(40) NOT NULL DEFAULT 'SIMULATED_VERIFIED',
  booked_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_reg_event FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE,
  CONSTRAINT fk_reg_student FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT chk_reg_qty CHECK (quantity > 0),
  INDEX idx_reg_event (event_id),
  INDEX idx_reg_student (student_id)
) ENGINE=InnoDB;

-- ----------------------------------------------------------------------------
-- 4. NOTIFICATIONS TABLE
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS notifications (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT DEFAULT NULL,
  event_title VARCHAR(200) NOT NULL,
  message VARCHAR(500) NOT NULL,
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_notif_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_notif_user (user_id),
  INDEX idx_notif_created (created_at)
) ENGINE=InnoDB;

-- ============================================================================
-- SEED DATA (Idempotent via INSERT IGNORE)
-- Demo password for all seeded accounts: password123
-- SHA-256('password123') = ef92b778bafe771e89245b89ecbc08a44a4e166c06659911881f383d4473e94f
-- ============================================================================

INSERT IGNORE INTO users (id, full_name, email, password_hash, role, club_name, phone, status) VALUES
  (1, 'Dr. Arvind Verma', 'admin@eventhub.com', 'ef92b778bafe771e89245b89ecbc08a44a4e166c06659911881f383d4473e94f', 'ADMIN', 'Office of Dean Student Welfare', '+91-9811001001', 'ACTIVE'),
  (2, 'Priya Singh', 'organizer@eventhub.com', 'ef92b778bafe771e89245b89ecbc08a44a4e166c06659911881f383d4473e94f', 'ORGANIZER', 'TechnoJam & Student Council', '+91-9811002002', 'ACTIVE'),
  (3, 'Himanshu Sharma', 'student@eventhub.com', 'ef92b778bafe771e89245b89ecbc08a44a4e166c06659911881f383d4473e94f', 'ATTENDEE', 'B.Tech CSE — Semester VI', '+91-9811003003', 'ACTIVE');

INSERT IGNORE INTO events (
  id, title, description, category, club_name, event_date, start_time,
  venue_name, full_address, faculty_coordinator, noc_reference_id,
  total_tickets, available_tickets, price, status, rejection_reason, organizer_id
) VALUES
  (
    1,
    'Galgotias Unifest 2026 — 3-Day Cultural & Tech Extravaganza',
    'Galgotias University flagship annual cultural festival featuring live pro-night concerts, inter-college dance battles, theatre showcases, and culinary pavilions.',
    'Cultural / Music',
    'Noteveda & Student Council',
    '2026-04-17',
    '10:00 AM',
    'Main Open-Air Amphitheatre, Galgotias University',
    'Plot No. 2, Sector 17-A, Yamuna Expressway, Greater Noida, UP 203201',
    'Prof. Meenakshi Sharma',
    'GU-DSW-NOC-2026-001',
    1200,
    845,
    199.00,
    'APPROVED',
    NULL,
    2
  ),
  (
    2,
    'Smart India Hackathon 2026 — GU Internal Pre-Qualifier',
    '36-hour campus software and hardware innovation sprint hosted by TechnoJam and SCSE to shortlist official Galgotias University teams for SIH Nationals.',
    'Technology / Hackathon',
    'TechnoJam',
    '2026-04-24',
    '09:00 AM',
    'Apple iOS Development Centre & C-Block Labs',
    'Plot No. 2, Sector 17-A, Yamuna Expressway, Greater Noida, UP 203201',
    'Dr. Rajesh Kumar',
    'GU-SCSE-NOC-2026-014',
    400,
    180,
    0.00,
    'APPROVED',
    NULL,
    2
  ),
  (
    3,
    'Galgotias Investo Pitch 2026 — Startup & Innovation Summit',
    'Student founders pitch MVP prototypes to angel investors, venture partners, and GICRISE mentors for campus seed grants and incubation credits.',
    'Business / Entrepreneurship',
    'Entrex (Entrepreneurship Cell)',
    '2026-05-02',
    '11:00 AM',
    'A-Block Main Auditorium, Galgotias University',
    'Plot No. 2, Sector 17-A, Yamuna Expressway, Greater Noida, UP 203201',
    'Dr. Sanjay Chauhan',
    'GU-GICRISE-NOC-2026-022',
    350,
    290,
    499.00,
    'APPROVED',
    NULL,
    2
  ),
  (
    4,
    'Hack''em Hex 2026 — 8-Hour AI & Full-Stack Hackathon',
    'Intensive 8-hour rapid prototyping competition focused on practical campus automation, applied AI, and scalable full-stack web engineering.',
    'Technology / Hackathon',
    'TechnoJam & Cyber Cell',
    '2026-05-09',
    '09:30 AM',
    'B-Block Innovation Arena, Galgotias University',
    'Plot No. 2, Sector 17-A, Yamuna Expressway, Greater Noida, UP 203201',
    'Prof. Ankit Verma',
    'GU-TECH-NOC-2026-031',
    250,
    250,
    149.00,
    'PENDING',
    NULL,
    2
  ),
  (
    5,
    'Robotics Arena: RoboWars & Autonomous Line Follower Cup',
    'Inter-university combat robotics and autonomous bot navigation tournament engineered by the Galgotias Robotics Club.',
    'Technology / Robotics',
    'Robotics Club',
    '2026-05-15',
    '10:30 AM',
    'Central Engineering Courtyard, Galgotias University',
    'Plot No. 2, Sector 17-A, Yamuna Expressway, Greater Noida, UP 203201',
    'Dr. Vivek Tiwari',
    'GU-MECH-NOC-2026-044',
    500,
    420,
    249.00,
    'APPROVED',
    NULL,
    2
  );

INSERT IGNORE INTO registrations (
  id, event_id, student_id, tier_name, quantity, total_amount, ticket_code, payment_status
) VALUES
  (1, 1, 3, 'Student Pass', 1, 199.00, 'GU-UNIFEST-2026-0001', 'SIMULATED_VERIFIED'),
  (2, 2, 3, 'GU Student Team Pass', 1, 0.00, 'GU-SIH-2026-0002', 'SIMULATED_VERIFIED');

INSERT IGNORE INTO notifications (id, user_id, event_title, message, is_read) VALUES
  (1, 3, 'Galgotias Unifest 2026 — 3-Day Cultural & Tech Extravaganza', 'Your pass GU-UNIFEST-2026-0001 is confirmed (Payment Status: Simulated / Verified). Carry your GU ID card at entry.', FALSE),
  (2, 2, 'Hack''em Hex 2026 — 8-Hour AI & Full-Stack Hackathon', 'Event submission received and queued for Dean Student Welfare (Admin) verification.', FALSE),
  (3, NULL, 'Smart India Hackathon 2026 — GU Pre-Qualifier', 'Team check-in begins at 08:30 AM at C-Block Labs. Bring laptops and college IDs.', FALSE);
