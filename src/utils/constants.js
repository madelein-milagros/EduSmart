// src/utils/constants.js

// ============================================
// ENUMS DEL BACKEND (deben coincidir exactamente)
// ============================================

export const UserType = {
  STUDENT: 'STUDENT',
  GENERAL: 'GENERAL'
};

export const TaskPriority = {
  ALTA: 'ALTA',
  MEDIA: 'MEDIA',
  BAJA: 'BAJA'
};

export const EventCategory = {
  CLASE: 'CLASE',
  EXAMEN: 'EXAMEN',
  PERSONAL: 'PERSONAL'
};

export const HabitType = {
  SUEÑO: 'SUEÑO',
  EJERCICIO: 'EJERCICIO',
  AGUA: 'AGUA',
  DESAYUNO: 'DESAYUNO',
  ALMUERZO: 'ALMUERZO',
  CENA: 'CENA',
  OTRO: 'OTRO'
};

// ============================================
// MAPEOS DE COLORES Y ESTILOS
// ============================================

export const PRIORITY_CONFIG = {
  ALTA: {
    label: 'Alta',
    class: 'badge-high',
    emoji: '🔥',
    color: '#dc2626',
    bgColor: 'rgba(239, 68, 68, 0.1)'
  },
  MEDIA: {
    label: 'Media',
    class: 'badge-medium',
    emoji: '⚡',
    color: '#d97706',
    bgColor: 'rgba(245, 158, 11, 0.1)'
  },
  BAJA: {
    label: 'Baja',
    class: 'badge-low',
    emoji: '📌',
    color: '#16a34a',
    bgColor: 'rgba(34, 197, 94, 0.1)'
  }
};

export const CATEGORY_CONFIG = {
  CLASE: {
    label: 'Clase',
    emoji: '📚',
    color: '#4a90e2',
    bgColor: 'rgba(74, 144, 226, 0.1)'
  },
  EXAMEN: {
    label: 'Examen',
    emoji: '📝',
    color: '#f59e0b',
    bgColor: 'rgba(245, 158, 11, 0.1)'
  },
  PERSONAL: {
    label: 'Personal',
    emoji: '👤',
    color: '#8b5cf6',
    bgColor: 'rgba(139, 92, 246, 0.1)'
  }
};

export const HABIT_CONFIG = {
  SUEÑO: {
    icon: '😴',
    label: 'Sueño',
    unit: 'hrs',
    defaultGoal: 8
  },
  EJERCICIO: {
    icon: '💪',
    label: 'Ejercicio',
    unit: 'min',
    defaultGoal: 30
  },
  AGUA: {
    icon: '💧',
    label: 'Agua',
    unit: 'vasos',
    defaultGoal: 8
  },
  DESAYUNO: {
    icon: '🍳',
    label: 'Desayuno',
    unit: null,
    defaultGoal: null
  },
  ALMUERZO: {
    icon: '🍽️',
    label: 'Almuerzo',
    unit: null,
    defaultGoal: null
  },
  CENA: {
    icon: '🌮',
    label: 'Cena',
    unit: null,
    defaultGoal: null
  },
  OTRO: {
    icon: '⭐',
    label: 'Otro',
    unit: 'unidad',
    defaultGoal: 1
  }
};

// ============================================
// OPCIONES PARA FORMULARIOS
// ============================================

export const USER_TYPE_OPTIONS = [
  { value: UserType.GENERAL, label: 'Usuario General' },
  { value: UserType.STUDENT, label: 'Estudiante TECSUP' }
];

export const TASK_PRIORITY_OPTIONS = [
  { value: TaskPriority.ALTA, label: 'Alta 🔥', color: PRIORITY_CONFIG.ALTA.color },
  { value: TaskPriority.MEDIA, label: 'Media ⚡', color: PRIORITY_CONFIG.MEDIA.color },
  { value: TaskPriority.BAJA, label: 'Baja 📌', color: PRIORITY_CONFIG.BAJA.color }
];

export const EVENT_CATEGORY_OPTIONS = [
  { value: EventCategory.CLASE, label: '📚 Clase' },
  { value: EventCategory.EXAMEN, label: '📝 Examen' },
  { value: EventCategory.PERSONAL, label: '👤 Personal' }
];

export const HABIT_TYPE_OPTIONS = [
  { value: HabitType.DESAYUNO, label: '🍳 Desayuno' },
  { value: HabitType.ALMUERZO, label: '🍽️ Almuerzo' },
  { value: HabitType.CENA, label: '🌮 Cena' },
  { value: HabitType.AGUA, label: '💧 Agua' },
  { value: HabitType.EJERCICIO, label: '💪 Ejercicio' },
  { value: HabitType.SUEÑO, label: '😴 Sueño' },
  { value: HabitType.OTRO, label: '⭐ Otro' }
];

// ============================================
// TEXTOS Y MENSAJES
// ============================================

export const MESSAGES = {
  LOADING: {
    DEFAULT: 'Cargando...',
    DASHBOARD: 'Cargando tu dashboard...',
    TASKS: 'Cargando tareas...',
    EVENTS: 'Cargando eventos...',
    HABITS: 'Cargando hábitos...',
    PROFILE: 'Cargando perfil...'
  },
  ERROR: {
    DEFAULT: 'Ocurrió un error. Intenta de nuevo.',
    NETWORK: 'Error de conexión. Verifica tu internet.',
    AUTH: 'Sesión expirada. Por favor, inicia sesión nuevamente.',
    NOT_FOUND: 'No se encontró el recurso solicitado.',
    SERVER: 'Error del servidor. Intenta más tarde.'
  },
  SUCCESS: {
    TASK_CREATED: 'Tarea creada exitosamente',
    TASK_UPDATED: 'Tarea actualizada',
    TASK_DELETED: 'Tarea eliminada',
    TASK_COMPLETED: 'Tarea completada',
    EVENT_CREATED: 'Evento creado exitosamente',
    EVENT_UPDATED: 'Evento actualizado',
    EVENT_DELETED: 'Evento eliminado',
    HABIT_CREATED: 'Hábito creado exitosamente',
    HABIT_UPDATED: 'Hábito actualizado',
    HABIT_LOGGED: 'Progreso registrado',
    PROFILE_UPDATED: 'Perfil actualizado',
    PREFERENCES_UPDATED: 'Preferencias guardadas'
  },
  EMPTY: {
    TASKS: 'No tienes tareas pendientes',
    EVENTS: 'No tienes eventos hoy',
    HABITS: 'No tienes hábitos configurados',
    CHAT: 'No hay mensajes aún'
  }
};

// ============================================
// CONFIGURACIÓN DE LA APLICACIÓN
// ============================================

export const APP_CONFIG = {
  APP_NAME: 'EduSmart',
  APP_SUBTITLE: 'Tu planificador académico personal',
  MIN_PASSWORD_LENGTH: 6,
  MIN_NAME_LENGTH: 3,
  MAX_TASK_TITLE_LENGTH: 250,
  MAX_EVENT_TITLE_LENGTH: 250,
  MAX_HABIT_NAME_LENGTH: 100,
  DEFAULT_HABITS_COUNT: 6,
  CHAT_MAX_MESSAGES: 50
};

// ============================================
// DÍAS DE LA SEMANA Y MESES
// ============================================

export const DAYS_OF_WEEK = [
  { short: 'Lu', long: 'Lunes' },
  { short: 'Ma', long: 'Martes' },
  { short: 'Mi', long: 'Miércoles' },
  { short: 'Ju', long: 'Jueves' },
  { short: 'Vi', long: 'Viernes' },
  { short: 'Sa', long: 'Sábado' },
  { short: 'Do', long: 'Domingo' }
];

export const MONTHS = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
];

// ============================================
// RUTAS DE NAVEGACIÓN
// ============================================

export const ROUTES = {
  LOGIN: '/login',
  DASHBOARD: '/dashboard',
  EVENTS: '/eventos',
  HABITS: '/bienestar',
  CHATBOT: '/chatbot',
  PROFILE: '/perfil',
  ADMIN_LOGIN: '/admin/login',
  ADMIN_DASHBOARD: '/admin/dashboard',
  ADMIN_EVENTS: '/admin/eventos',
  ADMIN_PROFILE: '/admin/perfil'
};

// ============================================
// PREFERENCIAS POR DEFECTO
// ============================================

export const DEFAULT_PREFERENCES = {
  chatEnabled: true,
  darkMode: false,
  notificationsEnabled: true
};