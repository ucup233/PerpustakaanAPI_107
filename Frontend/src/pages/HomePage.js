import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FiArrowRight, FiBook, FiKey, FiBarChart2 } from 'react-icons/fi';
import { useAuthStore } from '../store/authStore';
import styles from './HomePage.module.css';

export default function HomePage() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuthStore();

  return (
    <div className={styles.homepage}>
      <section className={styles.hero}>
        <div className="container">
          <div className={styles.heroContent}>
            <h1 className={styles.title}>Perpustakaan Open API</h1>
            <p className={styles.subtitle}>
              Akses data buku terlengkap dengan API yang mudah dan cepat
            </p>
            <div className={styles.heroButtons}>
              {isAuthenticated() ? (
                <>
                  <button className="btn btn-primary" onClick={() => navigate('/books')}>
                    Jelajahi Buku <FiArrowRight />
                  </button>
                  <button className="btn btn-secondary" onClick={() => navigate('/dashboard')}>
                    Dashboard
                  </button>
                </>
              ) : (
                <>
                  <button className="btn btn-primary" onClick={() => navigate('/login')}>
                    Login <FiArrowRight />
                  </button>
                  <button className="btn btn-secondary" onClick={() => navigate('/register')}>
                    Daftar Sekarang
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className={styles.features}>
        <div className="container">
          <h2 className={styles.sectionTitle}>Fitur Unggulan</h2>
          <div className={styles.featureGrid}>
            <div className={`card ${styles.featureCard}`}>
              <FiBook className={styles.featureIcon} />
              <h3>Koleksi Lengkap</h3>
              <p>Ribuan data buku dari berbagai kategori dan penulis</p>
            </div>
            <div className={`card ${styles.featureCard}`}>
              <FiKey className={styles.featureIcon} />
              <h3>API Key Aman</h3>
              <p>Sistem API Key yang aman untuk melindungi akses Anda</p>
            </div>
            <div className={`card ${styles.featureCard}`}>
              <FiBarChart2 className={styles.featureIcon} />
              <h3>Statistik Real-time</h3>
              <p>Monitor penggunaan API dan statistik akses Anda</p>
            </div>
          </div>
        </div>
      </section>

      <section className={styles.howItWorks}>
        <div className="container">
          <h2 className={styles.sectionTitle}>Cara Kerja</h2>
          <div className={styles.stepsGrid}>
            <div className={`card ${styles.stepCard}`}>
              <div className={styles.stepNumber}>1</div>
              <h3>Daftar Akun</h3>
              <p>Buat akun Anda dengan email dan password</p>
            </div>
            <div className={`card ${styles.stepCard}`}>
              <div className={styles.stepNumber}>2</div>
              <h3>Login</h3>
              <p>Masuk ke dashboard untuk mengakses fitur</p>
            </div>
            <div className={`card ${styles.stepCard}`}>
              <div className={styles.stepNumber}>3</div>
              <h3>Generate API Key</h3>
              <p>Buat API Key untuk mengakses data buku</p>
            </div>
            <div className={`card ${styles.stepCard}`}>
              <div className={styles.stepNumber}>4</div>
              <h3>Mulai Menggunakan</h3>
              <p>Gunakan API untuk mengakses data buku</p>
            </div>
          </div>
        </div>
      </section>

      <section className={styles.cta}>
        <div className="container">
          <h2>Siap Memulai?</h2>
          <p>Bergabunglah dengan pengguna lain yang sudah menggunakan Perpustakaan API</p>
          {!isAuthenticated() && (
            <button className="btn btn-primary btn-large" onClick={() => navigate('/register')}>
              Daftar Gratis Sekarang
            </button>
          )}
        </div>
      </section>
    </div>
  );
}
