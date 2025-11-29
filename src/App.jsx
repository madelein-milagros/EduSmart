// src/App.jsx - ACTUALIZADO CON CHATBOT

import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import ChatbotFloating from './components/ChatbotFloating';
import PomodoroTimer from './components/PomodoroTimer';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Tasks from './pages/Tasks';
import Events from './pages/Events';
import Bienestar from './pages/Bienestar';
import Profile from './pages/Profile';
import './styles/global.css';

function AppContent() {
  const location = useLocation();
  const [isAuth, setIsAuth] = React.useState(false);

  React.useEffect(() => {
    // Verificar autenticación al cargar
    setIsAuth(localStorage.getItem('token') !== null);
  }, []);

  React.useEffect(() => {
    // Agregar clase al body si estamos en login
    if (location.pathname === '/login') {
      document.body.classList.add('login-page');
    } else {
      document.body.classList.remove('login-page');
    }
  }, [location]);

  const isAuthenticated = () => {
    return localStorage.getItem('token') !== null;
  };

  const ProtectedRoute = ({ children }) => {
    return isAuthenticated() ? children : <Navigate to="/login" />;
  };

  return (
    <div className="app-container">
      {isAuthenticated() && location.pathname !== '/login' && <Sidebar />}
      
      <div className="main-content">
        <Routes>
          <Route path="/login" element={
            <Login onLogin={(user, token, userType) => {
              console.log('✅ Usuario autenticado:', user);
            }} />
          } />
          
          <Route path="/dashboard" element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          } />

          <Route path="/tasks" element={
            <ProtectedRoute>
              <Tasks />
            </ProtectedRoute>
          } />

          <Route path="/events" element={
            <ProtectedRoute>
              <Events />
            </ProtectedRoute>
          } />

          <Route path="/bienestar" element={
            <ProtectedRoute>
              <Bienestar />
            </ProtectedRoute>
          } />

          <Route path="/profile" element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          } />

          <Route path="/" element={
            isAuthenticated() ? <Navigate to="/dashboard" /> : <Navigate to="/login" />
          } />
        </Routes>
      </div>

      {/* CHATBOT FLOTANTE - Solo si está autenticado Y NO en login */}
      {isAuthenticated() && location.pathname !== '/login' && <ChatbotFloating />}

      {/* POMODORO TIMER - Solo si está autenticado Y NO en login */}
      {isAuthenticated() && location.pathname !== '/login' && <PomodoroTimer />}
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}

export default App;