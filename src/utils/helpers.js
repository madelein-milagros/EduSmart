// src/utils/helpers.js
import { PRIORITY_CONFIG, CATEGORY_CONFIG, HABIT_CONFIG } from './constants';

// ============================================
// FORMATO DE FECHAS Y HORAS
// ============================================

/**
 * Formatea una fecha a "DD/MM/YYYY"
 */
export const formatDate = (date) => {
  if (!date) return '--/--/----';
  
  const d = typeof date === 'string' ? new Date(date) : date;
  
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = d.getFullYear();
  
  return `${day}/${month}/${year}`;
};

/**
 * Formatea una fecha a texto legible: "Lunes, 25 de noviembre de 2025"
 */
export const formatDateLong = (date) => {
  if (!date) return '';
  
  const d = typeof date === 'string' ? new Date(date) : date;
  
  const options = { 
    weekday: 'long', 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  };
  
  return d.toLocaleDateString('es-ES', options);
};

/**
 * Formatea una hora de "14:00:00" a "14:00"
 */
export const formatTime = (time) => {
  if (!time) return '--:--';
  return time.substring(0, 5);
};

/**
 * Obtiene la fecha actual en formato ISO (YYYY-MM-DD)
 */
export const getTodayISO = () => {
  return new Date().toISOString().split('T')[0];
};

/**
 * Verifica si una fecha es hoy
 */
export const isToday = (date) => {
  if (!date) return false;
  const d = typeof date === 'string' ? new Date(date) : date;
  const today = new Date();
  
  return (
    d.getDate() === today.getDate() &&
    d.getMonth() === today.getMonth() &&
    d.getFullYear() === today.getFullYear()
  );
};

/**
 * Verifica si una fecha ya pasó
 */
export const isPast = (date) => {
  if (!date) return false;
  const d = typeof date === 'string' ? new Date(date) : date;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  return d < today;
};

/**
 * Verifica si una tarea está vencida
 */
export const isOverdue = (task) => {
  if (!task.fechaLimite || task.completed) return false;
  return isPast(task.fechaLimite);
};

// ============================================
// INFORMACIÓN DE CONFIGURACIÓN
// ============================================

/**
 * Obtiene la configuración de prioridad de una tarea
 */
export const getPriorityInfo = (priority) => {
  return PRIORITY_CONFIG[priority] || PRIORITY_CONFIG.MEDIA;
};

/**
 * Obtiene la configuración de categoría de un evento
 */
export const getCategoryInfo = (category) => {
  return CATEGORY_CONFIG[category] || CATEGORY_CONFIG.CLASE;
};

/**
 * Obtiene la configuración de un tipo de hábito
 */
export const getHabitInfo = (tipo) => {
  return HABIT_CONFIG[tipo] || HABIT_CONFIG.OTRO;
};

// ============================================
// CÁLCULOS DE PROGRESO
// ============================================

/**
 * Calcula el porcentaje de progreso de un hábito
 */
export const calculateHabitProgress = (current, goal) => {
  if (!goal || goal === 0) return 0;
  return Math.min((current / goal) * 100, 100);
};

/**
 * Calcula el progreso total del día
 */
export const calculateDailyProgress = (tasks = [], habits = []) => {
  let completed = 0;
  let total = 0;

  // Contar tareas completadas
  tasks.forEach(task => {
    total++;
    if (task.completed) completed++;
  });

  // Contar hábitos completados
  habits.forEach(habitItem => {
    const progress = habitItem.progressToday;
    if (progress) {
      total++;
      if (progress.completado) completed++;
    }
  });

  return total > 0 ? Math.round((completed / total) * 100) : 0;
};

/**
 * Calcula estadísticas de tareas
 */
export const calculateTaskStats = (tasks = []) => {
  const total = tasks.length;
  const completed = tasks.filter(t => t.completed).length;
  const pending = total - completed;
  const overdue = tasks.filter(t => isOverdue(t)).length;
  
  const byPriority = {
    ALTA: tasks.filter(t => t.prioridad === 'ALTA').length,
    MEDIA: tasks.filter(t => t.prioridad === 'MEDIA').length,
    BAJA: tasks.filter(t => t.prioridad === 'BAJA').length
  };

  return { total, completed, pending, overdue, byPriority };
};

// ============================================
// ORDENAMIENTO
// ============================================

/**
 * Ordena tareas por prioridad (ALTA > MEDIA > BAJA)
 */
export const sortTasksByPriority = (tasks) => {
  const priorityOrder = { ALTA: 1, MEDIA: 2, BAJA: 3 };
  
  return [...tasks].sort((a, b) => {
    return priorityOrder[a.prioridad] - priorityOrder[b.prioridad];
  });
};

/**
 * Ordena eventos por hora
 */
export const sortEventsByTime = (events) => {
  return [...events].sort((a, b) => {
    const timeA = a.hora || '00:00';
    const timeB = b.hora || '00:00';
    return timeA.localeCompare(timeB);
  });
};

/**
 * Ordena tareas por fecha límite
 */
export const sortTasksByDeadline = (tasks) => {
  return [...tasks].sort((a, b) => {
    if (!a.fechaLimite) return 1;
    if (!b.fechaLimite) return -1;
    return new Date(a.fechaLimite) - new Date(b.fechaLimite);
  });
};

// ============================================
// FILTROS
// ============================================

/**
 * Filtra tareas por estado de completado
 */
export const filterTasksByCompletion = (tasks, completed) => {
  return tasks.filter(task => task.completed === completed);
};

/**
 * Filtra eventos por fecha
 */
export const filterEventsByDate = (events, date) => {
  const targetDate = typeof date === 'string' ? date : date.toISOString().split('T')[0];
  return events.filter(event => event.fecha === targetDate);
};

/**
 * Filtra hábitos activos
 */
export const filterActiveHabits = (habits) => {
  return habits.filter(habit => {
    const h = habit.habit || habit;
    return h.activo !== false;
  });
};

// ============================================
// VALIDACIONES
// ============================================

/**
 * Valida un email
 */
export const isValidEmail = (email) => {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(email);
};

/**
 * Valida una contraseña (mínimo 6 caracteres)
 */
export const isValidPassword = (password) => {
  return password && password.length >= 6;
};

/**
 * Valida un nombre (mínimo 3 caracteres)
 */
export const isValidName = (name) => {
  return name && name.trim().length >= 3;
};

// ============================================
// MANIPULACIÓN DE DATOS
// ============================================

/**
 * Agrupa elementos por una clave específica
 */
export const groupBy = (array, key) => {
  return array.reduce((result, item) => {
    const groupKey = item[key];
    if (!result[groupKey]) {
      result[groupKey] = [];
    }
    result[groupKey].push(item);
    return result;
  }, {});
};

/**
 * Extrae un valor anidado de un objeto de forma segura
 */
export const getNestedValue = (obj, path, defaultValue = null) => {
  const keys = path.split('.');
  let value = obj;
  
  for (const key of keys) {
    if (value && typeof value === 'object' && key in value) {
      value = value[key];
    } else {
      return defaultValue;
    }
  }
  
  return value;
};

/**
 * Normaliza datos de usuario del backend
 */
export const normalizeUserData = (userData) => {
  return {
    id: userData.id,
    name: userData.name || userData.nombre || 'Usuario',
    email: userData.email,
    tipo: userData.tipo || userData.type || 'GENERAL',
    tecsupToken: userData.tecsupToken,
    preferences: userData.preferences || {},
    createdAt: userData.createdAt
  };
};

// ============================================
// FORMATO DE TEXTO
// ============================================

/**
 * Capitaliza la primera letra de un string
 */
export const capitalize = (str) => {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
};

/**
 * Trunca un texto a un número máximo de caracteres
 */
export const truncate = (str, maxLength = 50) => {
  if (!str || str.length <= maxLength) return str;
  return str.substring(0, maxLength) + '...';
};

// ============================================
// MANEJO DE ERRORES
// ============================================

/**
 * Extrae el mensaje de error de una respuesta de API
 */
export const getErrorMessage = (error) => {
  if (error.response) {
    // Error de respuesta del servidor
    return error.response.data?.message || 
           error.response.data?.error || 
           'Error del servidor';
  } else if (error.request) {
    // Error de red
    return 'Error de conexión. Verifica tu internet.';
  } else {
    // Otro tipo de error
    return error.message || 'Error desconocido';
  }
};

// ============================================
// CALENDARIO
// ============================================

/**
 * Obtiene los días de un mes específico
 */
export const getMonthDays = (year, month) => {
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const daysInMonth = lastDay.getDate();
  const startingDayOfWeek = firstDay.getDay(); // 0 = Domingo
  
  const days = [];
  
  // Días vacíos al inicio (para alinear con día de la semana)
  for (let i = 0; i < (startingDayOfWeek === 0 ? 6 : startingDayOfWeek - 1); i++) {
    days.push(null);
  }
  
  // Días del mes
  for (let day = 1; day <= daysInMonth; day++) {
    days.push(new Date(year, month, day));
  }
  
  return days;
};

/**
 * Verifica si dos fechas son el mismo día
 */
export const isSameDay = (date1, date2) => {
  if (!date1 || !date2) return false;
  
  const d1 = typeof date1 === 'string' ? new Date(date1) : date1;
  const d2 = typeof date2 === 'string' ? new Date(date2) : date2;
  
  return (
    d1.getDate() === d2.getDate() &&
    d1.getMonth() === d2.getMonth() &&
    d1.getFullYear() === d2.getFullYear()
  );
};