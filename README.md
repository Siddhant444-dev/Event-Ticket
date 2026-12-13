# Ticketly — Event Ticket Booking

Ticketly is a full-stack application for discovering upcoming events, booking tickets, and managing bookings. It includes a React single-page application and a REST API with JWT authentication, role-based admin access, and PostgreSQL persistence.

## Features

- Register and sign in with token-based authentication.
- Browse upcoming events and filter by name, venue, category, price, and date.
- Book available tickets and view or cancel your bookings.
- Administer events, including creating, updating, deleting, and adding seats.
- Prevent duplicate event codes, invalid ticket counts, bookings for started events, and unauthorized or repeated cancellations.
- Store each booking's ticket count, booking-time price, total, timestamp, and status.

## Technology

| Area | Technology |
|---|---|
| Backend | Java 17, Spring Boot, Spring Security, Spring Data JPA |
| Database | PostgreSQL |
| Authentication | JWT |
| Frontend | React, Vite, Tailwind CSS |
| Backend tests | JUnit, Spring Boot Test, H2 test database |

## Project layout

```text
Backend/       Spring Boot REST API and backend tests
Frontend/      React single-page application
docs/
  screenshots/ Application screenshots
```

## Run locally

### Requirements

- JDK 17 or newer
- PostgreSQL
- Node.js 20 or newer and npm

### 1. Create and configure the database

Create a PostgreSQL database:

```sql
CREATE DATABASE event_ticket_booking;
```

In PowerShell, configure the database URL and a strong JWT signing secret:

```powershell
$env:DATABASE_URL = "jdbc:postgresql://localhost:5432/event_ticket_booking"
$env:DATABASE_USERNAME = "<your-postgres-username>"
$env:DATABASE_PASSWORD = "<your-local-database-password>"
$env:JWT_SECRET = "<a-random-secret-at-least-32-bytes-long>"
```

The backend reads `DATABASE_URL`, `DATABASE_USERNAME`, and `DATABASE_PASSWORD` from the environment. The application uses PostgreSQL; H2 is used only for tests. Configure a unique JWT secret and appropriate database credentials before deployment.

### 2. Start the backend

In a PowerShell terminal:

```powershell
Set-Location Backend
.\mvnw.cmd spring-boot:run
```

The API starts at `http://localhost:8080`. Hibernate creates or updates the database schema on startup.

### 3. Start the frontend

In a second terminal:

```powershell
Set-Location Frontend
npm ci
npm run dev
```

Open `http://localhost:5173`. The frontend connects to `http://localhost:8080` by default. To use a different backend, copy `.env.example` to `.env` and set `VITE_API_URL`.

The backend's default CORS configuration allows `http://localhost:5173` and `http://localhost:3000`. Set `CORS_ALLOWED_ORIGINS` if your frontend uses another origin.

## Admin access

Newly registered accounts have the `USER` role. To grant admin access, update the account through a trusted PostgreSQL connection:

```sql
UPDATE users SET role = 'ADMIN' WHERE username = '<your-username>';
```

Sign out and sign in again to use the admin event-management page.

## API overview

Protected API endpoints require `Authorization: Bearer <token>`. Event creation, update, deletion, and adding seats require the `ADMIN` role.

| Method | Endpoint | Purpose |
|---|---|---|
| `POST` | `/api/auth/register` | Register a user |
| `POST` | `/api/auth/login` | Sign in and receive a JWT |
| `GET` | `/api/events` | List upcoming events |
| `GET` | `/api/events/search` | Search/filter events |
| `POST` | `/api/events` | Create an event (admin) |
| `PUT` | `/api/events/{id}` | Update an event (admin) |
| `DELETE` | `/api/events/{id}` | Delete an event (admin) |
| `POST` | `/api/events/{id}/book` | Book tickets |
| `POST` | `/api/events/{id}/add-seats` | Add seats (admin) |
| `GET` | `/api/bookings/me` | List the signed-in user's bookings |
| `POST` | `/api/bookings/{id}/cancel` | Cancel an owned booking before the event starts |

Event creation and updates accept `eventCode`, `name`, `venue`, `category`, `eventDateTime`, `ticketPrice`, and `seatsAvailable`. Search supports `name`, `venue`, `category`, `minPrice`, `maxPrice`, `startDate`, and `endDate`. Booking requests use `{"tickets": 2}`; add-seat requests use `{"seats": 50}`.

## Screenshots

The screenshots below show the application's sign-in and registration experience.

![Ticketly sign-in page on desktop](docs/screenshots/login-desktop.png)

![Ticketly registration page on mobile](docs/screenshots/register-mobile.png)

## Tests and checks

Backend test command:

```powershell
Set-Location Backend
.\mvnw.cmd test
```

Latest backend test run: **22 tests passed, 0 failures, 0 errors, 0 skipped**. Backend tests use an isolated in-memory H2 database.

Frontend checks:

```powershell
Set-Location Frontend
npm run build
npm run lint
```

The production build succeeds. The linter currently reports five warnings; no frontend test script is configured.

## My AI Usage

I used GitHub Copilot to generate and refine backend test cases. I ran the tests and reviewed the results. Copilot also assisted in preparing this README; no other AI-generated application-code contributions are claimed here. Before submitting, include the original, unedited AI conversation export(s) in a `prompts/` directory, as required by the assessment.
