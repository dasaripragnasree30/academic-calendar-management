const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../config/db');
const router = express.Router();

// POST /api/auth/register
router.post('/register', async (req, res) => {
    const { full_name, email, password, role, department } = req.body;
    try {
        const hashed = await bcrypt.hash(password, 10);
        const [result] = await pool.query(
            'INSERT INTO users (full_name, email, password_hash, role, department) VALUES (?, ?, ?, ?, ?)',
            [full_name, email, hashed, role || 'STUDENT', department || 'CSE']
        );
        res.status(201).json({ message: 'User registered successfully', user_id: result.insertId });
    } catch (err) {
        res.status(400).json({ error: 'Email already exists or invalid input' });
    }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
    const { email, password } = req.body;
    try {
        const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
        if (rows.length === 0) return res.status(404).json({ message: 'User not found' });

        const user = rows[0];
        const valid = await bcrypt.compare(password, user.password_hash);
        if (!valid) return res.status(401).json({ message: 'Invalid credentials' });

        const token = jwt.sign(
            { user_id: user.user_id, role: user.role, department: user.department },
            process.env.JWT_SECRET || 'se_project_secret_key',
            { expiresIn: '6h' }
        );

        res.json({
            token,
            user: { name: user.full_name, role: user.role, department: user.department }
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
