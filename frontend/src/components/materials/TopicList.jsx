import React from 'react';
import { Layers, BookMarked, Sparkles } from 'lucide-react';

const TopicList = ({ topics, materialTitle }) => {
  if (!topics || topics.length === 0) {
    return (
      <div
        className="workspace-card"
        style={{
          padding: '28px',
          textAlign: 'center',
          color: 'var(--text-muted)',
        }}
      >
        <Layers size={30} style={{ margin: '0 auto 10px', opacity: 0.4 }} />
        <p style={{ fontSize: '13px' }}>Select an indexed material to view its concept breakdown.</p>
      </div>
    );
  }

  return (
    <div className="workspace-card" style={{ padding: '22px' }}>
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
          <BookMarked size={17} color="var(--primary)" />
          <h3 style={{ fontSize: '15px', color: 'var(--text-primary)' }}>
            Extracted Topics {materialTitle && `— ${materialTitle}`}
          </h3>
        </div>
        <span
          style={{
            fontSize: '11.5px',
            padding: '2px 8px',
            borderRadius: '6px',
            background: 'var(--primary-light)',
            color: 'var(--primary)',
            fontWeight: 600,
          }}
        >
          {topics.length} Concepts
        </span>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {topics.map((t, idx) => (
          <div
            key={t.id || idx}
            style={{
              padding: '12px 16px',
              borderRadius: '9px',
              background: 'var(--surface-secondary)',
              border: '1px solid var(--border)',
              transition: 'border-color var(--motion-fast)',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '4px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '12px', color: 'var(--primary)', fontWeight: 700 }}>
                  {idx + 1}.
                </span>
                <h4 style={{ fontSize: '13.5px', color: 'var(--text-primary)', fontWeight: 600 }}>
                  {t.name}
                </h4>
              </div>

              {t.page_reference && (
                <span
                  style={{
                    fontSize: '11px',
                    padding: '2px 7px',
                    borderRadius: '5px',
                    background: 'var(--surface)',
                    color: 'var(--text-muted)',
                    border: '1px solid var(--border)',
                  }}
                >
                  Page {t.page_reference}
                </span>
              )}
            </div>

            {t.description && (
              <p style={{ fontSize: '12.5px', color: 'var(--text-secondary)', marginBottom: '6px', paddingLeft: '20px', lineHeight: 1.5 }}>
                {t.description}
              </p>
            )}

            {t.subtopics && t.subtopics.length > 0 && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px', paddingLeft: '20px', marginTop: '6px' }}>
                {t.subtopics.map((sub, sIdx) => (
                  <span
                    key={sIdx}
                    style={{
                      fontSize: '11px',
                      padding: '2px 7px',
                      borderRadius: '4px',
                      background: 'var(--surface)',
                      border: '1px solid var(--border)',
                      color: 'var(--text-muted)',
                    }}
                  >
                    {sub}
                  </span>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default TopicList;
