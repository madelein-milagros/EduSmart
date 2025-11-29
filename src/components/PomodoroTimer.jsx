// src/components/PomodoroTimer.jsx - TIMER FLOTANTE HERMOSO

import React, { useState, useEffect, useRef } from 'react';
import '../styles/pomodoro.css';

function PomodoroTimer() {
  const [isOpen, setIsOpen] = useState(false);
  const [timeLeft, setTimeLeft] = useState(25 * 60); // 25 minutos en segundos
  const [isRunning, setIsRunning] = useState(false);
  const [mode, setMode] = useState('work'); // 'work', 'shortBreak', 'longBreak'
  const [pomodorosCompleted, setPomodorosCompleted] = useState(0);
  const [settings, setSettings] = useState({
    workTime: 25,
    shortBreak: 5,
    longBreak: 15
  });
  const [showSettings, setShowSettings] = useState(false);

  const audioRef = useRef(null);
  const intervalRef = useRef(null);

  // Cargar preferencias del localStorage
  useEffect(() => {
    const savedSettings = localStorage.getItem('pomodoroSettings');
    if (savedSettings) {
      const parsed = JSON.parse(savedSettings);
      setSettings(parsed);
      if (mode === 'work') {
        setTimeLeft(parsed.workTime * 60);
      }
    }
  }, []);

  // Timer
  useEffect(() => {
    if (isRunning && timeLeft > 0) {
      intervalRef.current = setInterval(() => {
        setTimeLeft(prev => prev - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      handleTimerComplete();
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isRunning, timeLeft]);

  const handleTimerComplete = () => {
    setIsRunning(false);
    
    // Reproducir sonido
    if (audioRef.current) {
      audioRef.current.play().catch(err => console.log('Error playing sound:', err));
    }

    // Notificación del navegador
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification('🍅 Pomodoro Completado!', {
        body: mode === 'work' 
          ? '¡Buen trabajo! Toma un descanso.' 
          : '¡Descanso terminado! Hora de trabajar.',
        icon: '/favicon.ico'
      });
    }

    // Cambiar de modo
    if (mode === 'work') {
      const newPomodorosCompleted = pomodorosCompleted + 1;
      setPomodorosCompleted(newPomodorosCompleted);
      
      if (newPomodorosCompleted % 4 === 0) {
        setMode('longBreak');
        setTimeLeft(settings.longBreak * 60);
      } else {
        setMode('shortBreak');
        setTimeLeft(settings.shortBreak * 60);
      }
    } else {
      setMode('work');
      setTimeLeft(settings.workTime * 60);
    }
  };

  const handleStart = () => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
    setIsRunning(true);
  };

  const handlePause = () => {
    setIsRunning(false);
  };

  const handleReset = () => {
    setIsRunning(false);
    if (mode === 'work') {
      setTimeLeft(settings.workTime * 60);
    } else if (mode === 'shortBreak') {
      setTimeLeft(settings.shortBreak * 60);
    } else {
      setTimeLeft(settings.longBreak * 60);
    }
  };

  const handleModeChange = (newMode) => {
    setIsRunning(false);
    setMode(newMode);
    if (newMode === 'work') {
      setTimeLeft(settings.workTime * 60);
    } else if (newMode === 'shortBreak') {
      setTimeLeft(settings.shortBreak * 60);
    } else {
      setTimeLeft(settings.longBreak * 60);
    }
  };

  const handleSettingsSave = () => {
    localStorage.setItem('pomodoroSettings', JSON.stringify(settings));
    if (mode === 'work') {
      setTimeLeft(settings.workTime * 60);
    } else if (mode === 'shortBreak') {
      setTimeLeft(settings.shortBreak * 60);
    } else {
      setTimeLeft(settings.longBreak * 60);
    }
    setShowSettings(false);
    setIsRunning(false);
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const getProgress = () => {
    const totalTime = mode === 'work' 
      ? settings.workTime * 60 
      : mode === 'shortBreak' 
        ? settings.shortBreak * 60 
        : settings.longBreak * 60;
    return ((totalTime - timeLeft) / totalTime) * 100;
  };

  const getModeColor = () => {
    if (mode === 'work') return '#667eea';
    if (mode === 'shortBreak') return '#10b981';
    return '#f59e0b';
  };

  const getModeIcon = () => {
    if (mode === 'work') return '🍅';
    if (mode === 'shortBreak') return '☕';
    return '🌟';
  };

  return (
    <>
      {/* AUDIO - Sonido de campana */}
      <audio ref={audioRef} src="https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3" />

      {/* BOTÓN FLOTANTE */}
      <button 
        className={`pomodoro-fab ${isOpen ? 'active' : ''}`}
        onClick={() => setIsOpen(!isOpen)}
        title={isOpen ? 'Cerrar Pomodoro' : 'Abrir Pomodoro Timer'}
        style={{ 
          background: isRunning 
            ? `linear-gradient(135deg, ${getModeColor()}, ${getModeColor()}dd)` 
            : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
        }}
      >
        <div className="fab-icon-pomodoro">
          {isOpen ? '×' : '🍅'}
        </div>
        {!isOpen && isRunning && (
          <div className="fab-timer-mini">{formatTime(timeLeft)}</div>
        )}
      </button>

      {/* VENTANA DEL POMODORO */}
      {isOpen && (
        <div className="pomodoro-window">
          {/* HEADER */}
          <div className="pomodoro-header" style={{ background: `linear-gradient(135deg, ${getModeColor()}, ${getModeColor()}dd)` }}>
            <div className="pomodoro-header-content">
              <div className="pomodoro-icon-large">{getModeIcon()}</div>
              <div>
                <h3 className="pomodoro-title">Pomodoro Timer</h3>
                <p className="pomodoro-subtitle">
                  {mode === 'work' && 'Tiempo de concentración'}
                  {mode === 'shortBreak' && 'Descanso corto'}
                  {mode === 'longBreak' && 'Descanso largo'}
                </p>
              </div>
            </div>
            <button 
              className="pomodoro-settings-btn"
              onClick={() => setShowSettings(!showSettings)}
              title="Configuración"
            >
              ⚙️
            </button>
          </div>

          {/* CONFIGURACIÓN */}
          {showSettings ? (
            <div className="pomodoro-settings">
              <h4 className="settings-title">⚙️ Configuración</h4>
              
              <div className="setting-group">
                <label>🍅 Trabajo (minutos)</label>
                <input
                  type="number"
                  min="1"
                  max="60"
                  value={settings.workTime}
                  onChange={(e) => setSettings({...settings, workTime: parseInt(e.target.value)})}
                  className="setting-input"
                />
              </div>

              <div className="setting-group">
                <label>☕ Descanso corto (minutos)</label>
                <input
                  type="number"
                  min="1"
                  max="30"
                  value={settings.shortBreak}
                  onChange={(e) => setSettings({...settings, shortBreak: parseInt(e.target.value)})}
                  className="setting-input"
                />
              </div>

              <div className="setting-group">
                <label>🌟 Descanso largo (minutos)</label>
                <input
                  type="number"
                  min="1"
                  max="60"
                  value={settings.longBreak}
                  onChange={(e) => setSettings({...settings, longBreak: parseInt(e.target.value)})}
                  className="setting-input"
                />
              </div>

              <div className="settings-actions">
                <button className="btn-settings btn-cancel" onClick={() => setShowSettings(false)}>
                  Cancelar
                </button>
                <button className="btn-settings btn-save" onClick={handleSettingsSave}>
                  💾 Guardar
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* MODO SELECTOR */}
              <div className="mode-selector">
                <button
                  className={`mode-btn ${mode === 'work' ? 'active' : ''}`}
                  onClick={() => handleModeChange('work')}
                  disabled={isRunning}
                >
                  🍅 Trabajo
                </button>
                <button
                  className={`mode-btn ${mode === 'shortBreak' ? 'active' : ''}`}
                  onClick={() => handleModeChange('shortBreak')}
                  disabled={isRunning}
                >
                  ☕ Descanso
                </button>
                <button
                  className={`mode-btn ${mode === 'longBreak' ? 'active' : ''}`}
                  onClick={() => handleModeChange('longBreak')}
                  disabled={isRunning}
                >
                  🌟 Descanso Largo
                </button>
              </div>

              {/* TIMER CIRCULAR */}
              <div className="timer-circle-container">
                <svg className="timer-circle" viewBox="0 0 200 200">
                  <circle
                    className="timer-circle-bg"
                    cx="100"
                    cy="100"
                    r="90"
                  />
                  <circle
                    className="timer-circle-progress"
                    cx="100"
                    cy="100"
                    r="90"
                    style={{
                      stroke: getModeColor(),
                      strokeDashoffset: 565 - (565 * getProgress() / 100)
                    }}
                  />
                </svg>
                <div className="timer-display">
                  <div className="timer-time">{formatTime(timeLeft)}</div>
                  <div className="timer-mode-label">
                    {mode === 'work' && 'ENFOCADO'}
                    {mode === 'shortBreak' && 'DESCANSO'}
                    {mode === 'longBreak' && 'DESCANSO LARGO'}
                  </div>
                </div>
              </div>

              {/* CONTROLES */}
              <div className="timer-controls">
                {!isRunning ? (
                  <button 
                    className="timer-btn timer-btn-start"
                    onClick={handleStart}
                    style={{ background: `linear-gradient(135deg, ${getModeColor()}, ${getModeColor()}dd)` }}
                  >
                    ▶️ Iniciar
                  </button>
                ) : (
                  <button 
                    className="timer-btn timer-btn-pause"
                    onClick={handlePause}
                  >
                    ⏸️ Pausar
                  </button>
                )}
                <button 
                  className="timer-btn timer-btn-reset"
                  onClick={handleReset}
                >
                  🔄 Reiniciar
                </button>
              </div>

              {/* ESTADÍSTICAS */}
              <div className="pomodoro-stats">
                <div className="stat-item">
                  <div className="stat-value">{pomodorosCompleted}</div>
                  <div className="stat-label">Pomodoros completados</div>
                </div>
                <div className="stat-item">
                  <div className="stat-value">{pomodorosCompleted * settings.workTime}</div>
                  <div className="stat-label">Minutos trabajados</div>
                </div>
              </div>
            </>
          )}
        </div>
      )}
    </>
  );
}

export default PomodoroTimer;