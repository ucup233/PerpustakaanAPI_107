const express = require('express');
const router = express.Router();
const pool = require('../config/database');
const { authenticateToken, authenticateAdmin } = require('../middleware/auth');
const { validateBookData, validateBookUpdate } = require('../middleware/validation');

// Semua route admin memerlukan autentikasi JWT dan validasi admin
router.use(authenticateToken);
router.use(authenticateAdmin);

// CREATE - Tambah buku baru
router.post('/', async (req, res) => {
    try {
        const { isbn, judul, penulis, penerbit, tahun_terbit, kategori, jumlah_halaman, bahasa, deskripsi } = req.body;

        // Validasi input
        const validation = validateBookData({
            isbn,
            judul,
            penulis,
            penerbit,
            tahun_terbit,
            kategori,
            jumlah_halaman,
            bahasa,
            deskripsi
        });

        if (!validation.valid) {
            return res.status(400).json({
                success: false,
                error: {
                    code: 'VALIDATION_ERROR',
                    message: 'Data tidak valid.',
                    details: validation.errors
                },
                timestamp: new Date().toISOString()
            });
        }

        // Check ISBN sudah ada
        const [existingBooks] = await pool.query(
            'SELECT id FROM buku WHERE isbn = ?',
            [isbn]
        );

        if (existingBooks.length > 0) {
            return res.status(409).json({
                success: false,
                error: {
                    code: 'DUPLICATE_ISBN',
                    message: 'ISBN sudah terdaftar dalam sistem.'
                },
                timestamp: new Date().toISOString()
            });
        }

        // Insert buku baru
        const [result] = await pool.query(
            'INSERT INTO buku (isbn, judul, penulis, penerbit, tahun_terbit, kategori, jumlah_halaman, bahasa, deskripsi) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
            [isbn, judul, penulis, penerbit, tahun_terbit, kategori, jumlah_halaman, bahasa || 'Indonesia', deskripsi || null]
        );

        // Ambil data buku yang baru dibuat
        const [newBook] = await pool.query(
            'SELECT * FROM buku WHERE id = ?',
            [result.insertId]
        );

        res.status(201).json({
            success: true,
            message: 'Buku berhasil ditambahkan.',
            data: newBook[0],
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        console.error('Create book error:', error);
        res.status(500).json({
            success: false,
            error: {
                code: 'INTERNAL_ERROR',
                message: 'Gagal menambahkan buku.'
            },
            timestamp: new Date().toISOString()
        });
    }
});

// READ - Ambil semua buku dengan pagination
router.get('/', async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const offset = (page - 1) * limit;

        const [books] = await pool.query(
            'SELECT * FROM buku ORDER BY id DESC LIMIT ? OFFSET ?',
            [limit, offset]
        );

        const [countResult] = await pool.query(
            'SELECT COUNT(*) as total FROM buku'
        );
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

// READ - Ambil buku berdasarkan ID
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
                message: 'Gagal mengambil data buku.'
            },
            timestamp: new Date().toISOString()
        });
    }
});

// UPDATE - Edit buku
router.put('/:id', async (req, res) => {
    try {
        const { isbn, judul, penulis, penerbit, tahun_terbit, kategori, jumlah_halaman, bahasa, deskripsi } = req.body;

        // Validasi input update
        const validation = validateBookUpdate({
            isbn,
            judul,
            penulis,
            penerbit,
            tahun_terbit,
            kategori,
            jumlah_halaman,
            bahasa,
            deskripsi
        });

        if (!validation.valid) {
            return res.status(400).json({
                success: false,
                error: {
                    code: 'VALIDATION_ERROR',
                    message: 'Data tidak valid.',
                    details: validation.errors
                },
                timestamp: new Date().toISOString()
            });
        }

        // Check buku ada
        const [existingBooks] = await pool.query(
            'SELECT * FROM buku WHERE id = ?',
            [req.params.id]
        );

        if (existingBooks.length === 0) {
            return res.status(404).json({
                success: false,
                error: {
                    code: 'NOT_FOUND',
                    message: 'Buku tidak ditemukan.'
                },
                timestamp: new Date().toISOString()
            });
        }

        // Check ISBN jika diubah dan apakah sudah ada
        if (isbn && isbn !== existingBooks[0].isbn) {
            const [isbnCheck] = await pool.query(
                'SELECT id FROM buku WHERE isbn = ?',
                [isbn]
            );

            if (isbnCheck.length > 0) {
                return res.status(409).json({
                    success: false,
                    error: {
                        code: 'DUPLICATE_ISBN',
                        message: 'ISBN sudah terdaftar untuk buku lain.'
                    },
                    timestamp: new Date().toISOString()
                });
            }
        }

        // Build update query dinamis
        const updates = {};
        if (isbn !== undefined) updates.isbn = isbn;
        if (judul !== undefined) updates.judul = judul;
        if (penulis !== undefined) updates.penulis = penulis;
        if (penerbit !== undefined) updates.penerbit = penerbit;
        if (tahun_terbit !== undefined) updates.tahun_terbit = tahun_terbit;
        if (kategori !== undefined) updates.kategori = kategori;
        if (jumlah_halaman !== undefined) updates.jumlah_halaman = jumlah_halaman;
        if (bahasa !== undefined) updates.bahasa = bahasa;
        if (deskripsi !== undefined) updates.deskripsi = deskripsi;

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                success: false,
                error: {
                    code: 'NO_UPDATE_DATA',
                    message: 'Tidak ada data yang diubah.'
                },
                timestamp: new Date().toISOString()
            });
        }

        // Build SQL update dinamis
        const setClause = Object.keys(updates).map(key => `${key} = ?`).join(', ');
        const values = Object.values(updates);
        values.push(req.params.id);

        await pool.query(
            `UPDATE buku SET ${setClause}, updated_at = NOW() WHERE id = ?`,
            values
        );

        // Ambil data buku yang diupdate
        const [updatedBook] = await pool.query(
            'SELECT * FROM buku WHERE id = ?',
            [req.params.id]
        );

        res.json({
            success: true,
            message: 'Buku berhasil diupdate.',
            data: updatedBook[0],
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        console.error('Update book error:', error);
        res.status(500).json({
            success: false,
            error: {
                code: 'INTERNAL_ERROR',
                message: 'Gagal mengupdate buku.'
            },
            timestamp: new Date().toISOString()
        });
    }
});

// DELETE - Hapus buku
router.delete('/:id', async (req, res) => {
    try {
        // Check buku ada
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

        // Delete buku
        await pool.query(
            'DELETE FROM buku WHERE id = ?',
            [req.params.id]
        );

        res.json({
            success: true,
            message: 'Buku berhasil dihapus.',
            data: {
                id: books[0].id,
                judul: books[0].judul
            },
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        console.error('Delete book error:', error);
        res.status(500).json({
            success: false,
            error: {
                code: 'INTERNAL_ERROR',
                message: 'Gagal menghapus buku.'
            },
            timestamp: new Date().toISOString()
        });
    }
});

module.exports = router;
