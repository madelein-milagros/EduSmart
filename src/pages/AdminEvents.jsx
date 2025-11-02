// src/pages/AdminEvents.jsx
import { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import axios from 'axios';

const AdminEvents = ({ user, onLogout }) => {
  const [events, setEvents] = useState([]);
  const [formData, setFormData] = useState({
    titulo: '',
    fecha: '',
    hora: '',
    categoria: 'clase',
    prioridad: 'media',
    ubicacion: '',
    profesor: ''
  });
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:8080/api/admin/events', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setEvents(response.data);
    } catch (error) {
      console.error('Error fetching events:', error);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };

      if (editingId) {
        await axios.put(`http://localhost:8080/api/admin/events/${editingId}`, formData, { headers });
      } else {
        await axios.post('http://localhost:8080/api/admin/events', formData, { headers });
      }

      resetForm();
      fetchEvents();
    } catch (error) {
      console.error('Error saving event:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (event) => {
    setFormData({
      titulo: event.titulo,
      fecha: event.fecha,
      hora: event.hora,
      categoria: event.categoria,
      prioridad: event.prioridad,
      ubicacion: event.ubicacion || '',
      profesor: event.profesor || ''
    });
    setEditingId(event.id);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('¿Estás seguro de eliminar este evento?')) return;

    try {
      const token = localStorage.getItem('token');
      await axios.delete(`http://localhost:8080/api/admin/events/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchEvents();
    } catch (error) {
      console.error('Error deleting event:', error);
    }
  };

  const resetForm = () => {
    setFormData({
      titulo: '',
      fecha: '',
      hora: '',
      categoria: 'clase',
      prioridad: 'media',
      ubicacion: '',
      profesor: ''
    });
    setEditingId(null);
  };

  const getCategoryColor = (categoria) => {
    const colors = {
      'clase': 'var(--badge-clase)',
      'examen': 'var(--badge-examen)',
      'tarea': 'var(--badge-tarea)',
      'libre': 'var(--badge-libre)'
    };
    return colors[categoria.toLowerCase()] || 'var(--badge-clase)';
  };

  const getPriorityColor = (prioridad) => {
    const colors = {
      'alta': 'var(--high-priority)',
      'media': 'var(--medium-priority)',
      'baja': 'var(--low-priority)'
    };
    return colors[prioridad.toLowerCase()] || 'var(--medium-priority)';
  };

  return (
    <div className="app-container">
      <Sidebar user={user} onLogout={onLogout} isAdmin />
      
      <main className="main-content">
        <div className="page-header">
          <h1 className="page-title">Gestión de Eventos</h1>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: '450px 1fr',
          gap: 'var(--spacing-xl)',
          alignItems: 'start'
        }}>
          
          {/* FORMULARIO CREAR/EDITAR */}
          <div className="card">
            <h2 className="card-title">
              {editingId ? '✏️ Editar Evento' : '➕ Crear Nuevo Evento'}
            </h2>

            <form onSubmit={handleSubmit} style={{ marginTop: 'var(--spacing-lg)' }}>
              <div className="form-group">
                <label className="form-label">Título</label>
                <input
                  type="text"
                  name="titulo"
                  value={formData.titulo}
                  onChange={handleChange}
                  placeholder="Nombre del evento"
                  className="form-input"
                  required
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div className="form-group">
                  <label className="form-label">Fecha</label>
                  <input
                    type="date"
                    name="fecha"
                    value={formData.fecha}
                    onChange={handleChange}
                    className="form-input"
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Hora</label>
                  <input
                    type="time"
                    name="hora"
                    value={formData.hora}
                    onChange={handleChange}
                    className="form-input"
                    required
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div className="form-group">
                  <label className="form-label">Categoría</label>
                  <select
                    name="categoria"
                    value={formData.categoria}
                    onChange={handleChange}
                    className="form-select"
                  >
                    <option value="clase">Clase</option>
                    <option value="examen">Examen</option>
                    <option value="tarea">Tarea</option>
                    <option value="libre">Libre</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Prioridad</label>
                  <select
                    name="prioridad"
                    value={formData.prioridad}
                    onChange={handleChange}
                    className="form-select"
                  >
                    <option value="alta">Alta</option>
                    <option value="media">Media</option>
                    <option value="baja">Baja</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Ubicación (opcional)</label>
                <input
                  type="text"
                  name="ubicacion"
                  value={formData.ubicacion}
                  onChange={handleChange}
                  placeholder="Ej: Aula 301"
                  className="form-input"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Profesor (opcional)</label>
                <input
                  type="text"
                  name="profesor"
                  value={formData.profesor}
                  onChange={handleChange}
                  placeholder="Ej: Dr. García"
                  className="form-input"
                />
              </div>

              <div style={{ display: 'flex', gap: '12px', marginTop: 'var(--spacing-lg)' }}>
                <button 
                  type="submit" 
                  className="btn btn-primary"
                  disabled={loading}
                  style={{ flex: 1 }}
                >
                  {loading ? 'Guardando...' : (editingId ? 'Actualizar' : 'Crear Evento')}
                </button>
                
                {editingId && (
                  <button 
                    type="button"
                    onClick={resetForm}
                    className="btn btn-secondary"
                  >
                    Cancelar
                  </button>
                )}
              </div>
            </form>
          </div>

          {/* LISTA DE EVENTOS */}
          <div className="card">
            <h2 className="card-title">Eventos existentes</h2>

            <div style={{ 
              marginTop: 'var(--spacing-lg)',
              display: 'flex',
              flexDirection: 'column',
              gap: '16px'
            }}>
              {events.length === 0 ? (
                <p style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '40px' }}>
                  No hay eventos creados
                </p>
              ) : (
                events.map((event) => (
                  <div 
                    key={event.id}
                    style={{
                      padding: '20px',
                      background: 'rgba(162, 210, 255, 0.05)',
                      borderRadius: '12px',
                      borderLeft: `4px solid ${getCategoryColor(event.categoria)}`,
                      position: 'relative'
                    }}
                  >
                    {/* Acciones */}
                    <div style={{
                      position: 'absolute',
                      top: '16px',
                      right: '16px',
                      display: 'flex',
                      gap: '8px'
                    }}>
                      <button
                        onClick={() => handleEdit(event)}
                        style={{
                          background: 'transparent',
                          border: 'none',
                          fontSize: '24px',
                          cursor: 'pointer',
                          color: 'var(--primary-blue)'
                        }}
                        title="Editar"
                      >
                        ✏️
                      </button>
                      <button
                        onClick={() => handleDelete(event.id)}
                        style={{
                          background: 'transparent',
                          border: 'none',
                          fontSize: '24px',
                          cursor: 'pointer',
                          color: 'var(--error)'
                        }}
                        title="Eliminar"
                      >
                        🗑️
                      </button>
                    </div>

                    {/* Información del evento */}
                    <h3 style={{ 
                      fontSize: '18px', 
                      fontWeight: '600',
                      marginBottom: '12px',
                      paddingRight: '80px'
                    }}>
                      {event.titulo}
                    </h3>

                    <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
                      <span 
                        className="badge"
                        style={{ background: getCategoryColor(event.categoria) }}
                      >
                        {event.categoria}
                      </span>
                      <span 
                        className="badge"
                        style={{ background: getPriorityColor(event.prioridad) }}
                      >
                        {event.prioridad}
                      </span>
                    </div>

                    <div style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(2, 1fr)',
                      gap: '12px',
                      color: 'var(--text-secondary)',
                      fontSize: '14px'
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span>📅</span>
                        <span>{event.fecha}</span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span>🕐</span>
                        <span>{event.hora}</span>
                      </div>
                      {event.ubicacion && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span>📍</span>
                          <span>{event.ubicacion}</span>
                        </div>
                      )}
                      {event.profesor && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span>👨‍🏫</span>
                          <span>{event.profesor}</span>
                        </div>
                      )}
                    </div>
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

export default AdminEvents;