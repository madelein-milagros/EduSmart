// src/pages/AdminLogin.jsx
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import '../styles/login.css';

const AdminLogin = ({ onLogin }) => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // ⚠️ MODO PRUEBA - Acepta cualquier login
    setTimeout(() => {
      const mockUser = {
        id: 1,
        nombre: 'Administrador Demo',
        email: formData.email
      };
      
      onLogin(mockUser, 'mock-admin-token', 'admin');
      navigate('/admin/dashboard');
      setLoading(false);
    }, 500);

    /* CÓDIGO REAL PARA CUANDO TENGAS BACKEND:
    try {
      const response = await axios.post('http://localhost:8080/api/admin/login', formData);

      if (response.data.token) {
        onLogin(response.data.user, response.data.token, 'admin');
        navigate('/admin/dashboard');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Credenciales inválidas');
    } finally {
      setLoading(false);
    }
    */
  };

  return (
    <div className="login-container">
      <div className="login-card">
        {/* Logo y título */}
        <div className="login-header">
          <div className="logo">🎓</div>
          <h1 className="app-title">Panel de Administrador</h1>
          <p className="app-subtitle">Gestión y análisis</p>
        </div>

        {/* Formulario */}
        <form onSubmit={handleSubmit} className="login-form">
          {/* Email */}
          <div className="form-group">
            <label className="form-label">Email</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="ejemplo@correo.com"
              className="form-input"
              required
            />
          </div>

          {/* Contraseña */}
          <div className="form-group">
            <label className="form-label">Contraseña</label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="••••••••"
              className="form-input"
              required
            />
          </div>

          {/* Error */}
          {error && (
            <div className="error-message">
              {error}
            </div>
          )}

          {/* Botón submit */}
          <button 
            type="submit" 
            className="btn btn-primary btn-full"
            disabled={loading}
          >
            {loading ? 'Verificando...' : 'Iniciar sesión'}
          </button>
        </form>

        {/* Link a login estudiante */}
        <div className="admin-link">
          <a href="/login">← Volver al login de estudiantes</a>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;