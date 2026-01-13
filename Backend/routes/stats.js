const express = require('express');
const router = express.Router();
const pool = require('../config/database');
const { authenticateAPIKey } = require('../middleware/auth');

router.use(authenticateAPIKey);

// Get API usage statistics
router.get('/', async (req, res) => {
    try {
        const [stats] = await pool.query(`
            SELECT 
                COUNT(*) as total_requests,
                DATE(created_at) as date
            FROM api_logs
            WHERE api_key_id = ?
            GROUP BY DATE(created_at)
            ORDER BY date DESC
            LIMIT 30
        `, [req.apiKeyId]);

        const [totalCount] = await pool.query(
            'SELECT COUNT(*) as total FROM api_logs WHERE api_key_id = ?',
            [req.apiKeyId]
        );

        res.json({
            success: true,
            data: {
                total_requests_all_time: totalCount[0].total,
                daily_stats: stats
            },
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        console.error('Get stats error:', error);
        res.status(500).json({
            success: false,
            error: {
                code: 'INTERNAL_ERROR',
                message: 'Gagal mengambil statistik.'
            },
            timestamp: new Date().toISOString()
        });
    }
});

module.exports = router;