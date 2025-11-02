// src/pages/Profile.jsx
import { useState } from 'react';
import Sidebar from '../components/Sidebar';
import axios from 'axios';

const Profile = ({ user, onLogout }) => {
  const [activeTab, setActiveTab] = useState('datos');
  const [formData, setFormData] = useState({
    nombre: user?.nombre || '',
    email: user?.email || '',
    institucion: user?.institucion || '',
    codigoEstudiante: user?.codigoEstudiante || '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [preferences, setPreferences] = useState({
    darkMode: false,
    emailNotifications: true,
    categoriasFavoritas: ['Matemáticas', 'Programación']
  });
  const [message, setMessage] = useState({ type: '', text: '' });
  const [loading, setLoading] = useState(false);

  const categoriasDisponibles = [
    'Matemáticas',
    'Física',
    'Química',
    'Programación',
    'Literatura',
    'Historia',
    'Idiomas',
    'Arte',
    'Ciencias'
  ];

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handlePreferenceChange = (key) => {
    setPreferences({
      ...preferences,
      [key]: !preferences[key]
    });
  };

  const toggleCategoria = (categoria) => {
    const current = preferences.categoriasFavoritas;
    if (current.includes(categoria)) {
      setPreferences({
        ...preferences,
        categoriasFavoritas: current.filter(c => c !== categoria)
      });
    } else {
      setPreferences({
        ...preferences,
        categoriasFavoritas: [...current, categoria]
      });
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      const token = localStorage.getItem('token');
      await axios.put(
        'http://localhost:8080/api/users/profile',
        {
          nombre: formData.nombre,
          email: formData.email,
          institucion: formData.institucion,
          codigoEstudiante: formData.codigoEstudiante
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      // Actualizar localStorage
      const userData = JSON.parse(localStorage.getItem('userData'));
      localStorage.setItem('userData', JSON.stringify({
        ...userData,
        nombre: formData.nombre,
        email: formData.email,
        institucion: formData.institucion,
        codigoEstudiante: formData.codigoEstudiante
      }));

      setMessage({ type: 'success', text: 'Perfil actualizado correctamente' });
    } catch (error) {
      setMessage({ type: 'error', text: 'Error al actualizar el perfil' });
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setMessage({ type: '', text: '' });

    if (formData.newPassword !== formData.confirmPassword) {
      setMessage({ type: 'error', text: 'Las contraseñas no coinciden' });
      return;
    }

    if (formData.newPassword.length < 6) {
      setMessage({ type: 'error', text: 'La contraseña debe tener al menos 6 caracteres' });
      return;
    }

    setLoading(true);

    try {
      const token = localStorage.getItem('token');
      await axios.put(
        'http://localhost:8080/api/users/password',
        {
          currentPassword: formData.currentPassword,
          newPassword: formData.newPassword
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setMessage({ type: 'success', text: 'Contraseña actualizada correctamente' });
      setFormData({
        ...formData,
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      });
    } catch (error) {
      setMessage({ type: 'error', text: error.response?.data?.message || 'Error al cambiar contraseña' });
    } finally {
      setLoading(false);
    }
  };

  const handleSavePreferences = async () => {
    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      const token = localStorage.getItem('token');
      await axios.put(
        'http://localhost:8080/api/users/preferences',
        preferences,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setMessage({ type: 'success', text: 'Preferencias guardadas' });
    } catch (error) {
      setMessage({ type: 'error', text: 'Error al guardar preferencias' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-container">
      <Sidebar user={user} onLogout={onLogout} />
      
      <main className="main-content">
        <div className="page-header">
          <h1 className="page-title">Configuración de Perfil</h1>
          <div className="user-info">
            <span>{user?.nombre}</span>
          </div>
        </div>

        {/* Tabs */}
        <div style={{
          display: 'flex',
          gap: '8px',
          marginBottom: 'var(--spacing-xl)',
          background: 'var(--card-bg)',
          padding: '8px',
          borderRadius: 'var(--radius-md)',
          width: 'fit-content'
        }}>
          <button
            onClick={() => setActiveTab('datos')}
            style={{
              padding: '12px 24px',
              background: activeTab === 'datos' ? 'var(--primary-blue)' : 'transparent',
              color: activeTab === 'datos' ? 'var(--primary-bg)' : 'var(--text-secondary)',
              border: 'none',
              borderRadius: '8px',
              fontWeight: activeTab === 'datos' ? '600' : '400',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}
          >
            👤 Datos Personales
          </button>
          <button
            onClick={() => setActiveTab('preferencias')}
            style={{
              padding: '12px 24px',
              background: activeTab === 'preferencias' ? 'var(--primary-blue)' : 'transparent',
              color: activeTab === 'preferencias' ? 'var(--primary-bg)' : 'var(--text-secondary)',
              border: 'none',
              borderRadius: '8px',
              fontWeight: activeTab === 'preferencias' ? '600' : '400',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}
          >
            🎨 Preferencias
          </button>
        </div>

        {/* Mensajes */}
        {message.text && (
          <div style={{
            padding: '16px',
            borderRadius: '12px',
            marginBottom: 'var(--spacing-lg)',
            background: message.type === 'success' ? 'rgba(138, 201, 38, 0.1)' : 'rgba(239, 68, 68, 0.1)',
            border: `1px solid ${message.type === 'success' ? 'var(--success)' : 'var(--error)'}`,
            color: message.type === 'success' ? 'var(--success)' : 'var(--error)'
          }}>
            {message.text}
          </div>
        )}

        <div className="card" style={{ maxWidth: '800px' }}>
          {/* TAB: DATOS PERSONALES */}
          {activeTab === 'datos' && (
            <>
              <form onSubmit={handleSaveProfile}>
                <div className="form-group">
                  <label className="form-label">Nombre completo</label>
                  <input
                    type="text"
                    name="nombre"
                    value={formData.nombre}
                    onChange={handleChange}
                    className="form-input"
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Email</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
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
                    className="form-input"
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Código estudiante</label>
                  <input
                    type="text"
                    name="codigoEstudiante"
                    value={formData.codigoEstudiante}
                    onChange={handleChange}
                    className="form-input"
                    required
                  />
                </div>

                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={loading}
                  style={{ marginTop: 'var(--spacing-md)' }}
                >
                  💾 {loading ? 'Guardando...' : 'Guardar cambios'}
                </button>
              </form>

              <hr style={{
                border: 'none',
                borderTop: '1px solid rgba(162, 210, 255, 0.1)',
                margin: 'var(--spacing-xl) 0'
              }} />

              {/* Cambiar contraseña */}
              <h3 style={{ marginBottom: 'var(--spacing-lg)', fontSize: '18px' }}>
                Cambiar contraseña
              </h3>

              <form onSubmit={handleChangePassword}>
                <div className="form-group">
                  <label className="form-label">Contraseña actual</label>
                  <input
                    type="password"
                    name="currentPassword"
                    value={formData.currentPassword}
                    onChange={handleChange}
                    className="form-input"
                    placeholder="••••••••"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Nueva contraseña</label>
                  <input
                    type="password"
                    name="newPassword"
                    value={formData.newPassword}
                    onChange={handleChange}
                    className="form-input"
                    placeholder="••••••••"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Confirmar nueva contraseña</label>
                  <input
                    type="password"
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    className="form-input"
                    placeholder="••••••••"
                  />
                </div>

                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={loading}
                >
                  🔐 {loading ? 'Cambiando...' : 'Cambiar contraseña'}
                </button>
              </form>
            </>
          )}

          {/* TAB: PREFERENCIAS */}
          {activeTab === 'preferencias' && (
            <>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '16px',
                  background: 'rgba(162, 210, 255, 0.05)',
                  borderRadius: '12px'
                }}>
                  <div>
                    <div style={{ fontWeight: '600', marginBottom: '4px' }}>
                      Modo oscuro
                    </div>
                    <div style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>
                      Activa el tema oscuro en toda la aplicación
                    </div>
                  </div>
                  <label style={{ position: 'relative', display: 'inline-block', width: '50px', height: '26px' }}>
                    <input
                      type="checkbox"
                      checked={preferences.darkMode}
                      onChange={() => handlePreferenceChange('darkMode')}
                      style={{ opacity: 0, width: 0, height: 0 }}
                    />
                    <span style={{
                      position: 'absolute',
                      cursor: 'pointer',
                      top: 0,
                      left: 0,
                      right: 0,
                      bottom: 0,
                      background: preferences.darkMode ? 'var(--primary-blue)' : '#ccc',
                      transition: '0.3s',
                      borderRadius: '26px'
                    }}>
                      <span style={{
                        position: 'absolute',
                        content: '',
                        height: '20px',
                        width: '20px',
                        left: preferences.darkMode ? '26px' : '3px',
                        bottom: '3px',
                        background: 'white',
                        transition: '0.3s',
                        borderRadius: '50%'
                      }} />
                    </span>
                  </label>
                </div>

                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '16px',
                  background: 'rgba(162, 210, 255, 0.05)',
                  borderRadius: '12px'
                }}>
                  <div>
                    <div style={{ fontWeight: '600', marginBottom: '4px' }}>
                      Notificaciones por email
                    </div>
                    <div style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>
                      Recibe recordatorios de tareas y eventos
                    </div>
                  </div>
                  <label style={{ position: 'relative', display: 'inline-block', width: '50px', height: '26px' }}>
                    <input
                      type="checkbox"
                      checked={preferences.emailNotifications}
                      onChange={() => handlePreferenceChange('emailNotifications')}
                      style={{ opacity: 0, width: 0, height: 0 }}
                    />
                    <span style={{
                      position: 'absolute',
                      cursor: 'pointer',
                      top: 0,
                      left: 0,
                      right: 0,
                      bottom: 0,
                      background: preferences.emailNotifications ? 'var(--primary-blue)' : '#ccc',
                      transition: '0.3s',
                      borderRadius: '26px'
                    }}>
                      <span style={{
                        position: 'absolute',
                        content: '',
                        height: '20px',
                        width: '20px',
                        left: preferences.emailNotifications ? '26px' : '3px',
                        bottom: '3px',
                        background: 'white',
                        transition: '0.3s',
                        borderRadius: '50%'
                      }} />
                    </span>
                  </label>
                </div>
              </div>

              <hr style={{
                border: 'none',
                borderTop: '1px solid rgba(162, 210, 255, 0.1)',
                margin: 'var(--spacing-xl) 0'
              }} />

              {/* Categorías favoritas */}
              <div>
                <h3 style={{ marginBottom: 'var(--spacing-md)', fontSize: '18px' }}>
                  Categorías favoritas
                </h3>
                <p style={{ 
                  fontSize: '14px', 
                  color: 'var(--text-secondary)',
                  marginBottom: 'var(--spacing-lg)'
                }}>
                  Selecciona tus materias favoritas
                </p>
                
                <div style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: '12px'
                }}>
                  {categoriasDisponibles.map(cat => (
                    <button
                      key={cat}
                      onClick={() => toggleCategoria(cat)}
                      style={{
                        padding: '10px 20px',
                        background: preferences.categoriasFavoritas.includes(cat)
                          ? 'var(--primary-blue)'
                          : 'rgba(162, 210, 255, 0.1)',
                        color: preferences.categoriasFavoritas.includes(cat)
                          ? 'var(--primary-bg)'
                          : 'var(--text-primary)',
                        border: 'none',
                        borderRadius: '20px',
                        cursor: 'pointer',
                        fontWeight: '500',
                        fontSize: '14px',
                        transition: 'all 0.2s ease'
                      }}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              <button
                onClick={handleSavePreferences}
                className="btn btn-primary"
                disabled={loading}
                style={{ marginTop: 'var(--spacing-xl)' }}
              >
                💾 {loading ? 'Guardando...' : 'Guardar preferencias'}
              </button>
            </>
          )}
        </div>
      </main>
    </div>
  );
};

export default Profile;