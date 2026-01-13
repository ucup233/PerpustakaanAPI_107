import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import BooksPage from './pages/BooksPage';
import BookDetailPage from './pages/BookDetailPage';
import ApiKeysPage from './pages/ApiKeysPage';
import ApiDocumentationPage from './pages/ApiDocumentationPage';
import { useAuthStore } from './store/authStore';
import './App.css';

function App() {
  const { isAuthenticated, hasApiKey, isAdmin } = useAuthStore();

  return (
    <Router>
      <Navbar />
      <main className="app-main">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={isAuthenticated() ? <Navigate to="/dashboard" /> : <LoginPage />} />
          <Route path="/register" element={isAuthenticated() ? <Navigate to="/dashboard" /> : <RegisterPage />} />
          <Route 
            path="/dashboard" 
            element={isAuthenticated() ? <DashboardPage /> : <Navigate to="/login" />} 
          />
          <Route 
            path="/books" 
            element={isAuthenticated() ? <BooksPage /> : <Navigate to="/login" />} 
          />
          <Route 
            path="/books/:id" 
            element={hasApiKey() ? <BookDetailPage /> : <Navigate to="/api-keys" />} 
          />
          <Route 
            path="/api-keys" 
            element={isAuthenticated() ? <ApiKeysPage /> : <Navigate to="/login" />} 
          />
          <Route 
            path="/admin/books" 
            element={isAuthenticated() && isAdmin() ? <Navigate to="/dashboard" /> : <Navigate to="/dashboard" />} 
          />
          <Route path="/documentation" element={<ApiDocumentationPage />} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </main>
    </Router>
  );
}

export default App;
