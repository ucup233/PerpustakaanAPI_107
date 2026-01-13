const express = require('express');
const router = express.Router();
const pool = require('../config/database');
const { authenticateAPIKey } = require('../middleware/auth');

// Semua route memerlukan API Key
router.use(authenticateAPIKey);

// Get all books with pagination
router.get('/', async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const offset = (page - 1) * limit;
        
        const kategori = req.query.kategori;
        const penulis = req.query.penulis;
        const tahun = req.query.tahun;

        let query = 'SELECT * FROM buku WHERE 1=1';
        let countQuery = 'SELECT COUNT(*) as total FROM buku WHERE 1=1';
        const params = [];

        if (kategori) {
            query += ' AND LOWER(kategori) = LOWER(?)';
            countQuery += ' AND LOWER(kategori) = LOWER(?)';
            params.push(kategori);
        }

        if (penulis) {
            query += ' AND LOWER(penulis) LIKE LOWER(?)';
            countQuery += ' AND LOWER(penulis) LIKE LOWER(?)';
            params.push(`%${penulis}%`);
        }

        if (tahun) {
            query += ' AND tahun_terbit = ?';
            countQuery += ' AND tahun_terbit = ?';
            params.push(tahun);
        }

        query += ' ORDER BY id DESC LIMIT ? OFFSET ?';

        const [books] = await pool.query(query, [...params, limit, offset]);
        const [countResult] = await pool.query(countQuery, params);
        const total = countResult[0].total;

        res.json({
            success: true,
            data: {
                books: books,
                pagination: {
                    page: page,
                    limit: limit,
                    total: total,
                    total_pages: Math.ceil(total / limit)
                }
            },
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        console.error('Get books error:', error);
        res.status(500).json({
            success: false,
            error: {
                code: 'INTERNAL_ERROR',
                message: 'Gagal mengambil data buku.'
            },
            timestamp: new Date().toISOString()
        });
    }
});

// Search books (HARUS SEBELUM /:id agar tidak tertangkap parameter)
router.get('/search', async (req, res) => {
    try {
        const searchQuery = req.query.q;

        if (!searchQuery) {
            return res.status(400).json({
                success: false,
                error: {
                    code: 'MISSING_QUERY',
                    message: 'Parameter q (query) wajib diisi.'
                },
                timestamp: new Date().toISOString()
            });
        }

        const [books] = await pool.query(
            'SELECT * FROM buku WHERE LOWER(judul) LIKE LOWER(?) OR LOWER(penulis) LIKE LOWER(?) OR isbn LIKE ?',
            [`%${searchQuery}%`, `%${searchQuery}%`, `%${searchQuery}%`]
        );

        res.json({
            success: true,
            data: {
                query: searchQuery,
                count: books.length,
                books: books
            },
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        console.error('Search books error:', error);
        res.status(500).json({
            success: false,
            error: {
                code: 'INTERNAL_ERROR',
                message: 'Gagal mencari buku.'
            },
            timestamp: new Date().toISOString()
        });
    }
});


// Get book by ID (HARUS PALING AKHIR)
router.get('/:id', async (req, res) => {
    try {
        const [books] = await pool.query(
            'SELECT * FROM buku WHERE id = ?',
            [req.params.id]
        );

        if (books.length === 0) {
            return res.status(404).json({
                success: false,
                error: {
                    code: 'NOT_FOUND',
                    message: 'Buku tidak ditemukan.'
                },
                timestamp: new Date().toISOString()
            });
        }

        res.json({
            success: true,
            data: books[0],
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        console.error('Get book error:', error);
        res.status(500).json({
            success: false,
            error: {
                code: 'INTERNAL_ERROR',
                message: 'Gagal mengambil detail buku.'
            },
            timestamp: new Date().toISOString()
        });
    }
});

module.exports = router;