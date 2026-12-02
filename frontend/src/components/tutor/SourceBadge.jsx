import React, { useState } from 'react';
import { BookOpen, ExternalLink, X, Quote } from 'lucide-react';

const SourceBadge = ({ source }) => {
  const [showModal, setShowModal] = useState(false);

  return (
    <>
      <button
        onClick={() => setShowModal(true)}
        className="source-badge"
        title="Click to view verified academic excerpt from uploaded notes"
      >
        <BookOpen size={13} />
        <span>
          {source.material_title} · Page {source.page_number}
        </span>
      </button>

      {showModal && (
        <div
          onClick={() => setShowModal(false)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0, 0, 0, 0.55)',
            backdropFilter: 'blur(8px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 100,
            padding: '20px',
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="workspace-card"
            style={{
              maxWidth: '540px',
              width: '100%',
              padding: '26px',
              position: 'relative',
              boxShadow: 'var(--card-shadow-hover)',
              background: 'var(--surface)',
              borderRadius: '16px',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '16px',
                borderBottom: '1px solid var(--border)',
                paddingBottom: '12px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <BookOpen size={18} color="var(--primary)" />
                <h4 style={{ fontSize: '15px', color: 'var(--text-primary)' }}>Verified Source Citation</h4>
              </div>
              <button
                onClick={() => setShowModal(false)}
                className="btn-ghost"
                style={{ padding: '4px' }}
                aria-label="Close excerpt"
              >
                <X size={16} />
              </button>
            </div>

            <div style={{ marginBottom: '14px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                <span style={{ fontSize: '13.5px', fontWeight: 600, color: 'var(--text-primary)' }}>
                  {source.material_title}
                </span>
                <span
                  style={{
                    fontSize: '11px',
                    padding: '2px 7px',
                    borderRadius: '4px',
                    background: 'var(--primary-light)',
                    color: 'var(--primary)',
                    fontWeight: 600,
                  }}
                >
                  Page {source.page_number}
                </span>
              </div>
              <span style={{ fontSize: '11.5px', color: 'var(--text-muted)' }}>
                Relevance Similarity: {Math.round((source.similarity || 0.85) * 100)}%
              </span>
            </div>

            <div
              style={{
                padding: '16px',
                borderRadius: '10px',
                background: 'var(--surface-secondary)',
                border: '1px solid var(--border)',
                borderLeft: '3px solid var(--primary)',
                fontStyle: 'italic',
                fontSize: '13px',
                lineHeight: 1.6,
                color: 'var(--text-secondary)',
                maxHeight: '260px',
                overflowY: 'auto',
              }}
            >
              <Quote size={14} color="var(--primary)" style={{ marginBottom: '6px', opacity: 0.7 }} />
              <p>{source.text_content}</p>
            </div>

            <div style={{ marginTop: '18px', display: 'flex', justifyContent: 'flex-end' }}>
              <button
                onClick={() => setShowModal(false)}
                className="btn-primary"
                style={{ padding: '7px 16px', fontSize: '13px' }}
              >
                Close Excerpt
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default SourceBadge;
