import React, { useEffect, useRef, useCallback } from 'react';
import { motion } from 'framer-motion';

/**
 * CircularCarousel: High-performance 3D Cylindrical Carousel.
 * Enhancements:
 * - Keeps continuously rotating on hover (only pauses on active drag/interaction)
 * - Tighter card spacing (closer cards)
 * - Gentle floating vertical bobbing effect
 * - Soft ambient floor shadows beneath the floating cylinder and each card
 */
export const CircularCarousel = ({
  items = [],
  preset = 'cylinder',
  intro = 'rise',
  cardWidth = 220,
  aspectRatio = 1,
  speed = 14,
  captions = false,
  gap = 14,
  tilt = -6,
  curve = 0.85,
  perspective = 2500,
  autoplay = 'drift',
  interval = 3,
  direction = 'left',
  momentum = 0.6,
  snap = true,
  pauseOnHover = false,
  focusOnClick = true,
  draggable = true,
  parallax = 0.3,
  stretch = 0.5,
  fadeColor = '#000000',
  depthFade = 0.55,
  innerShade = 0.6,
  cornerRadius = 14,
  onSelect,
  className = '',
  style = {},
}) => {
  const containerRef = useRef(null);
  const cylinderRef = useRef(null);
  const shadowRef = useRef(null);
  const cardRefs = useRef([]);
  const animFrameRef = useRef(null);

  // Mutable Physics State
  const currentRotation = useRef(0);
  const targetRotation = useRef(0);
  const dragVelocity = useRef(0);
  const isDragging = useRef(false);
  const startX = useRef(0);
  const startAngle = useRef(0);
  const lastX = useRef(0);
  const hasMoved = useRef(false);
  const floatTime = useRef(0);

  const total = items.length || 1;
  const angleStep = 360 / Math.max(total, 3);
  const cardHeight = cardWidth / (aspectRatio || 1);

  // Tighter radius calculation so cards sit closer together
  const radius = Math.max(
    ((cardWidth + gap) / (2 * Math.tan(Math.PI / Math.max(total, 3)))) * curve,
    cardWidth * 1.05
  );

  // Helper to find index closest to front
  const getClosestIndex = useCallback(
    (rot) => {
      const normalized = (360 - (rot % 360) + 360) % 360;
      let closest = 0;
      let minDist = 9999;
      for (let i = 0; i < total; i++) {
        const itemAngle = (i * angleStep) % 360;
        let diff = Math.abs(normalized - itemAngle);
        if (diff > 180) diff = 360 - diff;
        if (diff < minDist) {
          minDist = diff;
          closest = i;
        }
      }
      return closest;
    },
    [total, angleStep]
  );

  // High-performance direct GPU render loop
  useEffect(() => {
    let lastTime = performance.now();

    const loop = (time) => {
      const dt = Math.min((time - lastTime) / 1000, 0.1);
      lastTime = time;

      // 1. Continuous Autoplay Drift (Keeps rotating even on hover; only pauses when dragging)
      if (!isDragging.current) {
        if (autoplay === 'drift') {
          const dirMult = direction === 'left' ? -1 : 1;
          const driftStep = speed * 1.35 * dirMult * dt;
          targetRotation.current += driftStep;
        }
      }

      // 2. Drag Momentum & Friction
      if (!isDragging.current && Math.abs(dragVelocity.current) > 0.01) {
        targetRotation.current += dragVelocity.current;
        dragVelocity.current *= Math.pow(momentum, dt * 10);
      }

      // 3. Smooth Lerp Interpolation
      const lerpFactor = isDragging.current ? 0.35 : 0.08;
      currentRotation.current += (targetRotation.current - currentRotation.current) * lerpFactor;

      // 4. Subtle Floating Bobbing Motion
      floatTime.current += dt * 1.6;
      const floatY = Math.sin(floatTime.current) * 7;

      // 5. Direct GPU Transform on Cylinder
      if (cylinderRef.current) {
        cylinderRef.current.style.transform = `translateY(${floatY}px) rotateX(${tilt}deg) rotateY(${currentRotation.current}deg)`;
      }

      // 6. Scale and breathe ambient floor shadow with floating
      if (shadowRef.current) {
        const shadowScale = 1 - (floatY / 7) * 0.08;
        const shadowOpacity = 0.55 - (floatY / 7) * 0.12;
        shadowRef.current.style.transform = `translateX(-50%) scale(${shadowScale})`;
        shadowRef.current.style.opacity = `${shadowOpacity}`;
      }

      // 7. Update Card Depth / Shading directly on DOM
      const cards = cardRefs.current;
      const angle = currentRotation.current;

      for (let i = 0; i < cards.length; i++) {
        const card = cards[i];
        if (!card) continue;

        const itemAngle = i * angleStep;
        const relAngle = ((itemAngle + angle) % 360 + 360) % 360;
        const rad = (relAngle * Math.PI) / 180;
        const cosVal = Math.cos(rad);
        const depthProgress = (cosVal + 1) / 2; // 1 (front) to 0 (back)

        const opacity = Math.max(0.22, Math.pow(depthProgress, depthFade));
        const brightness = 0.4 + 0.6 * Math.pow(depthProgress, innerShade);
        const isFront = Math.abs(relAngle) < angleStep / 2 || Math.abs(relAngle - 360) < angleStep / 2;

        card.style.opacity = opacity;
        card.style.filter = `brightness(${brightness}) ${!isFront ? 'blur(0.4px)' : 'none'}`;
        card.style.borderColor = isFront ? '#16cca8' : 'rgba(255, 255, 255, 0.14)';
        card.style.boxShadow = isFront
          ? '0 28px 56px -14px rgba(0,0,0,0.65), 0 0 30px rgba(22, 204, 168, 0.35)'
          : '0 12px 28px rgba(0,0,0,0.35)';

        const frontPill = card.querySelector('.front-indicator');
        if (frontPill) {
          frontPill.style.opacity = isFront ? '1' : '0';
        }
      }

      animFrameRef.current = requestAnimationFrame(loop);
    };

    animFrameRef.current = requestAnimationFrame(loop);

    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [autoplay, speed, direction, momentum, tilt, angleStep, depthFade, innerShade]);

  // Pointer Down (Drag Start)
  const handlePointerDown = (e) => {
    if (!draggable) return;
    isDragging.current = true;
    hasMoved.current = false;
    startX.current = e.clientX || (e.touches && e.touches[0].clientX) || 0;
    lastX.current = startX.current;
    startAngle.current = targetRotation.current;
    dragVelocity.current = 0;

    if (e.target.setPointerCapture && e.pointerId) {
      try {
        e.target.setPointerCapture(e.pointerId);
      } catch (_) {}
    }
  };

  // Pointer Move (Dragging)
  const handlePointerMove = (e) => {
    if (!isDragging.current || !draggable) return;
    const clientX = e.clientX || (e.touches && e.touches[0].clientX) || 0;
    const deltaX = clientX - startX.current;
    const stepDelta = clientX - lastX.current;
    lastX.current = clientX;

    if (Math.abs(deltaX) > 4) {
      hasMoved.current = true;
    }

    const degPerPixel = 360 / (cardWidth * 4.2);
    targetRotation.current = startAngle.current + deltaX * degPerPixel;
    dragVelocity.current = stepDelta * degPerPixel * 0.75;
  };

  // Pointer Up (Release Drag)
  const handlePointerUp = () => {
    if (!isDragging.current) return;
    isDragging.current = false;

    if (snap && Math.abs(dragVelocity.current) < 0.8) {
      const closestIdx = getClosestIndex(targetRotation.current);
      const targetDeg = -(closestIdx * angleStep);
      let diff = (targetDeg - (targetRotation.current % 360)) % 360;
      if (diff > 180) diff -= 360;
      if (diff < -180) diff += 360;
      targetRotation.current += diff;
    }
  };

  // Card Click Handler
  const handleCardClick = (idx, e) => {
    e.stopPropagation();
    if (hasMoved.current) return;

    if (focusOnClick) {
      const targetDeg = -(idx * angleStep);
      let diff = (targetDeg - (targetRotation.current % 360)) % 360;
      if (diff > 180) diff -= 360;
      if (diff < -180) diff += 360;
      targetRotation.current += diff;
    }

    if (onSelect) {
      onSelect(items[idx], idx);
    }
  };

  return (
    <div
      ref={containerRef}
      className={`circular-carousel-wrapper ${className}`}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        perspective: `${perspective}px`,
        perspectiveOrigin: '50% 50%',
        overflow: 'hidden',
        userSelect: 'none',
        cursor: draggable ? (isDragging.current ? 'grabbing' : 'grab') : 'default',
        touchAction: 'pan-y',
        ...style,
      }}
    >
      {/* Soft Ambient Floating Shadow on the floor beneath the entire 3D cylinder */}
      <div
        ref={shadowRef}
        style={{
          position: 'absolute',
          bottom: '32px',
          left: '50%',
          width: `${Math.min(radius * 1.8 + cardWidth, 680)}px`,
          height: '60px',
          background: 'radial-gradient(ellipse at center, rgba(0, 0, 0, 0.7) 0%, rgba(22, 204, 168, 0.12) 40%, transparent 75%)',
          borderRadius: '50%',
          filter: 'blur(18px)',
          pointerEvents: 'none',
          zIndex: 1,
          transition: 'transform 0.1s ease-out, opacity 0.1s ease-out',
        }}
      />

      {/* 3D Cylindrical Rig with Floating Bobbing */}
      <motion.div
        ref={cylinderRef}
        initial={intro === 'rise' ? { y: 90, opacity: 0 } : false}
        animate={intro === 'rise' ? { y: 0, opacity: 1 } : false}
        transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
        style={{
          position: 'relative',
          width: `${cardWidth}px`,
          height: `${cardHeight}px`,
          transformStyle: 'preserve-3d',
          willChange: 'transform',
          zIndex: 2,
        }}
      >
        {items.map((item, idx) => {
          const itemAngle = idx * angleStep;

          return (
            <div
              key={idx}
              ref={(el) => (cardRefs.current[idx] = el)}
              onClick={(e) => handleCardClick(idx, e)}
              className="carousel-card"
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: `${cardWidth}px`,
                height: `${cardHeight}px`,
                borderRadius: `${cornerRadius}px`,
                transformStyle: 'preserve-3d',
                transform: `rotateY(${itemAngle}deg) translateZ(${radius}px)`,
                backfaceVisibility: 'visible',
                cursor: 'pointer',
                background: 'var(--surface-elevated, #1A221C)',
                border: '1px solid rgba(255,255,255,0.12)',
                overflow: 'visible',
                willChange: 'opacity, filter, transform',
                transition: 'border-color 0.2s ease, box-shadow 0.2s ease',
              }}
            >
              {/* Individual Card Floating Underside Shadow */}
              <div
                style={{
                  position: 'absolute',
                  bottom: '-24px',
                  left: '12%',
                  width: '76%',
                  height: '18px',
                  background: 'radial-gradient(ellipse at center, rgba(0, 0, 0, 0.65) 0%, transparent 75%)',
                  borderRadius: '50%',
                  filter: 'blur(7px)',
                  pointerEvents: 'none',
                  zIndex: -1,
                }}
              />

              {/* Inner Card Shell */}
              <div
                style={{
                  position: 'relative',
                  width: '100%',
                  height: '100%',
                  borderRadius: `${cornerRadius}px`,
                  overflow: 'hidden',
                }}
              >
                {/* Optional Image */}
                {item.src && (
                  <img
                    src={item.src}
                    alt={item.alt || item.title || 'Deck'}
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                      display: 'block',
                      pointerEvents: 'none',
                    }}
                    onError={(e) => {
                      e.target.style.display = 'none';
                    }}
                  />
                )}

                {/* Decorative Gradient Overlay */}
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    background: item.gradient || 'linear-gradient(135deg, #1C261F 0%, #2A382E 50%, #16cca8 100%)',
                    opacity: item.src ? 0.35 : 1,
                    zIndex: 1,
                  }}
                />

                {/* Deck Info Content */}
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    zIndex: 2,
                    padding: '16px',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    background: 'linear-gradient(180deg, rgba(0,0,0,0.15) 0%, rgba(0,0,0,0.85) 100%)',
                    color: '#FFFFFF',
                    pointerEvents: 'none',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span
                      style={{
                        fontSize: '10px',
                        fontWeight: 700,
                        textTransform: 'uppercase',
                        letterSpacing: '0.06em',
                        padding: '2px 8px',
                        borderRadius: '4px',
                        background: 'rgba(22, 204, 168, 0.25)',
                        color: '#16cca8',
                        backdropFilter: 'blur(6px)',
                      }}
                    >
                      {item.subtitle || 'Deck'}
                    </span>

                    {item.badge && (
                      <span
                        style={{
                          fontSize: '10.5px',
                          fontWeight: 700,
                          background: 'rgba(255,255,255,0.2)',
                          padding: '2px 6px',
                          borderRadius: '4px',
                        }}
                      >
                        {item.badge}
                      </span>
                    )}
                  </div>

                  <div>
                    <h3
                      style={{
                        fontSize: '15.5px',
                        fontWeight: 700,
                        margin: '0 0 4px 0',
                        lineHeight: 1.25,
                        textShadow: '0 2px 4px rgba(0,0,0,0.6)',
                      }}
                    >
                      {item.title}
                    </h3>
                    {item.description && (
                      <p
                        style={{
                          fontSize: '11px',
                          color: 'rgba(255,255,255,0.8)',
                          margin: 0,
                          lineHeight: 1.35,
                          display: '-webkit-box',
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: 'vertical',
                          overflow: 'hidden',
                        }}
                      >
                        {item.description}
                      </p>
                    )}
                    {captions && item.alt && (
                      <span style={{ fontSize: '10px', color: 'rgba(255,255,255,0.6)', marginTop: '4px', display: 'block' }}>
                        {item.alt}
                      </span>
                    )}
                  </div>
                </div>

                {/* Glowing Front Indicator Dot */}
                <div
                  className="front-indicator"
                  style={{
                    position: 'absolute',
                    top: '10px',
                    right: '10px',
                    width: '8px',
                    height: '8px',
                    borderRadius: '50%',
                    background: '#16cca8',
                    boxShadow: '0 0 10px #16cca8',
                    zIndex: 5,
                    opacity: 0,
                    transition: 'opacity 0.2s ease',
                    pointerEvents: 'none',
                  }}
                />
              </div>
            </div>
          );
        })}
      </motion.div>
    </div>
  );
};

export default CircularCarousel;
