const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/keys', require('./routes/apiKeys'));
app.use('/api/books', require('./routes/books'));
app.use('/api/stats', require('./routes/stats'));
app.use('/api/admin/books', require('./routes/adminBooks'));

// Welcome route
app.get('/', (req, res) => {
    res.json({
        message: 'Welcome to Perpustakaan Open API',
        version: '1.0.0',
        authentication_flow: {
            step1: 'POST /api/auth/register - Registrasi akun',
            step2: 'POST /api/auth/login - Login dapat JWT token',
            step3: 'POST /api/keys/generate - Generate API Key (gunakan JWT token)',
            step4: 'GET /api/books - Akses data (gunakan API Key)'
        },
        endpoints: {
            auth: {
                register: 'POST /api/auth/register',
                login: 'POST /api/auth/login'
            },
            api_keys: {
                generate: 'POST /api/keys/generate (requires JWT)',
                list: 'GET /api/keys/my-keys (requires JWT)',
                revoke: 'DELETE /api/keys/:keyId (requires JWT)'
            },
            books: {
                list: 'GET /api/books (requires API Key)',
                detail: 'GET /api/books/:id (requires API Key)',
                search: 'GET /api/books/search/query?q=keyword (requires API Key)'
            },
            stats: 'GET /api/stats (requires API Key)'
        },
        documentation: {
            jwt_usage: 'Gunakan header Authorization: Bearer <token>',
            api_key_usage: 'Gunakan header X-API-Key: <api_key>'
        }
    });
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({
        success: false,
        error: {
            code: 'NOT_FOUND',
            message: 'Endpoint tidak ditemukan.'
        },
        timestamp: new Date().toISOString()
    });
});

// Error handler
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({
        success: false,
        error: {
            code: 'INTERNAL_ERROR',
            message: 'Terjadi kesalahan pada server.'
        },
        timestamp: new Date().toISOString()
    });
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    console.log(`API Documentation: http://localhost:${PORT}`);
});