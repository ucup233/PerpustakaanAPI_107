import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { booksAPI } from '../api/apiClient';
import { FiArrowLeft, FiBook, FiUser, FiCalendar, FiTag } from 'react-icons/fi';
import styles from './BookDetailPage.module.css';

export default function BookDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { apiKey, token, loadActiveApiKey } = useAuthStore();
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [currentApiKey, setCurrentApiKey] = useState(apiKey);

  useEffect(() => {
    const initializeApiKey = async () => {
      let keyToUse = apiKey;
      if (!keyToUse && token) {
        // Try to load active API key if not already set
        keyToUse = await loadActiveApiKey(token);
      }
      setCurrentApiKey(keyToUse);
    };
    initializeApiKey();
  }, [apiKey, token, loadActiveApiKey]);

  useEffect(() => {
    const fetchBookDetail = async () => {
      try {
        setLoading(true);
        const response = await booksAPI.getBookDetail(currentApiKey, id);
        
        if (response.success) {
          setBook(response.data);
        } else {
          setError('Buku tidak ditemukan');
        }
      } catch (err) {
        setError('Gagal mengambil detail buku');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    if (currentApiKey) {
      fetchBookDetail();
    }
  }, [id, currentApiKey]);

  if (loading) {
    return (
      <div className="container">
        <div className="text-center" style={{ padding: '4rem' }}>
          <span className="loading"></span>
        </div>
      </div>
    );
  }

  if (error || !book) {
    return (
      <div className="container">
        <div style={{ padding: '2rem' }}>
          <button 
            className="btn btn-secondary btn-small"
            onClick={() => navigate('/books')}
          >
            <FiArrowLeft /> Kembali ke Koleksi
          </button>
          <div className="alert alert-error" style={{ marginTop: '1rem' }}>
            {error || 'Buku tidak ditemukan'}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className={styles.detailPage}>
        <button 
          className="btn btn-secondary btn-small"
          onClick={() => navigate('/books')}
        >
          <FiArrowLeft /> Kembali ke Koleksi
        </button>

        <div className={styles.contentWrapper}>
          <div className={styles.coverSection}>
            <div className={styles.bookCover}>
              <FiBook />
            </div>
          </div>

          <div className={styles.infoSection}>
            <h1 className={styles.title}>{book.judul}</h1>

            <div className={styles.metaGrid}>
              <div className={styles.metaItem}>
                <FiUser className={styles.metaIcon} />
                <div>
                  <p className="text-muted">Penulis</p>
                  <h4>{book.penulis}</h4>
                </div>
              </div>

              <div className={styles.metaItem}>
                <FiCalendar className={styles.metaIcon} />
                <div>
                  <p className="text-muted">Tahun Terbit</p>
                  <h4>{book.tahun_terbit}</h4>
                </div>
              </div>

              <div className={styles.metaItem}>
                <FiTag className={styles.metaIcon} />
                <div>
                  <p className="text-muted">Kategori</p>
                  <h4>{book.kategori}</h4>
                </div>
              </div>
            </div>

            {book.penerbit && (
              <div className={styles.publisherInfo}>
                <p className="text-muted">Penerbit</p>
                <h4>{book.penerbit}</h4>
              </div>
            )}

            {book.isbn && (
              <div className={styles.isbnInfo}>
                <p className="text-muted">ISBN</p>
                <code>{book.isbn}</code>
              </div>
            )}
          </div>
        </div>

        <div className="card">
          <h2>Deskripsi</h2>
          <p className={styles.description}>
            {book.deskripsi || 'Deskripsi tidak tersedia'}
          </p>
        </div>

        {book.halaman && (
          <div className="card">
            <h3>Informasi Tambahan</h3>
            <div className={styles.additionalInfo}>
              <div>
                <p className="text-muted">Jumlah Halaman</p>
                <h4>{book.halaman}</h4>
              </div>
              {book.bahasa && (
                <div>
                  <p className="text-muted">Bahasa</p>
                  <h4>{book.bahasa}</h4>
                </div>
              )}
            </div>
          </div>
        )}

        <div className="card" style={{ backgroundColor: '#f0f9ff', borderLeft: '3px solid #1e40af' }}>
          <h3>Akses API</h3>
          <p>Anda bisa mengakses data buku ini melalui API dengan endpoint:</p>
          <code style={{ display: 'block', marginTop: '0.5rem' }}>
            GET /api/v1/books/{book.id}
          </code>
        </div>
      </div>
    </div>
  );
}
