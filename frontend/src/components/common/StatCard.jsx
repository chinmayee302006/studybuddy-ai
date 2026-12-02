import React from 'react';
import AnimatedCounter from './AnimatedCounter';

const StatCard = ({ title, value, icon: Icon, color = 'var(--primary)', subtitle, isNumeric = false }) => {
  return (
    <div
      className="workspace-card workspace-card-interactive"
      style={{
        padding: '18px 20px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        cursor: 'default',
      }}
    >
      <div>
        <p style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: 500, marginBottom: '4px' }}>
          {title}
        </p>
        <h3 style={{ fontSize: '24px', color: 'var(--text-primary)', fontWeight: 700, lineHeight: 1.1 }}>
          {typeof value === 'number' ? <AnimatedCounter value={value} /> : value}
        </h3>
        {subtitle && (
          <p style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>
            {subtitle}
          </p>
        )}
      </div>

      <div
        style={{
          width: '40px',
          height: '40px',
          borderRadius: '10px',
          background: 'var(--surface-secondary)',
          border: '1px solid var(--border)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: color,
          flexShrink: 0,
        }}
      >
        <Icon size={19} />
      </div>
    </div>
  );
};

export default StatCard;
