const pool = require('../config/database');
const jwt = require('jsonwebtoken');

// Middleware untuk validasi JWT Token (untuk generate API Key)
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({
            success: false,
            error: {
                code: 'TOKEN_MISSING',
                message: 'Token autentikasi tidak ditemukan.'
            },
            timestamp: new Date().toISOString()
        });
    }

    jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
        if (err) {
            return res.status(403).json({
                success: false,
                error: {
                    code: 'TOKEN_INVALID',
                    message: 'Token tidak valid atau telah expired.'
                },
                timestamp: new Date().toISOString()
            });
        }

        req.user = user;
        next();
    });
};

// Middleware untuk validasi API Key (untuk akses data buku)
const authenticateAPIKey = async (req, res, next) => {
    try {
        const apiKey = req.headers['x-api-key'];
        
        if (!apiKey) {
            return res.status(401).json({
                success: false,
                error: {
                    code: 'API_KEY_MISSING',
                    message: 'API Key tidak ditemukan. Sertakan X-API-Key di header.'
                },
                timestamp: new Date().toISOString()
            });
        }

        const [keys] = await pool.query(
            'SELECT id, user_id, is_active FROM api_keys WHERE key_value = ?',
            [apiKey]
        );

        if (keys.length === 0) {
            return res.status(401).json({
                success: false,
                error: {
                    code: 'INVALID_API_KEY',
                    message: 'API Key tidak valid.'
                },
                timestamp: new Date().toISOString()
            });
        }

        if (!keys[0].is_active) {
            return res.status(403).json({
                success: false,
                error: {
                    code: 'API_KEY_INACTIVE',
                    message: 'API Key tidak aktif atau telah direvoke.'
                },
                timestamp: new Date().toISOString()
            });
        }

        // Update last_used
        await pool.query(
            'UPDATE api_keys SET last_used = NOW() WHERE id = ?',
            [keys[0].id]
        );

        // Log request
        await pool.query(
            'INSERT INTO api_logs (api_key_id, endpoint, method, ip_address) VALUES (?, ?, ?, ?)',
            [keys[0].id, req.path, req.method, req.ip]
        );

        req.apiKeyId = keys[0].id;
        req.userId = keys[0].user_id;
        next();
    } catch (error) {
        console.error('Auth middleware error:', error);
        res.status(500).json({
            success: false,
            error: {
                code: 'INTERNAL_ERROR',
                message: 'Terjadi kesalahan pada server.'
            },
            timestamp: new Date().toISOString()
        });
    }
};

// Middleware untuk validasi Admin (untuk CRUD operations)
const authenticateAdmin = async (req, res, next) => {
    try {
        if (!req.user) {
            return res.status(401).json({
                success: false,
                error: {
                    code: 'NOT_AUTHENTICATED',
                    message: 'Anda harus login terlebih dahulu.'
                },
                timestamp: new Date().toISOString()
            });
        }

        const [users] = await pool.query(
            'SELECT id, is_admin FROM users WHERE id = ?',
            [req.user.id]
        );

        if (users.length === 0) {
            return res.status(404).json({
                success: false,
                error: {
                    code: 'USER_NOT_FOUND',
                    message: 'User tidak ditemukan.'
                },
                timestamp: new Date().toISOString()
            });
        }

        if (!users[0].is_admin) {
            return res.status(403).json({
                success: false,
                error: {
                    code: 'FORBIDDEN',
                    message: 'Anda tidak memiliki akses admin.'
                },
                timestamp: new Date().toISOString()
            });
        }

        req.userId = users[0].id;
        next();
    } catch (error) {
        console.error('Admin auth middleware error:', error);
        res.status(500).json({
            success: false,
            error: {
                code: 'INTERNAL_ERROR',
                message: 'Terjadi kesalahan pada server.'
            },
            timestamp: new Date().toISOString()
        });
    }
};

module.exports = { authenticateToken, authenticateAPIKey, authenticateAdmin };