import React, { useState, useEffect } from 'react';
import { useAuthStore } from '../store/authStore';
import { adminBooksAPI } from '../api/apiClient';
import styles from './AdminBookManagementPage.module.css';

function AdminBookManagementPage() {
  const { user, token } = useAuthStore();
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, total_pages: 0 });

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
    stok: 0,
  });

  const [formErrors, setFormErrors] = useState([]);

  // Check if user is admin
  useEffect(() => {
    if (user && !user.is_admin) {
      setError('Anda tidak memiliki akses ke halaman ini.');
    }
  }, [user]);

  // Load books
  useEffect(() => {
    loadBooks();
  }, [pagination.page]);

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
      setError(err.response?.data?.error?.message || 'Gagal memuat data buku.');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const resetForm = () => {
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
      stok: 0,
    });
    setFormErrors([]);
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormErrors([]);

    try {
      let response;
      if (editingId) {
        response = await adminBooksAPI.updateBook(token, editingId, formData);
      } else {
        response = await adminBooksAPI.createBook(token, formData);
      }

      if (response.success) {
        setSuccess(response.message);
        resetForm();
        setShowForm(false);
        loadBooks();
        setTimeout(() => setSuccess(null), 3000);
      }
    } catch (err) {
      const errorData = err.response?.data;
      if (errorData?.error?.details) {
        setFormErrors(errorData.error.details);
      } else {
        setError(errorData?.error?.message || 'Gagal menyimpan buku.');
      }
    }
  };

  const handleEdit = async (id) => {
    try {
      const response = await adminBooksAPI.getBookDetail(token, id);
      if (response.success) {
        setFormData(response.data);
        setEditingId(id);
        setShowForm(true);
        setFormErrors([]);
      }
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Gagal memuat data buku.');
    }
  };

  const handleDelete = async (id, judul) => {
    if (window.confirm(`Apakah Anda yakin ingin menghapus buku "${judul}"?`)) {
      try {
        const response = await adminBooksAPI.deleteBook(token, id);
        if (response.success) {
          setSuccess(response.message);
          loadBooks();
          setTimeout(() => setSuccess(null), 3000);
        }
      } catch (err) {
        setError(err.response?.data?.error?.message || 'Gagal menghapus buku.');
      }
    }
  };

  if (user && !user.is_admin) {
    return (
      <div className={styles.container}>
        <div className={styles.errorBox}>
          <h2>Akses Ditolak</h2>
          <p>Anda tidak memiliki akses ke halaman admin.</p>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1>Manajemen Buku</h1>
        <button 
          className={styles.addButton}
          onClick={() => {
            resetForm();
            setShowForm(!showForm);
          }}
        >
          {showForm ? 'Batal' : '+ Tambah Buku Baru'}
        </button>
      </div>

      {error && <div className={styles.errorMessage}>{error}</div>}
      {success && <div className={styles.successMessage}>{success}</div>}

      {showForm && (
        <div className={styles.formContainer}>
          <h2>{editingId ? 'Edit Buku' : 'Tambah Buku Baru'}</h2>
          
          {formErrors.length > 0 && (
            <div className={styles.validationErrors}>
              <ul>
                {formErrors.map((error, idx) => (
                  <li key={idx}>{error}</li>
                ))}
              </ul>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className={styles.formGrid}>
              <div className={styles.formGroup}>
                <label>ISBN (Required)</label>
                <input
                  type="text"
                  name="isbn"
                  value={formData.isbn}
                  onChange={handleInputChange}
                  placeholder="978-0000000001"
                  disabled={editingId ? true : false}
                />
              </div>

              <div className={styles.formGroup}>
                <label>Judul (Required)</label>
                <input
                  type="text"
                  name="judul"
                  value={formData.judul}
                  onChange={handleInputChange}
                  placeholder="Judul buku"
                />
              </div>

              <div className={styles.formGroup}>
                <label>Penulis (Required)</label>
                <input
                  type="text"
                  name="penulis"
                  value={formData.penulis}
                  onChange={handleInputChange}
                  placeholder="Nama penulis"
                />
              </div>

              <div className={styles.formGroup}>
                <label>Penerbit (Required)</label>
                <input
                  type="text"
                  name="penerbit"
                  value={formData.penerbit}
                  onChange={handleInputChange}
                  placeholder="Nama penerbit"
                />
              </div>

              <div className={styles.formGroup}>
                <label>Tahun Terbit (Required)</label>
                <input
                  type="number"
                  name="tahun_terbit"
                  value={formData.tahun_terbit}
                  onChange={handleInputChange}
                  min="1000"
                  max={new Date().getFullYear()}
                />
              </div>

              <div className={styles.formGroup}>
                <label>Kategori (Required)</label>
                <input
                  type="text"
                  name="kategori"
                  value={formData.kategori}
                  onChange={handleInputChange}
                  placeholder="Teknologi, Fiksi, dll"
                />
              </div>

              <div className={styles.formGroup}>
                <label>Jumlah Halaman (Required)</label>
                <input
                  type="number"
                  name="jumlah_halaman"
                  value={formData.jumlah_halaman}
                  onChange={handleInputChange}
                  min="1"
                />
              </div>

              <div className={styles.formGroup}>
                <label>Bahasa</label>
                <input
                  type="text"
                  name="bahasa"
                  value={formData.bahasa}
                  onChange={handleInputChange}
                  placeholder="Indonesia"
                />
              </div>

              <div className={styles.formGroup}>
                <label>Stok</label>
                <input
                  type="number"
                  name="stok"
                  value={formData.stok}
                  onChange={handleInputChange}
                  min="0"
                />
              </div>
            </div>

            <div className={styles.formGroup}>
              <label>Deskripsi</label>
              <textarea
                name="deskripsi"
                value={formData.deskripsi}
                onChange={handleInputChange}
                placeholder="Deskripsi buku (opsional)"
                rows="4"
              />
            </div>

            <div className={styles.formActions}>
              <button type="submit" className={styles.submitButton}>
                {editingId ? 'Update Buku' : 'Tambah Buku'}
              </button>
              <button 
                type="button" 
                className={styles.cancelButton}
                onClick={() => {
                  setShowForm(false);
                  resetForm();
                }}
              >
                Batal
              </button>
            </div>
          </form>
        </div>
      )}

      {loading ? (
        <div className={styles.loadingMessage}>Memuat data...</div>
      ) : (
        <div className={styles.booksContainer}>
          {books.length === 0 ? (
            <p className={styles.emptyMessage}>Belum ada buku. Tambahkan buku pertama Anda.</p>
          ) : (
            <div className={styles.table}>
              <table>
                <thead>
                  <tr>
                    <th>ISBN</th>
                    <th>Judul</th>
                    <th>Penulis</th>
                    <th>Kategori</th>
                    <th>Stok</th>
                    <th>Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {books.map((book) => (
                    <tr key={book.id}>
                      <td className={styles.monospace}>{book.isbn}</td>
                      <td className={styles.title}>{book.judul}</td>
                      <td>{book.penulis}</td>
                      <td>{book.kategori}</td>
                      <td className={styles.stock}>{book.stok}</td>
                      <td className={styles.actions}>
                        <button
                          className={styles.editBtn}
                          onClick={() => handleEdit(book.id)}
                        >
                          Edit
                        </button>
                        <button
                          className={styles.deleteBtn}
                          onClick={() => handleDelete(book.id, book.judul)}
                        >
                          Hapus
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {pagination.total_pages > 1 && (
            <div className={styles.pagination}>
              <button
                disabled={pagination.page === 1}
                onClick={() => setPagination({ ...pagination, page: pagination.page - 1 })}
              >
                ← Sebelumnya
              </button>
              <span>
                Halaman {pagination.page} dari {pagination.total_pages}
              </span>
              <button
                disabled={pagination.page === pagination.total_pages}
                onClick={() => setPagination({ ...pagination, page: pagination.page + 1 })}
              >
                Selanjutnya →
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default AdminBookManagementPage;
