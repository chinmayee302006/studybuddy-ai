import React from 'react';
import { Sparkles, Lightbulb, Beaker, Eye, HelpCircle, Briefcase } from 'lucide-react';

const SuggestedPrompts = ({ onSelectPrompt }) => {
  const prompts = [
    { label: 'Explain simply', icon: Lightbulb, query: 'Explain this in simple terms with an everyday analogy.' },
    { label: 'Real-world example', icon: Beaker, query: 'Give a concrete real-world academic example of this concept.' },
    { label: 'Show visually', icon: Eye, query: 'Explain this concept visually using structured diagrams or step-by-step state transitions.' },
    { label: 'Quiz my retention', icon: HelpCircle, query: 'Quiz me on the core concepts in this section.' },
    { label: 'Exam questions', icon: Briefcase, query: 'What are the most frequent exam and technical interview questions on this topic?' },
  ];

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        overflowX: 'auto',
        padding: '4px 0',
        scrollbarWidth: 'none',
      }}
    >
      <span style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: 500, whiteSpace: 'nowrap' }}>
        Try asking:
      </span>

      {prompts.map((p, idx) => {
        const Icon = p.icon;
        return (
          <button
            key={idx}
            type="button"
            onClick={() => onSelectPrompt && onSelectPrompt(p.query)}
            className="prompt-pill"
          >
            <Icon size={12} color="var(--primary)" />
            <span>{p.label}</span>
          </button>
        );
      })}
    </div>
  );
};

export default SuggestedPrompts;
