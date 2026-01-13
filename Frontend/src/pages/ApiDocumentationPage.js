import React, { useState } from 'react';
import styles from './ApiDocumentationPage.module.css';
import { FiChevronDown, FiChevronUp, FiCopy, FiCheck } from 'react-icons/fi';

export default function ApiDocumentationPage() {
  const [expandedEndpoint, setExpandedEndpoint] = useState(null);
  const [copiedCode, setCopiedCode] = useState(null);

  const handleCopyCode = (code, id) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(id);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const endpoints = [
    {
      id: 'auth-register',
      category: 'Authentication',
      method: 'POST',
      path: '/api/auth/register',
      description: 'Registrasi akun baru',
      auth: 'Tidak diperlukan',
      parameters: [
        { name: 'name', type: 'string', required: true, description: 'Nama lengkap user' },
        { name: 'email', type: 'string', required: true, description: 'Email user (unik)' },
        { name: 'password', type: 'string', required: true, description: 'Password minimal 6 karakter' }
      ],
      requestExample: `POST /api/auth/register
Content-Type: application/json

{
  "name": "Yusuf Hidayatullah",
  "email": "yusuf@example.com",
  "password": "password123"
}`,
      responseExample: `{
  "success": true,
  "data": {
    "id": 1,
    "name": "Yusuf Hidayatullah",
    "email": "yusuf@example.com",
    "message": "Registrasi berhasil! Silakan login untuk mendapatkan token."
  },
  "timestamp": "2024-01-11T10:30:00.000Z"
}`
    },
    {
      id: 'auth-login',
      category: 'Authentication',
      method: 'POST',
      path: '/api/auth/login',
      description: 'Login dan dapatkan JWT Token',
      auth: 'Tidak diperlukan',
      parameters: [
        { name: 'email', type: 'string', required: true, description: 'Email terdaftar' },
        { name: 'password', type: 'string', required: true, description: 'Password' }
      ],
      requestExample: `POST /api/auth/login
Content-Type: application/json

{
  "email": "yusuf@example.com",
  "password": "password123"
}`,
      responseExample: `{
  "success": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": 1,
      "name": "Yusuf Hidayatullah",
      "email": "yusuf@example.com"
    },
    "message": "Login berhasil! Gunakan token ini untuk generate API Key."
  },
  "timestamp": "2024-01-11T10:30:00.000Z"
}`
    },
    {
      id: 'keys-generate',
      category: 'API Keys',
      method: 'POST',
      path: '/api/keys/generate',
      description: 'Generate API Key baru',
      auth: 'JWT Token (Authorization: Bearer <token>)',
      parameters: [
        { name: 'name', type: 'string', required: true, description: 'Nama API Key' }
      ],
      requestExample: `POST /api/keys/generate
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json

{
  "name": "Mobile App"
}`,
      responseExample: `{
  "success": true,
  "data": {
    "api_key": "abc123def456ghi789jklmnopqrstuvwxyz",
    "name": "Mobile App",
    "message": "API Key berhasil dibuat. Simpan API Key ini dengan aman! Gunakan untuk akses data buku."
  },
  "timestamp": "2024-01-11T10:30:00.000Z"
}`
    },
    {
      id: 'keys-list',
      category: 'API Keys',
      method: 'GET',
      path: '/api/keys/my-keys',
      description: 'Ambil daftar API Keys milik user',
      auth: 'JWT Token (Authorization: Bearer <token>)',
      parameters: [],
      requestExample: `GET /api/keys/my-keys
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...`,
      responseExample: `{
  "success": true,
  "data": {
    "keys": [
      {
        "id": 1,
        "key_value": "abc123def456ghi789jklmnopqrstuvwxyz",
        "name": "Mobile App",
        "is_active": true,
        "created_at": "2024-01-11T10:30:00.000Z",
        "last_used": "2024-01-11T15:45:00.000Z"
      }
    ],
    "total": 1
  },
  "timestamp": "2024-01-11T10:30:00.000Z"
}`
    },
    {
      id: 'keys-deactivate',
      category: 'API Keys',
      method: 'PATCH',
      path: '/api/keys/:keyId/deactivate',
      description: 'Nonaktifkan API Key sementara',
      auth: 'JWT Token (Authorization: Bearer <token>)',
      parameters: [
        { name: 'keyId', type: 'integer', required: true, description: 'ID dari API Key (path parameter)' }
      ],
      requestExample: `PATCH /api/keys/1/deactivate
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...`,
      responseExample: `{
  "success": true,
  "data": {
    "message": "API Key berhasil dinonaktifkan."
  },
  "timestamp": "2024-01-11T10:30:00.000Z"
}`
    },
    {
      id: 'keys-delete',
      category: 'API Keys',
      method: 'DELETE',
      path: '/api/keys/:keyId',
      description: 'Hapus API Key secara permanen',
      auth: 'JWT Token (Authorization: Bearer <token>)',
      parameters: [
        { name: 'keyId', type: 'integer', required: true, description: 'ID dari API Key (path parameter)' }
      ],
      requestExample: `DELETE /api/keys/1
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...`,
      responseExample: `{
  "success": true,
  "data": {
    "message": "API Key berhasil dihapus permanen."
  },
  "timestamp": "2024-01-11T10:30:00.000Z"
}`
    },
    {
      id: 'books-list',
      category: 'Books',
      method: 'GET',
      path: '/api/v1/books',
      description: 'Ambil daftar buku dengan pagination',
      auth: 'API Key (X-API-Key: <api_key>)',
      parameters: [
        { name: 'page', type: 'integer', required: false, description: 'Nomor halaman (default: 1)' },
        { name: 'limit', type: 'integer', required: false, description: 'Jumlah data per halaman (default: 10)' },
        { name: 'kategori', type: 'string', required: false, description: 'Filter berdasarkan kategori' },
        { name: 'penulis', type: 'string', required: false, description: 'Filter berdasarkan penulis' },
        { name: 'tahun', type: 'integer', required: false, description: 'Filter berdasarkan tahun terbit' }
      ],
      requestExample: `GET /api/v1/books?page=1&limit=10&kategori=Fiction
X-API-Key: abc123def456ghi789jklmnopqrstuvwxyz`,
      responseExample: `{
  "success": true,
  "data": {
    "books": [
      {
        "id": 1,
        "judul": "Harry Potter and the Philosopher's Stone",
        "penulis": "J.K. Rowling",
        "isbn": "978-0-747-53260-7",
        "kategori": "Fiction",
        "tahun_terbit": 1997
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 250,
      "total_pages": 25
    }
  },
  "timestamp": "2024-01-11T10:30:00.000Z"
}`
    },
    {
      id: 'books-detail',
      category: 'Books',
      method: 'GET',
      path: '/api/v1/books/:id',
      description: 'Ambil detail buku berdasarkan ID',
      auth: 'API Key (X-API-Key: <api_key>)',
      parameters: [
        { name: 'id', type: 'integer', required: true, description: 'ID buku (path parameter)' }
      ],
      requestExample: `GET /api/v1/books/1
X-API-Key: abc123def456ghi789jklmnopqrstuvwxyz`,
      responseExample: `{
  "success": true,
  "data": {
    "id": 1,
    "judul": "Harry Potter and the Philosopher's Stone",
    "penulis": "J.K. Rowling",
    "isbn": "978-0-747-53260-7",
    "kategori": "Fiction",
    "tahun_terbit": 1997
  },
  "timestamp": "2024-01-11T10:30:00.000Z"
}`
    },
    {
      id: 'books-search',
      category: 'Books',
      method: 'GET',
      path: '/api/v1/books/search/query',
      description: 'Cari buku berdasarkan keyword',
      auth: 'API Key (X-API-Key: <api_key>)',
      parameters: [
        { name: 'q', type: 'string', required: true, description: 'Query pencarian (judul, penulis, atau ISBN)' }
      ],
      requestExample: `GET /api/v1/books/search/query?q=Harry%20Potter
X-API-Key: abc123def456ghi789jklmnopqrstuvwxyz`,
      responseExample: `{
  "success": true,
  "data": {
    "query": "Harry Potter",
    "count": 7,
    "books": [
      {
        "id": 1,
        "judul": "Harry Potter and the Philosopher's Stone",
        "penulis": "J.K. Rowling",
        "isbn": "978-0-747-53260-7",
        "kategori": "Fiction",
        "tahun_terbit": 1997
      }
    ]
  },
  "timestamp": "2024-01-11T10:30:00.000Z"
}`
    },
    {
      id: 'stats',
      category: 'Statistics',
      method: 'GET',
      path: '/api/v1/stats',
      description: 'Ambil statistik penggunaan API',
      auth: 'API Key (X-API-Key: <api_key>)',
      parameters: [],
      requestExample: `GET /api/v1/stats
X-API-Key: abc123def456ghi789jklmnopqrstuvwxyz`,
      responseExample: `{
  "success": true,
  "data": {
    "total_requests_all_time": 1250,
    "daily_stats": [
      {
        "total_requests": 45,
        "date": "2024-01-11"
      },
      {
        "total_requests": 38,
        "date": "2024-01-10"
      }
    ]
  },
  "timestamp": "2024-01-11T10:30:00.000Z"
}`
    }
  ];

  const categories = [...new Set(endpoints.map(e => e.category))];

  return (
    <div className="container">
      <div className={styles.apiDocPage}>
        <div className={styles.header}>
          <h1>📚 API Documentation</h1>
          <p>Dokumentasi lengkap semua endpoint Perpustakaan API</p>
        </div>

        <div className={styles.intro}>
          <h2>Pengenalan</h2>
          <p>
            Perpustakaan API adalah REST API yang menyediakan akses ke data buku dan manajemen API Keys. 
            API ini menggunakan dua jenis autentikasi: JWT Token untuk manajemen, dan API Key untuk akses data.
          </p>
        </div>

        <div className={styles.authenticationGuide}>
          <h2>🔐 Tipe Autentikasi</h2>
          <div className={styles.authTypes}>
            <div className={styles.authCard}>
              <h3>JWT Token</h3>
              <p>Untuk operasi manajemen akun dan API Keys</p>
              <code>Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...</code>
            </div>
            <div className={styles.authCard}>
              <h3>API Key</h3>
              <p>Untuk akses data buku dan statistik</p>
              <code>X-API-Key: abc123def456ghi789jklmnopqrstuvwxyz</code>
            </div>
          </div>
        </div>

        <div className={styles.endpointsList}>
          <h2>📍 Endpoints</h2>
          {categories.map((category) => (
            <div key={category} className={styles.categorySection}>
              <h3 className={styles.categoryTitle}>{category}</h3>
              {endpoints
                .filter((ep) => ep.category === category)
                .map((endpoint) => (
                  <div key={endpoint.id} className={styles.endpointCard}>
                    <div
                      className={styles.endpointHeader}
                      onClick={() =>
                        setExpandedEndpoint(
                          expandedEndpoint === endpoint.id ? null : endpoint.id
                        )
                      }
                    >
                      <div className={styles.methodPath}>
                        <span className={`${styles.method} ${styles[endpoint.method.toLowerCase()]}`}>
                          {endpoint.method}
                        </span>
                        <span className={styles.path}>{endpoint.path}</span>
                      </div>
                      <div className={styles.description}>{endpoint.description}</div>
                      <button className={styles.expandBtn}>
                        {expandedEndpoint === endpoint.id ? <FiChevronUp /> : <FiChevronDown />}
                      </button>
                    </div>

                    {expandedEndpoint === endpoint.id && (
                      <div className={styles.endpointDetails}>
                        <div className={styles.section}>
                          <h4>Autentikasi</h4>
                          <div className={styles.authInfo}>
                            <code>{endpoint.auth}</code>
                          </div>
                        </div>

                        {endpoint.parameters.length > 0 && (
                          <div className={styles.section}>
                            <h4>Parameter</h4>
                            <table className={styles.paramTable}>
                              <thead>
                                <tr>
                                  <th>Nama</th>
                                  <th>Tipe</th>
                                  <th>Wajib</th>
                                  <th>Deskripsi</th>
                                </tr>
                              </thead>
                              <tbody>
                                {endpoint.parameters.map((param, idx) => (
                                  <tr key={idx}>
                                    <td className={styles.paramName}>{param.name}</td>
                                    <td className={styles.paramType}>{param.type}</td>
                                    <td className={styles.paramRequired}>
                                      {param.required ? '✅ Ya' : '❌ Tidak'}
                                    </td>
                                    <td>{param.description}</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        )}

                        <div className={styles.section}>
                          <h4>Contoh Request</h4>
                          <div className={styles.codeBlock}>
                            <button
                              className={styles.copyBtn}
                              onClick={() => handleCopyCode(endpoint.requestExample, `req-${endpoint.id}`)}
                              title="Salin"
                            >
                              {copiedCode === `req-${endpoint.id}` ? <FiCheck /> : <FiCopy />}
                            </button>
                            <pre>
                              <code>{endpoint.requestExample}</code>
                            </pre>
                          </div>
                        </div>

                        <div className={styles.section}>
                          <h4>Contoh Response</h4>
                          <div className={styles.codeBlock}>
                            <button
                              className={styles.copyBtn}
                              onClick={() => handleCopyCode(endpoint.responseExample, `res-${endpoint.id}`)}
                              title="Salin"
                            >
                              {copiedCode === `res-${endpoint.id}` ? <FiCheck /> : <FiCopy />}
                            </button>
                            <pre>
                              <code>{endpoint.responseExample}</code>
                            </pre>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
            </div>
          ))}
        </div>

        <div className={styles.flowSection}>
          <h2>⚡ Alur Penggunaan API</h2>
          <div className={styles.flowSteps}>
            <div className={styles.step}>
              <div className={styles.stepNumber}>1</div>
              <h4>Register atau Login</h4>
              <p>POST /api/auth/register atau /api/auth/login</p>
              <p className={styles.result}>→ Dapatkan JWT Token</p>
            </div>
            <div className={styles.step}>
              <div className={styles.stepNumber}>2</div>
              <h4>Generate API Key</h4>
              <p>POST /api/keys/generate</p>
              <p className={styles.result}>→ Dapatkan API Key</p>
            </div>
            <div className={styles.step}>
              <div className={styles.stepNumber}>3</div>
              <h4>Akses Data</h4>
              <p>GET /api/v1/books</p>
              <p className={styles.result}>→ Dapatkan Data Buku</p>
            </div>
          </div>
        </div>

        <div className={styles.notesSection}>
          <h2>📝 Catatan Penting</h2>
          <ul className={styles.notesList}>
            <li>Semua response berformat JSON</li>
            <li>JWT Token berlaku selama 24 jam</li>
            <li>API Key tidak memiliki masa expired</li>
            <li>Gunakan query parameter untuk filter dan pagination</li>
            <li>Status code 200 berarti request berhasil, 4xx berarti client error, 5xx berarti server error</li>
            <li>Setiap response memiliki field <code>success</code> dan <code>timestamp</code></li>
          </ul>
        </div>
      </div>
    </div>
  );
}
