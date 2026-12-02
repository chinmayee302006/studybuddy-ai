import React, { useRef, useEffect, useCallback } from 'react';

/**
 * ParticleText: High-performance canvas-based particle text animation.
 * Features:
 * - Gather intro animation from scattered coordinates
 * - Interactive pointer repel physics
 * - Click burst with elastic re-gathering
 * - Idle drift physics
 * - Canvas glow and color highlighting
 */
export const ParticleText = ({
  text = 'Notes',
  particleSize = 2.2,
  density = 4,
  color = 'currentColor',
  highlightColor = '#16cca8',
  highlightMode = 'motion',
  shape = 'circle',
  intro = 'gather',
  scatter = 190,
  gatherDuration = 1600,
  stagger = 420,
  clickBurst = true,
  burstStrength = 1,
  pointerRepel = 42,
  repelRadius = 120,
  idleDrift = 0.8,
  trigger = 'mount',
  fontSize = 'clamp(2.8rem, 8vw, 5.5rem)',
  fontWeight = 800,
  fontFamily = 'Plus Jakarta Sans, sans-serif',
  glow = true,
  onClick,
  style = {},
  className = '',
}) => {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const animFrameRef = useRef(null);
  const particlesRef = useRef([]);
  const mouseRef = useRef({ x: -9999, y: -9999, isHovered: false });
  const isBurstingRef = useRef(false);

  // Helper to compute actual CSS font size in px
  const getComputedFontSizePx = useCallback((fontSizeStr, containerWidth) => {
    // If it's clamp or vw, measure with a temporary DOM element
    const temp = document.createElement('span');
    temp.style.position = 'absolute';
    temp.style.visibility = 'hidden';
    temp.style.fontSize = fontSizeStr;
    temp.innerText = 'M';
    document.body.appendChild(temp);
    const computed = parseFloat(window.getComputedStyle(temp).fontSize) || 64;
    document.body.removeChild(temp);
    return Math.min(computed, containerWidth * 0.16);
  }, []);

  // Initialize and sample particles from canvas text rendering
  const initParticles = useCallback(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const width = container.clientWidth || 600;
    const height = container.clientHeight || 280;
    const dpr = window.devicePixelRatio || 1;

    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;

    const ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);

    // Measure font size
    const actualFontSize = getComputedFontSizePx(fontSize, width);

    // Render text to off-screen buffer to sample pixel data
    const offCanvas = document.createElement('canvas');
    offCanvas.width = width;
    offCanvas.height = height;
    const offCtx = offCanvas.getContext('2d');

    offCtx.fillStyle = '#000000';
    offCtx.font = `${fontWeight} ${actualFontSize}px ${fontFamily}`;
    offCtx.textAlign = 'center';
    offCtx.textBaseline = 'middle';
    offCtx.fillText(text, width / 2, height / 2);

    const imgData = offCtx.getImageData(0, 0, width, height).data;
    const sampledParticles = [];
    const step = Math.max(2, Math.floor(density));

    const startTime = performance.now();

    for (let y = 0; y < height; y += step) {
      for (let x = 0; x < width; x += step) {
        const index = (y * width + x) * 4;
        const alpha = imgData[index + 3];

        if (alpha > 128) {
          // Calculate scatter offset for intro
          const angle = Math.random() * Math.PI * 2;
          const dist = scatter * (0.6 + Math.random() * 0.8);
          const startX = intro === 'gather' ? x + Math.cos(angle) * dist : x;
          const startY = intro === 'gather' ? y + Math.sin(angle) * dist : y;
          const delay = Math.random() * stagger;

          sampledParticles.push({
            originX: x,
            originY: y,
            x: startX,
            y: startY,
            vx: 0,
            vy: 0,
            radius: particleSize * (0.8 + Math.random() * 0.4),
            gatherStart: startTime + delay,
            driftAngle: Math.random() * Math.PI * 2,
            driftSpeed: (Math.random() * 0.5 + 0.5) * idleDrift,
          });
        }
      }
    }

    particlesRef.current = sampledParticles;
  }, [text, particleSize, density, fontSize, fontWeight, fontFamily, intro, scatter, stagger, idleDrift, getComputedFontSizePx]);

  // Main Animation Loop
  useEffect(() => {
    initParticles();

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;

    let isRunning = true;

    // Resolve color
    const resolvedColor = color === 'currentColor' ? '#5F7156' : color;

    const render = (currentTime) => {
      if (!isRunning) return;

      const width = canvas.width / dpr;
      const height = canvas.height / dpr;

      ctx.clearRect(0, 0, width, height);

      if (glow) {
        ctx.shadowBlur = 8;
        ctx.shadowColor = highlightColor;
      } else {
        ctx.shadowBlur = 0;
      }

      const particles = particlesRef.current;
      const mouse = mouseRef.current;
      const rSquared = repelRadius * repelRadius;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        // 1. Gather Intro Progression
        const elapsed = currentTime - p.gatherStart;
        if (elapsed < gatherDuration) {
          const t = Math.max(0, Math.min(1, elapsed / gatherDuration));
          // Cubic ease-out
          const ease = 1 - Math.pow(1 - t, 3);
          p.x += (p.originX - p.x) * (ease * 0.12);
          p.y += (p.originY - p.y) * (ease * 0.12);
        } else {
          // 2. Idle Drift
          if (idleDrift > 0 && !isBurstingRef.current) {
            p.driftAngle += 0.02;
            const driftX = Math.cos(p.driftAngle) * p.driftSpeed * 0.4;
            const driftY = Math.sin(p.driftAngle) * p.driftSpeed * 0.4;
            p.x += driftX;
            p.y += driftY;
          }

          // 3. Pointer Repulsion
          const dx = p.x - mouse.x;
          const dy = p.y - mouse.y;
          const distSq = dx * dx + dy * dy;

          if (distSq < rSquared && distSq > 0) {
            const dist = Math.sqrt(distSq);
            const force = (1 - dist / repelRadius) * pointerRepel * 0.15;
            p.vx += (dx / dist) * force;
            p.vy += (dy / dist) * force;
          }

          // 4. Spring back to origin
          const spring = 0.08;
          const friction = 0.85;

          const homeDx = p.originX - p.x;
          const homeDy = p.originY - p.y;

          p.vx += homeDx * spring;
          p.vy += homeDy * spring;

          p.vx *= friction;
          p.vy *= friction;

          p.x += p.vx;
          p.y += p.vy;
        }

        // Color highlighting on motion
        const speed = Math.sqrt(p.vx * p.vx + p.vy * p.vy);
        const isHighlight = highlightMode === 'motion' && speed > 1.2;

        ctx.fillStyle = isHighlight ? highlightColor : resolvedColor;

        if (shape === 'circle') {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillRect(p.x - p.radius, p.y - p.radius, p.radius * 2, p.radius * 2);
        }
      }

      animFrameRef.current = requestAnimationFrame(render);
    };

    animFrameRef.current = requestAnimationFrame(render);

    const handleResize = () => {
      initParticles();
    };

    window.addEventListener('resize', handleResize);

    return () => {
      isRunning = false;
      cancelAnimationFrame(animFrameRef.current);
      window.removeEventListener('resize', handleResize);
    };
  }, [initParticles, color, highlightColor, highlightMode, shape, gatherDuration, repelRadius, pointerRepel, idleDrift, glow]);

  // Pointer move handler
  const handleMouseMove = (e) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    mouseRef.current = {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      isHovered: true,
    };
  };

  const handleMouseLeave = () => {
    mouseRef.current = { x: -9999, y: -9999, isHovered: false };
  };

  // Click Burst & Callback
  const handleClick = (e) => {
    if (clickBurst) {
      isBurstingRef.current = true;
      const canvas = canvasRef.current;
      const rect = canvas?.getBoundingClientRect();
      const clickX = rect ? e.clientX - rect.left : canvas.width / 2;
      const clickY = rect ? e.clientY - rect.top : canvas.height / 2;

      particlesRef.current.forEach((p) => {
        const dx = p.x - clickX;
        const dy = p.y - clickY;
        const dist = Math.sqrt(dx * dx + dy * dy) || 1;
        const force = (160 / Math.max(dist, 20)) * burstStrength * (8 + Math.random() * 8);
        p.vx += (dx / dist) * force;
        p.vy += (dy / dist) * force;
      });

      setTimeout(() => {
        isBurstingRef.current = false;
      }, 500);
    }

    if (onClick) {
      onClick(e);
    }
  };

  return (
    <div
      ref={containerRef}
      className={`particle-text-container ${className}`}
      onClick={handleClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        cursor: 'pointer',
        overflow: 'hidden',
        userSelect: 'none',
        ...style,
      }}
      title="Click to open summarized notes"
    >
      <canvas
        ref={canvasRef}
        style={{
          display: 'block',
          width: '100%',
          height: '100%',
        }}
      />
    </div>
  );
};

export default ParticleText;
