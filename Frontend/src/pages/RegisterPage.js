import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiUser, FiMail, FiLock, FiArrowRight } from 'react-icons/fi';
import { authAPI } from '../api/apiClient';
import { useAuthStore } from '../store/authStore';
import styles from './AuthPages.module.css';

export default function RegisterPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { setAuth } = useAuthStore();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError('Password tidak cocok');
      return;
    }

    setLoading(true);

    try {
      const response = await authAPI.register(name, email, password);
      
      if (response.success) {
        // Auto login after registration
        const loginResponse = await authAPI.login(email, password);
        if (loginResponse.success) {
          setAuth(loginResponse.data.user, loginResponse.data.token);
          navigate('/api-keys');
        }
      } else {
        setError(response.error?.message || 'Registrasi gagal');
      }
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Terjadi kesalahan');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.authContainer}>
      <div className={`card ${styles.authCard}`}>
        <h1 className={styles.title}>Buat Akun Baru</h1>
        <p className={styles.subtitle}>Daftar untuk mengakses Perpustakaan API</p>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit} className={styles.form}>
          <div className="form-group">
            <label htmlFor="name">
              <FiUser className={styles.inputIcon} /> Nama Lengkap
            </label>
            <input
              type="text"
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Nama Anda"
              required
              disabled={loading}
            />
          </div>

          <div className="form-group">
            <label htmlFor="email">
              <FiMail className={styles.inputIcon} /> Email
            </label>
            <input
              type="email"
              id="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="contoh@email.com"
              required
              disabled={loading}
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">
              <FiLock className={styles.inputIcon} /> Password
            </label>
            <input
              type="password"
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimal 6 karakter"
              required
              disabled={loading}
            />
          </div>

          <div className="form-group">
            <label htmlFor="confirmPassword">
              <FiLock className={styles.inputIcon} /> Konfirmasi Password
            </label>
            <input
              type="password"
              id="confirmPassword"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Ulangi password"
              required
              disabled={loading}
            />
          </div>

          <button 
            type="submit" 
            className="btn btn-primary" 
            disabled={loading}
            style={{ width: '100%' }}
          >
            {loading ? <span className="loading"></span> : 'Daftar'}
            {!loading && <FiArrowRight />}
          </button>
        </form>

        <p className={styles.switchAuth}>
          Sudah punya akun? <a href="/login">Masuk di sini</a>
        </p>
      </div>
    </div>
  );
}
