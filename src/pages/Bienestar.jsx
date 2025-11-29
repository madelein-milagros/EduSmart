// src/pages/Bienestar.jsx - FECHA CORREGIDA PARA PERÚ

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles/bienestar.css';

function Bienestar() {
  const navigate = useNavigate();
  const [habits, setHabits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchHabits();
  }, []);

  const fetchHabits = async () => {
    try {
      setLoading(true);
      setError('');

      const response = await fetch('http://localhost:8082/api/dashboard', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      if (!response.ok) {
        if (response.status === 401) {
          navigate('/login');
          return;
        }
        throw new Error('Error al cargar hábitos');
      }

      const data = await response.json();
      const dashboardData = data.data || data;
      
      console.log('📊 Dashboard completo:', dashboardData);
      console.log('📊 Hábitos completos:', dashboardData.habitosHoy);
      
      setHabits(dashboardData.habitosHoy || []);
    } catch (error) {
      console.error('Error:', error);
      setError('Error al cargar los hábitos');
    } finally {
      setLoading(false);
    }
  };

  // ✅ FUNCIÓN SIMPLIFICADA PARA OBTENER FECHA
  const getTodayDatePeru = () => {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const dateString = `${year}-${month}-${day}`;
    
    console.log('🗓️ Fecha:', dateString);
    return dateString;
  };

  const handleToggleComida = async (habitData) => {
    const { habit, progressToday } = habitData;
    const isCompleted = progressToday?.completado || false;
    
    console.log('==================================================');
    console.log('🍽️ TOGGLE COMIDA:', habit.nombre);
    console.log('ID del hábito:', habit.id);
    console.log('Estado actual:', isCompleted ? 'COMPLETADO' : 'PENDIENTE');
    console.log('Nuevo estado:', !isCompleted ? 'COMPLETADO' : 'PENDIENTE');
    
    try {
      const fecha = getTodayDatePeru();
      
      const requestBody = {
        habitId: habit.id,
        fecha: fecha,
        completado: !isCompleted,
        valor: !isCompleted ? 1 : 0
      };

      console.log('📤 REQUEST COMPLETO:');
      console.log(JSON.stringify(requestBody, null, 2));

      const response = await fetch('http://localhost:8082/api/habits/log', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(requestBody)
      });

      console.log('📥 Response status:', response.status);
      console.log('📥 Response OK:', response.ok);

      const responseData = await response.json();
      console.log('📥 Response data:', responseData);

      if (response.ok) {
        console.log('✅ ¡ÉXITO! Recargando hábitos...');
        await fetchHabits();
        setError('');
      } else {
        console.error('❌ ERROR del servidor');
        throw new Error(responseData.message || `Error ${response.status}`);
      }
    } catch (error) {
      console.error('❌ ERROR COMPLETO:', error);
      setError(`Error: ${error.message}`);
      setTimeout(() => setError(''), 5000);
    }
    
    console.log('==================================================');
  };

  const handleIncrementHabit = async (habitData) => {
    const { habit, progressToday } = habitData;
    const currentValue = progressToday?.valor || 0;
    const newValue = Math.min(currentValue + 1, habit.metaDiaria);
    
    try {
      const fecha = getTodayDatePeru();
      
      const requestBody = {
        habitId: habit.id,
        fecha: fecha,
        completado: newValue >= habit.metaDiaria,
        valor: newValue
      };

      const response = await fetch('http://localhost:8082/api/habits/log', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(requestBody)
      });

      if (response.ok) {
        await fetchHabits();
        setError('');
      } else {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Error al actualizar');
      }
    } catch (error) {
      console.error('❌ Error:', error);
      setError(`Error: ${error.message}`);
      setTimeout(() => setError(''), 3000);
    }
  };

  const handleDecrementHabit = async (habitData) => {
    const { habit, progressToday } = habitData;
    const currentValue = progressToday?.valor || 0;
    const newValue = Math.max(currentValue - 1, 0);
    
    try {
      const fecha = getTodayDatePeru();
      
      const requestBody = {
        habitId: habit.id,
        fecha: fecha,
        completado: newValue >= habit.metaDiaria,
        valor: newValue
      };

      const response = await fetch('http://localhost:8082/api/habits/log', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(requestBody)
      });

      if (response.ok) {
        await fetchHabits();
        setError('');
      } else {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Error al actualizar');
      }
    } catch (error) {
      console.error('❌ Error:', error);
      setError(`Error: ${error.message}`);
      setTimeout(() => setError(''), 3000);
    }
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Cargando tus hábitos...</p>
      </div>
    );
  }

  const totalHabits = habits.length;
  const completedHabits = habits.filter(h => {
    const { progressToday, habit } = h;
    if (habit.esComida) {
      return progressToday?.completado;
    } else {
      return progressToday?.valor >= habit.metaDiaria;
    }
  }).length;
  const progressPercentage = totalHabits > 0 ? Math.round((completedHabits / totalHabits) * 100) : 0;

  // Separar comidas de otros hábitos
  const comidasHabits = habits.filter(habitData => {
    const { habit } = habitData;
    return habit.esComida === true;
  });
  
  const otrosHabits = habits.filter(habitData => {
    const { habit } = habitData;
    return habit.esComida === false || habit.esComida === null || habit.esComida === undefined;
  });

  console.log('🍽️ Comidas:', comidasHabits.map(h => h.habit.nombre));
  console.log('💪 Otros:', otrosHabits.map(h => h.habit.nombre));

  return (
    <div className="bienestar-page">
      <div className="page-header-modern">
        <div>
          <h1 className="page-title-modern">💪 Bienestar</h1>
          <p className="page-subtitle-modern">
            Mantén el control de tus hábitos diarios
          </p>
        </div>
      </div>

      {error && (
        <div className="alert alert-error">
          ⚠️ {error}
        </div>
      )}

      <div className="progress-card">
        <div className="progress-header">
          <h2 className="progress-title">📊 Progreso de hábitos</h2>
          <span className="progress-value">{progressPercentage}%</span>
        </div>
        <p className="progress-subtitle">
          {completedHabits} de {totalHabits} hábitos completados
        </p>
        <div className="progress-bar-large">
          <div 
            className="progress-fill-large" 
            style={{ width: `${progressPercentage}%` }}
          ></div>
        </div>
        {progressPercentage === 100 && (
          <p className="progress-message">🎉 ¡Excelente! Has completado todos tus hábitos hoy</p>
        )}
        {progressPercentage >= 50 && progressPercentage < 100 && (
          <p className="progress-message">💪 ¡Vas muy bien! Ya casi terminas</p>
        )}
        {progressPercentage > 0 && progressPercentage < 50 && (
          <p className="progress-message">🚀 ¡Buen comienzo! Sigue así</p>
        )}
        {progressPercentage === 0 && totalHabits > 0 && (
          <p className="progress-message">✨ Empieza tu día marcando tus hábitos</p>
        )}
      </div>

      {comidasHabits.length > 0 && (
        <div className="habits-section">
          <h2 className="section-title">🍽️ Comidas</h2>
          <div className="habits-grid">
            {comidasHabits.map(habitData => {
              const { habit, progressToday } = habitData;
              const isCompleted = progressToday?.completado || false;

              return (
                <div key={habit.id} className={`habit-card ${isCompleted ? 'completed' : ''}`}>
                  <div className="habit-icon-large">{getHabitIcon(habit.tipo)}</div>
                  <h3 className="habit-name">{habit.nombre}</h3>
                  <p className="habit-status">
                    {isCompleted ? '✅ Completado' : '⏳ Pendiente'}
                  </p>
                  <button
                    className={`habit-toggle-btn ${isCompleted ? 'completed' : ''}`}
                    onClick={() => handleToggleComida(habitData)}
                  >
                    {isCompleted ? '↩️ Desmarcar' : '✓ Marcar completado'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {otrosHabits.length > 0 && (
        <div className="habits-section">
          <h2 className="section-title">💪 Bienestar</h2>
          <div className="habits-grid">
            {otrosHabits.map(habitData => {
              const { habit, progressToday } = habitData;
              const currentValue = progressToday?.valor || 0;
              const maxValue = habit.metaDiaria || 1;
              const percentage = Math.min((currentValue / maxValue) * 100, 100);
              const isCompleted = currentValue >= maxValue;

              return (
                <div key={habit.id} className={`habit-card ${isCompleted ? 'completed' : ''}`}>
                  <div className="habit-icon-large">{getHabitIcon(habit.tipo)}</div>
                  <h3 className="habit-name">{habit.nombre}</h3>
                  
                  <div className="habit-progress-info">
                    <span className="habit-current">{currentValue}</span>
                    <span className="habit-separator">/</span>
                    <span className="habit-goal">{maxValue}</span>
                    <span className="habit-unit">{getHabitUnit(habit.tipo)}</span>
                  </div>

                  <div className="habit-progress-bar">
                    <div 
                      className="habit-progress-fill" 
                      style={{ width: `${percentage}%` }}
                    ></div>
                  </div>

                  <div className="habit-controls">
                    <button
                      className="habit-control-btn minus"
                      onClick={() => handleDecrementHabit(habitData)}
                      disabled={currentValue <= 0}
                    >
                      −
                    </button>
                    <span className="habit-percentage">{Math.round(percentage)}%</span>
                    <button
                      className="habit-control-btn plus"
                      onClick={() => handleIncrementHabit(habitData)}
                      disabled={currentValue >= maxValue}
                    >
                      +
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {habits.length === 0 && (
        <div className="empty-state-modern">
          <div className="empty-icon">💪</div>
          <p className="empty-title">No tienes hábitos configurados</p>
          <p className="empty-text">
            Los hábitos te ayudan a mantener una rutina saludable
          </p>
        </div>
      )}
    </div>
  );
}

function getHabitIcon(tipo) {
  const icons = {
    SUEÑO: '😴',
    EJERCICIO: '💪',
    AGUA: '💧',
    DESAYUNO: '🍳',
    ALMUERZO: '🍽️',
    CENA: '🌙',
    OTRO: '✨'
  };
  return icons[tipo] || '✨';
}

function getHabitUnit(tipo) {
  const units = {
    SUEÑO: 'horas',
    EJERCICIO: 'min',
    AGUA: 'vasos',
    OTRO: 'veces'
  };
  return units[tipo] || 'veces';
}

export default Bienestar;