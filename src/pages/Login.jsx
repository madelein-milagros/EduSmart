// src/pages/Login.jsx
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import '../styles/login.css';

const Login = ({ onLogin }) => {
  const navigate = useNavigate();
  const [isRegistering, setIsRegistering] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    nombre: '',
    institucion: '',
    codigoEstudiante: ''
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
        nombre: formData.nombre || 'María González',
        email: formData.email,
        institucion: formData.institucion || 'Universidad Nacional',
        codigoEstudiante: formData.codigoEstudiante || '2024-123456'
      };
      
      onLogin(mockUser, 'mock-student-token', 'student');
      navigate('/dashboard');
      setLoading(false);
    }, 500);

    /* CÓDIGO REAL PARA CUANDO TENGAS BACKEND:
    try {
      const endpoint = isRegistering ? '/api/auth/register' : '/api/auth/login';
      const response = await axios.post(`http://localhost:8080${endpoint}`, formData);

      if (response.data.token) {
        onLogin(response.data.user, response.data.token, 'student');
        navigate('/dashboard');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Error al procesar la solicitud');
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
          <h1 className="app-title">Academia Plus</h1>
          <p className="app-subtitle">Tu planificador académico personal</p>
        </div>

        {/* Pestañas */}
        <div className="tab-container">
          <button
            className={`tab ${!isRegistering ? 'active' : ''}`}
            onClick={() => setIsRegistering(false)}
          >
            Iniciar sesión
          </button>
          <button
            className={`tab ${isRegistering ? 'active' : ''}`}
            onClick={() => setIsRegistering(true)}
          >
            Registrarse
          </button>
        </div>

        {/* Formulario */}
        <form onSubmit={handleSubmit} className="login-form">
          {/* Campos de registro adicionales */}
          {isRegistering && (
            <>
              <div className="form-group">
                <label className="form-label">Nombre completo</label>
                <input
                  type="text"
                  name="nombre"
                  value={formData.nombre}
                  onChange={handleChange}
                  placeholder="Ej: María González"
                  className="form-input"
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Institución</label>
                <input
                  type="text"
                  name="institucion"
                  value={formData.institucion}
                  onChange={handleChange}
                  placeholder="Ej: Universidad Nacional"
                  className="form-input"
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Código de estudiante</label>
                <input
                  type="text"
                  name="codigoEstudiante"
                  value={formData.codigoEstudiante}
                  onChange={handleChange}
                  placeholder="Ej: 2024-123456"
                  className="form-input"
                  required
                />
              </div>
            </>
          )}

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
            {loading ? 'Procesando...' : (isRegistering ? 'Registrarse' : 'Iniciar sesión')}
          </button>
        </form>

        {/* Link a admin */}
        <div className="admin-link">
          <a href="/admin/login">¿Eres administrador? Inicia sesión aquí</a>
        </div>
      </div>
    </div>
  );
};

export default Login;