const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const pool = require('../config/database');

// Register
router.post('/register', async (req, res) => {
    try {
        const { name, email, password } = req.body;

        // Validasi input
        if (!name || !email || !password) {
            return res.status(400).json({
                success: false,
                error: {
                    code: 'MISSING_FIELDS',
                    message: 'Name, email, dan password wajib diisi.'
                },
                timestamp: new Date().toISOString()
            });
        }

        // Validasi email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return res.status(400).json({
                success: false,
                error: {
                    code: 'INVALID_EMAIL',
                    message: 'Format email tidak valid.'
                },
                timestamp: new Date().toISOString()
            });
        }

        // Validasi password minimal 6 karakter
        if (password.length < 6) {
            return res.status(400).json({
                success: false,
                error: {
                    code: 'PASSWORD_TOO_SHORT',
                    message: 'Password minimal 6 karakter.'
                },
                timestamp: new Date().toISOString()
            });
        }

        // Check email sudah terdaftar
        const [existingUsers] = await pool.query(
            'SELECT id FROM users WHERE email = ?',
            [email]
        );

        if (existingUsers.length > 0) {
            return res.status(409).json({
                success: false,
                error: {
                    code: 'EMAIL_EXISTS',
                    message: 'Email sudah terdaftar.'
                },
                timestamp: new Date().toISOString()
            });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Insert user
        const [result] = await pool.query(
            'INSERT INTO users (name, email, password) VALUES (?, ?, ?)',
            [name, email, hashedPassword]
        );

        res.status(201).json({
            success: true,
            data: {
                id: result.insertId,
                name: name,
                email: email,
                message: 'Registrasi berhasil! Silakan login untuk mendapatkan token.'
            },
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        console.error('Register error:', error);
        res.status(500).json({
            success: false,
            error: {
                code: 'INTERNAL_ERROR',
                message: 'Gagal melakukan registrasi.'
            },
            timestamp: new Date().toISOString()
        });
    }
});

// Login
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        // Validasi input
        if (!email || !password) {
            return res.status(400).json({
                success: false,
                error: {
                    code: 'MISSING_FIELDS',
                    message: 'Email dan password wajib diisi.'
                },
                timestamp: new Date().toISOString()
            });
        }

        // Cari user
        const [users] = await pool.query(
            'SELECT id, name, email, password, is_admin FROM users WHERE email = ?',
            [email]
        );

        if (users.length === 0) {
            return res.status(401).json({
                success: false,
                error: {
                    code: 'INVALID_CREDENTIALS',
                    message: 'Email atau password salah.'
                },
                timestamp: new Date().toISOString()
            });
        }

        const user = users[0];

        // Verify password
        const validPassword = await bcrypt.compare(password, user.password);
        if (!validPassword) {
            return res.status(401).json({
                success: false,
                error: {
                    code: 'INVALID_CREDENTIALS',
                    message: 'Email atau password salah.'
                },
                timestamp: new Date().toISOString()
            });
        }

        // Generate JWT token
        const token = jwt.sign(
            { id: user.id, email: user.email },
            process.env.JWT_SECRET,
            { expiresIn: '24h' }
        );

        res.json({
            success: true,
            data: {
                token: token,
                user: {
                    id: user.id,
                    name: user.name,
                    email: user.email,
                    is_admin: user.is_admin || false
                },
                message: 'Login berhasil! Gunakan token ini untuk generate API Key.'
            },
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({
            success: false,
            error: {
                code: 'INTERNAL_ERROR',
                message: 'Gagal melakukan login.'
            },
            timestamp: new Date().toISOString()
        });
    }
});

module.exports = router;