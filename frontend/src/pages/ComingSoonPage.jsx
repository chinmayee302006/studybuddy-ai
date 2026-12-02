import React from 'react';
import { Sparkles, FlaskConical, BarChart3, RotateCcw, ArrowRight, Bot, CheckCircle2 } from 'lucide-react';

const ComingSoonPage = ({ featureId, onBackToDashboard }) => {
  const featureConfigs = {
    quiz: {
      title: 'Diagnostic Quiz & Knowledge Verification',
      subtitle: 'Upcoming Feature',
      icon: FlaskConical,
      color: 'var(--primary)',
      description:
        'Automated diagnostic quizzes synthesized directly from your extracted academic topics. ' +
        'Evaluates conceptual mastery with immediate explanatory feedback and mistake analysis.',
      roadmap: [
        'AI Multiple Choice & Short Answer Generation',
        'Bloom’s Taxonomy Cognitive Level Tagging',
        'Automated Scoring with Conceptual Explanations',
      ],
    },
    progress: {
      title: 'Learner Knowledge Model & Gap Analysis',
      subtitle: 'Upcoming Feature',
      icon: BarChart3,
      color: 'var(--accent)',
      description:
        'Dynamic Knowledge Tracing across syllabus topics. ' +
        'Pinpoints specific conceptual weaknesses before exams so you study what matters most.',
      roadmap: [
        'Topic-by-Topic Mastery Heatmaps',
        'Weak-point Diagnostic Highlighting',
        'Exam Readiness Confidence Score',
      ],
    },
    planner: {
      title: 'Adaptive Spaced Repetition & Study Planner',
      subtitle: 'Upcoming Feature',
      icon: RotateCcw,
      color: 'var(--highlight)',
      description:
        'Ebbinghaus Forgetting Curve scheduling tailored to your personal retention rate. ' +
        'Prompts smart micro-reviews right before concepts fade from memory.',
      roadmap: [
        'Automated Flashcard & Summary Generation',
        'Smart Daily Review Schedules',
        'Optimal Retention Intervals',
      ],
    },
    notes: {
      title: 'Intelligent Study Notes & Synthesis',
      subtitle: 'Upcoming Feature',
      icon: FlaskConical,
      color: 'var(--primary)',
      description:
        'High-yield executive summaries extracted from multi-chapter syllabus notes. ' +
        'Includes formula sheets, conceptual cheat-sheets, and quick reference cards.',
      roadmap: [
        'One-Click High-Yield Cheat Sheets',
        'Mathematical Formula & Symbol Extraction',
        'Key Definition Glossary Cards',
      ],
    },
    cards: {
      title: 'Active Recall Flashcard Decks',
      subtitle: 'Upcoming Feature',
      icon: Sparkles,
      color: 'var(--accent)',
      description:
        'Interactive flip cards generated directly from course lecture notes. ' +
        'Practice active recall on mobile or desktop with confidence ratings.',
      roadmap: [
        'Automatic Flashcard Deck Synthesis',
        'Leitner Box spaced intervals',
        'Direct Citation references on each card',
      ],
    },
  };

  const cleanKey = featureId ? featureId.replace('coming_soon_', '') : 'quiz';
  const config = featureConfigs[cleanKey] || featureConfigs.quiz;
  const Icon = config.icon;

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: 'calc(100vh - 160px)',
        padding: '20px',
      }}
    >
      <div
        className="workspace-card"
        style={{
          maxWidth: '640px',
          width: '100%',
          padding: '40px 36px',
          textAlign: 'center',
          position: 'relative',
          overflow: 'hidden',
          background: 'var(--surface)',
        }}
      >
        {/* Subtle Ambient Warm Glow */}
        <div
          style={{
            position: 'absolute',
            top: '-50px',
            left: '50%',
            transform: 'translateX(-50%)',
            width: '240px',
            height: '240px',
            borderRadius: '50%',
            background: config.color,
            opacity: 0.12,
            filter: 'blur(50px)',
            pointerEvents: 'none',
          }}
        />

        <div
          style={{
            width: '64px',
            height: '64px',
            borderRadius: '16px',
            background: `var(--surface-secondary)`,
            border: `1px solid var(--border)`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 20px',
            color: config.color,
            boxShadow: 'var(--card-shadow)',
          }}
        >
          <Icon size={30} />
        </div>

        <span
          style={{
            fontSize: '11px',
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '0.08em',
            padding: '3px 10px',
            borderRadius: '999px',
            background: 'var(--surface-secondary)',
            border: '1px solid var(--border)',
            color: 'var(--text-muted)',
            display: 'inline-block',
            marginBottom: '10px',
          }}
        >
          {config.subtitle}
        </span>

        <h2 style={{ fontSize: '22px', color: 'var(--text-primary)', marginBottom: '12px' }}>
          {config.title}
        </h2>

        <p
          style={{
            fontSize: '14px',
            color: 'var(--text-secondary)',
            lineHeight: 1.6,
            maxWidth: '520px',
            margin: '0 auto 28px',
          }}
        >
          {config.description}
        </p>

        {/* Feature Roadmap Items */}
        <div
          style={{
            textAlign: 'left',
            background: 'var(--surface-secondary)',
            border: '1px solid var(--border)',
            borderRadius: '12px',
            padding: '16px 20px',
            marginBottom: '28px',
          }}
        >
          <p
            style={{
              fontSize: '11px',
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.06em',
              color: 'var(--text-muted)',
              marginBottom: '10px',
            }}
          >
            Engineering Roadmap:
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {config.roadmap.map((item, idx) => (
              <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <CheckCircle2 size={15} color="var(--primary)" />
                <span style={{ fontSize: '13px', color: 'var(--text-primary)' }}>{item}</span>
              </div>
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'center', gap: '12px' }}>
          <button
            onClick={onBackToDashboard}
            className="btn-primary"
            style={{ padding: '9px 18px' }}
          >
            <span>Return to Workspace</span>
            <ArrowRight size={14} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ComingSoonPage;
