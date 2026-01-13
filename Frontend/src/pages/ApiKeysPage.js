import React, { useState, useEffect } from 'react';
import { useAuthStore } from '../store/authStore';
import { apiKeysAPI } from '../api/apiClient';
import { FiKey, FiTrash2, FiCopy, FiPlus, FiClock, FiLock } from 'react-icons/fi';
import styles from './ApiKeysPage.module.css';

export default function ApiKeysPage() {
  const { token, apiKey, setApiKey } = useAuthStore();
  const [keys, setKeys] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [newKeyName, setNewKeyName] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [copiedId, setCopiedId] = useState(null);

  useEffect(() => {
    fetchKeys();
  }, []);

  const fetchKeys = async () => {
    try {
      setLoading(true);
      const response = await apiKeysAPI.getMyKeys(token);
      if (response.success) {
        setKeys(response.data.keys);
      }
    } catch (err) {
      setError('Gagal mengambil API Keys');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateKey = async (e) => {
    e.preventDefault();
    if (!newKeyName.trim()) {
      setError('Nama API Key tidak boleh kosong');
      return;
    }

    try {
      setSubmitting(true);
      const response = await apiKeysAPI.generate(token, newKeyName);
      
      if (response.success) {
        setSuccess('API Key berhasil dibuat!');
        setApiKey(response.data.api_key);
        setNewKeyName('');
        setShowForm(false);
        setTimeout(() => {
          fetchKeys();
          setSuccess('');
        }, 1000);
      }
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Gagal membuat API Key');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeactivateKey = async (keyId) => {
    if (window.confirm('Yakin ingin menonaktifkan API Key ini? Anda tidak bisa mengaktifkannya kembali nanti.')) {
      try {
        setError('');
        const response = await apiKeysAPI.deactivateKey(token, keyId);
        if (response.success) {
          setSuccess('API Key berhasil dinonaktifkan');
          await fetchKeys();
          setTimeout(() => setSuccess(''), 3000);
        } else {
          setError(response.error?.message || 'Gagal menonaktifkan API Key');
        }
      } catch (err) {
        console.error('Deactivate error:', err);
        setError(err.response?.data?.error?.message || 'Gagal menonaktifkan API Key');
      }
    }
  };

  const handleDeleteKey = async (keyId) => {
    if (window.confirm('⚠️  Yakin ingin MENGHAPUS API Key ini ?')) {
      try {
        setError('');
        const response = await apiKeysAPI.deleteKey(token, keyId);
        if (response.success) {
          setSuccess('API Key berhasil dihapus');
          await fetchKeys();
          setTimeout(() => setSuccess(''), 3000);
        } else {
          setError(response.error?.message || 'Gagal menghapus API Key');
        }
      } catch (err) {
        console.error('Delete error:', err);
        setError(err.response?.data?.error?.message || 'Gagal menghapus API Key');
      }
    }
  };

  const handleCopyKey = (keyValue) => {
    navigator.clipboard.writeText(keyValue);
    setCopiedId(keyValue);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('id-ID', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="container">
      <div className={styles.apiKeysPage}>
        <div className={styles.header}>
          <h1>API Keys</h1>
          <button 
            className="btn btn-primary"
            onClick={() => setShowForm(!showForm)}
          >
            <FiPlus /> Generate API Key Baru
          </button>
        </div>

        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        {showForm && (
          <div className={`card ${styles.formCard}`}>
            <h2>Generate API Key Baru</h2>
            <form onSubmit={handleGenerateKey} className={styles.form}>
              <div className="form-group">
                <label htmlFor="keyName">Nama API Key</label>
                <input
                  type="text"
                  id="keyName"
                  value={newKeyName}
                  onChange={(e) => setNewKeyName(e.target.value)}
                  placeholder="contoh: Mobile App, Web App"
                  disabled={submitting}
                />
              </div>
              <div className={styles.formButtons}>
                <button 
                  type="submit" 
                  className="btn btn-primary"
                  disabled={submitting}
                >
                  {submitting ? <span className="loading"></span> : <FiKey />}
                  Buat API Key
                </button>
                <button 
                  type="button" 
                  className="btn btn-secondary"
                  onClick={() => setShowForm(false)}
                  disabled={submitting}
                >
                  Batal
                </button>
              </div>
            </form>
          </div>
        )}

        <div className={styles.keysSection}>
          <h2>API Keys Anda</h2>
          
          {loading ? (
            <div className="text-center" style={{ padding: '2rem' }}>
              <span className="loading"></span>
            </div>
          ) : keys.length === 0 ? (
            <div className="card text-center" style={{ padding: '2rem' }}>
              <FiKey style={{ fontSize: '2rem', color: '#cbd5e1', marginBottom: '1rem' }} />
              <p className="text-muted">Anda belum memiliki API Key. Buat API Key baru untuk mengakses data.</p>
            </div>
          ) : (
            <div className={styles.keysList}>
              {keys.map((key) => (
                <div key={key.id} className={`card ${styles.keyCard}`}>
                  <div className={styles.keyInfo}>
                    <div className={styles.keyHeader}>
                      <h3>{key.name}</h3>
                      <span className={`${styles.status} ${key.is_active ? styles.active : styles.inactive}`}>
                        {key.is_active ? 'Aktif' : 'Nonaktif'}
                      </span>
                    </div>
                    <div className={styles.keyValue}>
                      <code>{key.key_value}</code>
                      <button 
                        className={styles.copyBtn}
                        onClick={() => handleCopyKey(key.key_value)}
                        title="Salin"
                      >
                        <FiCopy />
                        {copiedId === key.key_value ? 'Tersalin!' : 'Salin'}
                      </button>
                    </div>
                    <div className={styles.keyMeta}>
                      <span>
                        <FiClock /> Dibuat: {formatDate(key.created_at)}
                      </span>
                      {key.last_used && (
                        <span>
                          <FiClock /> Terakhir digunakan: {formatDate(key.last_used)}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className={styles.keyActions}>
                    <button 
                      className={`btn btn-secondary btn-small ${styles.actionBtn}`}
                      onClick={() => handleDeactivateKey(key.id)}
                      disabled={!key.is_active}
                      title={!key.is_active ? 'API Key sudah dinonaktifkan' : 'Nonaktifkan API Key'}
                    >
                      <FiLock /> Nonaktifkan
                    </button>
                    <button 
                      className={`btn btn-danger btn-small ${styles.actionBtn}`}
                      onClick={() => handleDeleteKey(key.id)}
                      title="Hapus"
                    >
                      <FiTrash2 /> Hapus
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card" style={{ marginTop: '2rem' }}>
          <h2>Cara Menggunakan API Key</h2>
          <div className={styles.usageGuide}>
            <div className={styles.usageItem}>
              <h4>1. Ambil API Key Anda</h4>
              <p>Salin API Key dari daftar di atas</p>
            </div>
            <div className={styles.usageItem}>
              <h4>2. Gunakan dalam Request</h4>
              <p>Tambahkan header berikut dalam setiap request:</p>
              <code>X-API-Key: &lt;api_key_anda&gt;</code>
            </div>
            <div className={styles.usageItem}>
              <h4>3. Contoh Request</h4>
              <code style={{ display: 'block', marginTop: '0.5rem' }}>
{`GET /api/v1/books
Headers:
  X-API-Key: your-api-key-here`}
              </code>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
