# Academic Calendar Management System

A full-stack Software Engineering (SE) project built to manage university semester schedules, prevent holiday-exam clashes, and provide role-based calendar access for Admins, Faculty, and Students.

## Core Features
- **Role-Based Access Control (RBAC):** JWT-secured authentication separating `ADMIN`, `FACULTY`, and `STUDENT` permissions.
- **Automated Conflict Detection:** Blocks scheduling exams or submission deadlines on declared college holidays.
- **Smart Filtering & Search:** Filter events by Department (`CSE`, `ECE`, `MECH`, `ALL`), Month, Category, or Keyword.
- **Calendar Sync (`.ics` Export):** One-click export to Google Calendar, Outlook, or Apple Calendar.

## REST API Endpoints

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Register a new Admin, Faculty, or Student |
| `POST` | `/api/auth/login` | Public | Login and receive a JWT access token |
| `GET` | `/api/events` | Public | Fetch events (`?month=`, `?category=`, `?department=`, `?search=`) |
| `GET` | `/api/events/stats` | Public | Get event counts grouped by category |
| `POST` | `/api/events` | Admin, Faculty | Create a new event with Holiday-Exam conflict validation |
| `PUT` | `/api/events/:id` | Admin, Faculty | Update an existing calendar event |
| `DELETE` | `/api/events/:id` | Admin | Delete a calendar event |
| `GET` | `/api/events/export/ics` | Public | Download semester schedule as an `.ics` calendar file |

## Tech Stack
- **Frontend:** React.js
- **Backend:** Node.js, Express.js, JWT, bcryptjs
- **Database:** MySQL
