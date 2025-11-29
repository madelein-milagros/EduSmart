// src/pages/Login.jsx - VERSIÓN REAL CON BACKEND
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authAPI } from '../services/api';
import { UserType, DEFAULT_PREFERENCES } from '../utils/constants';
import '../styles/login.css';

const Login = ({ onLogin }) => {
  const navigate = useNavigate();
  const [isRegistering, setIsRegistering] = useState(false);
  const [step, setStep] = useState(1); // 1: Datos básicos, 2: Preferencias
  
  // Estado para Paso 1
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    name: '',
    tipo: UserType.GENERAL,
    tecsupToken: '',
    acceptTerms: false
  });

  // Estado para Paso 2
  const [preferences, setPreferences] = useState({
    chatEnabled: true,
    darkMode: false,
    notificationsEnabled: true
  });

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // ============================================
  // HANDLERS
  // ============================================

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value
    });
    setError('');
  };

  const handlePreferenceChange = (key) => {
    setPreferences({
      ...preferences,
      [key]: !preferences[key]
    });
  };

  // ============================================
  // LOGIN
  // ============================================

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await authAPI.login({
        email: formData.email,
        password: formData.password
      });

      const { token, user } = response.data.data;

      // Guardar en localStorage
      localStorage.setItem('token', token);
      localStorage.setItem('userData', JSON.stringify(user));
      localStorage.setItem('userType', 'student');

      // Actualizar estado del App
      onLogin(user, token, 'student');

      // Redirigir
      navigate('/dashboard');
    } catch (err) {
      console.error('Error en login:', err);
      setError(err.response?.data?.message || 'Email o contraseña incorrectos');
    } finally {
      setLoading(false);
    }
  };

  // ============================================
  // REGISTRO - PASO 1: Validar datos
  // ============================================

  const handleValidateRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // Validación del lado del cliente
    if (!formData.acceptTerms) {
      setError('Debes aceptar los términos y condiciones');
      setLoading(false);
      return;
    }

    if (formData.tipo === UserType.STUDENT && !formData.tecsupToken) {
      setError('El token TECSUP es obligatorio para estudiantes');
      setLoading(false);
      return;
    }

    try {
      const response = await authAPI.validateRegister({
        email: formData.email,
        password: formData.password,
        name: formData.name,
        tipo: formData.tipo,
        tecsupToken: formData.tecsupToken || null,
        acceptTerms: formData.acceptTerms
      });

      console.log('✅ Validación exitosa:', response.data);

      // Si la validación es exitosa, pasar al Paso 2
      setStep(2);
    } catch (err) {
      console.error('Error en validación:', err);
      setError(err.response?.data?.message || 'Error al validar los datos');
    } finally {
      setLoading(false);
    }
  };

  // ============================================
  // REGISTRO - PASO 2: Completar con preferencias
  // ============================================

  const handleCompleteRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await authAPI.completeRegister({
        email: formData.email,
        password: formData.password,
        name: formData.name,
        tipo: formData.tipo,
        tecsupToken: formData.tecsupToken || null,
        acceptTerms: formData.acceptTerms,
        preferences: preferences
      });

      const { token, user } = response.data.data;

      // Guardar en localStorage
      localStorage.setItem('token', token);
      localStorage.setItem('userData', JSON.stringify(user));
      localStorage.setItem('userType', 'student');

      // Actualizar estado del App
      onLogin(user, token, 'student');

      // Redirigir
      navigate('/dashboard');
    } catch (err) {
      console.error('Error al completar registro:', err);
      setError(err.response?.data?.message || 'Error al completar el registro');
    } finally {
      setLoading(false);
    }
  };

  // ============================================
  // VOLVER AL PASO 1
  // ============================================

  const handleBackToStep1 = () => {
    setStep(1);
    setError('');
  };

  // ============================================
  // RENDER
  // ============================================

  return (
    <div className="login-container">
      <div className="login-card">
        {/* Logo y título */}
        <div className="login-header">
          <div className="logo">🎓</div>
          <h1 className="app-title">EduSmart</h1>
          <p className="app-subtitle">Tu planificador académico personal</p>
        </div>

        {/* Pestañas (solo en paso 1) */}
        {step === 1 && (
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
        )}

        {/* Indicador de pasos (solo en registro) */}
        {isRegistering && (
          <div style={{
            display: 'flex',
            justifyContent: 'center',
            gap: '12px',
            margin: '20px 0',
            padding: '0 20px'
          }}>
            <div style={{
              flex: 1,
              height: '4px',
              borderRadius: '2px',
              background: step >= 1 ? 'var(--primary-blue)' : 'rgba(162, 210, 255, 0.2)'
            }} />
            <div style={{
              flex: 1,
              height: '4px',
              borderRadius: '2px',
              background: step >= 2 ? 'var(--primary-blue)' : 'rgba(162, 210, 255, 0.2)'
            }} />
          </div>
        )}

        {/* ============================================ */}
        {/* FORMULARIO DE LOGIN */}
        {/* ============================================ */}
        {!isRegistering && (
          <form onSubmit={handleLogin} className="login-form">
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

            {error && (
              <div className="error-message">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="btn btn-primary btn-full"
              disabled={loading}
            >
              {loading ? 'Iniciando sesión...' : 'Iniciar sesión'}
            </button>
          </form>
        )}

        {/* ============================================ */}
        {/* REGISTRO - PASO 1: Datos básicos */}
        {/* ============================================ */}
        {isRegistering && step === 1 && (
          <form onSubmit={handleValidateRegister} className="login-form">
            <div className="form-group">
              <label className="form-label">Nombre completo</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Ej: María González"
                className="form-input"
                required
                minLength={3}
              />
            </div>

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

            <div className="form-group">
              <label className="form-label">Contraseña</label>
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Mínimo 6 caracteres"
                className="form-input"
                required
                minLength={6}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Tipo de usuario</label>
              <select
                name="tipo"
                value={formData.tipo}
                onChange={handleChange}
                className="form-select"
              >
                <option value={UserType.GENERAL}>Usuario General</option>
                <option value={UserType.STUDENT}>Estudiante TECSUP</option>
              </select>
            </div>

            {formData.tipo === UserType.STUDENT && (
              <div className="form-group">
                <label className="form-label">Token TECSUP *</label>
                <input
                  type="text"
                  name="tecsupToken"
                  value={formData.tecsupToken}
                  onChange={handleChange}
                  placeholder="Tu token de Canvas"
                  className="form-input"
                  required={formData.tipo === UserType.STUDENT}
                />
                <small style={{ 
                  display: 'block', 
                  marginTop: '8px', 
                  color: 'var(--text-muted)' 
                }}>
                  📌 Obtén tu token desde: Canvas → Account → Settings → New Access Token
                </small>
              </div>
            )}

            <div className="form-group">
              <label style={{ 
                display: 'flex', 
                alignItems: 'center', 
                gap: '8px',
                cursor: 'pointer'
              }}>
                <input
                  type="checkbox"
                  name="acceptTerms"
                  checked={formData.acceptTerms}
                  onChange={handleChange}
                  required
                />
                <span style={{ fontSize: '14px' }}>
                  Acepto los términos y condiciones
                </span>
              </label>
            </div>

            {error && (
              <div className="error-message">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="btn btn-primary btn-full"
              disabled={loading}
            >
              {loading ? 'Validando...' : 'Continuar →'}
            </button>
          </form>
        )}

        {/* ============================================ */}
        {/* REGISTRO - PASO 2: Preferencias */}
        {/* ============================================ */}
        {isRegistering && step === 2 && (
          <form onSubmit={handleCompleteRegister} className="login-form">
            <h3 style={{ 
              fontSize: '18px', 
              fontWeight: '600', 
              marginBottom: '20px',
              color: 'var(--text-primary)'
            }}>
              ⚙️ Configura tus preferencias
            </h3>

            <div style={{ 
              display: 'flex', 
              flexDirection: 'column', 
              gap: '16px' 
            }}>
              <label style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '16px',
                background: 'rgba(162, 210, 255, 0.05)',
                borderRadius: '8px',
                cursor: 'pointer'
              }}>
                <div>
                  <div style={{ fontWeight: '500' }}>🤖 Chat con IA</div>
                  <div style={{ 
                    fontSize: '13px', 
                    color: 'var(--text-muted)',
                    marginTop: '4px'
                  }}>
                    Obtén ayuda personalizada con un asistente virtual
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={preferences.chatEnabled}
                  onChange={() => handlePreferenceChange('chatEnabled')}
                  style={{ width: '20px', height: '20px' }}
                />
              </label>

              <label style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '16px',
                background: 'rgba(162, 210, 255, 0.05)',
                borderRadius: '8px',
                cursor: 'pointer'
              }}>
                <div>
                  <div style={{ fontWeight: '500' }}>🌙 Modo oscuro</div>
                  <div style={{ 
                    fontSize: '13px', 
                    color: 'var(--text-muted)',
                    marginTop: '4px'
                  }}>
                    Interfaz oscura para mayor comodidad visual
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={preferences.darkMode}
                  onChange={() => handlePreferenceChange('darkMode')}
                  style={{ width: '20px', height: '20px' }}
                />
              </label>

              <label style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '16px',
                background: 'rgba(162, 210, 255, 0.05)',
                borderRadius: '8px',
                cursor: 'pointer'
              }}>
                <div>
                  <div style={{ fontWeight: '500' }}>🔔 Notificaciones</div>
                  <div style={{ 
                    fontSize: '13px', 
                    color: 'var(--text-muted)',
                    marginTop: '4px'
                  }}>
                    Recibe recordatorios de tareas y eventos
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={preferences.notificationsEnabled}
                  onChange={() => handlePreferenceChange('notificationsEnabled')}
                  style={{ width: '20px', height: '20px' }}
                />
              </label>
            </div>

            {error && (
              <div className="error-message" style={{ marginTop: '16px' }}>
                {error}
              </div>
            )}

            <div style={{ 
              display: 'flex', 
              gap: '12px', 
              marginTop: '24px' 
            }}>
              <button
                type="button"
                onClick={handleBackToStep1}
                className="btn btn-secondary"
                style={{ flex: 1 }}
              >
                ← Atrás
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={loading}
                style={{ flex: 2 }}
              >
                {loading ? 'Creando cuenta...' : 'Completar registro'}
              </button>
            </div>
          </form>
        )}

        {/* Link a admin */}
        {!isRegistering && (
          <div className="admin-link">
            <a href="/admin/login">¿Eres administrador? Inicia sesión aquí</a>
          </div>
        )}
      </div>
    </div>
  );
};

export default Login;