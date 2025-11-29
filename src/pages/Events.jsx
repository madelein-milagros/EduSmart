// src/pages/Events.jsx - CALENDARIO MENSUAL COMPLETO

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import CreateEventModal from '../components/CreateEventModal';
import EditEventModal from '../components/EditEventModal';
import '../styles/events.css';

function Events() {
  const navigate = useNavigate();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(null);
  const [viewMode, setViewMode] = useState('calendar'); // 'calendar' o 'list'
  const [showModal, setShowModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [eventToEdit, setEventToEdit] = useState(null);

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      setLoading(true);

      const response = await fetch('http://localhost:8082/api/events', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      if (!response.ok) {
        if (response.status === 401) {
          navigate('/login');
          return;
        }
        throw new Error('Error al cargar eventos');
      }

      const data = await response.json();
      const allEvents = data.data || data;
      
      console.log('📅 Eventos cargados:', allEvents);
      setEvents(allEvents);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (event) => {
    console.log('✏️ Editando evento:', event);
    setEventToEdit(event);
    setShowEditModal(true);
  };

  const handleDelete = async (eventId) => {
    if (!window.confirm('¿Estás seguro de eliminar este evento?')) return;

    try {
      const response = await fetch(`http://localhost:8082/api/events/${eventId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      if (response.ok) {
        await fetchEvents();
      }
    } catch (error) {
      console.error('Error:', error);
    }
  };

  // Navegación del calendario
  const previousMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  const goToToday = () => {
    setCurrentDate(new Date());
  };

  // Obtener días del mes
  const getDaysInMonth = () => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    const days = [];

    // Días del mes anterior
    const prevMonthLastDay = new Date(year, month, 0).getDate();
    for (let i = startingDayOfWeek - 1; i >= 0; i--) {
      days.push({
        date: prevMonthLastDay - i,
        isCurrentMonth: false,
        fullDate: new Date(year, month - 1, prevMonthLastDay - i)
      });
    }

    // Días del mes actual
    for (let i = 1; i <= daysInMonth; i++) {
      days.push({
        date: i,
        isCurrentMonth: true,
        fullDate: new Date(year, month, i)
      });
    }

    // Días del mes siguiente
    const remainingDays = 42 - days.length; // 6 semanas x 7 días
    for (let i = 1; i <= remainingDays; i++) {
      days.push({
        date: i,
        isCurrentMonth: false,
        fullDate: new Date(year, month + 1, i)
      });
    }

    return days;
  };

  // Obtener eventos de un día específico
  const getEventsForDate = (date) => {
    const dateStr = date.toISOString().split('T')[0];
    return events.filter(event => event.fecha === dateStr);
  };

  // Verificar si es hoy
  const isToday = (date) => {
    const today = new Date();
    return date.toDateString() === today.toDateString();
  };

  const monthNames = [
    'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
    'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
  ];

  const dayNames = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];

  const days = getDaysInMonth();

  // Estadísticas
  const stats = {
    total: events.length,
    tecsup: events.filter(e => e.source === 'tecsup').length,
    personal: events.filter(e => e.source !== 'tecsup').length,
    thisMonth: events.filter(e => {
      const eventDate = new Date(e.fecha);
      return eventDate.getMonth() === currentDate.getMonth() &&
             eventDate.getFullYear() === currentDate.getFullYear();
    }).length
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Cargando calendario...</p>
      </div>
    );
  }

  return (
    <div className="events-page">
      {/* HEADER */}
      <div className="page-header-modern">
        <div>
          <h1 className="page-title-modern">📅 Eventos</h1>
          <p className="page-subtitle-modern">
            Gestiona tu calendario académico y personal
          </p>
        </div>
        <div className="header-actions">
          <button
            className={`btn-view ${viewMode === 'calendar' ? 'active' : ''}`}
            onClick={() => setViewMode('calendar')}
          >
            📅 Calendario
          </button>
          <button
            className={`btn-view ${viewMode === 'list' ? 'active' : ''}`}
            onClick={() => setViewMode('list')}
          >
            📋 Lista
          </button>
          <button 
            className="btn-modern btn-primary-modern"
            onClick={() => setShowModal(true)}
          >
            ✨ Nuevo Evento
          </button>
        </div>
      </div>

      {/* STATS */}
      <div className="events-stats">
        <div className="stat-card-event">
          <div className="stat-icon-event">📊</div>
          <div className="stat-info-event">
            <div className="stat-label-event">Total</div>
            <div className="stat-value-event">{stats.total}</div>
          </div>
        </div>
        <div className="stat-card-event">
          <div className="stat-icon-event">🏫</div>
          <div className="stat-info-event">
            <div className="stat-label-event">TECSUP</div>
            <div className="stat-value-event">{stats.tecsup}</div>
          </div>
        </div>
        <div className="stat-card-event">
          <div className="stat-icon-event">👤</div>
          <div className="stat-info-event">
            <div className="stat-label-event">Personal</div>
            <div className="stat-value-event">{stats.personal}</div>
          </div>
        </div>
        <div className="stat-card-event">
          <div className="stat-icon-event">📆</div>
          <div className="stat-info-event">
            <div className="stat-label-event">Este mes</div>
            <div className="stat-value-event">{stats.thisMonth}</div>
          </div>
        </div>
      </div>

      {/* VISTA CALENDARIO */}
      {viewMode === 'calendar' && (
        <div className="calendar-container">
          {/* CONTROLES DEL CALENDARIO */}
          <div className="calendar-header">
            <h2 className="calendar-title">
              {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
            </h2>
            <div className="calendar-controls">
              <button className="btn-calendar" onClick={previousMonth}>
                ← Anterior
              </button>
              <button className="btn-calendar btn-today" onClick={goToToday}>
                Hoy
              </button>
              <button className="btn-calendar" onClick={nextMonth}>
                Siguiente →
              </button>
            </div>
          </div>

          {/* DÍAS DE LA SEMANA */}
          <div className="calendar-grid">
            {dayNames.map(day => (
              <div key={day} className="calendar-day-name">
                {day}
              </div>
            ))}

            {/* DÍAS DEL MES */}
            {days.map((day, index) => {
              const dayEvents = getEventsForDate(day.fullDate);
              const isTodayDate = isToday(day.fullDate);

              return (
                <div
                  key={index}
                  className={`calendar-day ${!day.isCurrentMonth ? 'other-month' : ''} ${isTodayDate ? 'today' : ''}`}
                  onClick={() => setSelectedDate(day.fullDate)}
                >
                  <div className="day-number">{day.date}</div>
                  {dayEvents.length > 0 && (
                    <div className="day-events">
                      {dayEvents.slice(0, 3).map(event => (
                        <div
                          key={event.id}
                          className={`event-dot event-${event.categoria?.toLowerCase() || 'personal'}`}
                          title={event.titulo}
                        >
                          <span className="event-dot-text">{event.titulo}</span>
                          {event.source === 'tecsup' && (
                            <span className="event-tecsup-badge">🏫</span>
                          )}
                        </div>
                      ))}
                      {dayEvents.length > 3 && (
                        <div className="event-more">+{dayEvents.length - 3} más</div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* VISTA LISTA */}
      {viewMode === 'list' && (
        <div className="events-list-container">
          {events.length > 0 ? (
            <div className="events-list-full">
              {events
                .sort((a, b) => new Date(a.fecha) - new Date(b.fecha))
                .map(event => (
                  <div key={event.id} className="event-card-list">
                    <div className="event-date-badge">
                      <div className="event-date-day">
                        {new Date(event.fecha).getDate()}
                      </div>
                      <div className="event-date-month">
                        {monthNames[new Date(event.fecha).getMonth()].substring(0, 3)}
                      </div>
                    </div>
                    <div className="event-details-list">
                      <h3 className="event-title-list">{event.titulo}</h3>
                      {event.descripcion && (
                        <p className="event-description-list">{event.descripcion}</p>
                      )}
                      {event.curso && (
                        <p className="event-course-list">📚 {event.curso}</p>
                      )}
                      <div className="event-meta-list">
                        {event.hora && (
                          <span className="event-time-list">⏰ {event.hora}</span>
                        )}
                        <span className={`badge badge-${event.categoria?.toLowerCase() || 'otro'}`}>
                          {event.categoria}
                        </span>
                        {event.source === 'tecsup' && (
                          <span className="badge badge-tecsup">TECSUP</span>
                        )}
                      </div>
                      <div className="event-actions-list">
                        <button
                          className="btn-edit-event"
                          onClick={() => handleEdit(event)}
                          title="Editar evento"
                        >
                          ✏️ Editar
                        </button>
                        {event.source !== 'tecsup' && (
                          <button
                            className="btn-delete-event"
                            onClick={() => handleDelete(event.id)}
                            title="Eliminar evento"
                          >
                            🗑️ Eliminar
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          ) : (
            <div className="empty-state-modern">
              <div className="empty-icon">📅</div>
              <p className="empty-title">No tienes eventos</p>
              <p className="empty-text">Crea tu primer evento para comenzar</p>
            </div>
          )}
        </div>
      )}

      {/* MODAL DE EVENTO SELECCIONADO */}
      {selectedDate && (
        <div className="modal-overlay" onClick={() => setSelectedDate(null)}>
          <div className="modal-content event-detail-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">
                Eventos del {selectedDate.getDate()} de {monthNames[selectedDate.getMonth()]}
              </h2>
              <button className="modal-close" onClick={() => setSelectedDate(null)}>×</button>
            </div>
            <div className="modal-body">
              {getEventsForDate(selectedDate).length > 0 ? (
                <div className="selected-date-events">
                  {getEventsForDate(selectedDate).map(event => (
                    <div key={event.id} className="event-detail-card">
                      <h3 className="event-detail-title">{event.titulo}</h3>
                      {event.hora && (
                        <p className="event-detail-time">⏰ {event.hora}</p>
                      )}
                      {event.descripcion && (
                        <p className="event-detail-description">{event.descripcion}</p>
                      )}
                      {event.curso && (
                        <p className="event-detail-course">📚 {event.curso}</p>
                      )}
                      <div className="event-detail-badges">
                        <span className={`badge badge-${event.categoria?.toLowerCase() || 'otro'}`}>
                          {event.categoria}
                        </span>
                        {event.source === 'tecsup' && (
                          <span className="badge badge-tecsup">TECSUP</span>
                        )}
                      </div>
                      <div className="event-detail-actions">
                        <button
                          className="btn-edit-event"
                          onClick={() => {
                            setSelectedDate(null);
                            handleEdit(event);
                          }}
                        >
                          ✏️ Editar
                        </button>
                        {event.source !== 'tecsup' && (
                          <button
                            className="btn-delete-event"
                            onClick={() => {
                              setSelectedDate(null);
                              handleDelete(event.id);
                            }}
                          >
                            🗑️ Eliminar
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="no-events-message">No hay eventos en esta fecha</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* MODAL CREAR EVENTO */}
      {showModal && (
        <CreateEventModal
          onClose={() => setShowModal(false)}
          onEventCreated={fetchEvents}
        />
      )}

      {/* MODAL EDITAR EVENTO */}
      {showEditModal && eventToEdit && (
        <EditEventModal
          event={eventToEdit}
          onClose={() => {
            setShowEditModal(false);
            setEventToEdit(null);
          }}
          onEventUpdated={fetchEvents}
        />
      )}
    </div>
  );
}

export default Events;