import React, { useState, useEffect } from 'react';
import { useAuthStore } from '../store/authStore';
import { FiUser, FiMail, FiKey, FiBarChart2, FiEdit2, FiTrash2, FiPlus } from 'react-icons/fi';
import { useNavigate } from 'react-router-dom';
import { adminBooksAPI } from '../api/apiClient';
import styles from './DashboardPage.module.css';

export default function DashboardPage() {
  const { user, apiKey, token, isAdmin } = useAuthStore();
  const navigate = useNavigate();
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [isAdminUser, setIsAdminUser] = useState(false);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, total_pages: 0 });
  const [formErrors, setFormErrors] = useState([]);

  const [formData, setFormData] = useState({
    isbn: '',
    judul: '',
    penulis: '',
    penerbit: '',
    tahun_terbit: new Date().getFullYear(),
    kategori: '',
    jumlah_halaman: '',
    bahasa: 'Indonesia',
    deskripsi: '',
  });

  // Check if user is admin
  useEffect(() => {
    const adminStatus = isAdmin();
    setIsAdminUser(adminStatus);
  }, [user, isAdmin]);

  // Load books for admin
  useEffect(() => {
    if (isAdminUser) {
      loadBooks();
    }
  }, [isAdminUser, pagination.page]);

  const loadBooks = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await adminBooksAPI.getBooks(token, pagination.page, pagination.limit);
      if (response.success) {
        setBooks(response.data.books);
        setPagination(response.data.pagination);
      }
    } catch (err) {
      setError('Gagal memuat daftar buku');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddBook = async (e) => {
    e.preventDefault();
    setFormErrors([]);
    setError(null);

    try {
      setLoading(true);
      console.log('Sending book data:', formData);
      const response = await adminBooksAPI.createBook(token, formData);
      console.log('Server response:', response);

      if (response.success) {
        setSuccess('Buku berhasil ditambahkan');
        setFormData({
          isbn: '',
          judul: '',
          penulis: '',
          penerbit: '',
          tahun_terbit: new Date().getFullYear(),
          kategori: '',
          jumlah_halaman: '',
          bahasa: 'Indonesia',
          deskripsi: '',
        });
        setShowForm(false);
        loadBooks();
        setTimeout(() => setSuccess(null), 3000);
      } else {
        if (response.error?.details) {
          setFormErrors(response.error.details);
        } else {
          setError(response.error?.message || 'Gagal menambah buku');
        }
      }
    } catch (err) {
      console.error('Error creating book:', err);
      const errorMsg = err.response?.data?.error?.details || 
                      err.response?.data?.error?.message || 
                      'Terjadi kesalahan';
      if (Array.isArray(errorMsg)) {
        setFormErrors(errorMsg);
      } else {
        setError(errorMsg);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateBook = async (e) => {
    e.preventDefault();
    setFormErrors([]);
    setError(null);

    try {
      setLoading(true);
      const response = await adminBooksAPI.updateBook(token, editingId, formData);

      if (response.success) {
        setSuccess('Buku berhasil diupdate');
        setFormData({
          isbn: '',
          judul: '',
          penulis: '',
          penerbit: '',
          tahun_terbit: new Date().getFullYear(),
          kategori: '',
          jumlah_halaman: '',
          bahasa: 'Indonesia',
          deskripsi: '',
        });
        setEditingId(null);
        setShowForm(false);
        loadBooks();
        setTimeout(() => setSuccess(null), 3000);
      } else {
        if (response.error?.details) {
          setFormErrors(response.error.details);
        } else {
          setError(response.error?.message || 'Gagal mengupdate buku');
        }
      }
    } catch (err) {
      const errorMsg = err.response?.data?.error?.details || 
                      err.response?.data?.error?.message || 
                      'Terjadi kesalahan';
      if (Array.isArray(errorMsg)) {
        setFormErrors(errorMsg);
      } else {
        setError(errorMsg);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteBook = async (id) => {
    if (window.confirm('Yakin ingin menghapus buku ini?')) {
      try {
        setLoading(true);
        const response = await adminBooksAPI.deleteBook(token, id);

        if (response.success) {
          setSuccess('Buku berhasil dihapus');
          loadBooks();
          setTimeout(() => setSuccess(null), 3000);
        } else {
          setError(response.error?.message || 'Gagal menghapus buku');
        }
      } catch (err) {
        setError('Gagal menghapus buku');
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
  };

  const handleEditBook = (book) => {
    setFormData({
      isbn: book.isbn,
      judul: book.judul,
      penulis: book.penulis,
      penerbit: book.penerbit,
      tahun_terbit: book.tahun_terbit,
      kategori: book.kategori,
      jumlah_halaman: book.jumlah_halaman,
      bahasa: book.bahasa || 'Indonesia',
      deskripsi: book.deskripsi || '',
    });
    setEditingId(book.id);
    setShowForm(true);
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingId(null);
    setFormData({
      isbn: '',
      judul: '',
      penulis: '',
      penerbit: '',
      tahun_terbit: new Date().getFullYear(),
      kategori: '',
      jumlah_halaman: '',
      bahasa: 'Indonesia',
      deskripsi: '',
    });
    setFormErrors([]);
  };

  // Admin Dashboard
  if (isAdminUser) {
    return (
      <div className="container">
        <div className={styles.dashboard}>
          <h1>Admin Dashboard 👨‍💼</h1>

          <div className={styles.welcomeCard}>
            <h2>Selamat datang, {user?.name}!</h2>
            <p>Kelola koleksi buku perpustakaan</p>
          </div>

          {error && <div className="alert alert-error">{error}</div>}
          {success && <div className="alert alert-success">{success}</div>}

          <div className={styles.adminSection}>
            <div className={styles.sectionHeader}>
              <h2>📚 Manajemen Buku</h2>
              <button 
                className="btn btn-primary btn-small" 
                onClick={() => setShowForm(!showForm)}
              >
                <FiPlus /> {showForm ? 'Batal' : 'Tambah Buku'}
              </button>
            </div>

            {showForm && (
              <div className={`card ${styles.formCard}`}>
                <h3>{editingId ? 'Edit Buku' : 'Tambah Buku Baru'}</h3>
                
                {formErrors.length > 0 && (
                  <div className="alert alert-error">
                    <ul>
                      {formErrors.map((err, idx) => <li key={idx}>{err}</li>)}
                    </ul>
                  </div>
                )}

                <form onSubmit={editingId ? handleUpdateBook : handleAddBook}>
                  <div className={styles.formGrid}>
                    <div className="form-group">
                      <label>ISBN *</label>
                      <input
                        type="text"
                        value={formData.isbn}
                        onChange={(e) => setFormData({...formData, isbn: e.target.value})}
                        disabled={editingId ? true : false}
                        required
                      />
                    </div>

                    <div className="form-group">
                      <label>Judul *</label>
                      <input
                        type="text"
                        value={formData.judul}
                        onChange={(e) => setFormData({...formData, judul: e.target.value})}
                        required
                      />
                    </div>

                    <div className="form-group">
                      <label>Penulis *</label>
                      <input
                        type="text"
                        value={formData.penulis}
                        onChange={(e) => setFormData({...formData, penulis: e.target.value})}
                        required
                      />
                    </div>

                    <div className="form-group">
                      <label>Penerbit *</label>
                      <input
                        type="text"
                        value={formData.penerbit}
                        onChange={(e) => setFormData({...formData, penerbit: e.target.value})}
                        required
                      />
                    </div>

                    <div className="form-group">
                      <label>Tahun Terbit *</label>
                      <input
                        type="number"
                        value={formData.tahun_terbit}
                        onChange={(e) => setFormData({...formData, tahun_terbit: parseInt(e.target.value)})}
                        required
                      />
                    </div>

                    <div className="form-group">
                      <label>Kategori *</label>
                      <input
                        type="text"
                        value={formData.kategori}
                        onChange={(e) => setFormData({...formData, kategori: e.target.value})}
                        required
                      />
                    </div>

                    <div className="form-group">
                      <label>Jumlah Halaman *</label>
                      <input
                        type="number"
                        value={formData.jumlah_halaman}
                        onChange={(e) => setFormData({...formData, jumlah_halaman: parseInt(e.target.value)})}
                        required
                      />
                    </div>

                    <div className="form-group">
                      <label>Bahasa</label>
                      <input
                        type="text"
                        value={formData.bahasa}
                        onChange={(e) => setFormData({...formData, bahasa: e.target.value})}
                      />
                    </div>

                    <div className="form-group">
                      <label>Deskripsi</label>
                      <textarea
                        value={formData.deskripsi}
                        onChange={(e) => setFormData({...formData, deskripsi: e.target.value})}
                        rows="3"
                      />
                    </div>
                  </div>

                  <div className={styles.formActions}>
                    <button type="submit" className="btn btn-primary" disabled={loading}>
                      {loading ? 'Menyimpan...' : editingId ? 'Update' : 'Tambah'}
                    </button>
                    <button type="button" className="btn btn-secondary" onClick={handleCancel}>
                      Batal
                    </button>
                  </div>
                </form>
              </div>
            )}

            <div className={`card ${styles.booksTableCard}`}>
              {loading && !showForm ? <p>Memuat buku...</p> : (
                <>
                  <div className={styles.tableWrapper}>
                    <table>
                      <thead>
                        <tr>
                          <th>ISBN</th>
                          <th>Judul</th>
                          <th>Penulis</th>
                          <th>Kategori</th>
                          <th>Aksi</th>
                        </tr>
                      </thead>
                      <tbody>
                        {books.map((book) => (
                          <tr key={book.id}>
                            <td>{book.isbn}</td>
                            <td>{book.judul}</td>
                            <td>{book.penulis}</td>
                            <td>{book.kategori}</td>
                            <td>
                              <button 
                                className="btn btn-small btn-info"
                                onClick={() => handleEditBook(book)}
                              >
                                <FiEdit2 /> Edit
                              </button>
                              <button 
                                className="btn btn-small btn-danger"
                                onClick={() => handleDeleteBook(book.id)}
                              >
                                <FiTrash2 /> Hapus
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {books.length === 0 && (
                    <p className={styles.emptyState}>Tidak ada buku. Tambah buku baru untuk mulai.</p>
                  )}

                  {pagination.total_pages > 1 && (
                    <div className={styles.pagination}>
                      <button 
                        disabled={pagination.page === 1}
                        onClick={() => setPagination({...pagination, page: pagination.page - 1})}
                      >
                        Prev
                      </button>
                      <span>Halaman {pagination.page} dari {pagination.total_pages}</span>
                      <button 
                        disabled={pagination.page === pagination.total_pages}
                        onClick={() => setPagination({...pagination, page: pagination.page + 1})}
                      >
                        Next
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Regular User Dashboard
  return (
    <div className="container">
      <div className={styles.dashboard}>
        <h1>Dashboard</h1>

        <div className={styles.welcomeCard}>
          <h2>Selamat datang, {user?.name}! 👋</h2>
          <p>Kelola API Key Anda dan akses data buku melalui Perpustakaan API</p>
        </div>

        <div className={styles.statsGrid}>
          <div className={`card ${styles.statCard}`}>
            <div className={styles.statIcon}>
              <FiUser />
            </div>
            <div className={styles.statContent}>
              <p className="text-muted">Nama Pengguna</p>
              <h3>{user?.name}</h3>
            </div>
          </div>

          <div className={`card ${styles.statCard}`}>
            <div className={styles.statIcon}>
              <FiMail />
            </div>
            <div className={styles.statContent}>
              <p className="text-muted">Email</p>
              <h3>{user?.email}</h3>
            </div>
          </div>

          <div className={`card ${styles.statCard}`}>
            <div className={styles.statIcon}>
              <FiKey />
            </div>
            <div className={styles.statContent}>
              <p className="text-muted">API Key</p>
              <h3>{apiKey ? 'Aktif' : 'Belum dibuat'}</h3>
            </div>
          </div>
        </div>

        <div className={styles.quickLinksSection}>
          <h2>Link Cepat</h2>
          <div className={styles.linksGrid}>
            <div className={`card ${styles.linkCard}`}>
              <FiKey className={styles.linkIcon} />
              <h3>Kelola API Keys</h3>
              <p>Buat, lihat, dan hapus API Key Anda</p>
              <button 
                className="btn btn-primary btn-small" 
                onClick={() => navigate('/api-keys')}
              >
                Buka
              </button>
            </div>

            <div className={`card ${styles.linkCard}`}>
              <FiBarChart2 className={styles.linkIcon} />
              <h3>Jelajahi Buku</h3>
              <p>Lihat koleksi lengkap buku kami</p>
              <button 
                className="btn btn-primary btn-small" 
                onClick={() => navigate('/books')}
                disabled={!apiKey}
              >
                {apiKey ? 'Buka' : 'Buat API Key dulu'}
              </button>
            </div>
          </div>
        </div>

        <div className={styles.infoSection}>
          <h2>Informasi</h2>
          <div className="card">
            <h3>Langkah selanjutnya:</h3>
            <ol className={styles.stepsList}>
              <li>
                <strong>Generate API Key:</strong> Kunjungi halaman API Keys untuk membuat API Key baru
              </li>
              <li>
                <strong>Akses Data Buku:</strong> Gunakan API Key untuk mengakses koleksi buku
              </li>
              <li>
                <strong>Monitor Penggunaan:</strong> Pantau statistik penggunaan API Anda
              </li>
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
}
