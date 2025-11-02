// src/pages/AdminDashboard.jsx
import { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import axios from 'axios';

const AdminDashboard = ({ user, onLogout }) => {
  const [period, setPeriod] = useState('semana');
  const [metrics, setMetrics] = useState({
    usuariosActivos: 0,
    tareasCompletadas: 0,
    mensajesChatbot: 0,
    eventosCreados: 0
  });
  const [weeklyData, setWeeklyData] = useState([]);
  const [topCategories, setTopCategories] = useState([]);
  const [performance, setPerformance] = useState({
    tasaCompletitud: 0,
    usuariosNuevos: 0,
    tiempoPromedio: 0,
    satisfaccion: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, [period]);

  const fetchDashboardData = async () => {
    // ⚠️ MODO PRUEBA - Datos falsos
    setTimeout(() => {
      setMetrics({
        usuariosActivos: 1234,
        tareasCompletadas: 456,
        mensajesChatbot: 789,
        eventosCreados: 321
      });
      
      setWeeklyData([
        { day: 'L', value: 420 },
        { day: 'M', value: 580 },
        { day: 'M', value: 450 },
        { day: 'J', value: 720 },
        { day: 'V', value: 640 },
        { day: 'S', value: 380 },
        { day: 'D', value: 280 }
      ]);
      
      setTopCategories([
        { name: 'Matemáticas', percentage: 85 },
        { name: 'Literatura', percentage: 72 },
        { name: 'Ciencias', percentage: 68 },
        { name: 'Historia', percentage: 54 }
      ]);
      
      setPerformance({
        tasaCompletitud: 87,
        usuariosNuevos: 124,
        tiempoPromedio: 2.5,
        satisfaccion: 4.7
      });
      
      setLoading(false);
    }, 500);

    /* CÓDIGO REAL PARA CUANDO TENGAS BACKEND:
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };

      const response = await axios.get(
        `http://localhost:8080/api/admin/dashboard?period=${period}`,
        { headers }
      );

      setMetrics(response.data.metrics);
      setWeeklyData(response.data.weeklyData || []);
      setTopCategories(response.data.topCategories || []);
      setPerformance(response.data.performance || {});
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
    */
  };

  const exportToCSV = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(
        `http://localhost:8080/api/admin/export?period=${period}`,
        { 
          headers: { Authorization: `Bearer ${token}` },
          responseType: 'blob'
        }
      );
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `reporte_${period}_${new Date().toISOString()}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      console.error('Error exporting data:', error);
    }
  };

  const maxValue = Math.max(...weeklyData.map(d => d.value), 1);
  const days = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];

  if (loading) {
    return (
      <div className="app-container">
        <Sidebar user={user} onLogout={onLogout} isAdmin />
        <main className="main-content">
          <div style={{ textAlign: 'center', padding: '50px' }}>
            <p>Cargando métricas...</p>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="app-container">
      <Sidebar user={user} onLogout={onLogout} isAdmin />
      
      <main className="main-content">
        {/* Header */}
        <div className="page-header">
          <h1 className="page-title">Panel de Administrador</h1>
          <div className="user-info">
            <span>Administrador</span>
          </div>
        </div>

        {/* Filtros de período */}
        <div style={{ 
          display: 'flex', 
          gap: '12px', 
          marginBottom: 'var(--spacing-xl)',
          background: 'var(--card-bg)',
          padding: '8px',
          borderRadius: 'var(--radius-md)',
          width: 'fit-content'
        }}>
          {['semana', 'mes', 'trimestre'].map((p) => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              style={{
                padding: '10px 20px',
                background: period === p ? 'var(--primary-blue)' : 'transparent',
                color: period === p ? 'var(--primary-bg)' : 'var(--text-secondary)',
                border: 'none',
                borderRadius: '8px',
                fontWeight: period === p ? '600' : '400',
                cursor: 'pointer',
                textTransform: 'capitalize',
                transition: 'all 0.2s ease'
              }}
            >
              ◉ {p.charAt(0).toUpperCase() + p.slice(1)}
            </button>
          ))}
        </div>

        {/* Tarjetas de métricas */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
          gap: 'var(--spacing-lg)',
          marginBottom: 'var(--spacing-xl)'
        }}>
          <div className="card" style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '48px', marginBottom: '12px' }}>👥</div>
            <div style={{ fontSize: '14px', color: 'var(--text-secondary)', marginBottom: '8px' }}>
              Usuarios activos
            </div>
            <div style={{ fontSize: '32px', fontWeight: '700', color: 'var(--primary-blue)' }}>
              {metrics.usuariosActivos.toLocaleString()}
            </div>
          </div>

          <div className="card" style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '48px', marginBottom: '12px' }}>✅</div>
            <div style={{ fontSize: '14px', color: 'var(--text-secondary)', marginBottom: '8px' }}>
              Tareas completadas
            </div>
            <div style={{ fontSize: '32px', fontWeight: '700', color: 'var(--success)' }}>
              {metrics.tareasCompletadas.toLocaleString()}
            </div>
          </div>

          <div className="card" style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '48px', marginBottom: '12px' }}>💬</div>
            <div style={{ fontSize: '14px', color: 'var(--text-secondary)', marginBottom: '8px' }}>
              Mensajes chatbot
            </div>
            <div style={{ fontSize: '32px', fontWeight: '700', color: 'var(--accent-lavender)' }}>
              {metrics.mensajesChatbot.toLocaleString()}
            </div>
          </div>

          <div className="card" style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '48px', marginBottom: '12px' }}>📅</div>
            <div style={{ fontSize: '14px', color: 'var(--text-secondary)', marginBottom: '8px' }}>
              Eventos creados
            </div>
            <div style={{ fontSize: '32px', fontWeight: '700', color: 'var(--warning)' }}>
              {metrics.eventosCreados.toLocaleString()}
            </div>
          </div>
        </div>

        {/* Gráfico de actividad semanal */}
        <div className="card" style={{ marginBottom: 'var(--spacing-xl)' }}>
          <div style={{ 
            display: 'flex', 
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 'var(--spacing-lg)'
          }}>
            <h2 className="card-title">Actividad semanal</h2>
            <button className="btn btn-secondary" onClick={exportToCSV}>
              📥 Exportar CSV
            </button>
          </div>

          {/* Gráfico de barras simple */}
          <div style={{ 
            height: '300px', 
            display: 'flex', 
            alignItems: 'flex-end',
            gap: '16px',
            padding: '20px 0'
          }}>
            {weeklyData.map((data, index) => (
              <div 
                key={index}
                style={{ 
                  flex: 1,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '8px'
                }}
              >
                <div style={{
                  width: '100%',
                  height: `${(data.value / maxValue) * 250}px`,
                  background: 'var(--primary-blue)',
                  borderRadius: '8px 8px 0 0',
                  transition: 'all 0.3s ease',
                  cursor: 'pointer',
                  position: 'relative'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = 'var(--light-blue)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'var(--primary-blue)';
                }}
                >
                  <div style={{
                    position: 'absolute',
                    top: '-25px',
                    left: '50%',
                    transform: 'translateX(-50%)',
                    fontSize: '12px',
                    fontWeight: '600',
                    color: 'var(--text-secondary)'
                  }}>
                    {data.value}
                  </div>
                </div>
                <div style={{ 
                  fontSize: '14px', 
                  fontWeight: '600',
                  color: 'var(--text-secondary)'
                }}>
                  {days[index]}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))',
          gap: 'var(--spacing-lg)'
        }}>
          {/* Top Categorías */}
          <div className="card">
            <h2 className="card-title" style={{ marginBottom: 'var(--spacing-lg)' }}>
              Top Categorías
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {topCategories.map((cat, index) => (
                <div key={index}>
                  <div style={{ 
                    display: 'flex', 
                    justifyContent: 'space-between',
                    marginBottom: '8px'
                  }}>
                    <span style={{ fontWeight: '600' }}>{cat.name}</span>
                    <span style={{ color: 'var(--text-secondary)' }}>{cat.percentage}%</span>
                  </div>
                  <div className="progress-bar">
                    <div 
                      className="progress-fill"
                      style={{ width: `${cat.percentage}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Rendimiento general */}
          <div className="card">
            <h2 className="card-title" style={{ marginBottom: 'var(--spacing-lg)' }}>
              Rendimiento general
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div style={{ 
                display: 'flex', 
                justifyContent: 'space-between',
                padding: '16px',
                background: 'rgba(162, 210, 255, 0.1)',
                borderRadius: '12px'
              }}>
                <span>Tasa de completitud</span>
                <span style={{ 
                  fontWeight: '700', 
                  fontSize: '18px',
                  color: 'var(--success)'
                }}>
                  {performance.tasaCompletitud}%
                </span>
              </div>

              <div style={{ 
                display: 'flex', 
                justifyContent: 'space-between',
                padding: '16px',
                background: 'rgba(162, 210, 255, 0.1)',
                borderRadius: '12px'
              }}>
                <span>Usuarios nuevos (mes)</span>
                <span style={{ 
                  fontWeight: '700', 
                  fontSize: '18px',
                  color: 'var(--primary-blue)'
                }}>
                  +{performance.usuariosNuevos}
                </span>
              </div>

              <div style={{ 
                display: 'flex', 
                justifyContent: 'space-between',
                padding: '16px',
                background: 'rgba(162, 210, 255, 0.1)',
                borderRadius: '12px'
              }}>
                <span>Tiempo promedio diario</span>
                <span style={{ 
                  fontWeight: '700', 
                  fontSize: '18px',
                  color: 'var(--accent-lavender)'
                }}>
                  {performance.tiempoPromedio}h
                </span>
              </div>

              <div style={{ 
                display: 'flex', 
                justifyContent: 'space-between',
                padding: '16px',
                background: 'rgba(162, 210, 255, 0.1)',
                borderRadius: '12px'
              }}>
                <span>Satisfacción</span>
                <span style={{ 
                  fontWeight: '700', 
                  fontSize: '18px',
                  color: 'var(--warning)'
                }}>
                  {performance.satisfaccion}/5
                </span>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default AdminDashboard;