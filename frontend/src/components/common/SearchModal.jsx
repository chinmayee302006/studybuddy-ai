import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, X, BookOpen, Layers, MessageSquare, ArrowRight } from 'lucide-react';
import { materialService } from '../../services/materialService';

const SearchModal = ({ isOpen, onClose, onNavigate }) => {
  const [query, setQuery] = useState('');
  const [materials, setMaterials] = useState([]);
  const inputRef = useRef(null);

  const loadMaterials = useCallback(async () => {
    try {
      const mats = await materialService.getMaterials();
      setMaterials(mats || []);
    } catch (err) {
      console.error('Search modal load error:', err);
    }
  }, []);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
      loadMaterials();
    }
  }, [isOpen, loadMaterials]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        if (isOpen) onClose();
      } else if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const filteredMaterials = query.trim()
    ? materials.filter(
        (m) =>
          m.title?.toLowerCase().includes(query.toLowerCase()) ||
          m.topics?.some((t) => t.name?.toLowerCase().includes(query.toLowerCase()))
      )
    : materials.slice(0, 4);

  const quickActions = [
    { label: 'AI Tutor Workspace', page: 'tutor', icon: MessageSquare },
    { label: 'Study Materials Library', page: 'materials', icon: BookOpen },
    { label: 'Academic Workspace Home', page: 'dashboard', icon: Layers },
  ];

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 999,
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'center',
          paddingTop: '12vh',
          background: 'rgba(0, 0, 0, 0.45)',
          backdropFilter: 'blur(8px)',
        }}
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, y: -16, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -12, scale: 0.98 }}
          transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          onClick={(e) => e.stopPropagation()}
          className="workspace-card"
          style={{
            width: '100%',
            maxWidth: '560px',
            background: 'var(--surface)',
            border: '1px solid var(--border)',
            boxShadow: 'var(--card-shadow-hover)',
            overflow: 'hidden',
            borderRadius: '16px',
            margin: '0 16px',
          }}
        >
          {/* Search Input Bar */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              padding: '14px 18px',
              borderBottom: '1px solid var(--border)',
            }}
          >
            <Search size={18} color="var(--primary)" />
            <input
              ref={inputRef}
              type="text"
              placeholder="Search study notes, topics, or features..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              style={{
                flex: 1,
                border: 'none',
                outline: 'none',
                background: 'transparent',
                fontFamily: 'var(--font-sans)',
                fontSize: '15px',
                color: 'var(--text-primary)',
              }}
            />
            {query && (
              <button
                onClick={() => setQuery('')}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: 'var(--text-muted)',
                  cursor: 'pointer',
                  padding: '2px',
                }}
              >
                <X size={15} />
              </button>
            )}
            <kbd
              style={{
                fontSize: '11px',
                background: 'var(--surface-secondary)',
                border: '1px solid var(--border)',
                borderRadius: '5px',
                padding: '2px 6px',
                color: 'var(--text-muted)',
              }}
            >
              ESC
            </kbd>
          </div>

          {/* Results List */}
          <div style={{ maxHeight: '360px', overflowY: 'auto', padding: '12px' }}>
            {/* Quick Destinations */}
            {!query && (
              <div style={{ marginBottom: '14px' }}>
                <p
                  style={{
                    fontSize: '11px',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    letterSpacing: '0.06em',
                    color: 'var(--text-muted)',
                    padding: '4px 8px 8px',
                  }}
                >
                  Quick Navigation
                </p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  {quickActions.map((action, idx) => {
                    const Icon = action.icon;
                    return (
                      <button
                        key={idx}
                        onClick={() => {
                          onNavigate(action.page);
                          onClose();
                        }}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          width: '100%',
                          padding: '8px 12px',
                          borderRadius: '8px',
                          border: 'none',
                          background: 'transparent',
                          color: 'var(--text-primary)',
                          cursor: 'pointer',
                          fontFamily: 'var(--font-sans)',
                          fontSize: '13px',
                          textAlign: 'left',
                          transition: 'background 0.12s ease',
                        }}
                        onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--surface-secondary)')}
                        onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <Icon size={15} color="var(--primary)" />
                          <span>{action.label}</span>
                        </div>
                        <ArrowRight size={13} color="var(--text-muted)" />
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Materials List */}
            <div>
              <p
                style={{
                  fontSize: '11px',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.06em',
                  color: 'var(--text-muted)',
                  padding: '4px 8px 8px',
                }}
              >
                {query ? 'Matching Study Materials' : 'Recent Study Materials'}
              </p>

              {filteredMaterials.length === 0 ? (
                <div style={{ padding: '24px 12px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '13px' }}>
                  No materials found matching "{query}"
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  {filteredMaterials.map((mat) => (
                    <button
                      key={mat.id}
                      onClick={() => {
                        onNavigate('materials');
                        onClose();
                      }}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        width: '100%',
                        padding: '9px 12px',
                        borderRadius: '8px',
                        border: 'none',
                        background: 'transparent',
                        color: 'var(--text-primary)',
                        cursor: 'pointer',
                        fontFamily: 'var(--font-sans)',
                        fontSize: '13px',
                        textAlign: 'left',
                        transition: 'background 0.12s ease',
                      }}
                      onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--surface-secondary)')}
                      onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <BookOpen size={15} color="var(--accent)" />
                        <div>
                          <p style={{ fontWeight: 500 }}>{mat.title}</p>
                          <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                            {mat.total_pages || 1} pages · {mat.topic_count || 0} topics
                          </span>
                        </div>
                      </div>
                      <ArrowRight size={13} color="var(--text-muted)" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default SearchModal;
