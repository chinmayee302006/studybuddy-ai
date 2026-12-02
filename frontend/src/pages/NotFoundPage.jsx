import React from 'react';
import { BookOpen, ArrowRight, Home, Compass } from 'lucide-react';
import StudyBuddyLogo from '../components/common/StudyBuddyLogo';

const NotFoundPage = ({ onBackHome }) => {
  return (
    <div
      style={{
        minHeight: 'calc(100vh - 160px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px',
      }}
    >
      <div
        className="workspace-card"
        style={{
          maxWidth: '520px',
          width: '100%',
          padding: '44px 36px',
          textAlign: 'center',
          position: 'relative',
          overflow: 'hidden',
          background: 'var(--surface)',
        }}
      >
        {/* Ambient glow */}
        <div
          style={{
            position: 'absolute',
            top: '-40px',
            left: '50%',
            transform: 'translateX(-50%)',
            width: '220px',
            height: '220px',
            borderRadius: '50%',
            background: 'var(--primary)',
            opacity: 0.1,
            filter: 'blur(50px)',
            pointerEvents: 'none',
          }}
        />

        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '20px' }}>
          <StudyBuddyLogo size={52} />
        </div>

        <span
          style={{
            fontSize: '12px',
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '0.08em',
            padding: '3px 10px',
            borderRadius: '999px',
            background: 'var(--surface-secondary)',
            border: '1px solid var(--border)',
            color: 'var(--primary)',
            display: 'inline-block',
            marginBottom: '12px',
          }}
        >
          404 · Uncharted Syllabus
        </span>

        <h2 style={{ fontSize: '24px', color: 'var(--text-primary)', marginBottom: '10px' }}>
          Looks like this page took a study break.
        </h2>

        <p
          style={{
            fontSize: '14px',
            color: 'var(--text-secondary)',
            lineHeight: 1.6,
            marginBottom: '28px',
          }}
        >
          The resource or notes section you're searching for isn't in your workspace index. Let's return to your dashboard or continue exploring your study notes.
        </p>

        <div style={{ display: 'flex', justifyContent: 'center', gap: '12px' }}>
          <button
            onClick={onBackHome}
            className="btn-primary"
            style={{ padding: '9px 18px', fontSize: '13.5px' }}
          >
            <Home size={15} />
            <span>Return to Workspace</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default NotFoundPage;
