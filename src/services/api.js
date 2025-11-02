// src/services/api.js
import axios from 'axios';

// Configuración base de axios
const API_BASE_URL = 'http://localhost:8080/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Interceptor para agregar el token en cada request
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Interceptor para manejar errores de autenticación
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expirado o inválido
      localStorage.removeItem('token');
      localStorage.removeItem('userData');
      localStorage.removeItem('userType');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// ============================================
// AUTH - Autenticación
// ============================================

export const authAPI = {
  // Login estudiante
  loginStudent: (credentials) => 
    api.post('/auth/login', credentials),
  
  // Registro estudiante
  registerStudent: (userData) => 
    api.post('/auth/register', userData),
  
  // Login admin
  loginAdmin: (credentials) => 
    api.post('/admin/login', credentials),
};

// ============================================
// USERS - Perfil de usuario
// ============================================

export const userAPI = {
  // Obtener perfil
  getProfile: () => 
    api.get('/users/profile'),
  
  // Actualizar perfil
  updateProfile: (profileData) => 
    api.put('/users/profile', profileData),
  
  // Cambiar contraseña
  changePassword: (passwordData) => 
    api.put('/users/password', passwordData),
  
  // Actualizar preferencias
  updatePreferences: (preferences) => 
    api.put('/users/preferences', preferences),
};

// ============================================
// EVENTS - Eventos
// ============================================

export const eventsAPI = {
  // Obtener todos los eventos del usuario
  getAll: () => 
    api.get('/events'),
  
  // Obtener eventos de hoy
  getToday: () => 
    api.get('/events/today'),
  
  // Crear evento
  create: (eventData) => 
    api.post('/events', eventData),
  
  // Actualizar evento
  update: (id, eventData) => 
    api.put(`/events/${id}`, eventData),
  
  // Eliminar evento
  delete: (id) => 
    api.delete(`/events/${id}`),
};

// ============================================
// TASKS - Tareas
// ============================================

export const tasksAPI = {
  // Obtener todas las tareas
  getAll: () => 
    api.get('/tasks'),
  
  // Obtener tareas pendientes
  getPending: () => 
    api.get('/tasks/pending'),
  
  // Crear tarea
  create: (taskData) => 
    api.post('/tasks', taskData),
  
  // Actualizar tarea
  update: (id, taskData) => 
    api.put(`/tasks/${id}`, taskData),
  
  // Marcar como completada
  complete: (id) => 
    api.patch(`/tasks/${id}/complete`),
  
  // Eliminar tarea
  delete: (id) => 
    api.delete(`/tasks/${id}`),
};

// ============================================
// HABITS - Hábitos
// ============================================

export const habitsAPI = {
  // Obtener todos los hábitos
  getAll: () => 
    api.get('/habits'),
  
  // Obtener hábitos de hoy
  getToday: () => 
    api.get('/habits/today'),
  
  // Crear hábito
  create: (habitData) => 
    api.post('/habits', habitData),
  
  // Actualizar hábito
  update: (id, habitData) => 
    api.put(`/habits/${id}`, habitData),
  
  // Registrar progreso
  logProgress: (id, value) => 
    api.post(`/habits/${id}/log`, { value }),
  
  // Eliminar hábito
  delete: (id) => 
    api.delete(`/habits/${id}`),
};

// ============================================
// CHAT - Chatbot
// ============================================

export const chatAPI = {
  // Obtener conversaciones
  getConversations: () => 
    api.get('/chat/conversations'),
  
  // Crear nueva conversación
  createConversation: (title) => 
    api.post('/chat/conversations', { title }),
  
  // Obtener mensajes de una conversación
  getMessages: (conversationId) => 
    api.get(`/chat/conversations/${conversationId}/messages`),
  
  // Enviar mensaje
  sendMessage: (conversationId, message) => 
    api.post(`/chat/conversations/${conversationId}/messages`, { message }),
  
  // Eliminar conversación
  deleteConversation: (conversationId) => 
    api.delete(`/chat/conversations/${conversationId}`),
};

// ============================================
// ADMIN - Panel de administración
// ============================================

export const adminAPI = {
  // Dashboard - métricas
  getDashboard: (period = 'semana') => 
    api.get(`/admin/dashboard?period=${period}`),
  
  // Exportar reporte CSV
  exportReport: (period) => 
    api.get(`/admin/export?period=${period}`, { responseType: 'blob' }),
  
  // Gestión de eventos
  events: {
    getAll: () => api.get('/admin/events'),
    create: (eventData) => api.post('/admin/events', eventData),
    update: (id, eventData) => api.put(`/admin/events/${id}`, eventData),
    delete: (id) => api.delete(`/admin/events/${id}`),
  },
  
  // Perfil admin
  getProfile: () => 
    api.get('/admin/profile'),
  
  updateProfile: (profileData) => 
    api.put('/admin/profile', profileData),
  
  changePassword: (passwordData) => 
    api.put('/admin/password', passwordData),
  
  updatePreferences: (preferences) => 
    api.put('/admin/preferences', preferences),
};

export default api;