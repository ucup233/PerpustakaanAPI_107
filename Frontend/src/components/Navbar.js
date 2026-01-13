import React from 'react';
import styles from './Navbar.module.css';
import { FiBook, FiLogOut, FiMenu, FiX } from 'react-icons/fi';
import { useAuthStore } from '../store/authStore';
import { useNavigate } from 'react-router-dom';

export default function Navbar() {
  const { user, logout, isAuthenticated, isAdmin } = useAuthStore();
  const [menuOpen, setMenuOpen] = React.useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className={styles.navbar}>
      <div className={styles.container}>
        <div className={styles.logo}>
          <FiBook className={styles.icon} />
          <span>Perpustakaan API</span>
        </div>

        <button 
          className={styles.menuBtn} 
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen ? <FiX /> : <FiMenu />}
        </button>

        <div className={`${styles.menu} ${menuOpen ? styles.active : ''}`}>
          {isAuthenticated() ? (
            <>
              <div className={styles.userInfo}>
                <span className={styles.userName}>{user?.name}</span>
              </div>
              {isAdmin() ? (
                <>
                  <a href="/dashboard" className={styles.link}>Dashboard</a>
                  <button className={styles.logoutBtn} onClick={handleLogout}>
                    <FiLogOut /> Logout
                  </button>
                </>
              ) : (
                <>
                  <a href="/dashboard" className={styles.link}>Dashboard</a>
                  <a href="/books" className={styles.link}>Buku</a>
                  <a href="/api-keys" className={styles.link}>API Keys</a>
                  <a href="/documentation" className={styles.link}>Dokumentasi</a>
                  <button className={styles.logoutBtn} onClick={handleLogout}>
                    <FiLogOut /> Logout
                  </button>
                </>
              )}
            </>
          ) : (
            <>
              <a href="/documentation" className={styles.link}>Dokumentasi</a>
              <a href="/login" className={styles.link}>Login</a>
              <a href="/register" className={`${styles.link} ${styles.registerLink}`}>
                Register
              </a>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
