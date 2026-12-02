import React from 'react';

const StudyBuddyLogo = ({ size = 32 }) => {
  return (
    <div
      style={{
        width: `${size}px`,
        height: `${size}px`,
        borderRadius: `${Math.round(size * 0.28)}px`,
        background: 'linear-gradient(135deg, var(--primary) 0%, var(--accent) 60%, var(--highlight) 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: '#FFFFFF',
        boxShadow: '0 2px 8px rgba(95, 113, 86, 0.25)',
        flexShrink: 0,
        position: 'relative',
        transition: 'transform 0.2s ease',
      }}
    >
      <svg
        width={Math.round(size * 0.62)}
        height={Math.round(size * 0.62)}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {/* Academic mortarboard */}
        <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
        <path d="M6 12v5c3 3 9 3 12 0v-5" />
      </svg>
      {/* Subtle sparkle accent */}
      <span
        style={{
          position: 'absolute',
          top: '-2px',
          right: '-2px',
          fontSize: `${Math.round(size * 0.32)}px`,
          lineHeight: 1,
          color: 'var(--highlight)',
        }}
      >
        ✦
      </span>
    </div>
  );
};

export default StudyBuddyLogo;
