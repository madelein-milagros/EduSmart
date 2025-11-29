// src/pages/Tasks.jsx - DISEÑO DE LISTA (NO CALENDARIO)

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import CreateTaskModal from '../components/CreateTaskModal';
import EditTaskModal from '../components/EditTaskModal';
import '../styles/tasks.css';

function Tasks() {
  const navigate = useNavigate();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // all, pending, completed
  const [showModal, setShowModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [taskToEdit, setTaskToEdit] = useState(null);

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      setLoading(true);

      const response = await fetch('http://localhost:8082/api/tasks', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      if (!response.ok) {
        if (response.status === 401) {
          navigate('/login');
          return;
        }
        throw new Error('Error al cargar tareas');
      }

      const data = await response.json();
      const allTasks = data.data || data;
      
      console.log('📋 Tareas cargadas:', allTasks);
      setTasks(allTasks);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleComplete = async (taskId, currentStatus) => {
    try {
      const response = await fetch(`http://localhost:8082/api/tasks/${taskId}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ completed: !currentStatus })
      });

      if (response.ok) {
        await fetchTasks();
      }
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const handleDelete = async (taskId) => {
    if (!window.confirm('¿Estás seguro de eliminar esta tarea?')) return;

    try {
      const response = await fetch(`http://localhost:8082/api/tasks/${taskId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      if (response.ok) {
        await fetchTasks();
      }
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const handleEdit = (task) => {
    setTaskToEdit(task);
    setShowEditModal(true);
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Cargando tareas...</p>
      </div>
    );
  }

  // Filtrar tareas
  const filteredTasks = tasks.filter(task => {
    if (filter === 'pending') return !task.completed;
    if (filter === 'completed') return task.completed;
    return true;
  });

  // Ordenar por fecha límite
  const sortedTasks = [...filteredTasks].sort((a, b) => {
    if (!a.fechaLimite) return 1;
    if (!b.fechaLimite) return -1;
    return new Date(a.fechaLimite) - new Date(b.fechaLimite);
  });

  // Stats
  const stats = {
    total: tasks.length,
    pending: tasks.filter(t => !t.completed).length,
    completed: tasks.filter(t => t.completed).length,
    tecsup: tasks.filter(t => t.source === 'tecsup').length
  };

  return (
    <div className="tasks-page">
      {/* HEADER */}
      <div className="page-header-modern">
        <div>
          <h1 className="page-title-modern">📋 Mis Tareas</h1>
          <p className="page-subtitle-modern">
            Gestiona tus actividades y pendientes
          </p>
        </div>
        <button 
          className="btn-modern btn-primary-modern"
          onClick={() => setShowModal(true)}
        >
          ✨ Nueva Tarea
        </button>
      </div>

      {/* STATS CARDS */}
      <div className="tasks-stats-grid">
        <div className="task-stat-card">
          <div className="stat-icon-task">📊</div>
          <div className="stat-info-task">
            <div className="stat-value-task">{stats.total}</div>
            <div className="stat-label-task">Total</div>
          </div>
        </div>
        <div className="task-stat-card stat-pending">
          <div className="stat-icon-task">⏳</div>
          <div className="stat-info-task">
            <div className="stat-value-task">{stats.pending}</div>
            <div className="stat-label-task">Pendientes</div>
          </div>
        </div>
        <div className="task-stat-card stat-completed">
          <div className="stat-icon-task">✅</div>
          <div className="stat-info-task">
            <div className="stat-value-task">{stats.completed}</div>
            <div className="stat-label-task">Completadas</div>
          </div>
        </div>
        <div className="task-stat-card stat-tecsup">
          <div className="stat-icon-task">🏫</div>
          <div className="stat-info-task">
            <div className="stat-value-task">{stats.tecsup}</div>
            <div className="stat-label-task">TECSUP</div>
          </div>
        </div>
      </div>

      {/* FILTROS */}
      <div className="tasks-filters">
        <button
          className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
          onClick={() => setFilter('all')}
        >
          📊 Todas ({stats.total})
        </button>
        <button
          className={`filter-btn ${filter === 'pending' ? 'active' : ''}`}
          onClick={() => setFilter('pending')}
        >
          ⏳ Pendientes ({stats.pending})
        </button>
        <button
          className={`filter-btn ${filter === 'completed' ? 'active' : ''}`}
          onClick={() => setFilter('completed')}
        >
          ✅ Completadas ({stats.completed})
        </button>
      </div>

      {/* LISTA DE TAREAS */}
      <div className="tasks-list-container">
        {sortedTasks.length > 0 ? (
          <div className="tasks-list">
            {sortedTasks.map(task => {
              const daysUntilDue = task.fechaLimite 
                ? Math.ceil((new Date(task.fechaLimite) - new Date()) / (1000 * 60 * 60 * 24))
                : null;
              const isOverdue = daysUntilDue !== null && daysUntilDue < 0;
              const isUrgent = daysUntilDue !== null && daysUntilDue >= 0 && daysUntilDue <= 3;

              return (
                <div 
                  key={task.id} 
                  className={`task-card-full ${task.completed ? 'completed' : ''} ${isOverdue ? 'overdue' : ''}`}
                >
                  {/* CHECKBOX */}
                  <div className="task-checkbox-wrapper">
                    <input
                      type="checkbox"
                      className="task-checkbox-full"
                      checked={task.completed}
                      onChange={() => handleToggleComplete(task.id, task.completed)}
                    />
                  </div>

                  {/* CONTENIDO */}
                  <div className="task-content-full">
                    {/* TÍTULO Y BADGES */}
                    <div className="task-main-info">
                      <h3 className="task-title-full">{task.titulo}</h3>
                      <div className="task-badges-row">
                        {task.source === 'tecsup' && (
                          <span className="badge badge-tecsup-animated">
                            🏫 TECSUP
                          </span>
                        )}
                        {task.prioridad && (
                          <span className={`badge badge-priority badge-${task.prioridad.toLowerCase()}`}>
                            {task.prioridad}
                          </span>
                        )}
                        {isOverdue && !task.completed && (
                          <span className="badge badge-overdue">⚠️ Vencida</span>
                        )}
                        {isUrgent && !task.completed && (
                          <span className="badge badge-urgent">🔥 Urgente</span>
                        )}
                      </div>
                    </div>

                    {/* DESCRIPCIÓN */}
                    {task.descripcion && (
                      <p className="task-description-full">{task.descripcion}</p>
                    )}

                    {/* FOOTER */}
                    <div className="task-footer-info">
                      <div className="task-metadata">
                        {task.fechaLimite && (
                          <span className="task-date-full">
                            📅 Vence: {formatDate(task.fechaLimite)}
                          </span>
                        )}
                        {task.curso && (
                          <span className="task-course-full">
                            📚 {task.curso}
                          </span>
                        )}
                      </div>
                      <div className="task-action-buttons">
                        <button
                          className="btn-edit-task"
                          onClick={() => handleEdit(task)}
                          title="Editar tarea"
                        >
                          ✏️ Editar
                        </button>
                        {task.source !== 'tecsup' && (
                          <button
                            className="btn-delete-task"
                            onClick={() => handleDelete(task.id)}
                            title="Eliminar tarea"
                          >
                            🗑️ Eliminar
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="empty-state-modern">
            <div className="empty-icon">
              {filter === 'completed' ? '✅' : '📋'}
            </div>
            <p className="empty-title">
              {filter === 'completed' ? 'No tienes tareas completadas' : 'No hay tareas'}
            </p>
            <p className="empty-text">
              {filter === 'completed' 
                ? 'Completa tus tareas para verlas aquí'
                : 'Crea tu primera tarea para comenzar'
              }
            </p>
          </div>
        )}
      </div>

      {/* MODAL CREAR */}
      {showModal && (
        <CreateTaskModal
          onClose={() => setShowModal(false)}
          onTaskCreated={fetchTasks}
        />
      )}

      {/* MODAL EDITAR */}
      {showEditModal && taskToEdit && (
        <EditTaskModal
          task={taskToEdit}
          onClose={() => {
            setShowEditModal(false);
            setTaskToEdit(null);
          }}
          onTaskUpdated={fetchTasks}
        />
      )}
    </div>
  );
}

// Función para formatear fechas
function formatDate(dateString) {
  const date = new Date(dateString);
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  // Resetear horas para comparación
  today.setHours(0, 0, 0, 0);
  tomorrow.setHours(0, 0, 0, 0);
  date.setHours(0, 0, 0, 0);

  if (date.getTime() === today.getTime()) return 'Hoy';
  if (date.getTime() === tomorrow.getTime()) return 'Mañana';

  const months = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  return `${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`;
}

export default Tasks;