import React, { useState, useEffect } from 'react';
import { useAuthStore } from '../store/authStore';
import { booksAPI } from '../api/apiClient';
import { FiSearch, FiFilter, FiBook, FiUser, FiCalendar } from 'react-icons/fi';
import { useNavigate } from 'react-router-dom';
import styles from './BooksPage.module.css';

export default function BooksPage() {
  const { apiKey, token, loadActiveApiKey } = useAuthStore();
  const navigate = useNavigate();
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    kategori: '',
    penulis: '',
    tahun: ''
  });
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
    if (currentApiKey) {
      fetchBooks();
    }
  }, [page, limit, currentApiKey]);

  const fetchBooks = async (filterParams = {}) => {
    try {
      setLoading(true);
      setError('');
      const response = await booksAPI.getBooks(currentApiKey, page, limit, filterParams);
      
      if (response.success) {
        setBooks(response.data.books);
        setTotalPages(response.data.pagination.total_pages);
      }
    } catch (err) {
      setError('Gagal mengambil data buku');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      try {
        setLoading(true);
        const response = await booksAPI.searchBooks(currentApiKey, searchQuery);
        if (response.success) {
          setBooks(Array.isArray(response.data) ? response.data : [response.data]);
          setTotalPages(1);
          setPage(1);
        }
      } catch (err) {
        setError('Pencarian gagal');
      } finally {
        setLoading(false);
      }
    }
  };

  const handleFilter = (e) => {
    e.preventDefault();
    setPage(1);
    fetchBooks(filters);
  };

  const handleClearFilters = () => {
    setFilters({ kategori: '', penulis: '', tahun: '' });
    setSearchQuery('');
    setPage(1);
    fetchBooks({});
  };

  const handleViewDetail = (id) => {
    navigate(`/books/${id}`);
  };

  return (
    <div className="container">
      <div className={styles.booksPage}>
        <h1>Koleksi Buku</h1>

        {error && <div className="alert alert-error">{error}</div>}

        <div className={styles.controlsSection}>
          <form onSubmit={handleSearch} className={styles.searchForm}>
            <div className={styles.searchInput}>
              <FiSearch />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari judul atau kata kunci..."
              />
            </div>
            <button type="submit" className="btn btn-primary btn-small">
              Cari
            </button>
          </form>

          <button 
            className={`btn btn-secondary btn-small ${styles.filterBtn}`}
            onClick={() => setShowFilters(!showFilters)}
          >
            <FiFilter /> Filter
          </button>
        </div>

        {showFilters && (
          <div className={`card ${styles.filterCard}`}>
            <h3>Filter Buku</h3>
            <form onSubmit={handleFilter} className={styles.filterForm}>
              <div className="form-group">
                <label htmlFor="kategori">Kategori</label>
                <input
                  type="text"
                  id="kategori"
                  value={filters.kategori}
                  onChange={(e) => setFilters({...filters, kategori: e.target.value})}
                  placeholder="Cth: Fiksi, Non-Fiksi"
                />
              </div>

              <div className="form-group">
                <label htmlFor="penulis">Penulis</label>
                <input
                  type="text"
                  id="penulis"
                  value={filters.penulis}
                  onChange={(e) => setFilters({...filters, penulis: e.target.value})}
                  placeholder="Nama penulis"
                />
              </div>

              <div className="form-group">
                <label htmlFor="tahun">Tahun Terbit</label>
                <input
                  type="number"
                  id="tahun"
                  value={filters.tahun}
                  onChange={(e) => setFilters({...filters, tahun: e.target.value})}
                  placeholder="Cth: 2020"
                />
              </div>

              <div className={styles.filterButtons}>
                <button type="submit" className="btn btn-primary btn-small">
                  Terapkan Filter
                </button>
                <button 
                  type="button" 
                  className="btn btn-secondary btn-small"
                  onClick={handleClearFilters}
                >
                  Bersihkan
                </button>
              </div>
            </form>
          </div>
        )}

        {loading ? (
          <div className="text-center" style={{ padding: '2rem' }}>
            <span className="loading"></span>
          </div>
        ) : books.length === 0 ? (
          <div className="card text-center" style={{ padding: '2rem' }}>
            <FiBook style={{ fontSize: '3rem', color: '#cbd5e1', marginBottom: '1rem' }} />
            <p className="text-muted" style={{ fontSize: '1.1rem' }}>
              Tidak ada buku ditemukan
            </p>
          </div>
        ) : (
          <>
            <div className={styles.booksGrid}>
              {books.map((book) => (
                <div 
                  key={book.id} 
                  className={`card ${styles.bookCard}`}
                  onClick={() => handleViewDetail(book.id)}
                  role="button"
                  tabIndex={0}
                >
                  <div className={styles.bookCover}>
                    <div className={styles.placeholderCover}>
                      <FiBook />
                    </div>
                  </div>
                  <div className={styles.bookInfo}>
                    <h3 className={styles.bookTitle}>{book.judul}</h3>
                    <div className={styles.bookMeta}>
                      <span>
                        <FiUser /> {book.penulis}
                      </span>
                      <span>
                        <FiCalendar /> {book.tahun_terbit}
                      </span>
                    </div>
                    <p className={styles.bookDescription}>
                      {book.deskripsi?.substring(0, 80)}...
                    </p>
                    <div className={styles.bookCategory}>
                      <span className={styles.categoryTag}>{book.kategori}</span>
                    </div>
                  </div>
                  <button 
                    className="btn btn-primary btn-small"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleViewDetail(book.id);
                    }}
                  >
                    Lihat Detail
                  </button>
                </div>
              ))}
            </div>

            <div className={styles.pagination}>
              <button 
                className="btn btn-secondary btn-small"
                onClick={() => setPage(Math.max(1, page - 1))}
                disabled={page === 1}
              >
                ← Sebelumnya
              </button>
              <span className={styles.pageInfo}>
                Halaman {page} dari {totalPages}
              </span>
              <button 
                className="btn btn-secondary btn-small"
                onClick={() => setPage(Math.min(totalPages, page + 1))}
                disabled={page === totalPages}
              >
                Selanjutnya →
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
