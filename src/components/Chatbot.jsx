// src/components/Chatbot.jsx
import { useState, useEffect, useRef } from 'react';
import { chatAPI } from '../services/api';
import { getErrorMessage } from '../utils/helpers';
import '../styles/chatbot.css';

const Chatbot = ({ isEnabled = true }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  // Auto-scroll al final cuando hay nuevos mensajes
  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Focus en input cuando se abre el chat
  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  // Cargar historial al abrir
  useEffect(() => {
    if (isOpen && messages.length === 0) {
      loadHistory();
    }
  }, [isOpen]);

  // ============================================
  // FUNCIONES
  // ============================================

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const loadHistory = async () => {
    try {
      const response = await chatAPI.getHistory();
      const history = response.data.data || response.data || [];
      
      // Convertir historial a formato de mensajes
      const formattedMessages = [];
      history.forEach(item => {
        if (item.mensaje) {
          formattedMessages.push({
            id: `user-${item.id}`,
            type: 'user',
            content: item.mensaje,
            timestamp: item.createdAt
          });
        }
        if (item.respuesta) {
          formattedMessages.push({
            id: `bot-${item.id}`,
            type: 'bot',
            content: item.respuesta,
            timestamp: item.createdAt
          });
        }
      });

      setMessages(formattedMessages);
    } catch (err) {
      console.error('Error loading chat history:', err);
    }
  };

  const handleToggle = () => {
    setIsOpen(!isOpen);
    setError(null);
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    
    if (!inputMessage.trim() || loading) return;

    const userMessage = inputMessage.trim();
    setInputMessage('');
    setError(null);

    // Agregar mensaje del usuario al chat
    const userMsg = {
      id: `user-${Date.now()}`,
      type: 'user',
      content: userMessage,
      timestamp: new Date().toISOString()
    };
    
    setMessages(prev => [...prev, userMsg]);
    setLoading(true);

    try {
      // Enviar mensaje a la API
      const response = await chatAPI.sendMessage(userMessage);
      const data = response.data.data || response.data;

      // Agregar respuesta del bot
      const botMsg = {
        id: `bot-${Date.now()}`,
        type: 'bot',
        content: data.respuesta,
        timestamp: new Date().toISOString()
      };

      setMessages(prev => [...prev, botMsg]);

    } catch (err) {
      console.error('Error sending message:', err);
      setError(getErrorMessage(err));
      
      // Agregar mensaje de error
      const errorMsg = {
        id: `error-${Date.now()}`,
        type: 'bot',
        content: '❌ Lo siento, ocurrió un error. Por favor intenta de nuevo.',
        timestamp: new Date().toISOString()
      };
      
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  const handleClearHistory = async () => {
    if (!window.confirm('¿Estás seguro de limpiar el historial del chat?')) {
      return;
    }

    try {
      await chatAPI.clearHistory();
      setMessages([]);
      
      // Mensaje de bienvenida
      const welcomeMsg = {
        id: 'welcome',
        type: 'bot',
        content: '¡Hola! Soy tu asistente personal. ¿En qué puedo ayudarte hoy? 😊',
        timestamp: new Date().toISOString()
      };
      setMessages([welcomeMsg]);

    } catch (err) {
      console.error('Error clearing history:', err);
      setError(getErrorMessage(err));
    }
  };

  const formatTime = (timestamp) => {
    if (!timestamp) return '';
    const date = new Date(timestamp);
    return date.toLocaleTimeString('es-ES', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  // ============================================
  // SUGERENCIAS RÁPIDAS
  // ============================================

  const quickSuggestions = [
    '¿Qué tengo hoy?',
    '¿Cuántas tareas tengo pendientes?',
    'Dame consejos de estudio',
    '¿Cómo va mi progreso de hábitos?'
  ];

  const handleQuickSuggestion = (suggestion) => {
    setInputMessage(suggestion);
    inputRef.current?.focus();
  };

  // ============================================
  // RENDER
  // ============================================

  // Si está deshabilitado, no mostrar nada
  if (!isEnabled) {
    return null;
  }

  return (
    <>
      {/* Botón flotante */}
      <button 
        className={`chatbot-fab ${isOpen ? 'active' : ''}`}
        onClick={handleToggle}
        aria-label="Abrir chat"
      >
        {isOpen ? '✕' : '🤖'}
      </button>

      {/* Ventana del chat */}
      {isOpen && (
        <div className="chatbot-window">
          {/* Header */}
          <div className="chatbot-header">
            <div className="chatbot-header-info">
              <div className="chatbot-avatar">🤖</div>
              <div>
                <h3 className="chatbot-title">Asistente IA</h3>
                <p className="chatbot-status">
                  <span className="status-dot"></span>
                  En línea
                </p>
              </div>
            </div>
            
            <div className="chatbot-header-actions">
              <button 
                className="chatbot-action-btn"
                onClick={handleClearHistory}
                title="Limpiar historial"
              >
                🗑️
              </button>
              <button 
                className="chatbot-action-btn"
                onClick={handleToggle}
                title="Cerrar"
              >
                ✕
              </button>
            </div>
          </div>

          {/* Mensajes */}
          <div className="chatbot-messages">
            {messages.length === 0 ? (
              <div className="chatbot-welcome">
                <div className="welcome-icon">👋</div>
                <h4>¡Hola! Soy tu asistente personal</h4>
                <p>Puedo ayudarte con:</p>
                <ul className="welcome-features">
                  <li>📋 Ver tus tareas y eventos</li>
                  <li>💪 Seguimiento de hábitos</li>
                  <li>📚 Consejos de estudio</li>
                  <li>📊 Progreso del día</li>
                </ul>
                <p className="welcome-prompt">¿En qué puedo ayudarte?</p>
              </div>
            ) : (
              messages.map((msg) => (
                <div 
                  key={msg.id} 
                  className={`chat-message ${msg.type}`}
                >
                  {msg.type === 'bot' && (
                    <div className="message-avatar">🤖</div>
                  )}
                  
                  <div className="message-content">
                    <div className="message-bubble">
                      {msg.content}
                    </div>
                    <span className="message-time">
                      {formatTime(msg.timestamp)}
                    </span>
                  </div>

                  {msg.type === 'user' && (
                    <div className="message-avatar">👤</div>
                  )}
                </div>
              ))
            )}

            {/* Loading indicator */}
            {loading && (
              <div className="chat-message bot">
                <div className="message-avatar">🤖</div>
                <div className="message-content">
                  <div className="message-bubble typing">
                    <span></span>
                    <span></span>
                    <span></span>
                  </div>
                </div>
              </div>
            )}

            {/* Error message */}
            {error && (
              <div className="chat-error">
                ⚠️ {error}
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Sugerencias rápidas (solo si no hay mensajes) */}
          {messages.length === 0 && !loading && (
            <div className="chatbot-suggestions">
              <p className="suggestions-label">Prueba preguntar:</p>
              <div className="suggestions-list">
                {quickSuggestions.map((suggestion, index) => (
                  <button
                    key={index}
                    className="suggestion-btn"
                    onClick={() => handleQuickSuggestion(suggestion)}
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Input */}
          <form onSubmit={handleSendMessage} className="chatbot-input-container">
            <input
              ref={inputRef}
              type="text"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              placeholder="Escribe tu mensaje..."
              className="chatbot-input"
              disabled={loading}
            />
            <button 
              type="submit" 
              className="chatbot-send-btn"
              disabled={!inputMessage.trim() || loading}
            >
              {loading ? '⏳' : '📤'}
            </button>
          </form>
        </div>
      )}
    </>
  );
};

export default Chatbot;