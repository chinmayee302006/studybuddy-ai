import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import StudyBuddyLogo from '../components/common/StudyBuddyLogo';

const StartPage = ({ onStart }) => {
  // 'initial' = "hi welcome to buddy"
  // 'diving'  = "lets dive in"
  // 'exiting' = fading into workspace/login
  const [stage, setStage] = useState('initial');

  const handleClick = () => {
    if (stage !== 'initial') return; // Ignore repeated clicks while morphing
    setStage('diving');

    // Hold "lets dive in" comfortably on screen for 2.2 seconds
    setTimeout(() => {
      setStage('exiting');
      // Smooth 500ms exit transition into the next page
      setTimeout(() => {
        if (onStart) onStart();
      }, 500);
    }, 2200);
  };

  return (
    <motion.div
      onClick={handleClick}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          handleClick();
        }
      }}
      tabIndex={0}
      role="button"
      aria-label="Start StudyBuddy Workspace"
      animate={
        stage === 'exiting'
          ? { opacity: 0, scale: 1.05, filter: 'blur(12px)' }
          : { opacity: 1, scale: 1, filter: 'blur(0px)' }
      }
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      style={{
        position: 'fixed',
        inset: 0,
        width: '100vw',
        height: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'var(--bg)',
        color: 'var(--text-primary)',
        cursor: stage === 'initial' ? 'pointer' : 'default',
        userSelect: 'none',
        outline: 'none',
        zIndex: 9999,
        padding: '24px',
        overflow: 'hidden',
      }}
    >
      {/* Background Radiant Halo Bloom (Expands during dive-in) */}
      <motion.div
        animate={
          stage === 'diving'
            ? {
                scale: [1, 2.4, 2.2],
                opacity: [0.2, 0.55, 0.4],
              }
            : {
                scale: [1, 1.12, 1],
                opacity: 0.2,
              }
        }
        transition={
          stage === 'diving'
            ? { duration: 2.0, ease: 'easeOut' }
            : { duration: 4, repeat: Infinity, ease: 'easeInOut' }
        }
        style={{
          position: 'absolute',
          width: '450px',
          height: '450px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, var(--primary) 0%, rgba(200, 138, 90, 0.35) 50%, transparent 70%)',
          filter: 'blur(70px)',
          pointerEvents: 'none',
        }}
      />

      {/* Top Brand Tag */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 0.65, y: 0 }}
        transition={{ duration: 0.8, delay: 0.2 }}
        style={{
          position: 'absolute',
          top: '36px',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          zIndex: 2,
        }}
      >
        <StudyBuddyLogo size={22} />
        <span
          style={{
            fontSize: '13px',
            fontWeight: 600,
            letterSpacing: '0.04em',
            color: 'var(--text-muted)',
            textTransform: 'uppercase',
          }}
        >
          StudyBuddy AI
        </span>
      </motion.div>

      {/* Main Center Typographic Morph Stage */}
      <div
        style={{
          position: 'relative',
          width: '100%',
          maxWidth: '900px',
          height: '240px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 2,
        }}
      >
        {/* STAGE 1: "hi welcome to buddy" */}
        <motion.div
          animate={
            stage === 'initial'
              ? { opacity: 1, y: 0, filter: 'blur(0px)', scale: 1, pointerEvents: 'auto' }
              : { opacity: 0, y: -20, filter: 'blur(16px)', scale: 1.1, pointerEvents: 'none' }
          }
          transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '20px',
            textAlign: 'center',
          }}
        >
          <h1
            style={{
              fontSize: 'clamp(2.4rem, 5.8vw, 4.2rem)',
              fontWeight: 600,
              color: 'var(--text-primary)',
              letterSpacing: '-0.03em',
              lineHeight: 1.2,
              fontFamily: 'var(--font-sans)',
              margin: 0,
            }}
          >
            hi welcome to buddy
          </h1>

          <motion.div
            animate={{ opacity: [0.35, 0.85, 0.35] }}
            transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              fontSize: '14px',
              color: 'var(--text-muted)',
              fontWeight: 500,
            }}
          >
            <span>click anywhere to begin</span>
            <span
              style={{
                width: '6px',
                height: '6px',
                borderRadius: '50%',
                background: 'var(--primary)',
                display: 'inline-block',
              }}
            />
          </motion.div>
        </motion.div>

        {/* STAGE 2: "lets dive in" (Morphs directly over Stage 1 with 2.2s comfortable display) */}
        <motion.div
          animate={
            stage === 'diving' || stage === 'exiting'
              ? { opacity: 1, y: 0, filter: 'blur(0px)', scale: 1, pointerEvents: 'auto' }
              : { opacity: 0, y: 24, filter: 'blur(16px)', scale: 0.9, pointerEvents: 'none' }
          }
          transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '18px',
            textAlign: 'center',
          }}
        >
          <motion.h1
            className="gradient-text"
            animate={{
              scale: [0.98, 1.03, 1],
              textShadow: [
                '0 0 15px rgba(95, 113, 86, 0.15)',
                '0 0 40px rgba(200, 138, 90, 0.45)',
                '0 0 20px rgba(95, 113, 86, 0.25)',
              ],
            }}
            transition={{ duration: 2.0, ease: 'easeInOut' }}
            style={{
              fontSize: 'clamp(2.8rem, 6.8vw, 4.8rem)',
              fontWeight: 700,
              letterSpacing: '-0.03em',
              lineHeight: 1.2,
              fontFamily: 'var(--font-sans)',
              margin: 0,
            }}
          >
            lets dive in
          </motion.h1>

          {/* Elegant light-sweep progress line */}
          <div
            style={{
              position: 'relative',
              width: '180px',
              height: '3px',
              borderRadius: '999px',
              background: 'var(--border)',
              overflow: 'hidden',
            }}
          >
            <motion.div
              initial={{ x: '-100%' }}
              animate={stage === 'diving' || stage === 'exiting' ? { x: '100%' } : { x: '-100%' }}
              transition={{ duration: 2.0, ease: 'easeInOut' }}
              style={{
                position: 'absolute',
                inset: 0,
                background: 'var(--ai-gradient)',
                borderRadius: '999px',
              }}
            />
          </div>

          <motion.span
            initial={{ opacity: 0 }}
            animate={stage === 'diving' || stage === 'exiting' ? { opacity: 0.75 } : { opacity: 0 }}
            transition={{ delay: 0.35, duration: 0.6 }}
            style={{
              fontSize: '13.5px',
              fontWeight: 500,
              color: 'var(--text-muted)',
              letterSpacing: '0.02em',
            }}
          >
            Entering your workspace...
          </motion.span>
        </motion.div>
      </div>

      {/* Bottom Hint */}
      {stage === 'initial' && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.4 }}
          style={{
            position: 'absolute',
            bottom: '28px',
            fontSize: '12px',
            color: 'var(--text-muted)',
            zIndex: 2,
          }}
        >
          press space or click to continue
        </motion.div>
      )}
    </motion.div>
  );
};

export default StartPage;
