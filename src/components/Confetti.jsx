// src/components/Confetti.jsx
import { useEffect, useState } from 'react';
import '../styles/confetti.css';

const Confetti = ({ active, onComplete }) => {
  const [confettiPieces, setConfettiPieces] = useState([]);

  useEffect(() => {
    if (active) {
      // Crear 50 piezas de confeti
      const pieces = Array.from({ length: 50 }, (_, i) => ({
        id: i,
        left: Math.random() * 100,
        delay: Math.random() * 0.5,
        duration: 2 + Math.random() * 2,
        color: getRandomColor(),
        rotation: Math.random() * 360
      }));

      setConfettiPieces(pieces);

      // Limpiar después de 4 segundos
      const timer = setTimeout(() => {
        setConfettiPieces([]);
        if (onComplete) onComplete();
      }, 4000);

      return () => clearTimeout(timer);
    }
  }, [active, onComplete]);

  const getRandomColor = () => {
    const colors = [
      '#667eea', // Azul
      '#764ba2', // Morado
      '#fc5c7d', // Rosa
      '#f6d365', // Amarillo
      '#84fab0', // Verde
      '#8fd3f4', // Celeste
      '#fda085', // Naranja
      '#a18cd1'  // Lila
    ];
    return colors[Math.floor(Math.random() * colors.length)];
  };

  if (!active || confettiPieces.length === 0) return null;

  return (
    <div className="confetti-container">
      {confettiPieces.map((piece) => (
        <div
          key={piece.id}
          className="confetti-piece"
          style={{
            left: `${piece.left}%`,
            backgroundColor: piece.color,
            animationDelay: `${piece.delay}s`,
            animationDuration: `${piece.duration}s`,
            transform: `rotate(${piece.rotation}deg)`
          }}
        />
      ))}
    </div>
  );
};

export default Confetti;