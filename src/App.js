import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './components/Login';
import Signup from './components/Signup';
import ForgotPassword from './components/ForgotPassword';
import ResetPassword from './components/ResetPassword';
import Dashboard from './components/Dashboard';
import './index.css';

function AppContent() {
  const [currentPage, setCurrentPage] = useState('login');
  const { user, logout } = useAuth();

  // Check if user is already logged in
  useEffect(() => {
    if (user) {
      setCurrentPage('dashboard');
    }
  }, [user]);

  const handleLogout = () => {
    logout();
    setCurrentPage('login');
  };

  const renderPage = () => {
    if (user) {
      return <Dashboard onLogout={handleLogout} />;
    }

    switch (currentPage) {
      case 'login':
        return (
          <Login
            onNavigate={setCurrentPage}
          />
        );
      case 'signup':
        return (
          <Signup
            onNavigate={setCurrentPage}
          />
        );
      case 'forgot-password':
        return (
          <ForgotPassword
            onNavigate={setCurrentPage}
          />
        );
      case 'reset-password':
        return (
          <ResetPassword
            onNavigate={setCurrentPage}
          />
        );
      default:
        return <Login onNavigate={setCurrentPage} />;
    }
  };

  return (
    <div className="App">
      {renderPage()}
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;