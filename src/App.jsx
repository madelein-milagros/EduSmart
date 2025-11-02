// src/App.jsx - VERSIÓN DE PRUEBA SIN BACKEND
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useState, useEffect } from 'react';

// Importar páginas de usuario
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Events from './pages/Events';
import Chatbot from './pages/Chatbot';
import Profile from './pages/Profile';

// Importar páginas de administrador
import AdminLogin from './pages/AdminLogin';
import AdminDashboard from './pages/AdminDashboard';
import AdminEvents from './pages/AdminEvents';
import AdminProfile from './pages/AdminProfile';

// Importar estilos globales
import './styles/global.css';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [user, setUser] = useState(null);

  // Verificar autenticación al cargar
  useEffect(() => {
    const token = localStorage.getItem('token');
    const userType = localStorage.getItem('userType');
    const userData = localStorage.getItem('userData');

    if (token && userData) {
      setIsAuthenticated(true);
      setIsAdmin(userType === 'admin');
      setUser(JSON.parse(userData));
    }
  }, []);

  // Función para login (MODO PRUEBA - SIN VALIDACIÓN REAL)
  const handleLogin = (userData, token, userType = 'student') => {
    // ⚠️ MODO PRUEBA: Acepta cualquier login sin validar
    const mockUser = {
      id: 1,
      nombre: userData.nombre || 'Usuario Demo',
      email: userData.email || 'demo@edusmart.com',
      institucion: userData.institucion || 'Universidad Demo',
      codigoEstudiante: userData.codigoEstudiante || '2024-123456'
    };

    localStorage.setItem('token', token || 'mock-token-' + Date.now());
    localStorage.setItem('userType', userType);
    localStorage.setItem('userData', JSON.stringify(mockUser));
    
    setIsAuthenticated(true);
    setIsAdmin(userType === 'admin');
    setUser(mockUser);
  };

  // Función para logout
  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userType');
    localStorage.removeItem('userData');
    
    setIsAuthenticated(false);
    setIsAdmin(false);
    setUser(null);
  };

  // Componente para proteger rutas
  const ProtectedRoute = ({ children, requireAdmin = false }) => {
    if (!isAuthenticated) {
      return <Navigate to="/login" replace />;
    }

    if (requireAdmin && !isAdmin) {
      return <Navigate to="/dashboard" replace />;
    }

    return children;
  };

  return (
    <BrowserRouter>
      <Routes>
        {/* Rutas públicas - Login */}
        <Route 
          path="/login" 
          element={
            isAuthenticated ? 
              (isAdmin ? <Navigate to="/admin/dashboard" /> : <Navigate to="/dashboard" />) 
              : <Login onLogin={handleLogin} />
          } 
        />
        
        <Route 
          path="/admin/login" 
          element={
            isAuthenticated && isAdmin ? 
              <Navigate to="/admin/dashboard" /> 
              : <AdminLogin onLogin={handleLogin} />
          } 
        />

        {/* Rutas de usuario estudiante */}
        <Route 
          path="/dashboard" 
          element={
            <ProtectedRoute>
              <Dashboard user={user} onLogout={handleLogout} />
            </ProtectedRoute>
          } 
        />

        <Route 
          path="/eventos" 
          element={
            <ProtectedRoute>
              <Events user={user} onLogout={handleLogout} />
            </ProtectedRoute>
          } 
        />

        <Route 
          path="/chatbot" 
          element={
            <ProtectedRoute>
              <Chatbot user={user} onLogout={handleLogout} />
            </ProtectedRoute>
          } 
        />

        <Route 
          path="/perfil" 
          element={
            <ProtectedRoute>
              <Profile user={user} onLogout={handleLogout} />
            </ProtectedRoute>
          } 
        />

        {/* Rutas de administrador */}
        <Route 
          path="/admin/dashboard" 
          element={
            <ProtectedRoute requireAdmin>
              <AdminDashboard user={user} onLogout={handleLogout} />
            </ProtectedRoute>
          } 
        />

        <Route 
          path="/admin/eventos" 
          element={
            <ProtectedRoute requireAdmin>
              <AdminEvents user={user} onLogout={handleLogout} />
            </ProtectedRoute>
          } 
        />

        <Route 
          path="/admin/perfil" 
          element={
            <ProtectedRoute requireAdmin>
              <AdminProfile user={user} onLogout={handleLogout} />
            </ProtectedRoute>
          } 
        />

        {/* Ruta por defecto */}
        <Route 
          path="/" 
          element={
            isAuthenticated ? 
              (isAdmin ? <Navigate to="/admin/dashboard" /> : <Navigate to="/dashboard" />) 
              : <Navigate to="/login" />
          } 
        />

        {/* Ruta 404 */}
        <Route 
          path="*" 
          element={<Navigate to="/" replace />} 
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;