// src/pages/Login.jsx - VERSIÓN IDENTADA
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authAPI } from '../services/api';
import { UserType, DEFAULT_PREFERENCES } from '../utils/constants';
import '../styles/login.css';

const Login = ({ onLogin }) => {
  const navigate = useNavigate();
  const [isRegistering, setIsRegistering] = useState(false);
  const [step, setStep] = useState(1); // 1: Datos básicos, 2: Preferencias

  // Paso 1
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    name: '',
    tipo: UserType.GENERAL,
    tecsupToken: '',
    acceptTerms: false,
  });

  // Paso 2
  const [preferences, setPreferences] = useState({
    chatEnabled: true,
    darkMode: false,
    notificationsEnabled: true,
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
      [name]: type === 'checkbox' ? checked : value,
    });

    setError('');
  };

  const handlePreferenceChange = (key) => {
    setPreferences({
      ...preferences,
      [key]: !preferences[key],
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
        password: formData.password,
      });

      const { token, user } = response.data.data;

      localStorage.setItem('token', token);
      localStorage.setItem('userData', JSON.stringify(user));
      localStorage.setItem('userType', 'student');

      if (onLogin && typeof onLogin === 'function') {
        onLogin(user, token, 'student');
      }

      navigate('/dashboard');
    } catch (err) {
      console.error('Error en login:', err);
      setError(err.response?.data?.message || 'Email o contraseña incorrectos');
    } finally {
      setLoading(false);
    }
  };

  // ============================================
  // REGISTRO - PASO 1
  // ============================================

  const handleValidateRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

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
        acceptTerms: formData.acceptTerms,
      });

      console.log('✅ Validación exitosa:', response.data);
      setStep(2);
    } catch (err) {
      console.error('Error en validación:', err);
      setError(err.response?.data?.message || 'Error al validar los datos');
    } finally {
      setLoading(false);
    }
  };

  // ============================================
  // REGISTRO - PASO 2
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
        preferences,
      });

      const { token, user } = response.data.data;

      localStorage.setItem('token', token);
      localStorage.setItem('userData', JSON.stringify(user));
      localStorage.setItem('userType', 'student');

      if (onLogin && typeof onLogin === 'function') {
        onLogin(user, token, 'student');
      }

      navigate('/dashboard');
    } catch (err) {
      console.error('Error al completar registro:', err);
      setError(err.response?.data?.message || 'Error al completar el registro');
    } finally {
      setLoading(false);
    }
  };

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
        
        {/* HEADER */}
        <div className="login-header">
          <div className="logo">🎓</div>
          <h1 className="app-title">EduSmart</h1>
          <p className="app-subtitle">Tu planificador académico personal</p>
        </div>

        {/* TABS */}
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

        {/* INDICADOR DE PASOS */}
        {isRegistering && (
          <div className="step-indicator">
            <div className={`step-line ${step >= 1 ? 'active' : ''}`} />
            <div className={`step-line ${step >= 2 ? 'active' : ''}`} />
          </div>
        )}

        {/* ============================================ */}
        {/* LOGIN FORM */}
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

            {error && <div className="error-message">{error}</div>}

            <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
              {loading ? 'Iniciando sesión...' : 'Iniciar sesión'}
            </button>
          </form>
        )}

        {/* ============================================ */}
        {/* REGISTRO - PASO 1 */}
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
                  required
                />
              </div>
            )}

            <div className="form-group checkbox-group">
              <label>
                <input
                  type="checkbox"
                  name="acceptTerms"
                  checked={formData.acceptTerms}
                  onChange={handleChange}
                  required
                />
                Acepto los términos y condiciones
              </label>
            </div>

            {error && <div className="error-message">{error}</div>}

            <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
              {loading ? 'Validando...' : 'Continuar →'}
            </button>
          </form>
        )}

        {/* ============================================ */}
        {/* REGISTRO - PASO 2 */}
        {/* ============================================ */}
        {isRegistering && step === 2 && (
          <form onSubmit={handleCompleteRegister} className="login-form">
            <h3 className="preferences-title">⚙ Configura tus preferencias</h3>

            <div className="preferences-container">
              {/* Chat */}
              <label className="pref-item">
                <div>
                  <div className="pref-title">🤖 Chat con IA</div>
                  <div className="pref-desc">
                    Obtén ayuda personalizada con un asistente virtual
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={preferences.chatEnabled}
                  onChange={() => handlePreferenceChange('chatEnabled')}
                />
              </label>

              {/* Modo oscuro */}
              <label className="pref-item">
                <div>
                  <div className="pref-title">🌙 Modo oscuro</div>
                  <div className="pref-desc">
                    Interfaz oscura para mayor comodidad visual
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={preferences.darkMode}
                  onChange={() => handlePreferenceChange('darkMode')}
                />
              </label>

              {/* Notificaciones */}
              <label className="pref-item">
                <div>
                  <div className="pref-title">🔔 Notificaciones</div>
                  <div className="pref-desc">
                    Recibe recordatorios de tareas y eventos
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={preferences.notificationsEnabled}
                  onChange={() =>
                    handlePreferenceChange('notificationsEnabled')
                  }
                />
              </label>
            </div>

            {error && <div className="error-message">{error}</div>}

            <div className="btn-row">
              <button
                type="button"
                onClick={handleBackToStep1}
                className="btn btn-secondary"
              >
                ← Atrás
              </button>

              <button
                type="submit"
                className="btn btn-primary"
                disabled={loading}
              >
                {loading ? 'Creando cuenta...' : 'Completar registro'}
              </button>
            </div>
          </form>
        )}

        {/* ADMIN LINK */}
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
