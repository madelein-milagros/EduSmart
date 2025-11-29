// src/components/EditEventModal.jsx

import React, { useState, useEffect } from 'react';
import '../styles/modal.css';

function EditEventModal({ event, onClose, onEventUpdated }) {
  const [formData, setFormData] = useState({
    titulo: '',
    descripcion: '',
    categoria: 'CLASE',
    fecha: '',
    hora: '',
    curso: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (event) {
      setFormData({
        titulo: event.titulo || '',
        descripcion: event.descripcion || '',
        categoria: event.categoria || 'CLASE',
        fecha: event.fecha || '',
        hora: event.hora || '',
        curso: event.curso || ''
      });
    }
  }, [event]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await fetch(`http://localhost:8082/api/events/${event.id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      });

      if (response.ok) {
        onEventUpdated();
        onClose();
      } else {
        const errorData = await response.json();
        setError(errorData.message || 'Error al actualizar el evento');
      }
    } catch (error) {
      console.error('Error:', error);
      setError('Error al actualizar el evento. Verifica tu conexión.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">✏️ Editar Evento</h2>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>

        <form className="modal-form" onSubmit={handleSubmit}>
          {error && (
            <div className="alert alert-error">{error}</div>
          )}

          <div className="form-group">
            <label className="form-label">
              Título <span className="required">*</span>
            </label>
            <input
              type="text"
              className="form-input"
              value={formData.titulo}
              onChange={(e) => setFormData({...formData, titulo: e.target.value})}
              placeholder="Ej: Clase de matemáticas"
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Descripción</label>
            <textarea
              className="form-textarea"
              value={formData.descripcion}
              onChange={(e) => setFormData({...formData, descripcion: e.target.value})}
              placeholder="Detalles del evento..."
              rows={3}
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">
                Categoría <span className="required">*</span>
              </label>
              <select
                className="form-select"
                value={formData.categoria}
                onChange={(e) => setFormData({...formData, categoria: e.target.value})}
                required
              >
                <option value="CLASE">📚 Clase</option>
                <option value="EXAMEN">📝 Examen</option>
                <option value="PERSONAL">👤 Personal</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Curso</label>
              <input
                type="text"
                className="form-input"
                value={formData.curso}
                onChange={(e) => setFormData({...formData, curso: e.target.value})}
                placeholder="Ej: Matemáticas"
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">
                Fecha <span className="required">*</span>
              </label>
              <input
                type="date"
                className="form-input"
                value={formData.fecha}
                onChange={(e) => setFormData({...formData, fecha: e.target.value})}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">
                Hora <span className="required">*</span>
              </label>
              <input
                type="time"
                className="form-input"
                value={formData.hora}
                onChange={(e) => setFormData({...formData, hora: e.target.value})}
                required
              />
            </div>
          </div>

          {event && event.source === 'tecsup' && (
            <div className="alert alert-warning">
              ⚠️ Este es un evento de TECSUP. Los cambios se guardarán solo localmente.
            </div>
          )}

          <div className="modal-actions">
            <button 
              type="button" 
              className="btn btn-secondary"
              onClick={onClose}
              disabled={loading}
            >
              Cancelar
            </button>
            <button 
              type="submit" 
              className="btn btn-primary"
              disabled={loading}
            >
              {loading ? 'Guardando...' : 'Guardar Cambios'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default EditEventModal;