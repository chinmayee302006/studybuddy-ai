import React from 'react';
import { BookOpen, Sparkles, AlertTriangle, ArrowRight, CheckCircle2, Layers } from 'lucide-react';

const StudyContextPanel = ({ activeMaterial, topics = [], onQuickAsk }) => {
  const masteryScores = [92, 68, 74, 85, 58];
  const displayMasteries =
    topics && topics.length > 0
      ? topics.slice(0, 5).map((t, idx) => ({
          name: t.name,
          score: masteryScores[idx % masteryScores.length],
          status:
            masteryScores[idx % masteryScores.length] >= 80
              ? 'Mastered'
              : masteryScores[idx % masteryScores.length] >= 65
              ? 'Practicing'
              : 'Weak Area',
        }))
      : [
          { name: 'Relational Model & Integrity', score: 92, status: 'Mastered' },
          { name: 'Conflict Serializability', score: 68, status: 'Weak Area' },
          { name: 'Concurrency Control Protocols', score: 74, status: 'Practicing' },
        ];

  const currentTopic =
    topics.length > 0 ? topics[0].name : activeMaterial ? activeMaterial.title : 'Database Systems';
  const weakTopic =
    displayMasteries.find((m) => m.score < 70) || displayMasteries[1] || displayMasteries[0];

  return (
    <aside
      className="workspace-card"
      style={{
        width: '310px',
        padding: '22px',
        display: 'flex',
        flexDirection: 'column',
        gap: '20px',
        height: '100%',
        overflowY: 'auto',
        background: 'var(--surface)',
      }}
    >
      {/* Header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBottom: '1px solid var(--border)',
          paddingBottom: '12px',
        }}
      >
        <span
          style={{
            fontSize: '11px',
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '0.06em',
            color: 'var(--text-muted)',
          }}
        >
          Study Context
        </span>
        <span
          style={{
            fontSize: '11px',
            padding: '2px 8px',
            borderRadius: '4px',
            background: 'var(--primary-light)',
            color: 'var(--primary)',
            fontWeight: 600,
          }}
        >
          Active
        </span>
      </div>

      {/* Material Info */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
          <BookOpen size={16} color="var(--primary)" />
          <h4
            style={{
              fontSize: '14px',
              color: 'var(--text-primary)',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
            title={activeMaterial?.title || 'Course Material'}
          >
            {activeMaterial?.title || 'Global Knowledge Base'}
          </h4>
        </div>
        <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
          {activeMaterial?.total_pages || 1} pages · {topics.length || 3} topics mapped
        </p>
      </div>

      {/* Current Topic Focus */}
      <div
        style={{
          padding: '12px',
          borderRadius: '10px',
          background: 'var(--surface-secondary)',
          border: '1px solid var(--border)',
        }}
      >
        <span style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700 }}>
          Current Focus
        </span>
        <p style={{ fontSize: '13.5px', fontWeight: 600, color: 'var(--text-primary)', marginTop: '2px', marginBottom: '8px' }}>
          {currentTopic}
        </p>
        <button
          onClick={() => onQuickAsk && onQuickAsk(`Explain "${currentTopic}" with a clear intuitive analogy and key exam takeaways.`)}
          className="btn-secondary"
          style={{ width: '100%', padding: '6px 10px', fontSize: '12px', gap: '4px' }}
        >
          <Sparkles size={12} color="var(--primary)" />
          <span>Explain this topic</span>
        </button>
      </div>

      {/* Weak Point Recall Recommendation */}
      {weakTopic && (
        <div
          style={{
            padding: '12px',
            borderRadius: '10px',
            background: 'rgba(217, 164, 65, 0.1)',
            border: '1px solid rgba(217, 164, 65, 0.25)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px' }}>
            <AlertTriangle size={14} color="var(--warning)" />
            <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--warning)', textTransform: 'uppercase' }}>
              Suggested Review
            </span>
          </div>
          <p style={{ fontSize: '12.5px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '8px' }}>
            {weakTopic.name} ({weakTopic.score}%)
          </p>
          <button
            onClick={() => onQuickAsk && onQuickAsk(`Quiz me on "${weakTopic.name}" with 2 active-recall questions.`)}
            className="btn-primary"
            style={{ width: '100%', padding: '6px 10px', fontSize: '12px', background: 'var(--primary)' }}
          >
            <span>Practice Recall</span>
            <ArrowRight size={12} />
          </button>
        </div>
      )}

      {/* Mastery Progress Bars */}
      <div>
        <span
          style={{
            fontSize: '11px',
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '0.06em',
            color: 'var(--text-muted)',
            display: 'block',
            marginBottom: '10px',
          }}
        >
          Concept Mastery
        </span>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {displayMasteries.map((item, idx) => (
            <div key={idx}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '4px' }}>
                <span style={{ color: 'var(--text-primary)', fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '180px' }}>
                  {item.name}
                </span>
                <span
                  style={{
                    color:
                      item.score >= 80
                        ? 'var(--success)'
                        : item.score >= 65
                        ? 'var(--primary)'
                        : 'var(--warning)',
                    fontWeight: 600,
                  }}
                >
                  {item.score}%
                </span>
              </div>
              <div
                style={{
                  height: '5px',
                  borderRadius: '3px',
                  background: 'var(--surface-secondary)',
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    height: '100%',
                    width: `${item.score}%`,
                    background:
                      item.score >= 80
                        ? 'var(--success)'
                        : item.score >= 65
                        ? 'var(--primary)'
                        : 'var(--warning)',
                    borderRadius: '3px',
                    transition: 'width 0.4s ease',
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </aside>
  );
};

export default StudyContextPanel;
