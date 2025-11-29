// src/pages/Dashboard.jsx - VERSIÓN MODERNA Y PROFESIONAL

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import TaskItem from '../components/TaskItem';
import '../styles/dashboard.css';

function Dashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [events, setEvents] = useState([]);
  const [habits, setHabits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalTasks: 0,
    completedToday: 0,
    upcomingEvents: 0,
    habitsCompleted: 0
  });

  useEffect(() => {
    fetchAllData();
  }, []);

  const fetchAllData = async () => {
    try {
      const token = localStorage.getItem('token');
      const headers = { 'Authorization': `Bearer ${token}` };

      // Obtener usuario del token
      try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        setUser({ 
          email: payload.sub,
          name: payload.sub.split('@')[0].split('.').map(n => 
            n.charAt(0).toUpperCase() + n.slice(1)
          ).join(' ')
        });
      } catch (e) {
        console.error('Error decodificando token:', e);
      }

      // Obtener tareas
      const tasksResponse = await fetch('http://localhost:8082/api/tasks', { headers });
      const tasksData = await tasksResponse.json();
      const allTasks = tasksData.data || tasksData;
      
      const pendingTasks = allTasks
        .filter(t => !t.completed)
        .sort((a, b) => {
          if (!a.fechaLimite) return 1;
          if (!b.fechaLimite) return -1;
          return new Date(a.fechaLimite) - new Date(b.fechaLimite);
        })
        .slice(0, 8);

      setTasks(pendingTasks);

      // Obtener eventos
      const eventsResponse = await fetch('http://localhost:8082/api/events', { headers });
      const eventsData = await eventsResponse.json();
      const allEvents = eventsData.data || eventsData;
      
      const today = new Date().toISOString().split('T')[0];
      const todayEvents = allEvents.filter(e => e.fecha === today);
      setEvents(todayEvents);

      // Obtener hábitos
      const dashboardResponse = await fetch('http://localhost:8082/api/dashboard', { headers });
      const dashboardData = await dashboardResponse.json();
      const dashboard = dashboardData.data || dashboardData;
      setHabits(dashboard.habitosHoy || []);

      // Calcular estadísticas
      const completedHabits = (dashboard.habitosHoy || []).filter(h => {
        const { progressToday, habit } = h;
        if (habit.esComida) {
          return progressToday?.completado;
        } else {
          return progressToday?.valor >= habit.metaDiaria;
        }
      }).length;

      setStats({
        totalTasks: pendingTasks.length,
        completedToday: allTasks.filter(t => t.completed).length,
        upcomingEvents: todayEvents.length,
        habitsCompleted: completedHabits
      });

    } catch (error) {
      console.error('Error cargando datos:', error);
      if (error.message?.includes('401')) {
        navigate('/login');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleToggleTask = async (taskId, completed) => {
    try {
      const response = await fetch(`http://localhost:8082/api/tasks/${taskId}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ completed: !completed })
      });

      if (response.ok) {
        fetchAllData();
      }
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const handleHabitProgress = async (habitId, action) => {
    try {
      const today = new Date().toISOString().split('T')[0];
      
      const response = await fetch('http://localhost:8082/api/habits/log', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          habitId,
          fecha: today,
          completado: action === 'complete',
          valor: action === 'increment' ? 1 : (action === 'decrement' ? -1 : null)
        })
      });

      if (response.ok) {
        fetchAllData();
      }
    } catch (error) {
      console.error('Error:', error);
    }
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Cargando tu espacio de trabajo...</p>
      </div>
    );
  }

  const totalHabits = habits.length;
  const completedHabits = stats.habitsCompleted;
  const progresoDelDia = totalHabits > 0 ? Math.round((completedHabits / totalHabits) * 100) : 0;

  const greeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return '🌅 Buenos días';
    if (hour < 18) return '☀️ Buenas tardes';
    return '🌙 Buenas noches';
  };

  return (
    <div className="dashboard-modern">
      {/* HEADER MODERNO */}
      <div className="dashboard-header">
        <div className="header-content">
          <h1 className="greeting-title">
            {greeting()}, <span className="user-name">{user?.name || 'Usuario'}</span>!
          </h1>
          <p className="greeting-subtitle">
            Aquí está tu resumen del día
          </p>
        </div>
        <div className="quick-stats">
          <div className="stat-card">
            <div className="stat-icon">📋</div>
            <div className="stat-info">
              <div className="stat-value">{stats.totalTasks}</div>
              <div className="stat-label">Tareas</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">📅</div>
            <div className="stat-info">
              <div className="stat-value">{stats.upcomingEvents}</div>
              <div className="stat-label">Eventos</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">💪</div>
            <div className="stat-info">
              <div className="stat-value">{completedHabits}/{totalHabits}</div>
              <div className="stat-label">Hábitos</div>
            </div>
          </div>
        </div>
      </div>

      {/* BARRA DE PROGRESO MEJORADA */}
      <div className="progress-section">
        <div className="progress-header">
          <div className="progress-title">
            <span className="progress-icon">🎯</span>
            <span>Progreso del día</span>
          </div>
          <div className="progress-percentage">{progresoDelDia}%</div>
        </div>
        <div className="progress-bar-modern">
          <div 
            className="progress-fill-modern" 
            style={{ width: `${progresoDelDia}%` }}
          >
            <div className="progress-shimmer"></div>
          </div>
        </div>
        <div className="progress-message">
          {progresoDelDia === 0 && '¡Empieza tu día marcando tus hábitos! 🚀'}
          {progresoDelDia > 0 && progresoDelDia < 50 && '¡Buen comienzo! Sigue así 💪'}
          {progresoDelDia >= 50 && progresoDelDia < 100 && '¡Vas muy bien! Ya casi terminas 🔥'}
          {progresoDelDia === 100 && '¡Increíble! Completaste todos tus hábitos 🎉'}
        </div>
      </div>

      <div className="dashboard-grid-modern">
        {/* TAREAS PENDIENTES - REDISEÑADAS */}
        <div className="section-card tasks-section">
          <div className="section-header">
            <div className="section-title">
              <span className="section-icon">📋</span>
              <h2>Tareas Pendientes</h2>
              <span className="section-count">{tasks.length}</span>
            </div>
            <button 
              className="btn-modern btn-primary-modern"
              onClick={() => navigate('/tasks')}
            >
              Ver todas →
            </button>
          </div>
          <div className="section-content">
            {tasks.length > 0 ? (
              <div className="tasks-list-modern">
                {tasks.map(task => (
                  <TaskItem
                    key={task.id}
                    task={task}
                    onToggle={handleToggleTask}
                  />
                ))}
              </div>
            ) : (
              <div className="empty-state-modern">
                <div className="empty-icon">✨</div>
                <p className="empty-title">¡Todo listo!</p>
                <p className="empty-text">No tienes tareas pendientes</p>
              </div>
            )}
          </div>
        </div>

        {/* EVENTOS DE HOY */}
        <div className="section-card events-section">
          <div className="section-header">
            <div className="section-title">
              <span className="section-icon">📅</span>
              <h2>Eventos de hoy</h2>
              <span className="section-count">{events.length}</span>
            </div>
          </div>
          <div className="section-content">
            {events.length > 0 ? (
              <div className="events-list-modern">
                {events.map(event => (
                  <div key={event.id} className="event-card-modern">
                    <div className="event-time-badge">
                      <span className="time-icon">⏰</span>
                      {event.hora}
                    </div>
                    <div className="event-details">
                      <h3 className="event-title-modern">{event.titulo}</h3>
                      {event.curso && (
                        <p className="event-course-modern">📚 {event.curso}</p>
                      )}
                      <div className="event-badges">
                        <span className={`badge-modern badge-${event.categoria?.toLowerCase() || 'clase'}`}>
                          {event.categoria}
                        </span>
                        {event.source === 'tecsup' && (
                          <span className="badge-modern badge-tecsup-modern">TECSUP</span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="empty-state-modern">
                <div className="empty-icon">📆</div>
                <p className="empty-title">Sin eventos</p>
                <p className="empty-text">No tienes eventos programados para hoy</p>
              </div>
            )}
          </div>
        </div>

        {/* HÁBITOS DEL DÍA */}
        <div className="section-card habits-section">
          <div className="section-header">
            <div className="section-title">
              <span className="section-icon">💪</span>
              <h2>Hábitos del día</h2>
              <span className="section-count">{completedHabits}/{totalHabits}</span>
            </div>
          </div>
          <div className="section-content">
            {habits.length > 0 ? (
              <div className="habits-list-modern">
                {habits.map(habitData => {
                  const { habit, progressToday } = habitData;
                  const isCompleted = progressToday?.completado || false;
                  const currentValue = progressToday?.valor || 0;
                  const maxValue = habit.metaDiaria || 1;
                  const percentage = habit.esComida 
                    ? (isCompleted ? 100 : 0)
                    : ((currentValue / maxValue) * 100);

                  return (
                    <div key={habit.id} className={`habit-card-modern ${isCompleted || percentage >= 100 ? 'completed' : ''}`}>
                      <div className="habit-header-modern">
                        <div className="habit-icon-modern">{getHabitIcon(habit.tipo)}</div>
                        <div className="habit-info-modern">
                          <h3 className="habit-name-modern">{habit.nombre}</h3>
                          <p className="habit-meta">
                            {habit.esComida 
                              ? (isCompleted ? 'Completado' : 'Pendiente')
                              : `${currentValue} / ${maxValue} ${getHabitUnit(habit.tipo)}`
                            }
                          </p>
                        </div>
                        {(isCompleted || percentage >= 100) && (
                          <div className="completed-badge">✓</div>
                        )}
                      </div>

                      {habit.esComida ? (
                        <label className="habit-toggle">
                          <input
                            type="checkbox"
                            checked={isCompleted}
                            onChange={() => handleHabitProgress(habit.id, 'complete')}
                          />
                          <span className="toggle-slider"></span>
                        </label>
                      ) : (
                        <>
                          <div className="habit-progress-bar">
                            <div 
                              className="habit-progress-fill" 
                              style={{ width: `${percentage}%` }}
                            ></div>
                          </div>
                          <div className="habit-actions">
                            <button
                              className="habit-btn habit-btn-minus"
                              onClick={() => handleHabitProgress(habit.id, 'decrement')}
                              disabled={currentValue <= 0}
                            >
                              −
                            </button>
                            <span className="habit-value">{Math.round(percentage)}%</span>
                            <button
                              className="habit-btn habit-btn-plus"
                              onClick={() => handleHabitProgress(habit.id, 'increment')}
                              disabled={currentValue >= maxValue}
                            >
                              +
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="empty-state-modern">
                <div className="empty-icon">🎯</div>
                <p className="empty-title">Sin hábitos</p>
                <p className="empty-text">Ve a Bienestar para crear tus hábitos</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// Funciones auxiliares
function getHabitIcon(tipo) {
  const icons = {
    SUEÑO: '😴',
    EJERCICIO: '💪',
    AGUA: '💧',
    DESAYUNO: '🍳',
    ALMUERZO: '🍽️',
    CENA: '🌙',
    OTRO: '✨'
  };
  return icons[tipo] || '✨';
}

function getHabitUnit(tipo) {
  const units = {
    SUEÑO: 'horas',
    EJERCICIO: 'min',
    AGUA: 'vasos',
    OTRO: 'veces'
  };
  return units[tipo] || 'veces';
}

export default Dashboard;