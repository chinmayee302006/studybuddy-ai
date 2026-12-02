import React, { useRef, useState } from 'react';
import { motion, useMotionValue, useSpring, useTransform, AnimatePresence } from 'framer-motion';

function DockItem({ item, mouseY, isSelected, onClick }) {
  const ref = useRef(null);
  const [hovered, setHovered] = useState(false);

  const distance = useTransform(mouseY, (val) => {
    const bounds = ref.current?.getBoundingClientRect() ?? { y: 0, height: 0 };
    return val - bounds.y - bounds.height / 2;
  });

  // Aceternity spring physics: scale size smoothly between 42px and 58px based on distance from cursor
  const sizeTransform = useTransform(distance, [-130, 0, 130], [42, 58, 42]);
  const size = useSpring(sizeTransform, { mass: 0.1, stiffness: 170, damping: 14 });

  const iconScaleTransform = useTransform(distance, [-130, 0, 130], [18, 26, 18]);
  const iconScale = useSpring(iconScaleTransform, { mass: 0.1, stiffness: 170, damping: 14 });

  const Icon = item.icon;

  return (
    <div style={{ position: 'relative' }}>
      <motion.button
        ref={ref}
        style={{
          width: size,
          height: size,
          borderRadius: '50%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          border: isSelected ? '1px solid var(--primary)' : '1px solid var(--border)',
          background: isSelected ? 'var(--primary-light)' : 'var(--surface-secondary)',
          color: isSelected ? 'var(--primary)' : 'var(--text-secondary)',
          cursor: 'pointer',
          padding: 0,
          boxShadow: isSelected ? '0 2px 8px rgba(95, 113, 86, 0.25)' : 'none',
          position: 'relative',
        }}
        onClick={onClick}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        aria-label={item.label}
      >
        <motion.div
          style={{
            width: iconScale,
            height: iconScale,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Icon size="100%" color={isSelected ? 'var(--primary)' : 'currentColor'} />
        </motion.div>

        {/* Small badge dot if preview */}
        {item.badge && (
          <span
            style={{
              position: 'absolute',
              top: '2px',
              right: '2px',
              width: '6px',
              height: '6px',
              borderRadius: '50%',
              background: 'var(--accent)',
            }}
          />
        )}
      </motion.button>

      {/* Floating tooltip label (Aceternity style) */}
      <AnimatePresence>
        {hovered && (
          <motion.div
            initial={{ opacity: 0, x: 8, scale: 0.92 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 4, scale: 0.92 }}
            transition={{ duration: 0.14, ease: 'easeOut' }}
            style={{
              position: 'absolute',
              left: 'calc(100% + 12px)',
              top: '50%',
              transform: 'translateY(-50%)',
              zIndex: 100,
              padding: '6px 12px',
              borderRadius: '8px',
              background: 'var(--surface-elevated)',
              border: '1px solid var(--border)',
              boxShadow: 'var(--card-shadow-hover)',
              color: 'var(--text-primary)',
              fontSize: '12px',
              fontWeight: 600,
              whiteSpace: 'nowrap',
              pointerEvents: 'none',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            <span>{item.label}</span>
            {item.badge && (
              <span
                style={{
                  fontSize: '9.5px',
                  padding: '1px 5px',
                  borderRadius: '4px',
                  background: 'var(--accent-light)',
                  color: 'var(--accent)',
                  fontWeight: 700,
                }}
              >
                {item.badge}
              </span>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export const FloatingDock = ({ items, activeId, onItemClick, className = '', style = {} }) => {
  const mouseY = useMotionValue(Infinity);

  return (
    <motion.div
      onMouseMove={(e) => mouseY.set(e.clientY)}
      onMouseLeave={() => mouseY.set(Infinity)}
      className={className}
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '12px',
        padding: '12px 6px',
        borderRadius: '24px',
        background: 'var(--surface)',
        border: '1px solid var(--border)',
        boxShadow: 'var(--card-shadow)',
        ...style,
      }}
    >
      {items.map((item) => (
        <DockItem
          key={item.id}
          item={item}
          mouseY={mouseY}
          isSelected={activeId === item.id || (item.badge && activeId === 'coming_soon_' + item.id)}
          onClick={() => onItemClick(item.id, !!item.badge)}
        />
      ))}
    </motion.div>
  );
};

export default FloatingDock;
