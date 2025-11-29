// src/components/ChatbotFloating.jsx - VERSIÓN HERMOSA Y MODERNA

import React, { useState, useEffect, useRef } from 'react';
import '../styles/chatbot.css';

function ChatbotFloating() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (isOpen && messages.length === 0) {
      setMessages([{
        role: 'bot',
        content: '¡Hola! 👋 Soy tu asistente inteligente de EduSmart.\n\n¿En qué puedo ayudarte hoy?',
        time: new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })
      }]);
    }
  }, [isOpen]);

  const handleSendMessage = async () => {
    if (!inputText.trim() || loading) return;

    const userMessage = {
      role: 'user',
      content: inputText,
      time: new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMessage]);
    setInputText('');
    setLoading(true);

    try {
      const response = await fetch('http://localhost:8082/api/chat', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ mensaje: inputText })
      });

      if (!response.ok) {
        throw new Error('Error al enviar mensaje');
      }

      const data = await response.json();
      
      let botResponseText;
      if (data.data) {
        botResponseText = data.data.respuesta || data.data.mensaje || 'Respuesta recibida';
      } else {
        botResponseText = data.respuesta || 'Lo siento, no pude procesar tu mensaje.';
      }

      const botMessage = {
        role: 'bot',
        content: botResponseText,
        time: new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })
      };

      setMessages(prev => [...prev, botMessage]);
    } catch (error) {
      console.error('Error:', error);
      const errorMessage = {
        role: 'bot',
        content: '❌ Lo siento, hubo un error al procesar tu mensaje. Por favor intenta nuevamente.',
        time: new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleClearHistory = () => {
    if (window.confirm('¿Estás seguro de limpiar el historial del chat?')) {
      setMessages([{
        role: 'bot',
        content: '¡Hola! 👋 Soy tu asistente inteligente de EduSmart.\n\n¿En qué puedo ayudarte hoy?',
        time: new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })
      }]);
    }
  };

  const suggestions = [
    { icon: '📋', text: '¿Qué tareas tengo pendientes?' },
    { icon: '📅', text: 'Muéstrame mis eventos de hoy' },
    { icon: '💪', text: '¿Cómo va mi progreso de hábitos?' },
    { icon: '✨', text: 'Ayúdame a organizar mi día' }
  ];

  return (
    <>
      {/* BOTÓN FLOTANTE MEJORADO */}
      <button 
        className={`chatbot-fab-modern ${isOpen ? 'active' : ''}`}
        onClick={() => setIsOpen(!isOpen)}
        title={isOpen ? 'Cerrar chat' : 'Abrir asistente'}
      >
        <div className="fab-icon-wrapper">
          <div className="fab-glow-effect"></div>
          <div className="fab-icon">
            {isOpen ? (
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
              </svg>
            ) : (
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 2C6.48 2 2 6.48 2 12c0 1.54.36 3 .97 4.29L2 22l5.71-.97C9 21.64 10.46 22 12 22c5.52 0 10-4.48 10-10S17.52 2 12 2z" fill="currentColor" opacity="0.2"/>
                <circle cx="9" cy="10" r="1.5" fill="currentColor"/>
                <circle cx="15" cy="10" r="1.5" fill="currentColor"/>
                <path d="M9 14s1.5 2 3 2 3-2 3-2" strokeLinecap="round"/>
              </svg>
            )}
          </div>
        </div>
        {!isOpen && <div className="fab-pulse"></div>}
        {!isOpen && messages.filter(m => m.role === 'bot').length > 1 && (
          <div className="fab-notification-dot"></div>
        )}
      </button>

      {/* VENTANA DEL CHAT MEJORADA */}
      {isOpen && (
        <div className="chatbot-window-modern">
          {/* HEADER MEJORADO */}
          <div className="chatbot-header-modern">
            <div className="header-gradient"></div>
            <div className="header-content-modern">
              <div className="bot-avatar-modern">
                <div className="avatar-glow"></div>
                <div className="avatar-icon">🤖</div>
              </div>
              <div className="header-info-modern">
                <h3 className="bot-name">EduSmart AI</h3>
                <div className="bot-status-modern">
                  <span className="status-indicator"></span>
                  <span className="status-text">En línea</span>
                </div>
              </div>
            </div>
            <div className="header-actions-modern">
              <button 
                className="action-btn-modern"
                onClick={handleClearHistory}
                title="Limpiar conversación"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polyline points="3 6 5 6 21 6"></polyline>
                  <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                </svg>
              </button>
              <button 
                className="action-btn-modern close-btn"
                onClick={() => setIsOpen(false)}
                title="Minimizar"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="5" y1="12" x2="19" y2="12"></line>
                </svg>
              </button>
            </div>
          </div>

          {/* MENSAJES MEJORADOS */}
          <div className="chatbot-messages-modern">
            <div className="messages-container">
              {messages.map((msg, index) => (
                <div 
                  key={index} 
                  className={`message-wrapper ${msg.role}`}
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  {msg.role === 'bot' && (
                    <div className="message-avatar-modern bot">
                      <div className="avatar-bg">🤖</div>
                    </div>
                  )}
                  <div className="message-content-modern">
                    <div className={`message-bubble-modern ${msg.role}`}>
                      <div className="bubble-text">{msg.content}</div>
                      <div className="bubble-tail"></div>
                    </div>
                    <div className="message-time-modern">{msg.time}</div>
                  </div>
                  {msg.role === 'user' && (
                    <div className="message-avatar-modern user">
                      <div className="avatar-bg">👤</div>
                    </div>
                  )}
                </div>
              ))}

              {loading && (
                <div className="message-wrapper bot typing-wrapper">
                  <div className="message-avatar-modern bot">
                    <div className="avatar-bg">🤖</div>
                  </div>
                  <div className="message-content-modern">
                    <div className="message-bubble-modern bot typing-bubble">
                      <div className="typing-indicator">
                        <span></span>
                        <span></span>
                        <span></span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>
          </div>

          {/* SUGERENCIAS MEJORADAS */}
          {messages.filter(m => m.role === 'user').length === 0 && (
            <div className="suggestions-container-modern">
              <p className="suggestions-title">💡 Prueba preguntar:</p>
              <div className="suggestions-grid">
                {suggestions.map((suggestion, index) => (
                  <button
                    key={index}
                    className="suggestion-card"
                    onClick={() => {
                      setInputText(suggestion.text);
                      setTimeout(() => handleSendMessage(), 100);
                    }}
                    style={{ animationDelay: `${index * 0.1}s` }}
                  >
                    <span className="suggestion-icon">{suggestion.icon}</span>
                    <span className="suggestion-text">{suggestion.text}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* INPUT MEJORADO */}
          <div className="chatbot-footer-modern">
            <div className="input-wrapper-modern">
              <input
                type="text"
                className="chat-input-modern"
                placeholder="Escribe tu mensaje..."
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyPress={handleKeyPress}
                disabled={loading}
              />
              <button 
                className={`send-btn-modern ${inputText.trim() ? 'active' : ''}`}
                onClick={handleSendMessage}
                disabled={!inputText.trim() || loading}
                title="Enviar mensaje"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="22" y1="2" x2="11" y2="13"></line>
                  <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
                </svg>
              </button>
            </div>
            <p className="input-hint">Presiona Enter para enviar</p>
          </div>
        </div>
      )}
    </>
  );
}

export default ChatbotFloating;