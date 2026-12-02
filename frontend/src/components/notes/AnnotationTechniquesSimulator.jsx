import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, AlertTriangle, Sparkles, BookOpen } from 'lucide-react';

export const ANNOTATION_TECHNIQUES = [
  {
    id: 1,
    number: 1,
    title: 'Selective Underlining',
    symbol: '──────',
    tag: 'TECHNIQUE #1 • FOUNDATION',
    shortDesc: 'Punchy, foundational core premises and thesis statements.',
    physicalNotation: 'A crisp, disciplined pen stroke beneath fewer than 15 words per page, isolating solely the core operative clause.',
    whenToUse: 'For punchy, foundational core arguments, pivotal premises, or central claims that anchor an entire section.',
    pitfall: 'Indiscriminate highlighting of entire paragraphs. Over-marking creates the illusion of mastery while destroying retention.',
    simLabel: 'Only the operative linchpin clause underlined.',
    renderSimulation: () => (
      <div>
        The illusion of reading competence stems from passive familiarity;{' '}
        <span
          style={{
            borderBottom: '2.5px solid #8b5cf6',
            fontWeight: 700,
            color: 'var(--text-primary)',
            paddingBottom: '1px',
          }}
        >
          active cognitive retrieval is the sole vehicle
        </span>{' '}
        for durable neural encoding across long retention intervals.
      </div>
    )
  },
  {
    id: 2,
    number: 2,
    title: 'Margin Lines (Vertical Brackets)',
    symbol: '│ or [ ]',
    tag: 'TECHNIQUE #2 • SYNTHESIS',
    shortDesc: 'Vertical brackets for multi-line passages or cohesive paragraphs.',
    physicalNotation: 'A clean vertical line or bracket drawn in the outer margin directly parallel to a multi-line cohesive passage.',
    whenToUse: 'Dense derivations, multi-line arguments, or coherent narratives where individual sentences cannot be isolated without losing context.',
    pitfall: 'Underlining every single line inside the block instead of using a single clean margin bracket.',
    simLabel: 'Vertical bracket captures cohesive multi-line argument.',
    renderSimulation: () => (
      <div
        style={{
          borderLeft: '3.5px solid #8b5cf6',
          paddingLeft: '14px',
          marginLeft: '4px',
          fontStyle: 'italic',
          color: 'var(--text-primary)',
        }}
      >
        When knowledge is systematically integrated into interconnected mental schemas rather than memorized as isolated facts, learners acquire cognitive flexibility, empowering them to extrapolate first-principles across novel, unstructured domains.
      </div>
    )
  },
  {
    id: 3,
    number: 3,
    title: 'Chapter Star (★)',
    symbol: '★',
    tag: 'TECHNIQUE #3 • CORE THESIS',
    shortDesc: 'Strictly 1 star per chapter for the single central breakthrough.',
    physicalNotation: 'Exactly one bold five-pointed star drawn in the margin next to the single most critical breakthrough idea.',
    whenToUse: 'Strict limitation to ONE star per chapter for the single central breakthrough claim that anchors the entire chapter.',
    pitfall: 'Star inflation. Giving 4 or 5 stars per chapter destroys the prioritizing filter during subsequent rapid review.',
    simLabel: 'Strictly 1 star per chapter for central thesis.',
    renderSimulation: () => (
      <div style={{ display: 'flex', gap: '14px', alignItems: 'flex-start' }}>
        <span style={{ color: '#f59e0b', fontSize: '24px', lineHeight: 1, userSelect: 'none' }}>★</span>
        <div style={{ color: 'var(--text-primary)' }}>
          The human memory architecture does not function as a passive storage vault; it dynamically reconstructs knowledge through competitive activation pathways during every retrieval event.
        </div>
      </div>
    )
  },
  {
    id: 4,
    number: 4,
    title: 'Exclamation Marks (!)',
    symbol: '!',
    tag: 'TECHNIQUE #4 • ACTIONABLE HEURISTIC',
    shortDesc: 'Tagging direct, practical, real-world action steps and heuristics.',
    physicalNotation: 'A crisp exclamation mark (!) drawn in the outer margin immediately adjacent to practical action guidance.',
    whenToUse: 'Tagging direct, practical, real-world action steps, habits, behavioral heuristics, or immediate execution rules.',
    pitfall: 'Tagging interesting theoretical trivia with an exclamation mark instead of reserving it strictly for personal action steps.',
    simLabel: 'Direct behavioral rule tagged for immediate application.',
    renderSimulation: () => (
      <div style={{ display: 'flex', gap: '14px', alignItems: 'flex-start' }}>
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '26px',
            height: '26px',
            borderRadius: '6px',
            background: 'rgba(239, 68, 68, 0.14)',
            color: '#ef4444',
            fontWeight: 800,
            fontSize: '16px',
            flexShrink: 0,
            userSelect: 'none',
          }}
        >
          !
        </span>
        <div style={{ color: 'var(--text-primary)' }}>
          Wait exactly 24 to 48 hours after finishing a chapter before converting in-book marginalia into permanent digital synthesis notes.
        </div>
      </div>
    )
  },
  {
    id: 5,
    number: 5,
    title: 'Numbered Sequences (①, ②, ③)',
    symbol: '① ② ③',
    tag: 'TECHNIQUE #5 • TAXONOMY',
    shortDesc: 'Tracking sequential logic, multi-part frameworks, or sub-arguments.',
    physicalNotation: 'Circled numbers (①, ②, ③) inscribed directly adjacent to sequential points or listed elements.',
    whenToUse: 'Tracking sequential logic, multi-part frameworks, causal chains, algorithms, or tiered sub-arguments.',
    pitfall: 'Numbering items that are not logically parallel or missing sequential steps in the author’s logic flow.',
    simLabel: 'Sequential framework clearly numbered.',
    renderSimulation: () => (
      <div style={{ color: 'var(--text-primary)', lineHeight: 1.8 }}>
        To cultivate deep mastery, an active reader systematically deploys{' '}
        <span
          style={{
            display: 'inline-block',
            background: '#ede9fe',
            color: '#6d28d9',
            borderRadius: '50%',
            width: '22px',
            height: '22px',
            textAlign: 'center',
            fontSize: '12px',
            fontWeight: 800,
            lineHeight: '22px',
            margin: '0 4px',
          }}
        >
          1
        </span>
        selective in-book notation,{' '}
        <span
          style={{
            display: 'inline-block',
            background: '#ede9fe',
            color: '#6d28d9',
            borderRadius: '50%',
            width: '22px',
            height: '22px',
            textAlign: 'center',
            fontSize: '12px',
            fontWeight: 800,
            lineHeight: '22px',
            margin: '0 4px',
          }}
        >
          2
        </span>
        spaced 48-hour incubation, and{' '}
        <span
          style={{
            display: 'inline-block',
            background: '#ede9fe',
            color: '#6d28d9',
            borderRadius: '50%',
            width: '22px',
            height: '22px',
            textAlign: 'center',
            fontSize: '12px',
            fontWeight: 800,
            lineHeight: '22px',
            margin: '0 4px',
          }}
        >
          3
        </span>
        synthesis into external digital vaults.
      </div>
    )
  },
  {
    id: 6,
    number: 6,
    title: 'Key Term Circling ( ◯ )',
    symbol: '◯',
    tag: 'TECHNIQUE #6 • DEFINITION',
    shortDesc: 'Identifying and defining specialized or recurring terminology early on.',
    physicalNotation: 'A neat oval or circle drawn around a specific technical term, noun phrase, or author-coined neologism.',
    whenToUse: 'The very first time an author introduces and formally defines a specialized concept, so you can easily reference back to it later.',
    pitfall: 'Circling the term every time it appears throughout the book. Circle it only at its inaugural definition point.',
    simLabel: 'Key concept circled at definition point.',
    renderSimulation: () => (
      <div style={{ color: 'var(--text-primary)', lineHeight: 1.8 }}>
        We denote this coordination mechanism as{' '}
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            border: '2px solid #8b5cf6',
            borderRadius: '24px',
            padding: '2px 12px',
            fontWeight: 700,
            color: '#6d28d9',
            background: 'rgba(139, 92, 246, 0.09)',
            margin: '0 4px',
          }}
        >
          <span style={{ fontSize: '11px', opacity: 0.7 }}>◯</span>
          <span>Stigmergy</span>
          <span style={{ fontSize: '11px', opacity: 0.7 }}>◯</span>
        </span>{' '}
        — a process where traces left by agents in the environment stimulate subsequent problem-solving actions by others.
      </div>
    )
  },
  {
    id: 7,
    number: 7,
    title: 'Page Cross-References (↔ p.XX)',
    symbol: '↔ p.XX',
    tag: 'TECHNIQUE #7 • CONNECTION',
    shortDesc: 'Linking contradictions, parallel themes, or earlier arguments.',
    physicalNotation: 'A two-way arrow and target page number (e.g. ↔ p.42 or cf. p.118) inscribed in the outer margin.',
    whenToUse: 'Linking contradictions, parallel themes, contrasting evidence, or earlier arguments across disparate chapters.',
    pitfall: 'Writing vague margin notes like "see earlier" without the specific target page number, making verification painful.',
    simLabel: 'Precise page pointer linking contrasting arguments.',
    renderSimulation: () => (
      <div style={{ color: 'var(--text-primary)', lineHeight: 1.8 }}>
        This static equilibrium postulate{' '}
        <span
          style={{
            display: 'inline-block',
            background: '#e0f2fe',
            color: '#0284c7',
            border: '1px solid #bae6fd',
            borderRadius: '6px',
            padding: '2px 8px',
            fontSize: '12px',
            fontWeight: 700,
            margin: '0 4px',
          }}
        >
          ↔ p.47
        </span>{' '}
        directly conflicts with the empirical cascade model demonstrated in the preceding case studies.
      </div>
    )
  },
  {
    id: 8,
    number: 8,
    title: 'Marginalia (Conversational Notes)',
    symbol: '💬',
    tag: 'TECHNIQUE #8 • DIALOGUE',
    shortDesc: 'Writing unfiltered critiques, immediate questions, and personal reflections.',
    physicalNotation: 'Handwritten conversational notes in the blank margin: unfiltered questions, doubts, critiques, and personal analogies.',
    whenToUse: 'Writing unfiltered critiques, immediate questions, and emotional or intellectual reactions directly to the author.',
    pitfall: 'Passively paraphrasing what the author said instead of generating your own original critical assessment or testable counter-example.',
    simLabel: 'Direct intellectual debate with the author.',
    renderSimulation: () => (
      <div
        style={{
          display: 'flex',
          gap: '16px',
          alignItems: 'flex-start',
          background: 'rgba(245, 158, 11, 0.06)',
          padding: '14px 18px',
          borderRadius: '10px',
          borderLeft: '3px solid #f59e0b',
          flexWrap: 'wrap',
        }}
      >
        <div style={{ flex: '1 1 260px', color: 'var(--text-primary)', fontStyle: 'italic' }}>
          "Rational agents invariably optimize for expected utility across all known stochastic payoff distributions."
        </div>
        <div
          style={{
            flex: '1 1 200px',
            fontSize: '12.5px',
            color: '#b45309',
            fontFamily: 'sans-serif',
            fontWeight: 600,
            borderLeft: '1.5px dashed #f59e0b',
            paddingLeft: '12px',
          }}
        >
          💬 Margin Note: What about cognitive overload and loss aversion? Kahneman proved humans are loss-averse, not utility-maximizers!
        </div>
      </div>
    )
  }
];

export const AnnotationTechniquesSimulator = () => {
  const [selectedId, setSelectedId] = useState(6); // Default to #6 (Key Term Circling) as in the user screenshot!
  const current = ANNOTATION_TECHNIQUES.find((t) => t.id === selectedId) || ANNOTATION_TECHNIQUES[0];

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '20px',
        margin: '28px 0',
      }}
    >
      {/* Top Banner */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span
            style={{
              fontSize: '11px',
              fontWeight: 800,
              textTransform: 'uppercase',
              letterSpacing: '0.08em',
              color: 'var(--text-muted)',
            }}
          >
            SELECT AN ANNOTATION TECHNIQUE
          </span>
        </div>
        <span style={{ fontSize: '12px', color: 'var(--text-muted)', fontStyle: 'italic' }}>
          Click any technique to simulate
        </span>
      </div>

      {/* Main Grid: Left List (8 items) & Right Detail Simulation Card */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(300px, 1fr) minmax(360px, 1.25fr)',
          gap: '20px',
          alignItems: 'start',
        }}
      >
        {/* Left Column: 8 Technique Selector Cards */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {ANNOTATION_TECHNIQUES.map((tech) => {
            const isSelected = tech.id === selectedId;
            return (
              <button
                key={tech.id}
                onClick={() => setSelectedId(tech.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '12px 16px',
                  borderRadius: '12px',
                  textAlign: 'left',
                  cursor: 'pointer',
                  border: isSelected ? '1.5px solid #8b5cf6' : '1px solid var(--border)',
                  background: isSelected ? 'rgba(139, 92, 246, 0.08)' : 'var(--surface)',
                  boxShadow: isSelected ? '0 4px 16px rgba(139, 92, 246, 0.12)' : 'none',
                  transition: 'all 0.18s ease',
                  outline: 'none',
                  gap: '12px',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  {/* Number Badge */}
                  <div
                    style={{
                      width: '32px',
                      height: '32px',
                      borderRadius: '8px',
                      background: isSelected ? '#8b5cf6' : 'var(--surface-secondary)',
                      color: isSelected ? '#ffffff' : 'var(--text-secondary)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '13px',
                      fontWeight: 800,
                      flexShrink: 0,
                      transition: 'all 0.18s ease',
                    }}
                  >
                    {tech.number}
                  </div>

                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                      <span
                        style={{
                          fontSize: '13.5px',
                          fontWeight: 700,
                          color: isSelected ? '#8b5cf6' : 'var(--text-primary)',
                        }}
                      >
                        {tech.title}
                      </span>
                      <span
                        style={{
                          fontSize: '11px',
                          color: 'var(--text-muted)',
                          fontFamily: 'monospace',
                        }}
                      >
                        {tech.symbol}
                      </span>
                    </div>
                    <div
                      style={{
                        fontSize: '11.5px',
                        color: 'var(--text-secondary)',
                        marginTop: '2px',
                        lineHeight: 1.35,
                      }}
                    >
                      {tech.shortDesc}
                    </div>
                  </div>
                </div>

                <ArrowRight
                  size={15}
                  style={{
                    color: isSelected ? '#8b5cf6' : 'var(--text-muted)',
                    transform: isSelected ? 'translateX(3px)' : 'none',
                    transition: 'all 0.18s ease',
                    flexShrink: 0,
                  }}
                />
              </button>
            );
          })}
        </div>

        {/* Right Column: Detailed Simulation Card */}
        <AnimatePresence mode="wait">
          <motion.div
            key={current.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.18 }}
            style={{
              padding: '24px 26px',
              borderRadius: '16px',
              background: 'var(--surface)',
              border: '1px solid var(--border)',
              boxShadow: 'var(--card-shadow)',
              display: 'flex',
              flexDirection: 'column',
              gap: '20px',
            }}
          >
            {/* Header: Tag + Top Right Symbol */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span
                style={{
                  fontSize: '11px',
                  fontWeight: 800,
                  textTransform: 'uppercase',
                  letterSpacing: '0.06em',
                  padding: '4px 10px',
                  borderRadius: '6px',
                  background: 'rgba(139, 92, 246, 0.12)',
                  color: '#8b5cf6',
                }}
              >
                {current.tag}
              </span>

              <div
                style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '8px',
                  background: 'var(--surface-secondary)',
                  border: '1px solid var(--border)',
                  color: '#8b5cf6',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '13px',
                  fontWeight: 800,
                }}
              >
                {current.symbol}
              </div>
            </div>

            {/* Title */}
            <div>
              <h2
                style={{
                  fontSize: '22px',
                  fontWeight: 800,
                  color: 'var(--text-primary)',
                  margin: '0 0 6px 0',
                  letterSpacing: '-0.02em',
                }}
              >
                {current.title}
              </h2>
            </div>

            {/* Physical Notation */}
            <div>
              <div
                style={{
                  fontSize: '11px',
                  fontWeight: 800,
                  textTransform: 'uppercase',
                  letterSpacing: '0.06em',
                  color: 'var(--text-muted)',
                  marginBottom: '5px',
                }}
              >
                PHYSICAL NOTATION
              </div>
              <p
                style={{
                  fontSize: '13.5px',
                  color: 'var(--text-secondary)',
                  margin: 0,
                  lineHeight: 1.55,
                }}
              >
                {current.physicalNotation}
              </p>
            </div>

            {/* When To Use */}
            <div>
              <div
                style={{
                  fontSize: '11px',
                  fontWeight: 800,
                  textTransform: 'uppercase',
                  letterSpacing: '0.06em',
                  color: 'var(--text-muted)',
                  marginBottom: '5px',
                }}
              >
                WHEN TO USE
              </div>
              <p
                style={{
                  fontSize: '13.5px',
                  color: 'var(--text-secondary)',
                  margin: 0,
                  lineHeight: 1.55,
                }}
              >
                {current.whenToUse}
              </p>
            </div>

            {/* Common Pitfall Alert Box */}
            <div
              style={{
                padding: '14px 16px',
                borderRadius: '10px',
                background: 'rgba(239, 68, 68, 0.07)',
                border: '1px solid rgba(239, 68, 68, 0.22)',
              }}
            >
              <div
                style={{
                  fontSize: '11px',
                  fontWeight: 800,
                  textTransform: 'uppercase',
                  letterSpacing: '0.06em',
                  color: '#ef4444',
                  marginBottom: '4px',
                }}
              >
                COMMON PITFALL TO AVOID
              </div>
              <p
                style={{
                  fontSize: '13px',
                  color: 'var(--text-primary)',
                  margin: 0,
                  lineHeight: 1.5,
                }}
              >
                {current.pitfall}
              </p>
            </div>

            {/* Live In-Book Simulation Box */}
            <div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: '8px',
                  flexWrap: 'wrap',
                  gap: '6px',
                }}
              >
                <span
                  style={{
                    fontSize: '11px',
                    fontWeight: 800,
                    textTransform: 'uppercase',
                    letterSpacing: '0.06em',
                    color: 'var(--text-muted)',
                  }}
                >
                  LIVE IN-BOOK SIMULATION
                </span>
                <span
                  style={{
                    fontSize: '11.5px',
                    fontWeight: 600,
                    color: '#8b5cf6',
                  }}
                >
                  {current.simLabel}
                </span>
              </div>

              <div
                style={{
                  padding: '20px 22px',
                  borderRadius: '12px',
                  background: 'var(--surface-secondary)',
                  border: '1px solid var(--border)',
                  fontFamily: 'Georgia, Cambria, "Times New Roman", Times, serif',
                  fontSize: '14.5px',
                  lineHeight: 1.75,
                  boxShadow: 'inset 0 1px 3px rgba(0,0,0,0.03)',
                }}
              >
                {current.renderSimulation()}
              </div>
            </div>

          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};

export default AnnotationTechniquesSimulator;
