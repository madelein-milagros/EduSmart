// src/components/TaskItem.jsx - DISEÑO PERFECTO Y ORDENADO

import React from 'react';

function TaskItem({ task, onToggle }) {
  const isFromTecsup = task.source === 'tecsup';
  const isOverdue = task.fechaLimite && new Date(task.fechaLimite) < new Date() && !task.completed;
  
  const getPriorityClass = (priority) => {
    const classes = {
      'ALTA': 'badge-alta',
      'MEDIA': 'badge-media',
      'BAJA': 'badge-baja'
    };
    return classes[priority] || 'badge-media';
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    today.setHours(0, 0, 0, 0);
    tomorrow.setHours(0, 0, 0, 0);
    const dateOnly = new Date(date);
    dateOnly.setHours(0, 0, 0, 0);
    
    if (dateOnly.getTime() === today.getTime()) {
      return 'Hoy';
    } else if (dateOnly.getTime() === tomorrow.getTime()) {
      return 'Mañana';
    } else {
      return date.toLocaleDateString('es-ES', {
        day: '2-digit',
        month: 'short',
        year: date.getFullYear() !== today.getFullYear() ? 'numeric' : undefined
      });
    }
  };

  const getDaysUntilDue = (dateString) => {
    if (!dateString) return null;
    const date = new Date(dateString);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    date.setHours(0, 0, 0, 0);
    const diffTime = date - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const daysUntilDue = getDaysUntilDue(task.fechaLimite);

  return (
    <div className={`task-card-full ${task.completed ? 'completed' : ''} ${isOverdue ? 'overdue' : ''}`}>
      <div className="task-checkbox-container">
        <input
          type="checkbox"
          className="task-checkbox-full"
          checked={task.completed}
          onChange={() => onToggle(task.id, task.completed)}
          id={`task-${task.id}`}
        />
      </div>
      
      <div className="task-content-full">
        <div className="task-main-info">
          <h3 className="task-title-full">{task.titulo}</h3>
          
          <div className="task-badges-row">
            {isFromTecsup && (
              <span className="badge badge-tecsup">TECSUP</span>
            )}
            
            <span className={`badge ${getPriorityClass(task.prioridad)}`}>
              {task.prioridad}
            </span>

            {isOverdue && (
              <span className="badge badge-danger">
                ⚠️ Vencida
              </span>
            )}
            {!isOverdue && daysUntilDue !== null && daysUntilDue <= 3 && daysUntilDue >= 0 && (
              <span className="badge badge-warning">
                🔥 {daysUntilDue === 0 ? 'Hoy' : `${daysUntilDue}d`}
              </span>
            )}
          </div>
        </div>
        
        {task.descripcion && (
          <p className="task-description-full">{task.descripcion}</p>
        )}
        
        <div className="task-footer-info">
          {task.fechaLimite && (
            <div className={`task-date-full ${isOverdue ? 'overdue' : ''}`}>
              📅 Vence: {formatDate(task.fechaLimite)}
            </div>
          )}
          {task.source && (
            <div className="task-source-info">
              {task.source === 'tecsup' ? '🏫 TECSUP' : '👤 Personal'}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default TaskItem;