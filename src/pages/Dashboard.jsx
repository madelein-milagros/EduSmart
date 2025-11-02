// src/pages/Dashboard.jsx
import { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import axios from 'axios';

const Dashboard = ({ user, onLogout }) => {
  const [events, setEvents] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [habits, setHabits] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    // ⚠️ MODO PRUEBA - Datos falsos
    setTimeout(() => {
      setEvents([
        { id: 1, titulo: 'Clase Cálculo', hora: '10:00', categoria: 'clase' },
        { id: 2, titulo: 'Examen Física', hora: '12:00', categoria: 'examen' },
        { id: 3, titulo: 'Entregar Proyecto', hora: '15:30', categoria: 'tarea' },
        { id: 4, titulo: 'Clase Literatura', hora: '17:00', categoria: 'clase' }
      ]);
      
      setTasks([
        { id: 1, titulo: 'Entregar laboratorio', prioridad: 'alta', materia: 'Programación', isCompleted: false },
        { id: 2, titulo: 'Leer páginas 120-145', prioridad: 'media', materia: 'Historia', isCompleted: false },
        { id: 3, titulo: 'Práctica de laboratorio', prioridad: 'alta', materia: 'Química', isCompleted: false },
        { id: 4, titulo: 'Ensayo literatura medieval', prioridad: 'media', materia: 'Literatura', isCompleted: false }
      ]);
      
      setHabits([
        { id: 1, nombre: 'Estudiar matemáticas', meta: 2, progreso: 0 },
        { id: 2, nombre: 'Ejercicio físico', meta: 45, progreso: 30 },
        { id: 3, nombre: 'Lectura diaria', meta: 30, progreso: 15 }
      ]);
      
      setLoading(false);
    }, 500);

    /* CÓDIGO REAL PARA CUANDO TENGAS BACKEND:
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };

      const [eventsRes, tasksRes, habitsRes] = await Promise.all([
        axios.get('http://localhost:8080/api/events/today', { headers }),
        axios.get('http://localhost:8080/api/tasks/pending', { headers }),
        axios.get('http://localhost:8080/api/habits/today', { headers })
      ]);

      setEvents(eventsRes.data);
      setTasks(tasksRes.data);
      setHabits(habitsRes.data);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
    */
  };

  const handleTaskComplete = async (taskId) => {
    try {
      const token = localStorage.getItem('token');
      await axios.patch(
        `http://localhost:8080/api/tasks/${taskId}/complete`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      fetchDashboardData();
    } catch (error) {
      console.error('Error completing task:', error);
    }
  };

  const handleHabitLog = async (habitId, value) => {
    try {
      const token = localStorage.getItem('token');
      await axios.post(
        `http://localhost:8080/api/habits/${habitId}/log`,
        { value },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      fetchDashboardData();
    } catch (error) {
      console.error('Error logging habit:', error);
    }
  };

  const getCategoryColor = (category) => {
    const colors = {
      'clase': 'badge-clase',
      'examen': 'badge-examen',
      'tarea': 'badge-tarea',
      'libre': 'badge-libre'
    };
    return colors[category?.toLowerCase()] || 'badge-clase';
  };

  const getPriorityColor = (priority) => {
    const colors = {
      'alta': 'badge-high',
      'media': 'badge-medium',
      'baja': 'badge-low'
    };
    return colors[priority?.toLowerCase()] || 'badge-medium';
  };

  if (loading) {
    return (
      <div className="app-container">
        <Sidebar user={user} onLogout={onLogout} />
        <main className="main-content">
          <div style={{ textAlign: 'center', padding: '50px' }}>
            <p>Cargando...</p>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="app-container">
      <Sidebar user={user} onLogout={onLogout} />
      
      <main className="main-content">
        {/* Header */}
        <div className="page-header">
          <div>
            <h1 className="page-title">¡Hola, {user?.nombre}! 👋</h1>
            <p style={{ color: 'var(--text-secondary)', marginTop: '8px' }}>
              Tu plan de hoy está listo.
            </p>
          </div>
          <div className="user-info">
            <span>{user?.nombre}</span>
          </div>
        </div>

        {/* Dashboard Grid */}
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))',
          gap: 'var(--spacing-lg)',
          marginTop: 'var(--spacing-xl)'
        }}>
          
          {/* EVENTOS DEL DÍA */}
          <div className="card">
            <div className="card-header">
              <h2 className="card-title">
                📅 Eventos del día
                <span style={{ 
                  marginLeft: '8px', 
                  color: 'var(--text-muted)',
                  fontSize: '16px'
                }}>
                  ({events.length})
                </span>
              </h2>
            </div>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {events.length === 0 ? (
                <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '20px' }}>
                  No tienes eventos hoy
                </p>
              ) : (
                events.map((event) => (
                  <div 
                    key={event.id} 
                    style={{ 
                      padding: '16px',
                      background: 'rgba(162, 210, 255, 0.1)',
                      borderRadius: '12px',
                      borderLeft: '4px solid var(--primary-blue)'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                      <span style={{ fontSize: '18px' }}>🕐</span>
                      <span style={{ fontWeight: '600' }}>{event.hora}</span>
                      <span className={`badge ${getCategoryColor(event.categoria)}`}>
                        {event.categoria}
                      </span>
                    </div>
                    <p style={{ marginLeft: '30px', fontSize: '15px' }}>
                      {event.titulo}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* TAREAS PENDIENTES */}
          <div className="card">
            <div className="card-header">
              <h2 className="card-title">
                ✅ Tareas pendientes
                <span style={{ 
                  marginLeft: '8px', 
                  color: 'var(--text-muted)',
                  fontSize: '16px'
                }}>
                  ({tasks.length})
                </span>
              </h2>
            </div>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {tasks.length === 0 ? (
                <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '20px' }}>
                  ¡No tienes tareas pendientes!
                </p>
              ) : (
                tasks.map((task) => (
                  <div 
                    key={task.id}
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: '12px',
                      padding: '12px',
                      background: 'rgba(162, 210, 255, 0.05)',
                      borderRadius: '10px'
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={task.isCompleted}
                      onChange={() => handleTaskComplete(task.id)}
                      style={{
                        marginTop: '4px',
                        width: '18px',
                        height: '18px',
                        cursor: 'pointer'
                      }}
                    />
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                        <span className={`badge ${getPriorityColor(task.prioridad)}`}>
                          {task.prioridad}
                        </span>
                        <span style={{ fontWeight: '600', fontSize: '15px' }}>
                          {task.titulo}
                        </span>
                      </div>
                      <p style={{ 
                        color: 'var(--text-secondary)', 
                        fontSize: '14px',
                        marginLeft: '0'
                      }}>
                        {task.materia}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* HÁBITOS */}
          <div className="card">
            <div className="card-header">
              <h2 className="card-title">
                💪 Hábitos
              </h2>
            </div>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {habits.length === 0 ? (
                <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '20px' }}>
                  No tienes hábitos configurados
                </p>
              ) : (
                habits.map((habit) => (
                  <div key={habit.id}>
                    <div style={{ 
                      display: 'flex', 
                      justifyContent: 'space-between',
                      marginBottom: '8px'
                    }}>
                      <span style={{ fontWeight: '600' }}>{habit.nombre}</span>
                      <span style={{ color: 'var(--text-secondary)' }}>
                        {habit.progreso}/{habit.meta}h
                      </span>
                    </div>
                    
                    <div className="progress-bar">
                      <div 
                        className="progress-fill" 
                        style={{ 
                          width: `${Math.min((habit.progreso / habit.meta) * 100, 100)}%` 
                        }}
                      />
                    </div>
                    
                    <button 
                      className="btn btn-primary"
                      style={{ marginTop: '12px', width: '100%' }}
                      onClick={() => {
                        const value = prompt(`¿Cuántas horas de "${habit.nombre}"?`);
                        if (value) handleHabitLog(habit.id, parseFloat(value));
                      }}
                    >
                      Registrar
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

        </div>
      </main>
    </div>
  );
};

export default Dashboard;