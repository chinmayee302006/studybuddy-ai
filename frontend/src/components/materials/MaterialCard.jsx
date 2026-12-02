import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import {
  FileText,
  CheckCircle2,
  Clock,
  Trash2,
  Bot,
  AlertTriangle,
  Compass,
  Zap,
  Scissors
} from 'lucide-react';

const STRIP_COUNT = 10;

const MaterialCard = ({
  material,
  onOpenTutor,
  onOpenPlanner,
  onOpenQuiz,
  onSelectMaterial,
  onDelete,
  isSelected
}) => {
  const [isShredding, setIsShredding] = useState(false);
  const [isHoveredTrash, setIsHoveredTrash] = useState(false);
  const cardRef = useRef(null);

  const getStatusBadge = () => {
    switch (material.status) {
      case 'completed':
        return (
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
              fontSize: '11px',
              fontWeight: 600,
              padding: '2px 8px',
              borderRadius: '6px',
              background: 'var(--primary-light)',
              color: 'var(--primary)',
              border: '1px solid var(--primary)',
            }}
          >
            <CheckCircle2 size={11} />
            Processed
          </span>
        );
      case 'processing':
        return (
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
              fontSize: '11px',
              fontWeight: 600,
              padding: '2px 8px',
              borderRadius: '6px',
              background: 'var(--highlight-light)',
              color: 'var(--highlight)',
              border: '1px solid var(--highlight)',
            }}
          >
            <Clock size={11} />
            Indexing
          </span>
        );
      default:
        return (
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
              fontSize: '11px',
              fontWeight: 600,
              padding: '2px 8px',
              borderRadius: '6px',
              background: 'rgba(186, 67, 55, 0.12)',
              color: 'var(--error)',
              border: '1px solid var(--error)',
            }}
          >
            <AlertTriangle size={11} />
            Failed
          </span>
        );
    }
  };

  const handleShred = (e) => {
    e.stopPropagation();
    if (isShredding) return;

    setIsShredding(true);

    // Trigger paper shred confetti burst
    if (cardRef.current) {
      const rect = cardRef.current.getBoundingClientRect();
      confetti({
        particleCount: 26,
        spread: 60,
        startVelocity: 14,
        gravity: 1.5,
        ticks: 80,
        origin: {
          x: (rect.left + rect.width / 2) / window.innerWidth,
          y: (rect.top + rect.height * 0.7) / window.innerHeight,
        },
        colors: ['#BA4337', '#E5685B', '#DDD9CE', '#EEEAE0', '#FFFDF8', '#C88A5A'],
        shapes: ['square'],
        scalar: 0.65,
      });
    }

    // Call onDelete once shredding animation finishes
    setTimeout(() => {
      if (onDelete) {
        onDelete(material.id);
      }
    }, 820);
  };

  const renderCardContent = (isClone = false) => (
    <>
      <div>
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            marginBottom: '12px',
          }}
        >
          <div
            style={{
              width: '36px',
              height: '36px',
              borderRadius: '8px',
              background: 'var(--surface-secondary)',
              border: '1px solid var(--border)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--primary)',
            }}
          >
            <FileText size={18} />
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            {getStatusBadge()}
            {!isClone && onDelete && (
              <motion.button
                type="button"
                whileHover={{ scale: 1.15, rotate: -6 }}
                whileTap={{ scale: 0.9 }}
                onMouseEnter={() => setIsHoveredTrash(true)}
                onMouseLeave={() => setIsHoveredTrash(false)}
                onClick={handleShred}
                className="btn-ghost"
                style={{
                  padding: '5px 7px',
                  borderRadius: '6px',
                  color: isHoveredTrash ? 'var(--error)' : 'var(--text-muted)',
                  background: isHoveredTrash ? 'rgba(186, 67, 55, 0.12)' : 'transparent',
                  transition: 'background var(--motion-fast), color var(--motion-fast)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                  cursor: 'pointer',
                }}
                title="Shred & delete document"
              >
                {isHoveredTrash ? <Scissors size={14} /> : <Trash2 size={14} />}
              </motion.button>
            )}
          </div>
        </div>

        <h4
          style={{
            fontSize: '14.5px',
            fontWeight: 600,
            color: 'var(--text-primary)',
            marginBottom: '6px',
            lineHeight: 1.35,
          }}
        >
          {material.title}
        </h4>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            fontSize: '12px',
            color: 'var(--text-muted)',
            marginBottom: '16px',
          }}
        >
          <span>{material.total_pages || 1} pages</span>
          <span>•</span>
          <span>{material.topic_count || 0} topics extracted</span>
        </div>
      </div>

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          paddingTop: '12px',
          borderTop: '1px solid var(--border)',
        }}
      >
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            if (!isClone && onOpenTutor) onOpenTutor(material);
          }}
          className="btn-primary"
          style={{
            flex: 1,
            padding: '6px 12px',
            fontSize: '12.5px',
          }}
        >
          <Bot size={14} />
          <span>Ask AI Tutor</span>
        </button>

        {onOpenPlanner && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              if (!isClone && onOpenPlanner) onOpenPlanner(material);
            }}
            className="btn-secondary"
            style={{
              padding: '6px 10px',
              fontSize: '12px',
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
            }}
            title="View or generate syllabus completion plan"
          >
            <Compass size={13} />
            <span>Plan</span>
          </button>
        )}

        {onOpenQuiz && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              if (!isClone && onOpenQuiz) onOpenQuiz(material);
            }}
            className="btn-secondary"
            style={{
              padding: '6px 10px',
              fontSize: '12px',
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              borderColor: 'var(--accent)',
              color: 'var(--accent)',
            }}
            title="Launch Dino Run Quiz on this material"
          >
            <Zap size={13} />
            <span>Quiz</span>
          </button>
        )}
      </div>
    </>
  );

  return (
    <motion.div
      ref={cardRef}
      layout
      initial={{ opacity: 1, scale: 1 }}
      animate={
        isShredding
          ? {
              scale: 0.96,
              transition: { duration: 0.2 },
            }
          : { opacity: 1, scale: 1 }
      }
      exit={{ opacity: 0, scale: 0.8, transition: { duration: 0.25 } }}
      style={{
        position: 'relative',
        height: '100%',
        perspective: '1200px',
      }}
    >
      {/* Real Card Body */}
      <div
        className="workspace-card workspace-card-interactive"
        onClick={() => !isShredding && onSelectMaterial && onSelectMaterial(material)}
        style={{
          padding: '18px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          height: '100%',
          borderColor: isSelected ? 'var(--primary)' : 'var(--border)',
          background: isSelected ? 'var(--surface-secondary)' : 'var(--surface)',
          cursor: isShredding ? 'default' : 'pointer',
          opacity: isShredding ? 0 : 1,
          pointerEvents: isShredding ? 'none' : 'auto',
          transition: 'opacity 120ms ease',
        }}
      >
        {renderCardContent(false)}
      </div>

      {/* Shredder Animation Effect */}
      <AnimatePresence>
        {isShredding && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              pointerEvents: 'none',
              overflow: 'visible',
              zIndex: 35,
            }}
          >
            {/* Shredder Top Slot Machine */}
            <motion.div
              initial={{ opacity: 0, y: -10, scaleX: 0.9 }}
              animate={{ opacity: 1, y: 0, scaleX: 1 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              style={{
                position: 'absolute',
                top: '-10px',
                left: '-2%',
                width: '104%',
                height: '16px',
                background: 'linear-gradient(180deg, #2A3029 0%, #151A15 100%)',
                borderRadius: '6px',
                border: '1px solid var(--border-hover)',
                boxShadow: '0 6px 18px rgba(0,0,0,0.45)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: 50,
              }}
            >
              <motion.div
                animate={{ opacity: [0.6, 1, 0.6] }}
                transition={{ duration: 0.35, repeat: Infinity }}
                style={{
                  width: '92%',
                  height: '3px',
                  background: 'linear-gradient(90deg, #BA4337 0%, #E5685B 50%, #BA4337 100%)',
                  boxShadow: '0 0 10px #BA4337',
                  borderRadius: '2px',
                }}
              />
              <span
                style={{
                  position: 'absolute',
                  right: '8px',
                  top: '-14px',
                  fontSize: '9px',
                  fontWeight: 700,
                  color: 'var(--error)',
                  letterSpacing: '0.08em',
                  textTransform: 'uppercase',
                }}
              >
                SHREDDING...
              </span>
            </motion.div>

            {/* Sliced Vertical Paper Strips */}
            {Array.from({ length: STRIP_COUNT }).map((_, i) => (
              <motion.div
                key={i}
                initial={{ y: 0, rotateZ: 0, rotateY: 0, opacity: 1 }}
                animate={{
                  y: [0, 25 + (i % 3) * 16, 170 + (i % 4) * 25],
                  x: [(i - STRIP_COUNT / 2) * 1.5, (i - STRIP_COUNT / 2) * 7],
                  rotateZ: [0, (i % 2 === 0 ? 1 : -1) * (i * 1.2), (i % 2 === 0 ? 1 : -1) * (14 + i * 2.5)],
                  rotateY: [0, (i % 2 === 0 ? 20 : -20)],
                  scaleY: [1, 1.06, 0.7],
                  opacity: [1, 1, 0.9, 0],
                }}
                transition={{
                  duration: 0.72,
                  delay: 0.06 + i * 0.038,
                  ease: [0.38, 0, 0.22, 1],
                }}
                style={{
                  position: 'absolute',
                  top: 0,
                  left: `${(i / STRIP_COUNT) * 100}%`,
                  width: `${100 / STRIP_COUNT}%`,
                  height: '100%',
                  overflow: 'hidden',
                  zIndex: 40,
                  borderLeft: i > 0 ? '1px dashed rgba(186, 67, 55, 0.25)' : 'none',
                  borderRight: i < STRIP_COUNT - 1 ? '1px solid rgba(0, 0, 0, 0.06)' : 'none',
                  filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.18))',
                  clipPath: 'polygon(0% 0%, 100% 0%, 100% calc(100% - 5px), 75% 100%, 50% calc(100% - 4px), 25% 100%, 0% calc(100% - 5px))',
                }}
              >
                {/* Cloned Card Content aligned to strip offset */}
                <div
                  className="workspace-card"
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: `-${i * 100}%`,
                    width: `${STRIP_COUNT * 100}%`,
                    height: '100%',
                    padding: '18px',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    background: isSelected ? 'var(--surface-secondary)' : 'var(--surface)',
                    borderColor: 'var(--border)',
                  }}
                >
                  {renderCardContent(true)}
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default MaterialCard;
