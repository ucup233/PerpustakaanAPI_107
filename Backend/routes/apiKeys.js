const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const pool = require('../config/database');
const { authenticateToken } = require('../middleware/auth');

// Generate API Key (Butuh login dulu - JWT Token)
router.post('/generate', authenticateToken, async (req, res) => {
    try {
        const { name } = req.body;

        if (!name) {
            return res.status(400).json({
                success: false,
                error: {
                    code: 'MISSING_FIELDS',
                    message: 'Nama API Key wajib diisi.'
                },
                timestamp: new Date().toISOString()
            });
        }

        const apiKey = uuidv4().replace(/-/g, '');

        await pool.query(
            'INSERT INTO api_keys (user_id, key_value, name) VALUES (?, ?, ?)',
            [req.user.id, apiKey, name]
        );

        res.status(201).json({
            success: true,
            data: {
                api_key: apiKey,
                name: name,
                message: 'API Key berhasil dibuat. Simpan API Key ini dengan aman! Gunakan untuk akses data buku.'
            },
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        console.error('Generate API Key error:', error);
        res.status(500).json({
            success: false,
            error: {
                code: 'INTERNAL_ERROR',
                message: 'Gagal membuat API Key.'
            },
            timestamp: new Date().toISOString()
        });
    }
});

// List API Keys milik user
router.get('/my-keys', authenticateToken, async (req, res) => {
    try {
        const [keys] = await pool.query(
            'SELECT id, key_value, name, is_active, created_at, last_used FROM api_keys WHERE user_id = ? ORDER BY created_at DESC',
            [req.user.id]
        );

        res.json({
            success: true,
            data: {
                keys: keys,
                total: keys.length
            },
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        console.error('Get API Keys error:', error);
        res.status(500).json({
            success: false,
            error: {
                code: 'INTERNAL_ERROR',
                message: 'Gagal mengambil daftar API Key.'
            },
            timestamp: new Date().toISOString()
        });
    }
});

// Get first active API Key (auto-load untuk halaman buku)
router.get('/active', authenticateToken, async (req, res) => {
    try {
        const [keys] = await pool.query(
            'SELECT id, key_value, name, is_active, created_at FROM api_keys WHERE user_id = ? AND is_active = 1 ORDER BY created_at DESC LIMIT 1',
            [req.user.id]
        );

        if (keys.length === 0) {
            return res.status(404).json({
                success: false,
                error: {
                    code: 'NO_ACTIVE_KEY',
                    message: 'Tidak ada API Key aktif. Silakan buat API Key baru.'
                },
                timestamp: new Date().toISOString()
            });
        }

        res.json({
            success: true,
            data: {
                api_key: keys[0].key_value,
                name: keys[0].name,
                created_at: keys[0].created_at
            },
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        console.error('Get active API Key error:', error);
        res.status(500).json({
            success: false,
            error: {
                code: 'INTERNAL_ERROR',
                message: 'Gagal mengambil API Key aktif.'
            },
            timestamp: new Date().toISOString()
        });
    }
});

// Deactivate API Key (HARUS SEBELUM DELETE /:keyId)
router.patch('/:keyId/deactivate', authenticateToken, async (req, res) => {
    try {
        const [result] = await pool.query(
            'UPDATE api_keys SET is_active = 0 WHERE id = ? AND user_id = ?',
            [req.params.keyId, req.user.id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                error: {
                    code: 'KEY_NOT_FOUND',
                    message: 'API Key tidak ditemukan.'
                },
                timestamp: new Date().toISOString()
            });
        }

        res.json({
            success: true,
            data: {
                message: 'API Key berhasil dinonaktifkan.'
            },
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        console.error('Deactivate API Key error:', error);
        res.status(500).json({
            success: false,
            error: {
                code: 'INTERNAL_ERROR',
                message: 'Gagal menonaktifkan API Key.'
            },
            timestamp: new Date().toISOString()
        });
    }
});

// Delete API Key (Permanen - HARUS PALING AKHIR)
router.delete('/:keyId', authenticateToken, async (req, res) => {
    try {
        const [result] = await pool.query(
            'DELETE FROM api_keys WHERE id = ? AND user_id = ?',
            [req.params.keyId, req.user.id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                error: {
                    code: 'KEY_NOT_FOUND',
                    message: 'API Key tidak ditemukan.'
                },
                timestamp: new Date().toISOString()
            });
        }

        res.json({
            success: true,
            data: {
                message: 'API Key berhasil dihapus permanen.'
            },
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        console.error('Delete API Key error:', error);
        res.status(500).json({
            success: false,
            error: {
                code: 'INTERNAL_ERROR',
                message: 'Gagal menghapus API Key.'
            },
            timestamp: new Date().toISOString()
        });
    }
});

module.exports = router;