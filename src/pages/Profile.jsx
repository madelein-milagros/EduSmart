// src/pages/Profile.jsx - PERFIL CON CONFIGURACIONES

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/profile.css';

function Profile() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [syncMessage, setSyncMessage] = useState('');
  const [darkMode, setDarkMode] = useState(
    localStorage.getItem('darkMode') === 'true'
  );

  useEffect(() => {
    fetchUserData();
    fetchStats();
  }, []);

  useEffect(() => {
    // Aplicar modo oscuro
    if (darkMode) {
      document.documentElement.classList.add('dark-mode');
      localStorage.setItem('darkMode', 'true');
    } else {
      document.documentElement.classList.remove('dark-mode');
      localStorage.setItem('darkMode', 'false');
    }
  }, [darkMode]);

  const fetchUserData = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        navigate('/login');
        return;
      }

      const payload = JSON.parse(atob(token.split('.')[1]));
      
      setUser({
        email: payload.sub,
        name: payload.sub.split('@')[0].split('.').map(n => 
          n.charAt(0).toUpperCase() + n.slice(1)
        ).join(' '),
        userId: payload.userId,
        isTECSUP: payload.sub.includes('@tecsup.edu.pe')
      });
    } catch (error) {
      console.error('Error:', error);
      navigate('/login');
    }
  };

  const fetchStats = async () => {
    try {
      setLoading(true);

      const response = await fetch('http://localhost:8082/api/dashboard', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        const dashboardData = data.data || data;
        
        const tasksResponse = await fetch('http://localhost:8082/api/tasks', {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          }
        });
        const tasksData = await tasksResponse.json();
        const allTasks = tasksData.data || tasksData;

        const eventsResponse = await fetch('http://localhost:8082/api/events', {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          }
        });
        const eventsData = await eventsResponse.json();
        const allEvents = eventsData.data || eventsData;

        setStats({
          totalTasks: allTasks.length,
          completedTasks: allTasks.filter(t => t.completed).length,
          tecsupTasks: allTasks.filter(t => t.source === 'tecsup').length,
          totalEvents: allEvents.length,
          tecsupEvents: allEvents.filter(e => e.source === 'tecsup').length,
          habits: dashboardData.habitosHoy?.length || 0
        });
      }
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSyncTECSUP = async () => {
    setSyncing(true);
    setSyncMessage('');

    try {
      const response = await fetch('http://localhost:8082/api/sync/tecsup', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        const result = data.data || data;
        
        setSyncMessage(`✅ Sincronización exitosa: ${result.tareasImportadas || 0} tareas y ${result.eventosImportados || 0} eventos`);
        
        setTimeout(() => {
          fetchStats();
        }, 1000);
      } else {
        setSyncMessage('⚠️ No se pudo sincronizar. Verifica tu conexión con TECSUP.');
      }
    } catch (error) {
      console.error('Error:', error);
      setSyncMessage('⚠️ Error de conexión. Intenta nuevamente.');
    } finally {
      setSyncing(false);
      setTimeout(() => setSyncMessage(''), 5000);
    }
  };

  const handleLogout = () => {
    if (window.confirm('¿Estás seguro de cerrar sesión?')) {
      localStorage.clear();
      navigate('/login');
    }
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Cargando perfil...</p>
      </div>
    );
  }

  return (
    <div className="profile-page">
      <div className="page-header-modern">
        <div>
          <h1 className="page-title-modern">👤 Mi Perfil</h1>
          <p className="page-subtitle-modern">
            Gestiona tu cuenta y preferencias
          </p>
        </div>
      </div>

      <div className="profile-grid">
        {/* INFO USUARIO */}
        <div className="profile-section">
          <div className="section-header-profile">
            <h2 className="section-title-profile">👤 Información Personal</h2>
          </div>
          <div className="section-content-profile">
            <div className="user-avatar">
              {user?.name?.charAt(0) || 'U'}
            </div>
            <div className="user-info">
              <h3 className="user-name">{user?.name}</h3>
              <p className="user-email">{user?.email}</p>
              {user?.isTECSUP && (
                <span className="badge badge-tecsup">Estudiante TECSUP</span>
              )}
            </div>
          </div>
        </div>

        {/* SINCRONIZACIÓN */}
        {user?.isTECSUP && (
          <div className="profile-section">
            <div className="section-header-profile">
              <h2 className="section-title-profile">🔄 Sincronización TECSUP</h2>
            </div>
            <div className="section-content-profile">
              <p className="sync-description">
                Sincroniza tus tareas y eventos desde Canvas LMS
              </p>
              <button
                className="btn-sync"
                onClick={handleSyncTECSUP}
                disabled={syncing}
              >
                {syncing ? (
                  <>
                    <span className="spinner-small"></span>
                    Sincronizando...
                  </>
                ) : (
                  <>🔄 Sincronizar ahora</>
                )}
              </button>
              {syncMessage && (
                <div className={`sync-message ${syncMessage.includes('✅') ? 'success' : 'warning'}`}>
                  {syncMessage}
                </div>
              )}
            </div>
          </div>
        )}

        {/* APARIENCIA */}
        <div className="profile-section">
          <div className="section-header-profile">
            <h2 className="section-title-profile">🎨 Apariencia</h2>
          </div>
          <div className="section-content-profile">
            <div className="setting-item">
              <div className="setting-info">
                <h3 className="setting-title">🌙 Modo Oscuro</h3>
                <p className="setting-description">
                  Cambia entre modo claro y oscuro
                </p>
              </div>
              <label className="toggle-switch">
                <input
                  type="checkbox"
                  checked={darkMode}
                  onChange={(e) => setDarkMode(e.target.checked)}
                />
                <span className="toggle-slider"></span>
              </label>
            </div>
          </div>
        </div>

        {/* ESTADÍSTICAS */}
        <div className="profile-section full-width">
          <div className="section-header-profile">
            <h2 className="section-title-profile">📊 Tus Estadísticas</h2>
          </div>
          <div className="section-content-profile">
            <div className="stats-grid">
              <div className="stat-box">
                <div className="stat-icon">📋</div>
                <div className="stat-info">
                  <div className="stat-value">{stats?.totalTasks || 0}</div>
                  <div className="stat-label">Tareas totales</div>
                </div>
              </div>
              <div className="stat-box">
                <div className="stat-icon">✅</div>
                <div className="stat-info">
                  <div className="stat-value">{stats?.completedTasks || 0}</div>
                  <div className="stat-label">Completadas</div>
                </div>
              </div>
              <div className="stat-box">
                <div className="stat-icon">🏫</div>
                <div className="stat-info">
                  <div className="stat-value">{stats?.tecsupTasks || 0}</div>
                  <div className="stat-label">Tareas TECSUP</div>
                </div>
              </div>
              <div className="stat-box">
                <div className="stat-icon">📅</div>
                <div className="stat-info">
                  <div className="stat-value">{stats?.totalEvents || 0}</div>
                  <div className="stat-label">Eventos</div>
                </div>
              </div>
              <div className="stat-box">
                <div className="stat-icon">🎓</div>
                <div className="stat-info">
                  <div className="stat-value">{stats?.tecsupEvents || 0}</div>
                  <div className="stat-label">Clases TECSUP</div>
                </div>
              </div>
              <div className="stat-box">
                <div className="stat-icon">💪</div>
                <div className="stat-info">
                  <div className="stat-value">{stats?.habits || 0}</div>
                  <div className="stat-label">Hábitos activos</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* INFO APP */}
        <div className="profile-section">
          <div className="section-header-profile">
            <h2 className="section-title-profile">ℹ️ Información</h2>
          </div>
          <div className="section-content-profile">
            <div className="info-list">
              <div className="info-item">
                <span className="info-label">Versión:</span>
                <span className="info-value">1.0.0</span>
              </div>
              <div className="info-item">
                <span className="info-label">Plataforma:</span>
                <span className="info-value">EduSmart</span>
              </div>
            </div>
          </div>
        </div>

        {/* CERRAR SESIÓN */}
        <div className="profile-section">
          <div className="section-header-profile">
            <h2 className="section-title-profile">🚪 Sesión</h2>
          </div>
          <div className="section-content-profile">
            <button className="btn-logout" onClick={handleLogout}>
              🚪 Cerrar Sesión
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Profile;