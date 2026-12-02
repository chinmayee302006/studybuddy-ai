import React, { useState } from 'react';
import StudyBuddyLogo from '../common/StudyBuddyLogo';
import SourceBadge from './SourceBadge';
import { User, HelpCircle, FileText, Layers, RefreshCw, Copy, Check } from 'lucide-react';
import { useToast } from '../../context/ToastContext';

const ChatMessage = ({ message, onActionClick }) => {
  const { success } = useToast();
  const [copied, setCopied] = useState(false);
  const isAssistant = message.role === 'assistant';

  const timeString = message.created_at
    ? new Date(message.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    : 'Just now';

  const handleCopy = () => {
    if (!message.content) return;
    navigator.clipboard.writeText(message.content);
    setCopied(true);
    success('Response copied to clipboard');
    setTimeout(() => setCopied(false), 2000);
  };

  // Editorial content formatting
  const renderFormattedContent = (content) => {
    if (!content) return null;

    const lines = content.split('\n');
    return lines.map((line, idx) => {
      const trimmed = line.trim();

      // Heading 3
      if (trimmed.startsWith('### ')) {
        return (
          <h4
            key={idx}
            style={{
              fontSize: '15px',
              fontWeight: 700,
              color: 'var(--text-primary)',
              marginTop: idx > 0 ? '14px' : '0',
              marginBottom: '6px',
            }}
          >
            {trimmed.replace('### ', '')}
          </h4>
        );
      }

      // Heading 2 or 1
      if (trimmed.startsWith('## ') || trimmed.startsWith('# ')) {
        return (
          <h3
            key={idx}
            style={{
              fontSize: '17px',
              fontWeight: 700,
              color: 'var(--text-primary)',
              marginTop: idx > 0 ? '16px' : '0',
              marginBottom: '8px',
            }}
          >
            {trimmed.replace(/^#+\s/, '')}
          </h3>
        );
      }

      // Key Idea Blockquote or Callout
      if (trimmed.startsWith('> ')) {
        return (
          <div key={idx} className="key-idea-callout">
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px' }}>
              <span style={{ fontSize: '13px' }}>💡</span>
              <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--primary)' }}>Key Idea</span>
            </div>
            <p style={{ fontSize: '13.5px', lineHeight: 1.55, color: 'var(--text-primary)' }}>
              {trimmed.replace('> ', '')}
            </p>
          </div>
        );
      }

      // Bullet lists
      if (trimmed.startsWith('- ') || trimmed.startsWith('• ') || trimmed.startsWith('* ')) {
        return (
          <li
            key={idx}
            style={{
              marginLeft: '20px',
              marginBottom: '5px',
              fontSize: '14px',
              lineHeight: 1.6,
              color: 'var(--text-primary)',
            }}
          >
            {trimmed.replace(/^[-•*]\s+/, '')}
          </li>
        );
      }

      // Numbered lists
      if (/^\d+\.\s+/.test(trimmed)) {
        return (
          <li
            key={idx}
            style={{
              marginLeft: '22px',
              marginBottom: '5px',
              fontSize: '14px',
              lineHeight: 1.6,
              color: 'var(--text-primary)',
              listStyleType: 'decimal',
            }}
          >
            {trimmed.replace(/^\d+\.\s+/, '')}
          </li>
        );
      }

      if (trimmed === '') {
        return <div key={idx} style={{ height: '8px' }} />;
      }

      return (
        <p
          key={idx}
          style={{
            fontSize: '14px',
            lineHeight: 1.65,
            color: 'var(--text-primary)',
            marginBottom: '4px',
          }}
        >
          {trimmed}
        </p>
      );
    });
  };

  if (!isAssistant) {
    return (
      <div
        style={{
          display: 'flex',
          justifyContent: 'flex-end',
          marginBottom: '20px',
        }}
      >
        <div
          style={{
            maxWidth: '75%',
            borderRadius: '14px 14px 2px 14px',
            padding: '12px 16px',
            background: 'var(--user-bubble)',
            color: 'var(--user-text)',
            fontSize: '14px',
            lineHeight: 1.5,
            boxShadow: '0 2px 6px rgba(0, 0, 0, 0.1)',
          }}
        >
          {message.content}
        </div>
      </div>
    );
  }

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        marginBottom: '28px',
        maxWidth: '100%',
      }}
    >
      {/* Editorial Header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '10px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <StudyBuddyLogo size={24} />
          <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)' }}>
            StudyBuddy AI
          </span>
          <span
            style={{
              fontSize: '10px',
              padding: '1px 7px',
              borderRadius: '4px',
              background: 'var(--primary-light)',
              color: 'var(--primary)',
              fontWeight: 700,
            }}
          >
            GROUNDED
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{timeString}</span>
          <button
            type="button"
            onClick={handleCopy}
            className="btn-ghost"
            style={{ padding: '3px 6px', fontSize: '11px', gap: '4px' }}
            title="Copy answer"
          >
            {copied ? <Check size={12} color="var(--success)" /> : <Copy size={12} />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>
        </div>
      </div>

      {/* Editorial Content Surface */}
      <div
        style={{
          borderRadius: '14px',
          padding: '18px 22px',
          background: 'var(--ai-bubble)',
          border: '1px solid var(--ai-border)',
        }}
      >
        {renderFormattedContent(message.content)}

        {/* Source Citations */}
        {message.sources && message.sources.length > 0 && (
          <div
            style={{
              marginTop: '16px',
              paddingTop: '12px',
              borderTop: '1px solid var(--border)',
              display: 'flex',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '8px',
            }}
          >
            <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>
              Verified Excerpts:
            </span>
            {message.sources.map((src, sIdx) => (
              <SourceBadge key={sIdx} source={src} />
            ))}
          </div>
        )}
      </div>

      {/* Post-Response Follow-Up Actions */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          marginTop: '10px',
          flexWrap: 'wrap',
        }}
      >
        <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 500 }}>
          Follow-up questions:
        </span>

        <button
          type="button"
          onClick={() => onActionClick && onActionClick('Test me on this with a quick 2-question active-recall quiz.')}
          className="action-chip"
        >
          <HelpCircle size={12} color="var(--primary)" />
          <span>🧠 Test me</span>
        </button>

        <button
          type="button"
          onClick={() => onActionClick && onActionClick('Create concise revision notes for this topic with key exam bullet points.')}
          className="action-chip"
        >
          <FileText size={12} color="var(--accent)" />
          <span>📝 Make notes</span>
        </button>

        <button
          type="button"
          onClick={() => onActionClick && onActionClick('Generate 3 active-recall flashcards (Question and Answer pairs) for this concept.')}
          className="action-chip"
        >
          <Layers size={12} color="var(--highlight)" />
          <span>🃏 Flashcards</span>
        </button>

        <button
          type="button"
          onClick={() => onActionClick && onActionClick('Explain this differently using an intuitive real-world analogy.')}
          className="action-chip"
        >
          <RefreshCw size={12} color="var(--success)" />
          <span>🔄 Explain differently</span>
        </button>
      </div>
    </div>
  );
};

export default ChatMessage;
