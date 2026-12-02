import React, { useEffect, useRef } from 'react';
import { useTheme } from '../../context/ThemeContext';

const UniverseBackground = () => {
  const canvasRef = useRef(null);
  const { activeTheme } = useTheme();
  const mouseRef = useRef({ x: -1000, y: -1000 });

  useEffect(() => {
    const handleMouseMove = (e) => {
      mouseRef.current = { x: e.clientX, y: e.clientY };
    };

    if (window.innerWidth > 768) {
      window.addEventListener('mousemove', handleMouseMove, { passive: true });
    }

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animationFrameId;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isMobile = window.innerWidth <= 768;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    if (prefersReducedMotion) {
      return () => window.removeEventListener('resize', resize);
    }

    // Floating sunlight dust particles (Warm Nature feel)
    const particleCount = isMobile ? 18 : 45;
    const particles = [];

    const isDark = activeTheme === 'dark';

    for (let i = 0; i < particleCount; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        radius: Math.random() * 1.6 + 0.6,
        baseAlpha: Math.random() * 0.35 + 0.15,
        alpha: Math.random() * 0.35 + 0.15,
        speedX: (Math.random() - 0.5) * 0.18,
        speedY: -Math.random() * 0.25 - 0.05, // gentle upward sunbeam drift
        swaySpeed: Math.random() * 0.02 + 0.01,
        swayOffset: Math.random() * Math.PI * 2,
      });
    }

    let frame = 0;

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      frame++;

      const isCurrentDark = document.documentElement.classList.contains('dark');
      // Light mode: warm golden & sage motes; Dark mode: muted sage & warm amber motes
      const dustRgb = isCurrentDark ? '217, 181, 109' : '150, 130, 95';

      particles.forEach((p) => {
        p.x += p.speedX + Math.sin(frame * p.swaySpeed + p.swayOffset) * 0.15;
        p.y += p.speedY;

        // Mouse gentle repulsion (desktop only)
        if (!isMobile) {
          const dx = mouseRef.current.x - p.x;
          const dy = mouseRef.current.y - p.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 120 && dist > 0) {
            const force = (120 - dist) / 120;
            p.x -= (dx / dist) * force * 1.5;
            p.y -= (dy / dist) * force * 1.5;
          }
        }

        // Wrap around boundaries smoothly
        if (p.x < 0) p.x = canvas.width;
        if (p.x > canvas.width) p.x = 0;
        if (p.y < 0) p.y = canvas.height;
        if (p.y > canvas.height) p.y = 0;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${dustRgb}, ${p.alpha})`;
        ctx.fill();
      });

      animationFrameId = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(animationFrameId);
    };
  }, [activeTheme]);

  const isDark = activeTheme === 'dark';

  return (
    <div
      aria-hidden="true"
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100vw',
        height: '100vh',
        pointerEvents: 'none',
        zIndex: 0,
        overflow: 'hidden',
        transition: 'background-color 0.3s ease',
      }}
    >
      {/* Soft warm ambient lighting orbs (Warm Nature + AI Workspace) */}
      <div
        style={{
          position: 'absolute',
          top: '-12%',
          left: '8%',
          width: '600px',
          height: '600px',
          borderRadius: '50%',
          background: isDark
            ? 'radial-gradient(circle, rgba(145, 166, 133, 0.09) 0%, rgba(145, 166, 133, 0) 70%)'
            : 'radial-gradient(circle, rgba(95, 113, 86, 0.08) 0%, rgba(95, 113, 86, 0) 70%)',
          filter: 'blur(70px)',
          transition: 'background 0.5s ease',
        }}
      />
      <div
        style={{
          position: 'absolute',
          bottom: '-15%',
          right: '8%',
          width: '700px',
          height: '700px',
          borderRadius: '50%',
          background: isDark
            ? 'radial-gradient(circle, rgba(217, 181, 109, 0.07) 0%, rgba(217, 181, 109, 0) 70%)'
            : 'radial-gradient(circle, rgba(200, 138, 90, 0.08) 0%, rgba(200, 138, 90, 0) 70%)',
          filter: 'blur(80px)',
          transition: 'background 0.5s ease',
        }}
      />
      <div
        style={{
          position: 'absolute',
          top: '35%',
          right: '28%',
          width: '450px',
          height: '450px',
          borderRadius: '50%',
          background: isDark
            ? 'radial-gradient(circle, rgba(211, 154, 112, 0.06) 0%, rgba(211, 154, 112, 0) 70%)'
            : 'radial-gradient(circle, rgba(217, 164, 65, 0.07) 0%, rgba(217, 164, 65, 0) 70%)',
          filter: 'blur(60px)',
          transition: 'background 0.5s ease',
        }}
      />

      {/* Floating dust canvas */}
      <canvas
        ref={canvasRef}
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
        }}
      />
    </div>
  );
};

export default UniverseBackground;
