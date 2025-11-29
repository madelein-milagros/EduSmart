// src/services/api.js - ACTUALIZADO PARA SPRING BOOT
import axios from 'axios';

// ===============================
// BASE URL
// ===============================
const API_BASE_URL = 'http://localhost:8082/api';

// Cliente principal
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// ========== INTERCEPTORES ==========
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('userData');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// ============================================
// AUTH - Autenticación (2 pasos)
// ============================================
export const authAPI = {
  // PASO 1: Validar datos sin crear usuario
  validateRegister: (data) => api.post('/auth/register/validate', data),
  
  // PASO 2: Completar registro con preferencias
  completeRegister: (data) => api.post('/auth/register/complete', data),
  
  // Login
  login: (credentials) => api.post('/auth/login', credentials),
  
  // Logout
  logout: () => api.post('/auth/logout'),
};

// ============================================
// DASHBOARD - Resumen del día
// ============================================
export const dashboardAPI = {
  getToday: () => api.get('/dashboard'),
};

// ============================================
// USERS - Perfil de usuario
// ============================================
export const userAPI = {
  getProfile: () => api.get('/users/me'),
  updateProfile: (data) => api.put('/users/me', data),
  updatePreferences: (preferences) => api.put('/users/me/preferences', preferences),
};

// ============================================
// TASKS - Tareas
// ============================================
export const tasksAPI = {
  getAll: (params) => api.get('/tasks', { params }), // ?completed=false&prioridad=ALTA
  getOne: (id) => api.get(`/tasks/${id}`),
  create: (data) => api.post('/tasks', data),
  update: (id, data) => api.put(`/tasks/${id}`, data),
  toggleComplete: (id) => api.patch(`/tasks/${id}/complete`),
  delete: (id) => api.delete(`/tasks/${id}`),
};

// ============================================
// EVENTS - Eventos
// ============================================
export const eventsAPI = {
  getAll: (params) => api.get('/events', { params }), // ?fecha=2025-11-25&categoria=CLASE
  getOne: (id) => api.get(`/events/${id}`),
  create: (data) => api.post('/events', data),
  update: (id, data) => api.put(`/events/${id}`, data),
  delete: (id) => api.delete(`/events/${id}`),
};

// ============================================
// HABITS - Hábitos
// ============================================
export const habitsAPI = {
  getAll: () => api.get('/habits'),
  getOne: (id) => api.get(`/habits/${id}`),
  create: (data) => api.post('/habits', data),
  update: (id, data) => api.put(`/habits/${id}`, data),
  delete: (id) => api.delete(`/habits/${id}`),
  
  // Registrar progreso
  logProgress: (data) => api.post('/habits/log', data),
  
  // Obtener progreso de un hábito
  getProgress: (id, days = 7) => api.get(`/habits/${id}/progress`, { params: { days } }),
};

// ============================================
// CHAT - Chatbot
// ============================================
export const chatAPI = {
  sendMessage: (mensaje) => api.post('/chat', { mensaje }),
  getHistory: () => api.get('/chat/history'),
  clearHistory: () => api.delete('/chat/history'),
  getStatus: () => api.get('/chat/status'),
};

// ============================================
// ADMIN API - Panel de administración
// ============================================
export const adminAPI = {
  // Dashboard - métricas
  getDashboard: (period = 'semana') =>
    api.get('/admin/dashboard', { params: { period } }),

  // Exportar reporte CSV
  exportReport: (period = 'semana') =>
    api.get('/admin/export', {
      params: { period },
      responseType: 'blob',
    }),

  // Gestión de eventos (admin)
  events: {
    getAll: () => api.get('/admin/events'),
    create: (eventData) => api.post('/admin/events/create', eventData),
    update: (id, eventData) => api.put(`/admin/events/${id}`, eventData),
    delete: (id) => api.delete(`/admin/events/${id}/delete`),
  },

  // Perfil admin
  getProfile: () => api.get('/admin/profile'),
  updateProfile: (profileData) => api.put('/admin/profile', profileData),
  changePassword: (passwordData) => api.put('/admin/password', passwordData),
  updatePreferences: (preferences) => api.put('/admin/preferences', preferences),
};

export default api;