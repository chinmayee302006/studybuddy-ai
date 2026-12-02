import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';

export function PlaceholdersAndVanishInput({
  placeholders = [],
  onChange,
  onSubmit,
  value: controlledValue,
  setValue: setControlledValue,
  className = '',
  disabled = false,
}) {
  const [currentPlaceholder, setCurrentPlaceholder] = useState(0);
  const [internalValue, setInternalValue] = useState('');
  const [animating, setAnimating] = useState(false);

  const value = controlledValue !== undefined ? controlledValue : internalValue;
  const updateValue = (val) => {
    if (setControlledValue) {
      setControlledValue(val);
    } else {
      setInternalValue(val);
    }
  };

  const canvasRef = useRef(null);
  const inputRef = useRef(null);
  const intervalRef = useRef(null);
  const particlesRef = useRef([]);
  const animationFrameId = useRef(null);

  // Cycle placeholders automatically every 3.2 seconds if input is idle and empty
  const startAnimation = useCallback(() => {
    if (placeholders.length <= 1) return;
    intervalRef.current = setInterval(() => {
      setCurrentPlaceholder((prev) => (prev + 1) % placeholders.length);
    }, 3200);
  }, [placeholders]);

  const handleVisibilityChange = useCallback(() => {
    if (document.visibilityState !== 'visible' && intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    } else if (document.visibilityState === 'visible') {
      startAnimation();
    }
  }, [startAnimation]);

  useEffect(() => {
    startAnimation();
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [startAnimation, handleVisibilityChange]);

  // Canvas particle disintegration animation
  const drawAndDisintegrate = () => {
    if (!inputRef.current || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = inputRef.current.getBoundingClientRect();
    canvas.width = rect.width;
    canvas.height = rect.height;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const computedStyles = getComputedStyle(inputRef.current);
    const fontSize = parseFloat(computedStyles.getPropertyValue('font-size')) || 16;
    const fontFamily = computedStyles.getPropertyValue('font-family') || 'sans-serif';
    const fontWeight = computedStyles.getPropertyValue('font-weight') || '400';
    const color = computedStyles.getPropertyValue('color') || '#252923';

    ctx.font = `${fontWeight} ${fontSize}px ${fontFamily}`;
    ctx.fillStyle = color;
    ctx.textBaseline = 'middle';
    ctx.fillText(value, 16, canvas.height / 2);

    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const pixelData = imageData.data;
    const particles = [];

    // Sample pixels to create dust particles
    const step = 2; // Sample every 2nd pixel for dense, fluid dispersion
    for (let y = 0; y < canvas.height; y += step) {
      for (let x = 0; x < canvas.width; x += step) {
        const index = (y * canvas.width + x) * 4;
        const alpha = pixelData[index + 3];
        if (alpha > 40) {
          const r = pixelData[index];
          const g = pixelData[index + 1];
          const b = pixelData[index + 2];
          particles.push({
            x,
            y,
            r: Math.random() * 1.6 + 0.8,
            color: `rgba(${r}, ${g}, ${b}, ${alpha / 255})`,
            vx: (Math.random() - 0.5) * 3.5,
            vy: (Math.random() - 0.5) * 3 - 1.2,
            life: 0,
            maxLife: 35 + Math.random() * 25,
          });
        }
      }
    }

    particlesRef.current = particles;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const animateParticles = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      let aliveCount = 0;

      for (let i = 0; i < particlesRef.current.length; i++) {
        const p = particlesRef.current[i];
        if (p.life < p.maxLife) {
          aliveCount++;
          p.x += p.vx;
          p.y += p.vy;
          p.vx *= 0.96; // Air resistance
          p.vy *= 0.96;
          p.life++;

          const opacity = Math.max(0, 1 - p.life / p.maxLife);
          ctx.save();
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r * opacity, 0, Math.PI * 2);
          ctx.fillStyle = p.color;
          ctx.globalAlpha = opacity;
          ctx.fill();
          ctx.restore();
        }
      }

      if (aliveCount > 0) {
        animationFrameId.current = requestAnimationFrame(animateParticles);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        setAnimating(false);
      }
    };

    setAnimating(true);
    // Clear input field immediately so only vanishing particles remain
    updateValue('');
    animationFrameId.current = requestAnimationFrame(animateParticles);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!value || !value.trim() || animating) return;

    const submittedVal = value;
    drawAndDisintegrate();

    if (onSubmit) {
      onSubmit(e, submittedVal);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      handleSubmit(e);
    }
  };

  useEffect(() => {
    return () => {
      if (animationFrameId.current) {
        cancelAnimationFrame(animationFrameId.current);
      }
    };
  }, []);

  return (
    <form
      onSubmit={handleSubmit}
      className={className}
      style={{
        position: 'relative',
        width: '100%',
        maxWidth: '680px',
        margin: '0 auto',
      }}
    >
      <div
        style={{
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          width: '100%',
          height: '52px',
          borderRadius: '999px',
          background: 'var(--surface-elevated)',
          border: '1px solid var(--border)',
          boxShadow: 'var(--card-shadow)',
          padding: '0 8px 0 20px',
          transition: 'all 0.2s ease',
          overflow: 'hidden',
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.borderColor = 'var(--border-hover)';
          e.currentTarget.style.boxShadow = 'var(--card-shadow-hover)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.borderColor = 'var(--border)';
          e.currentTarget.style.boxShadow = 'var(--card-shadow)';
        }}
      >
        {/* Animated canvas overlay for the particle dissolve effect */}
        <canvas
          ref={canvasRef}
          style={{
            position: 'absolute',
            inset: 0,
            pointerEvents: 'none',
            zIndex: 10,
            opacity: animating ? 1 : 0,
          }}
        />

        {/* Real Input Element */}
        <input
          ref={inputRef}
          type="text"
          value={value}
          disabled={disabled || animating}
          onChange={(e) => {
            if (!animating) {
              updateValue(e.target.value);
              if (onChange) onChange(e);
            }
          }}
          onKeyDown={handleKeyDown}
          style={{
            flex: 1,
            height: '100%',
            background: 'transparent',
            border: 'none',
            outline: 'none',
            fontSize: '15px',
            fontFamily: 'var(--font-sans)',
            color: 'var(--text-primary)',
            padding: 0,
            zIndex: 5,
            opacity: animating ? 0 : 1,
          }}
        />

        {/* Cycling Animated Placeholders when input is empty */}
        {!value && (
          <div
            style={{
              position: 'absolute',
              left: '20px',
              right: '60px',
              top: '50%',
              transform: 'translateY(-50%)',
              pointerEvents: 'none',
              overflow: 'hidden',
              height: '24px',
              display: 'flex',
              alignItems: 'center',
              zIndex: 4,
            }}
          >
            <AnimatePresence mode="wait">
              {placeholders.length > 0 && (
                <motion.p
                  key={currentPlaceholder}
                  initial={{ y: 12, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: -12, opacity: 0 }}
                  transition={{ duration: 0.28, ease: 'easeOut' }}
                  style={{
                    margin: 0,
                    fontSize: '14.5px',
                    color: 'var(--text-muted)',
                    whiteSpace: 'nowrap',
                    textOverflow: 'ellipsis',
                    overflow: 'hidden',
                    fontFamily: 'var(--font-sans)',
                  }}
                >
                  {placeholders[currentPlaceholder]}
                </motion.p>
              )}
            </AnimatePresence>
          </div>
        )}

        {/* Submit Arrow Button */}
        <motion.button
          type="submit"
          disabled={!value.trim() || animating || disabled}
          whileHover={{ scale: value.trim() ? 1.05 : 1 }}
          whileTap={{ scale: value.trim() ? 0.95 : 1 }}
          style={{
            width: '38px',
            height: '38px',
            borderRadius: '50%',
            border: 'none',
            background: value.trim() && !animating ? 'var(--primary)' : 'var(--surface-secondary)',
            color: value.trim() && !animating ? '#FFFFFF' : 'var(--text-muted)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: value.trim() && !animating ? 'pointer' : 'default',
            transition: 'background 0.2s ease, color 0.2s ease',
            zIndex: 6,
            flexShrink: 0,
          }}
          aria-label="Submit search"
        >
          <ArrowRight size={17} />
        </motion.button>
      </div>
    </form>
  );
}

export default PlaceholdersAndVanishInput;
