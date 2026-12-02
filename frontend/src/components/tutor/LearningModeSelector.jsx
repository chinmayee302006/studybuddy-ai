import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Sparkles, HelpCircle, Zap, BookOpen, FileText, Layers, Check } from 'lucide-react';

export const LEARNING_MODES = [
  {
    id: 'explain',
    title: 'Explain',
    desc: 'Understand a concept with clarity & analogies',
    icon: Sparkles,
    color: 'var(--primary)',
    symbol: '✦',
  },
  {
    id: 'socratic',
    title: 'Socratic',
    desc: 'Learn through guided exploratory questions',
    icon: HelpCircle,
    color: 'var(--accent)',
    symbol: '◇',
  },
  {
    id: 'solve',
    title: 'Solve Together',
    desc: 'Step-by-step guidance through problems',
    icon: Zap,
    color: 'var(--highlight)',
    symbol: '⚡',
  },
  {
    id: 'quiz',
    title: 'Quiz',
    desc: 'Test your retention & conceptual knowledge',
    icon: BookOpen,
    color: 'var(--success)',
    symbol: '🧠',
  },
  {
    id: 'summarize',
    title: 'Summarize',
    desc: 'Create high-yield revision & exam notes',
    icon: FileText,
    color: 'var(--accent)',
    symbol: '📝',
  },
  {
    id: 'flashcards',
    title: 'Flashcards',
    desc: 'Generate active recall question-answer cards',
    icon: Layers,
    color: 'var(--primary)',
    symbol: '🃏',
  },
];

const LearningModeSelector = ({ selectedMode, onSelectMode }) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  const current = LEARNING_MODES.find((m) => m.id === selectedMode) || LEARNING_MODES[0];

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div style={{ position: 'relative' }} ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '8px',
          padding: '6px 12px',
          borderRadius: '8px',
          background: 'var(--surface-secondary)',
          border: '1px solid var(--border)',
          color: 'var(--text-primary)',
          fontSize: '13px',
          fontWeight: 600,
          cursor: 'pointer',
          transition: 'all var(--motion-fast)',
        }}
      >
        <span style={{ color: current.color, fontWeight: 700 }}>{current.symbol}</span>
        <span>{current.title} Mode</span>
        <ChevronDown size={14} color="var(--text-muted)" />
      </button>

      {isOpen && (
        <div
          className="workspace-card"
          style={{
            position: 'absolute',
            bottom: 'calc(100% + 8px)',
            left: 0,
            width: '280px',
            padding: '8px',
            background: 'var(--surface)',
            boxShadow: 'var(--card-shadow-hover)',
            zIndex: 60,
            borderRadius: '12px',
          }}
        >
          <div style={{ padding: '6px 8px 8px', borderBottom: '1px solid var(--border)', marginBottom: '6px' }}>
            <span style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-muted)' }}>
              Choose Pedagogical Mode
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
            {LEARNING_MODES.map((mode) => {
              const Icon = mode.icon;
              const isSelected = mode.id === selectedMode;

              return (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => {
                    onSelectMode(mode.id);
                    setIsOpen(false);
                  }}
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '10px',
                    width: '100%',
                    padding: '8px 10px',
                    borderRadius: '8px',
                    border: 'none',
                    background: isSelected ? 'var(--primary-light)' : 'transparent',
                    cursor: 'pointer',
                    textAlign: 'left',
                    transition: 'background var(--motion-fast)',
                  }}
                  onMouseEnter={(e) => {
                    if (!isSelected) e.currentTarget.style.background = 'var(--surface-secondary)';
                  }}
                  onMouseLeave={(e) => {
                    if (!isSelected) e.currentTarget.style.background = 'transparent';
                  }}
                >
                  <div
                    style={{
                      width: '24px',
                      height: '24px',
                      borderRadius: '6px',
                      background: 'var(--surface-secondary)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: mode.color,
                      flexShrink: 0,
                      marginTop: '2px',
                    }}
                  >
                    <Icon size={14} />
                  </div>

                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <span
                        style={{
                          fontSize: '13px',
                          fontWeight: 600,
                          color: isSelected ? 'var(--primary)' : 'var(--text-primary)',
                        }}
                      >
                        {mode.title}
                      </span>
                      {isSelected && <Check size={14} color="var(--primary)" />}
                    </div>
                    <p style={{ fontSize: '11px', color: 'var(--text-muted)', lineHeight: 1.35, marginTop: '2px' }}>
                      {mode.desc}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default LearningModeSelector;
