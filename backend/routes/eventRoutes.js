const express = require('express');
const pool = require('../config/db');
const { verifyToken, authorizeRoles } = require('../middleware/authMiddleware');
const router = express.Router();

// GET /api/events - Filter by month, category, department, or search keyword
router.get('/', async (req, res) => {
    const { month, category, department, search } = req.query;
    let sql = 'SELECT * FROM calendar_events WHERE 1=1';
    const params = [];

    if (month) {
        sql += ' AND MONTH(start_date) = ?';
        params.push(month);
    }
    if (category && category !== 'ALL') {
        sql += ' AND category = ?';
        params.push(category);
    }
    if (department && department !== 'ALL') {
        sql += ' AND (department = ? OR department = "ALL")';
        params.push(department);
    }
    if (search) {
        sql += ' AND (title LIKE ? OR description LIKE ?)';
        params.push(`%${search}%`, `%${search}%`);
    }

    sql += ' ORDER BY start_date ASC';
    try {
        const [events] = await pool.query(sql, params);
        res.json({ count: events.length, events });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// GET /api/events/stats - Summary counts by category
router.get('/stats', async (req, res) => {
    try {
        const [stats] = await pool.query(
            'SELECT category, COUNT(*) AS total FROM calendar_events GROUP BY category'
        );
        res.json(stats);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// POST /api/events - Create event with Holiday-Exam conflict detection
router.post('/', verifyToken, authorizeRoles('ADMIN', 'FACULTY'), async (req, res) => {
    const { semester_id, title, description, category, start_date, end_date, department } = req.body;

    if (new Date(end_date) < new Date(start_date)) {
        return res.status(400).json({ message: 'Validation Error: End date cannot precede start date.' });
    }

    try {
        if (category === 'EXAM' || category === 'DEADLINE') {
            const [conflicts] = await pool.query(
                `SELECT title FROM calendar_events
                 WHERE category = 'HOLIDAY' AND NOT (end_date < ? OR start_date > ?)`,
                [start_date, end_date]
            );
            if (conflicts.length > 0) {
                return res.status(409).json({
                    message: `Schedule Conflict: Overlaps with holiday "${conflicts[0].title}".`
                });
            }
        }

        const [result] = await pool.query(
            `INSERT INTO calendar_events (semester_id, title, description, category, start_date, end_date, department, created_by)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [semester_id || 1, title, description, category, start_date, end_date, department || 'ALL', req.user.user_id]
        );

        res.status(201).json({ message: 'Academic event published', event_id: result.insertId });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// PUT /api/events/:id - Update event
router.put('/:id', verifyToken, authorizeRoles('ADMIN', 'FACULTY'), async (req, res) => {
    const { title, description, category, start_date, end_date, department } = req.body;
    try {
        await pool.query(
            `UPDATE calendar_events 
             SET title=?, description=?, category=?, start_date=?, end_date=?, department=?
             WHERE event_id=?`,
            [title, description, category, start_date, end_date, department, req.params.id]
        );
        res.json({ message: 'Event updated successfully' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// DELETE /api/events/:id - Delete event (Admin only)
router.delete('/:id', verifyToken, authorizeRoles('ADMIN'), async (req, res) => {
    try {
        await pool.query('DELETE FROM calendar_events WHERE event_id = ?', [req.params.id]);
        res.json({ message: 'Event deleted successfully' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// GET /api/events/export/ics - Export schedule to Google/Apple Calendar (.ics)
router.get('/export/ics', async (req, res) => {
    try {
        const [events] = await pool.query('SELECT * FROM calendar_events ORDER BY start_date ASC');
        let ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Academic Calendar System//EN'];

        events.forEach(ev => {
            const dtStart = new Date(ev.start_date).toISOString().slice(0, 10).replace(/-/g, '');
            const dtEnd = new Date(ev.end_date).toISOString().slice(0, 10).replace(/-/g, '');
            ics.push(
                'BEGIN:VEVENT',
                `UID:event-${ev.event_id}@academic-calendar`,
                `DTSTART;VALUE=DATE:${dtStart}`,
                `DTEND;VALUE=DATE:${dtEnd}`,
                `SUMMARY:[${ev.category}] ${ev.title}`,
                `DESCRIPTION:${ev.description || ''}`,
                'END:VEVENT'
            );
        });

        ics.push('END:VCALENDAR');
        res.setHeader('Content-Type', 'text/calendar');
        res.setHeader('Content-Disposition', 'attachment; filename="academic-calendar.ics"');
        res.send(ics.join('\r\n'));
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
