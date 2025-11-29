// src/components/CreateEventModal.jsx - CORREGIDO

import React, { useState } from 'react';
import '../styles/modal.css';

function CreateEventModal({ onClose, onEventCreated }) {
  const [formData, setFormData] = useState({
    titulo: '',
    descripcion: '',
    fecha: '',
    hora: '',
    categoria: 'CLASE',
    curso: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const requestBody = {
        titulo: formData.titulo,
        descripcion: formData.descripcion || null,
        fecha: formData.fecha,
        hora: formData.hora || null,
        categoria: formData.categoria,
        curso: formData.curso || null
      };

      console.log('📤 Creando evento:', requestBody);

      const response = await fetch('http://localhost:8082/api/events', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(requestBody)
      });

      const responseData = await response.json();

      if (response.ok) {
        console.log('✅ Evento creado exitosamente');
        onEventCreated();
        onClose();
      } else {
        console.error('❌ Error:', responseData);
        setError(responseData.message || 'Error al crear el evento');
      }
    } catch (error) {
      console.error('❌ Error completo:', error);
      setError('Error al crear el evento. Verifica tu conexión.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">✨ Nuevo Evento</h2>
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
              placeholder="Ej: Clase de Base de Datos"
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
              <label className="form-label">Hora</label>
              <input
                type="time"
                className="form-input"
                value={formData.hora}
                onChange={(e) => setFormData({...formData, hora: e.target.value})}
              />
            </div>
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
                placeholder="Ej: Base de Datos"
              />
            </div>
          </div>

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
              {loading ? 'Creando...' : 'Crear Evento'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default CreateEventModal;