// src/components/EventCard.jsx
import { CATEGORY_CONFIG } from '../utils/constants';

const EventCard = ({ event, onEdit, onDelete, showSource = false }) => {
  const categoryInfo = CATEGORY_CONFIG[event.categoria] || CATEGORY_CONFIG.CLASE;
  const isFromTecsup = event.source === 'tecsup' || event.sincronizadoTecsup;

  const formatTime = (time) => {
    if (!time) return '--:--';
    return time.substring(0, 5);
  };

  return (
    <div 
      className="event-item"
      style={{
        padding: '16px',
        background: 'rgba(162, 210, 255, 0.05)',
        borderRadius: '12px',
        borderLeft: `4px solid ${categoryInfo.color}`,
        position: 'relative'
      }}
    >
      {/* Hora del evento */}
      <div className="event-time" style={{
        fontSize: '14px',
        fontWeight: '600',
        color: 'var(--primary-blue)',
        marginBottom: '8px'
      }}>
        🕐 {formatTime(event.hora)}
      </div>
      
      {/* Información del evento */}
      <div className="event-info">
        <div style={{ 
          display: 'flex', 
          gap: '8px', 
          alignItems: 'center', 
          marginBottom: '8px',
          flexWrap: 'wrap'
        }}>
          {/* Badge de categoría */}
          <span 
            className="badge badge-event"
            style={{
              background: categoryInfo.bgColor,
              color: categoryInfo.color,
              border: `1px solid ${categoryInfo.color}`,
              fontWeight: '600'
            }}
          >
            {categoryInfo.emoji} {categoryInfo.label}
          </span>
          
          {/* Badge de TECSUP */}
          {showSource && isFromTecsup && (
            <span 
              className="badge badge-tecsup"
              style={{
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                color: 'white',
                fontWeight: '600',
                fontSize: '11px',
                padding: '4px 8px'
              }}
            >
              🎓 TECSUP
            </span>
          )}
        </div>
        
        <h4 className="event-title" style={{
          fontSize: '16px',
          fontWeight: '600',
          marginBottom: '8px',
          color: 'var(--text-primary)'
        }}>
          {event.titulo}
        </h4>
        
        {event.curso && (
          <p className="event-course" style={{
            fontSize: '14px',
            color: 'var(--text-secondary)',
            marginBottom: '4px'
          }}>
            📚 {event.curso}
          </p>
        )}
        
        {event.descripcion && (
          <p className="event-description" style={{
            fontSize: '14px',
            color: 'var(--text-muted)',
            marginTop: '8px'
          }}>
            {event.descripcion}
          </p>
        )}

        {/* Botones de acción (solo para eventos manuales) */}
        {!isFromTecsup && onEdit && onDelete && (
          <div className="event-actions" style={{ 
            marginTop: '12px', 
            display: 'flex', 
            gap: '8px' 
          }}>
            <button
              onClick={() => onEdit(event)}
              className="btn btn-small btn-secondary"
              style={{ fontSize: '12px', padding: '4px 8px' }}
            >
              ✏️ Editar
            </button>
            <button
              onClick={() => onDelete(event.id)}
              className="btn btn-small"
              style={{ 
                fontSize: '12px', 
                padding: '4px 8px',
                background: 'var(--error)',
                color: 'white'
              }}
            >
              🗑️ Eliminar
            </button>
          </div>
        )}

        {/* Mensaje si es de TECSUP */}
        {isFromTecsup && (showSource || onEdit || onDelete) && (
          <div style={{
            marginTop: '8px',
            fontSize: '12px',
            color: 'var(--text-muted)',
            fontStyle: 'italic'
          }}>
            📌 Evento sincronizado desde Canvas (no editable)
          </div>
        )}
      </div>
    </div>
  );
};

export default EventCard;