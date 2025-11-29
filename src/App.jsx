// src/App.jsx - ACTUALIZADO CON CHATBOT

import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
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

function App() {
  const isAuthenticated = () => {
    return localStorage.getItem('token') !== null;
  };

  const ProtectedRoute = ({ children }) => {
    return isAuthenticated() ? children : <Navigate to="/login" />;
  };

  return (
    <BrowserRouter>
      <div className="app-container">
        {isAuthenticated() && <Sidebar />}
        
        <div className="main-content">
          <Routes>
            <Route path="/login" element={<Login />} />
            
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

        {/* CHATBOT FLOTANTE - Solo si está autenticado */}
        {isAuthenticated() && <ChatbotFloating />}

        {/* POMODORO TIMER - Solo si está autenticado */}
        {isAuthenticated() && <PomodoroTimer />}
      </div>
    </BrowserRouter>
  );
}

export default App;