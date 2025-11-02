// src/pages/Chatbot.jsx
import { useState, useEffect, useRef } from 'react';
import Sidebar from '../components/Sidebar';
import axios from 'axios';

const Chatbot = ({ user, onLogout }) => {
  const [conversations, setConversations] = useState([]);
  const [activeConversation, setActiveConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    fetchConversations();
  }, []);

  useEffect(() => {
    if (activeConversation) {
      fetchMessages(activeConversation);
    }
  }, [activeConversation]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const fetchConversations = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:8080/api/chat/conversations', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setConversations(response.data);
      
      if (response.data.length > 0 && !activeConversation) {
        setActiveConversation(response.data[0].id);
      }
    } catch (error) {
      console.error('Error fetching conversations:', error);
    }
  };

  const fetchMessages = async (conversationId) => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(
        `http://localhost:8080/api/chat/conversations/${conversationId}/messages`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setMessages(response.data);
    } catch (error) {
      console.error('Error fetching messages:', error);
    }
  };

  const handleNewConversation = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(
        'http://localhost:8080/api/chat/conversations',
        { title: 'Nueva conversación' },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      setConversations([response.data, ...conversations]);
      setActiveConversation(response.data.id);
      setMessages([]);
    } catch (error) {
      console.error('Error creating conversation:', error);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!inputMessage.trim() || loading) return;

    const userMessage = {
      sender: 'USER',
      message: inputMessage,
      timestamp: new Date().toISOString()
    };

    setMessages([...messages, userMessage]);
    setInputMessage('');
    setLoading(true);

    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(
        `http://localhost:8080/api/chat/conversations/${activeConversation}/messages`,
        { message: inputMessage },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setMessages(prev => [...prev, response.data]);
    } catch (error) {
      console.error('Error sending message:', error);
      setMessages(prev => [...prev, {
        sender: 'AI',
        message: 'Lo siento, hubo un error al procesar tu mensaje. Por favor intenta de nuevo.',
        timestamp: new Date().toISOString()
      }]);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' });
  };

  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="app-container">
      <Sidebar user={user} onLogout={onLogout} />
      
      <main className="main-content" style={{ padding: 0 }}>
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: '300px 1fr',
          height: '100vh'
        }}>
          
          {/* PANEL IZQUIERDO - Lista de conversaciones */}
          <div style={{
            background: 'var(--card-bg)',
            borderRight: '1px solid rgba(162, 210, 255, 0.1)',
            display: 'flex',
            flexDirection: 'column'
          }}>
            {/* Header */}
            <div style={{
              padding: 'var(--spacing-lg)',
              borderBottom: '1px solid rgba(162, 210, 255, 0.1)'
            }}>
              <h2 style={{ fontSize: '20px', fontWeight: '600', marginBottom: '16px' }}>
                Chatbot IA - Asistente de Estudio
              </h2>
              <button 
                onClick={handleNewConversation}
                className="btn btn-primary"
                style={{ width: '100%' }}
              >
                ➕ Nueva conversación
              </button>
            </div>

            {/* Lista de conversaciones */}
            <div style={{
              flex: 1,
              overflowY: 'auto',
              padding: 'var(--spacing-md)'
            }}>
              {conversations.length === 0 ? (
                <p style={{ 
                  textAlign: 'center', 
                  color: 'var(--text-muted)',
                  padding: '20px',
                  fontSize: '14px'
                }}>
                  No hay conversaciones
                </p>
              ) : (
                conversations.map((conv) => (
                  <div
                    key={conv.id}
                    onClick={() => setActiveConversation(conv.id)}
                    style={{
                      padding: '16px',
                      marginBottom: '8px',
                      background: activeConversation === conv.id 
                        ? 'var(--primary-blue)' 
                        : 'rgba(162, 210, 255, 0.05)',
                      color: activeConversation === conv.id 
                        ? 'var(--primary-bg)' 
                        : 'var(--text-primary)',
                      borderRadius: '12px',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease'
                    }}
                  >
                    <div style={{ 
                      fontWeight: '600', 
                      marginBottom: '4px',
                      fontSize: '14px'
                    }}>
                      {conv.title || 'Conversación'}
                    </div>
                    <div style={{ 
                      fontSize: '12px',
                      opacity: 0.7
                    }}>
                      {formatDate(conv.createdAt)}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* PANEL DERECHO - Chat activo */}
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            height: '100vh'
          }}>
            {/* Header del chat */}
            <div style={{
              padding: 'var(--spacing-lg)',
              background: 'var(--card-bg)',
              borderBottom: '1px solid rgba(162, 210, 255, 0.1)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <div>
                <h3 style={{ fontSize: '18px', fontWeight: '600' }}>
                  Asistente de Estudio
                </h3>
                <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginTop: '4px' }}>
                  ¿En qué puedo ayudarte hoy?
                </p>
              </div>
              <div className="user-info">
                <span>{user?.nombre}</span>
              </div>
            </div>

            {/* Mensajes */}
            <div style={{
              flex: 1,
              overflowY: 'auto',
              padding: 'var(--spacing-xl)',
              background: 'var(--primary-bg)'
            }}>
              {messages.length === 0 ? (
                <div style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  height: '100%',
                  color: 'var(--text-muted)'
                }}>
                  <div style={{ fontSize: '64px', marginBottom: '16px' }}>💬</div>
                  <p style={{ fontSize: '18px', fontWeight: '600', marginBottom: '8px' }}>
                    Inicia una conversación
                  </p>
                  <p style={{ fontSize: '14px' }}>
                    Pregúntame sobre tus tareas, estudios o cualquier duda académica
                  </p>
                </div>
              ) : (
                <>
                  {messages.map((msg, index) => (
                    <div
                      key={index}
                      style={{
                        display: 'flex',
                        justifyContent: msg.sender === 'USER' ? 'flex-end' : 'flex-start',
                        marginBottom: '16px'
                      }}
                    >
                      <div style={{
                        maxWidth: '70%',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '4px'
                      }}>
                        <div style={{
                          padding: '12px 16px',
                          borderRadius: '16px',
                          background: msg.sender === 'USER' 
                            ? 'var(--primary-blue)' 
                            : 'var(--card-bg)',
                          color: msg.sender === 'USER' 
                            ? 'var(--primary-bg)' 
                            : 'var(--text-primary)'
                        }}>
                          {msg.message}
                        </div>
                        <div style={{
                          fontSize: '12px',
                          color: 'var(--text-muted)',
                          alignSelf: msg.sender === 'USER' ? 'flex-end' : 'flex-start',
                          paddingLeft: '8px',
                          paddingRight: '8px'
                        }}>
                          {formatTime(msg.timestamp)}
                        </div>
                      </div>
                    </div>
                  ))}
                  
                  {loading && (
                    <div style={{
                      display: 'flex',
                      justifyContent: 'flex-start',
                      marginBottom: '16px'
                    }}>
                      <div style={{
                        padding: '12px 16px',
                        borderRadius: '16px',
                        background: 'var(--card-bg)',
                        color: 'var(--text-secondary)'
                      }}>
                        <span>Escribiendo</span>
                        <span className="typing-dots">...</span>
                      </div>
                    </div>
                  )}
                  
                  <div ref={messagesEndRef} />
                </>
              )}
            </div>

            {/* Input de mensaje */}
            <form 
              onSubmit={handleSendMessage}
              style={{
                padding: 'var(--spacing-lg)',
                background: 'var(--card-bg)',
                borderTop: '1px solid rgba(162, 210, 255, 0.1)',
                display: 'flex',
                gap: '12px'
              }}
            >
              <input
                type="text"
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                placeholder="Escribe tu mensaje aquí..."
                className="form-input"
                style={{
                  flex: 1,
                  margin: 0
                }}
                disabled={loading || !activeConversation}
              />
              <button
                type="submit"
                className="btn btn-primary"
                disabled={loading || !inputMessage.trim() || !activeConversation}
                style={{
                  minWidth: '100px'
                }}
              >
                {loading ? '⏳' : '📤'} Enviar
              </button>
            </form>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Chatbot;