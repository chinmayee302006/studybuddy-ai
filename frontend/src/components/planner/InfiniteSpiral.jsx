import React, { useRef, useState, useEffect, useCallback } from 'react';
import {
  CheckCircle2,
  Circle,
  Clock,
  BookOpen,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  Compass,
  RotateCcw,
  Play,
  Pause,
} from 'lucide-react';

const GRADIENT_PALETTES = {
  sage: {
    bg: 'linear-gradient(135deg, #2D3E2F 0%, #435A47 50%, #68856D 100%)',
    accent: '#91A685',
    subtle: 'rgba(145, 166, 133, 0.25)',
  },
  terracotta: {
    bg: 'linear-gradient(135deg, #4A281E 0%, #7A4232 50%, #B8674E 100%)',
    accent: '#D39A70',
    subtle: 'rgba(211, 154, 112, 0.25)',
  },
  gold: {
    bg: 'linear-gradient(135deg, #3D3117 0%, #6E5728 50%, #A8873E 100%)',
    accent: '#D9B56D',
    subtle: 'rgba(217, 181, 109, 0.25)',
  },
  emerald: {
    bg: 'linear-gradient(135deg, #18382B 0%, #255843 50%, #3C8768 100%)',
    accent: '#6EAB73',
    subtle: 'rgba(110, 171, 115, 0.25)',
  },
  violet: {
    bg: 'linear-gradient(135deg, #2C1F3D 0%, #4D356A 50%, #7652A1 100%)',
    accent: '#A78BFA',
    subtle: 'rgba(167, 139, 250, 0.25)',
  },
  cyan: {
    bg: 'linear-gradient(135deg, #173640 0%, #235868 50%, #39889E 100%)',
    accent: '#38BDF8',
    subtle: 'rgba(56, 189, 248, 0.25)',
  },
  amber: {
    bg: 'linear-gradient(135deg, #422D16 0%, #704C22 50%, #A87132 100%)',
    accent: '#F59E0B',
    subtle: 'rgba(245, 158, 11, 0.25)',
  },
  rose: {
    bg: 'linear-gradient(135deg, #421D28 0%, #6E3043 50%, #A34863 100%)',
    accent: '#FB7185',
    subtle: 'rgba(251, 113, 133, 0.25)',
  },
};

const CardGraphic = ({ theme = 'sage', stepNum = 1 }) => {
  const palette = GRADIENT_PALETTES[theme] || GRADIENT_PALETTES.sage;

  return (
    <svg
      className="infinite-spiral__image"
      viewBox="0 0 300 400"
      preserveAspectRatio="xMidYMid slice"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id={`grad-${stepNum}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={palette.accent} stopOpacity="0.45" />
          <stop offset="50%" stopColor={palette.subtle} stopOpacity="0.2" />
          <stop offset="100%" stopColor="#111613" stopOpacity="0.9" />
        </linearGradient>
        <radialGradient id={`glow-${stepNum}`} cx="60%" cy="30%" r="65%">
          <stop offset="0%" stopColor={palette.accent} stopOpacity="0.35" />
          <stop offset="100%" stopColor="transparent" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Base Dark/Atmospheric Background */}
      <rect width="300" height="400" fill="#141A16" />
      <rect width="300" height="400" fill={`url(#grad-${stepNum})`} />
      <circle cx="210" cy="110" r="140" fill={`url(#glow-${stepNum})`} />

      {/* Modern Academic / Helical Lines */}
      <g stroke={palette.accent} strokeWidth="1" strokeOpacity="0.22" fill="none">
        <circle cx="150" cy="200" r="60" strokeDasharray="3 3" />
        <circle cx="150" cy="200" r="105" strokeDasharray="4 6" />
        <circle cx="150" cy="200" r="150" strokeOpacity="0.12" />
        <path d="M -20,320 Q 150,180 320,340" strokeWidth="1.5" strokeOpacity="0.3" />
        <path d="M -20,270 Q 150,130 320,290" strokeWidth="1" strokeOpacity="0.18" />
      </g>

      {/* Watermark Step Number */}
      <text
        x="260"
        y="120"
        fill={palette.accent}
        fillOpacity="0.14"
        fontSize="120"
        fontWeight="900"
        fontFamily="var(--font-sans)"
        textAnchor="end"
      >
        {String(stepNum).padStart(2, '0')}
      </text>
    </svg>
  );
};

export const InfiniteSpiral = ({
  steps = [],
  activeStepIndex = 0,
  onSelectStep,
  onToggleComplete,
  onOpenTutor,
}) => {
  const containerRef = useRef(null);
  const [currentOffset, setCurrentOffset] = useState(activeStepIndex);
  const [targetOffset, setTargetOffset] = useState(activeStepIndex);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStartX, setDragStartX] = useState(0);
  const [dragStartOffset, setDragStartOffset] = useState(0);
  const [isAutoSpin, setIsAutoSpin] = useState(false);
  const animFrameRef = useRef(null);

  const totalSteps = steps.length;

  // Sync external activeStepIndex change
  useEffect(() => {
    setTargetOffset(activeStepIndex);
  }, [activeStepIndex]);

  // Spring physics loop for smooth 3D rotation
  useEffect(() => {
    const loop = () => {
      setCurrentOffset((prev) => {
        const diff = targetOffset - prev;
        if (Math.abs(diff) < 0.002) return targetOffset;
        return prev + diff * 0.12;
      });
      animFrameRef.current = requestAnimationFrame(loop);
    };
    animFrameRef.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animFrameRef.current);
  }, [targetOffset]);

  // Auto-spin interval
  useEffect(() => {
    if (!isAutoSpin || totalSteps <= 1) return;
    const interval = setInterval(() => {
      setTargetOffset((prev) => (Math.round(prev) + 1) % totalSteps);
    }, 3800);
    return () => clearInterval(interval);
  }, [isAutoSpin, totalSteps]);

  // Mouse wheel scroll to advance spiral
  const handleWheel = useCallback(
    (e) => {
      e.preventDefault();
      const delta = e.deltaY * 0.0035;
      setTargetOffset((prev) => {
        const next = prev + delta;
        return Math.max(0, Math.min(totalSteps - 1, next));
      });
    },
    [totalSteps]
  );

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    el.addEventListener('wheel', handleWheel, { passive: false });
    return () => el.removeEventListener('wheel', handleWheel);
  }, [handleWheel]);

  // Pointer Drag Handlers
  const handlePointerDown = (e) => {
    setIsDragging(true);
    setDragStartX(e.clientX || (e.touches && e.touches[0].clientX) || 0);
    setDragStartOffset(targetOffset);
  };

  const handlePointerMove = (e) => {
    if (!isDragging) return;
    const clientX = e.clientX || (e.touches && e.touches[0].clientX) || 0;
    const diff = dragStartX - clientX;
    const deltaOffset = diff / 220; // 220px drag = 1 step
    const next = Math.max(0, Math.min(totalSteps - 1, dragStartOffset + deltaOffset));
    setTargetOffset(next);
  };

  const handlePointerUp = () => {
    if (!isDragging) return;
    setIsDragging(false);
    // Snap to nearest integer step
    setTargetOffset((prev) => {
      const snapped = Math.round(prev);
      const bounded = Math.max(0, Math.min(totalSteps - 1, snapped));
      if (onSelectStep && bounded !== activeStepIndex) {
        onSelectStep(bounded);
      }
      return bounded;
    });
  };

  const goToStep = (index) => {
    const bounded = Math.max(0, Math.min(totalSteps - 1, index));
    setTargetOffset(bounded);
    if (onSelectStep) onSelectStep(bounded);
  };

  const handleNext = () => goToStep(Math.round(targetOffset) + 1);
  const handlePrev = () => goToStep(Math.round(targetOffset) - 1);
  const handleReset = () => goToStep(0);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault();
        handleNext();
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault();
        handlePrev();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [targetOffset, totalSteps]);

  if (totalSteps === 0) {
    return null;
  }

  const roundedActive = Math.max(0, Math.min(totalSteps - 1, Math.round(currentOffset)));

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        width: '100%',
        position: 'relative',
      }}
    >
      {/* 3D Infinite Spiral Viewport */}
      <div
        ref={containerRef}
        className="infinite-spiral"
        style={{ height: '480px', width: '100%', maxWidth: '1000px' }}
        onMouseDown={handlePointerDown}
        onMouseMove={handlePointerMove}
        onMouseUp={handlePointerUp}
        onTouchStart={handlePointerDown}
        onTouchMove={handlePointerMove}
        onTouchEnd={handlePointerUp}
        role="region"
        aria-label="3D Syllabus Infinite Spiral"
      >
        <div className="infinite-spiral__stage">
          {steps.map((step, idx) => {
            const delta = idx - currentOffset;
            const absDelta = Math.abs(delta);

            // Compute helical 3D spiral positioning
            const stepAngle = 0.58; // radians per step (~33 degrees)
            const theta = delta * stepAngle;
            const radius = 340; // horizontal radial depth

            // 3D coordinates
            const x = Math.sin(theta) * radius;
            const z = (Math.cos(theta) - 1) * radius * 0.9 - absDelta * 55;
            const y = delta * 46 - Math.sin(theta) * 22;

            const rotY = -(theta * 180) / Math.PI;
            const rotZ = -delta * 2.2;
            const rotX = delta * 1.5;

            // Optical properties
            const opacity = Math.max(0.12, 1 - absDelta * 0.22);
            const scale = Math.max(0.72, 1 - absDelta * 0.08);
            const blur = Math.min(6, absDelta * 1.6);
            const zIndex = Math.round(1000 + z);
            const isActive = absDelta < 0.45;
            const isCompleted = step.status === 'completed';

            return (
              <div
                key={step.step || idx}
                className={`infinite-spiral__item ${isActive ? 'is-active' : ''} ${
                  isCompleted ? 'is-completed' : ''
                }`}
                style={{
                  transform: `translate(-50%, -50%) translate3d(${x.toFixed(1)}px, ${y.toFixed(
                    1
                  )}px, ${z.toFixed(1)}px) rotateY(${rotY.toFixed(1)}deg) rotateZ(${rotZ.toFixed(
                    1
                  )}deg) rotateX(${rotX.toFixed(1)}deg) scale(${scale.toFixed(2)})`,
                  opacity: opacity,
                  filter: blur > 0.4 ? `blur(${blur.toFixed(1)}px)` : 'none',
                  zIndex: zIndex,
                  cursor: isActive ? 'default' : 'pointer',
                  pointerEvents: absDelta > 2.5 ? 'none' : 'auto',
                }}
                onClick={(e) => {
                  e.stopPropagation();
                  if (!isActive) {
                    goToStep(idx);
                  }
                }}
              >
                {/* 1. Procedural Vector Backdrop Graphic */}
                <CardGraphic theme={step.gradient_theme || 'sage'} stepNum={step.step} />

                {/* 2. Glassmorphic Content Layer */}
                <div className="infinite-spiral__content">
                  {/* Top Bar: Step Pill & Completion Status */}
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      width: '100%',
                    }}
                  >
                    <div className="infinite-spiral__badge">
                      <Compass size={12} color="var(--primary)" />
                      <span>{step.day_label || `Step ${step.step}`}</span>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (onToggleComplete) {
                          onToggleComplete(step.step, !isCompleted);
                        }
                      }}
                      title={isCompleted ? 'Mark as incomplete' : 'Mark as completed'}
                      style={{
                        background: 'transparent',
                        border: 'none',
                        cursor: 'pointer',
                        padding: '4px',
                        display: 'flex',
                        alignItems: 'center',
                        color: isCompleted ? 'var(--success)' : 'rgba(255, 255, 255, 0.6)',
                        transition: 'transform var(--motion-fast)',
                      }}
                    >
                      {isCompleted ? (
                        <CheckCircle2 size={22} fill="var(--success)" color="#FFFFFF" />
                      ) : (
                        <Circle size={20} />
                      )}
                    </button>
                  </div>

                  {/* Middle: Step Title & Reading Metrics */}
                  <div style={{ marginTop: 'auto', marginBottom: 'auto' }}>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        marginBottom: '8px',
                        flexWrap: 'wrap',
                      }}
                    >
                      <span
                        style={{
                          fontSize: '11px',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px',
                          padding: '2px 8px',
                          borderRadius: '6px',
                          background: 'rgba(255, 255, 255, 0.12)',
                          color: '#FFFFFF',
                          fontWeight: 600,
                        }}
                      >
                        <BookOpen size={11} />
                        Pages {step.page_start}–{step.page_end}
                      </span>
                      <span
                        style={{
                          fontSize: '11px',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px',
                          padding: '2px 8px',
                          borderRadius: '6px',
                          background: 'rgba(255, 255, 255, 0.12)',
                          color: '#FFFFFF',
                          fontWeight: 600,
                        }}
                      >
                        <Clock size={11} />
                        {step.duration_minutes || 45}m
                      </span>
                    </div>

                    <h3
                      style={{
                        fontSize: '15.5px',
                        fontWeight: 700,
                        lineHeight: 1.3,
                        marginBottom: '6px',
                        color: '#FFFFFF',
                        textShadow: '0 2px 8px rgba(0, 0, 0, 0.45)',
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                      }}
                    >
                      {step.title}
                    </h3>

                    <p
                      style={{
                        fontSize: '12px',
                        color: 'rgba(255, 255, 255, 0.82)',
                        lineHeight: 1.4,
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                        marginBottom: '10px',
                      }}
                    >
                      {step.summary}
                    </p>

                    {/* Key concept pills */}
                    {step.key_concepts && step.key_concepts.length > 0 && (
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                        {step.key_concepts.slice(0, 2).map((kc, kIdx) => (
                          <span
                            key={kIdx}
                            style={{
                              fontSize: '10px',
                              padding: '2px 6px',
                              borderRadius: '4px',
                              background: 'rgba(0, 0, 0, 0.28)',
                              color: 'rgba(255, 255, 255, 0.9)',
                              border: '1px solid rgba(255, 255, 255, 0.1)',
                              maxWidth: '120px',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap',
                            }}
                          >
                            {kc}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Bottom Action: Study with Tutor */}
                  <div style={{ marginTop: 'auto', paddingTop: '10px' }}>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (onOpenTutor) onOpenTutor(step);
                      }}
                      className="btn-primary"
                      style={{
                        width: '100%',
                        padding: '8px 12px',
                        fontSize: '12px',
                        fontWeight: 600,
                        borderRadius: '10px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '6px',
                        background: isCompleted ? 'rgba(255, 255, 255, 0.18)' : 'var(--primary)',
                        border: 'none',
                        color: '#FFFFFF',
                        boxShadow: '0 4px 14px rgba(0, 0, 0, 0.25)',
                      }}
                    >
                      <Sparkles size={13} />
                      <span>{isCompleted ? 'Review with AI Tutor' : 'Study with AI Tutor'}</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Floating Control Bar for Spiral Navigation */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          width: '100%',
          maxWidth: '560px',
          marginTop: '12px',
          padding: '8px 16px',
          borderRadius: '16px',
          background: 'var(--surface)',
          border: '1px solid var(--border)',
          boxShadow: 'var(--card-shadow)',
          gap: '12px',
          flexWrap: 'wrap',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <button
            type="button"
            onClick={handlePrev}
            disabled={roundedActive <= 0}
            className="btn-ghost"
            style={{
              padding: '6px 10px',
              borderRadius: '8px',
              fontSize: '12.5px',
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              opacity: roundedActive <= 0 ? 0.4 : 1,
            }}
            aria-label="Previous step"
          >
            <ChevronLeft size={16} />
            <span>Prev</span>
          </button>

          <button
            type="button"
            onClick={handleNext}
            disabled={roundedActive >= totalSteps - 1}
            className="btn-ghost"
            style={{
              padding: '6px 10px',
              borderRadius: '8px',
              fontSize: '12.5px',
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              opacity: roundedActive >= totalSteps - 1 ? 0.4 : 1,
            }}
            aria-label="Next step"
          >
            <span>Next</span>
            <ChevronRight size={16} />
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="btn-ghost"
            style={{ padding: '6px 8px', borderRadius: '8px' }}
            title="Reset to Step 1"
            aria-label="Reset to Step 1"
          >
            <RotateCcw size={14} />
          </button>

          <button
            type="button"
            onClick={() => setIsAutoSpin((prev) => !prev)}
            className="btn-ghost"
            style={{
              padding: '6px 8px',
              borderRadius: '8px',
              color: isAutoSpin ? 'var(--primary)' : 'inherit',
            }}
            title={isAutoSpin ? 'Pause auto-spin' : 'Auto-spin spiral'}
            aria-label={isAutoSpin ? 'Pause auto-spin' : 'Auto-spin spiral'}
          >
            {isAutoSpin ? <Pause size={14} /> : <Play size={14} />}
          </button>
        </div>

        {/* Step Indicator Pills */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '5px', overflowX: 'auto' }}>
          {steps.map((st, idx) => {
            const isCurr = idx === roundedActive;
            const isDone = st.status === 'completed';
            return (
              <button
                key={idx}
                type="button"
                onClick={() => goToStep(idx)}
                style={{
                  width: isCurr ? '24px' : '10px',
                  height: '10px',
                  borderRadius: '5px',
                  border: 'none',
                  cursor: 'pointer',
                  padding: 0,
                  transition: 'all 0.25s ease',
                  background: isDone
                    ? 'var(--success)'
                    : isCurr
                    ? 'var(--primary)'
                    : 'var(--border)',
                }}
                title={`Step ${idx + 1}: ${st.title}`}
                aria-label={`Jump to step ${idx + 1}`}
              />
            );
          })}
        </div>

        <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)' }}>
          {roundedActive + 1} / {totalSteps}
        </span>
      </div>
    </div>
  );
};

export default InfiniteSpiral;
