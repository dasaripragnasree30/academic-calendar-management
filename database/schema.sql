CREATE DATABASE IF NOT EXISTS academic_calendar_db;
USE academic_calendar_db;

CREATE TABLE users (
    user_id INT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(120) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('ADMIN', 'FACULTY', 'STUDENT') DEFAULT 'STUDENT',
    department VARCHAR(50) DEFAULT 'CSE',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE semesters (
    semester_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(50) NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    is_active BOOLEAN DEFAULT TRUE
);

CREATE TABLE calendar_events (
    event_id INT AUTO_INCREMENT PRIMARY KEY,
    semester_id INT,
    title VARCHAR(150) NOT NULL,
    description TEXT,
    category ENUM('EXAM', 'HOLIDAY', 'SEMINAR', 'DEADLINE', 'WORKSHOP') NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    department VARCHAR(50) DEFAULT 'ALL',
    created_by INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (semester_id) REFERENCES semesters(semester_id) ON DELETE CASCADE,
    FOREIGN KEY (created_by) REFERENCES users(user_id) ON DELETE SET NULL,
    CONSTRAINT chk_valid_date_range CHECK (end_date >= start_date)
);

INSERT INTO semesters (name, start_date, end_date, is_active)
VALUES ('2026-27 Odd Semester', '2026-07-01', '2026-12-20', TRUE);

INSERT INTO calendar_events (semester_id, title, description, category, start_date, end_date, department)
VALUES 
(1, 'Independence Day', 'National Holiday - College Closed', 'HOLIDAY', '2026-08-15', '2026-08-15', 'ALL'),
(1, 'Mid-Semester Examinations', 'Internal Theory Exams for 2nd Year', 'EXAM', '2026-09-14', '2026-09-19', 'CSE'),
(1, 'SE Project Review & Demo', 'Final source code & documentation submission', 'DEADLINE', '2026-12-10', '2026-12-10', 'CSE');
