# EventHub — Galgotias University Campus Event Management System

EventHub is a full-stack campus event management platform built for **Galgotias University (Plot No. 2, Sector 17-A, Yamuna Expressway, Greater Noida)**. It unites a modern **React + TypeScript + Vite** frontend with a **Java 17 Jakarta Servlet + JDBC + MySQL 8+** backend, supporting end-to-end event creation, Dean/Admin verification, ACID ticket booking, and multi-club discovery across 25 university clubs.

---

## System Architecture

EventHub follows a clean three-tier architecture:

```text
┌─────────────────────────────────────┐
│   Frontend (React + TypeScript)     │
│   Vite SPA · Tailwind CSS · Port    │
│   5173 (or 3000)                    │
│   • Landing Page & 25-Club Catalog  │
│   • Attendee, Organizer & Admin UI  │
│   • src/services/javaApi.ts         │
│     (fetch + credentials: include)  │
└──────────────────┬──────────────────┘
                   │ HTTP / JSON + HttpSession Cookie (CORS)
                   ▼
┌─────────────────────────────────────┐
│   Backend (Java 17 + Jakarta EE 6)  │
│   Apache Tomcat 10.1+ · Maven WAR   │
│   http://localhost:8080/eventhub    │
│   • CorsFilter (/api/*)             │
│   • AuthServlet, EventServlet,      │
│     ApprovalServlet, BookingServlet,│
│     NotificationServlet             │
│   • Polymorphic User Models &       │
│     Generic ApiResponse<T>          │
│   • NotificationWorker (Scheduler)  │
└──────────────────┬──────────────────┘
                   │ JDBC (PreparedStatement & ACID Transactions)
                   ▼
┌─────────────────────────────────────┐
│   Database (MySQL 8+)               │
│   Schema: eventhub_db               │
│   • users                           │
│   • events                          │
│   • registrations                   │
│   • notifications                   │
└─────────────────────────────────────┘
```

> **Automatic Preview Fallback:** When Tomcat is running locally, the React frontend communicates live with `http://localhost:8080/eventhub/api`. When Tomcat is offline (such as static preview deployments), the frontend automatically falls back to the seeded Galgotias University catalog so every dashboard remains interactive.

---

## Repository Structure

```text
EventHub/
├── src/                                  # React + TypeScript Frontend (Vite)
│   ├── components/
│   │   ├── admin/                        # Admin governance, user & approval views
│   │   ├── attendee/                     # Event discovery, simulated checkout & QR tickets
│   │   ├── common/                       # Shared header, auth modal & backend status badge
│   │   ├── landing/                      # Campus landing page & 25-club showcase
│   │   ├── login/                        # Email + password login & Demo Preview Switcher
│   │   └── organizer/                    # Club event studio, verification & analytics
│   ├── context/AppContext.tsx            # Centralized state synced with javaApi.ts
│   ├── data/                             # Galgotias University 25-club & event seed data
│   └── services/javaApi.ts               # Java Servlet REST connector (credentials: include)
│
├── database/
│   └── schema.sql                        # MySQL 8+ DDL + idempotent INSERT IGNORE seed rows
│
├── backend/                              # Java 17 Maven WAR Project (Tomcat 10.1+)
│   ├── pom.xml                           # Jakarta Servlet 6.0, MySQL 8.3, Gson, JUnit 5
│   └── src/
│       ├── main/
│       │   ├── webapp/WEB-INF/web.xml
│       │   └── java/com/eventhub/
│       │       ├── model/                # Abstract User, AdminUser, OrganizerUser, AttendeeUser,
│       │       │                         # Event, Registration, Notification, ApiResponse<T>
│       │       ├── exception/            # InsufficientTicketsException, UnauthorizedAccessException
│       │       ├── util/                 # DBConnection (JDBC), PasswordUtil (SHA-256)
│       │       ├── dao/                  # UserDAO, EventDAO, NotificationDAO,
│       │       │                         # BookingDAO (ACID + SELECT ... FOR UPDATE)
│       │       ├── service/              # NotificationWorker (ScheduledExecutorService)
│       │       └── servlet/              # CorsFilter, AuthServlet, EventServlet,
│       │                                 # ApprovalServlet, BookingServlet, NotificationServlet
│       └── test/java/com/eventhub/
│           └── EventHubTest.java         # JUnit 5 tests (polymorphism, SHA-256, exceptions)
│
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```

---

## Key Engineering Highlights

- **OOP Inheritance, Polymorphism & Generics:** Abstract `User` defines `canApproveEvents()` and `canCreateEvents()`, overridden by `AdminUser`, `OrganizerUser`, and `AttendeeUser`. Standardized JSON payloads use generic `ApiResponse<T>`.
- **ACID Transactions with Pessimistic Locking:** `BookingDAO.bookTicketTransaction(...)` executes with `conn.setAutoCommit(false)`, acquires a row lock via `SELECT ... FOR UPDATE`, checks seat availability (throwing `InsufficientTicketsException` if overbooked), decrements inventory, inserts the registration and notification, and commits or rolls back atomically.
- **Session-Based RBAC & Security:** `AuthServlet` hashes passwords with SHA-256 (`PasswordUtil`), prevents self-registration as `ADMIN`, rotates `HttpSession` on login, and enforces role checks on `EventServlet` (`ORGANIZER`) and `ApprovalServlet` (`ADMIN`). All SQL statements use parameterized `PreparedStatement` queries.
- **Background Concurrency:** `NotificationWorker` implements `ServletContextListener` with a `ScheduledExecutorService` daemon thread that generates periodic campus event reminders.
- **Simulated Academic Payment Transparency:** Checkout modals prominently display *"Simulated Campus Payment Gateway — Academic Demo Mode. No real money is charged."* and stamp tickets with `Payment Status: Simulated / Verified`.

---

## Setup & Running Locally

### Prerequisites

- **Node.js 18+** & npm
- **Java JDK 17+** & **Apache Maven 3.9+**
- **MySQL Server 8.0+**
- **Apache Tomcat 10.1+** (Jakarta EE 10 / Servlet 6.0)

---

### Step 1: Set Up the MySQL Database (`database/schema.sql`)

1. Start your MySQL 8+ server and run the schema script:

   ```bash
   mysql -u root -p < database/schema.sql
   ```

2. This creates the `eventhub_db` database, all 4 tables (`users`, `events`, `registrations`, `notifications`), and seeds Galgotias University events along with 3 demo accounts (all using password `password123`):

   | Role | Email | Password |
   |---|---|---|
   | **Admin** | `admin@eventhub.com` | `password123` |
   | **Organizer** | `organizer@eventhub.com` | `password123` |
   | **Attendee** | `student@eventhub.com` | `password123` |

---

### Step 2: Build, Test & Deploy the Java Backend (`backend/`)

1. Configure database environment variables for Tomcat (optional if using defaults `jdbc:mysql://localhost:3306/eventhub_db`, `root`, `root`):

   ```bash
   export DB_URL="jdbc:mysql://localhost:3306/eventhub_db"
   export DB_USER="root"
   export DB_PASS="your_mysql_password"
   ```

2. Run JUnit 5 automated tests and package the WAR file:

   ```bash
   cd backend
   mvn clean test package
   ```

3. Deploy the generated WAR (`backend/target/eventhub.war`) to Apache Tomcat 10.1+:

   ```bash
   cp target/eventhub.war $CATALINA_HOME/webapps/eventhub.war
   $CATALINA_HOME/bin/startup.sh
   ```

4. Verify the backend API is live:

   ```bash
   curl http://localhost:8080/eventhub/api/events
   ```

---

### Step 3: Run the React + TypeScript Frontend

1. From the repository root, install dependencies:

   ```bash
   npm install
   ```

2. Optional: create a `.env` file if your Tomcat server runs on a custom host or port:

   ```env
   VITE_JAVA_API_URL=http://localhost:8080/eventhub/api
   ```

3. Start the Vite development server:

   ```bash
   npm run dev
   ```

4. To verify TypeScript types and build for production:

   ```bash
   npm run lint
   npm run build
   ```

---

## REST API Endpoints Summary

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/api/auth/login` | Public | Verifies email + SHA-256 password and creates `HttpSession` |
| `POST` | `/api/auth/register` | Public | Registers `ATTENDEE` or `ORGANIZER` (blocks `ADMIN` self-registration) |
| `POST` | `/api/auth/logout` | Authenticated | Invalidates active `HttpSession` |
| `GET` | `/api/events` | Public | Lists campus events joined with organizer info |
| `POST` | `/api/events` | `ORGANIZER` | Submits a new event with `PENDING` status for Admin review |
| `POST` | `/api/admin/approve` | `ADMIN` | Approves or rejects a pending event with a reason |
| `POST` | `/api/tickets/book` | Authenticated | ACID ticket booking with `SELECT ... FOR UPDATE` row locking |
| `GET` | `/api/notifications` | Public / Auth | Fetches campus broadcasts and user-specific notifications |
