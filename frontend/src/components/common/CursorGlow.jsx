import React, { useEffect, useState } from 'react';
import { useTheme } from '../../context/ThemeContext';

const CursorGlow = () => {
  const { activeTheme } = useTheme();
  const [pos, setPos] = useState({ x: -200, y: -200 });
  const [visible, setVisible] = useState(false);
  const [isSupported, setIsSupported] = useState(false);

  useEffect(() => {
    // Only enable on desktop pointer devices with fine tracking & no reduced motion
    const hasFinePointer = window.matchMedia('(pointer: fine)').matches;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isDesktop = window.innerWidth > 900;

    if (hasFinePointer && !reducedMotion && isDesktop) {
      setIsSupported(true);
    }
  }, []);

  useEffect(() => {
    if (!isSupported) return;

    let frameId;
    let targetX = -200;
    let targetY = -200;
    let currentX = -200;
    let currentY = -200;

    const handleMouseMove = (e) => {
      targetX = e.clientX;
      targetY = e.clientY;
      if (!visible) setVisible(true);
    };

    const handleMouseLeave = () => {
      setVisible(false);
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    document.addEventListener('mouseleave', handleMouseLeave);

    const animate = () => {
      // Smooth lerp (linear interpolation) for organic following
      currentX += (targetX - currentX) * 0.15;
      currentY += (targetY - currentY) * 0.15;

      setPos({ x: Math.round(currentX), y: Math.round(currentY) });
      frameId = requestAnimationFrame(animate);
    };

    frameId = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseleave', handleMouseLeave);
      cancelAnimationFrame(frameId);
    };
  }, [isSupported, visible]);

  if (!isSupported || !visible) return null;

  const glowColor = activeTheme === 'dark' ? 'rgba(145, 166, 133, 0.045)' : 'rgba(95, 113, 86, 0.04)';

  return (
    <div
      aria-hidden="true"
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '320px',
        height: '320px',
        borderRadius: '50%',
        pointerEvents: 'none',
        zIndex: 1,
        transform: `translate3d(${pos.x - 160}px, ${pos.y - 160}px, 0)`,
        background: `radial-gradient(circle, ${glowColor} 0%, rgba(95, 113, 86, 0) 70%)`,
        transition: 'opacity 0.3s ease',
        willChange: 'transform',
      }}
    />
  );
};

export default CursorGlow;
