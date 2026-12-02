import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BookOpen,
  Download,
  Eye,
  Sparkles,
  CheckCircle2,
  Clock,
  Printer,
  ChevronRight,
  Bookmark,
  Share2,
  ArrowLeft,
  FileText,
  Lightbulb,
  AlertTriangle,
  Zap,
  Target,
  Maximize2,
  Copy,
  Check
} from 'lucide-react';
import ParticleText from '../components/ui/ParticleText';
import AnnotationTechniquesSimulator from '../components/notes/AnnotationTechniquesSimulator';
import { useToast } from '../context/ToastContext';

// High-Yield, Easy-To-Understand Summarized Notes Catalog
const SUMMARIZED_NOTES = [
  {
    id: 'active-reading',
    title: 'Active Reading Mastery',
    category: 'Cognitive Skills',
    readTime: '4 min read',
    accentColor: '#16cca8',
    summary: 'The comprehensive guide to transforming from a passive text highlighter into an active conversational thinker with the author.',
    sections: [
      {
        heading: '1. The Core Paradigm: Reading as an Active Dialogue',
        icon: '💡',
        content: [
          'The Illusion of Competence: Passively highlighting sentences creates familiarity, not understanding. Over 80% is forgotten within 48 hours without cognitive struggle.',
          'Adversarial Stance: Treat the author as an equal sitting across from you. Ask: Where does this assumption fail? What counterexamples did the author omit?',
          'The Extraction Rule: In-book marks are temporary capture tools. Permanent knowledge only happens when you re-explain concepts in your own words.'
        ]
      },
      {
        heading: '2. The 8 High-Yield In-Book Notation Codes',
        icon: '⚡',
        content: [
          '1. Selective Underlining (──────): Underline fewer than 15 words per page. Focus only on the core operative clause; omit filler.',
          '2. Margin Lines (│ or [ ]): Use a single vertical bracket in the outer margin to capture a 3 to 8 line coherent narrative or dense proof.',
          '3. Chapter Star (★): Strictly limited to ONE star per chapter. Awarded solely to the central breakthrough claim of that chapter.',
          '4. Exclamation Mark (!): Tagging direct, practical, real-world action steps, habits, or behavioral heuristics.',
          '5. Numbered Sequences (①, ②, ③): Tracking multi-part taxonomies, step-by-step frameworks, or tiered causal chains.',
          '6. Key Term Circling ( ◯ ): Circling specialized terminology and neologisms exclusively at their first formal definition point.',
          '7. Page Cross-References (↔ p.XX): Inscribing page pointers in the margin to expose contradictions or parallel proofs across chapters.',
          '8. Marginalia (💬): Unfiltered handwriting in the blank space to debate, challenge, or connect ideas to personal projects.'
        ]
      },
      {
        heading: '3. The 48-Hour Incubation & External Synthesis Workflow',
        icon: '🔄',
        content: [
          'Step 1 (In-Book Capture): Stay in reading flow with pen in hand. Never stop reading to open external apps or write long summaries.',
          'Step 2 (The 48-Hour Incubation Filter): Wait 24 to 48 hours after finishing a chapter. Revisit only your marked stars and brackets with fresh eyes. Ruthlessly discard 30% that now seems trivial.',
          'Step 3 (One-Page Synthesis): In your digital notebook or StudyBuddy vault, write a 1-page summary using your own vocabulary. Never copy verbatim quotes longer than one sentence.'
        ]
      },
      {
        heading: '4. Common Traps to Avoid',
        icon: '⚠️',
        content: [
          'Highlighter Fatigue: If more than 20% of a page is highlighted, nothing is emphasized.',
          'Star Inflation: Giving multiple stars per chapter dilutes focus. Force yourself to pick the single linchpin thesis.',
          'Vague Cross-References: Writing "see earlier chapter" without the exact page number renders the link useless during revision.'
        ]
      }
    ]
  },
  {
    id: 'dbms-transactions',
    title: 'DBMS Concurrency & ACID',
    category: 'Computer Science',
    readTime: '5 min read',
    accentColor: '#C88A5A',
    summary: 'Essential concepts of database transaction management, isolation levels, serializability, and two-phase locking protocols.',
    sections: [
      {
        heading: '1. The ACID Paradigm Explained Simply',
        icon: '💡',
        content: [
          'Atomicity ("All or Nothing"): A transaction executes completely or rolls back entirely to its initial state using Undo logs.',
          'Consistency ("Rule Preservation"): Database state transitions from one valid state satisfying all schema constraints to another.',
          'Isolation ("Apparent Exclusivity"): Concurrent execution of transactions produces the same state as if they ran serially one after another.',
          'Durability ("Permanent State"): Once committed, updates survive power loss and crashes via Write-Ahead Logging (WAL) and Redo logs.'
        ]
      },
      {
        heading: '2. Schedules & Serializability',
        icon: '⚡',
        content: [
          'Conflict Serializability: A schedule is conflict serializable if it can be transformed into a serial schedule by swapping non-conflicting adjacent operations.',
          'Conflict Conditions: Two operations conflict if they belong to different transactions, access the exact same data item, and at least one is a WRITE operation.',
          'Precedence Graph (Serialization Graph): Nodes represent transactions; directed edge Ti → Tj exists if Ti accesses an item before Tj writes/reads it. If acyclic (no loops), the schedule is conflict serializable.'
        ]
      },
      {
        heading: '3. Concurrency Control: Two-Phase Locking (2PL)',
        icon: '🔒',
        content: [
          'Growing Phase: The transaction may acquire shared (read) or exclusive (write) locks, but cannot release any lock.',
          'Lock Point: The moment the final lock is obtained.',
          'Shrinking Phase: The transaction releases locks gradually, but cannot acquire any new lock.',
          'Strict 2PL: All exclusive locks are held until transaction commit/abort. Guarantees conflict serializability and prevents cascading aborts.'
        ]
      },
      {
        heading: '4. High-Yield Revision Takeaways',
        icon: '🎯',
        content: [
          'Basic 2PL ensures conflict serializability but does NOT prevent deadlocks (use Wait-Die or Wound-Wait for prevention).',
          'Strict 2PL eliminates cascading rollbacks, making it the industry standard in commercial relational databases.',
          'Dirty Read (Read Uncommitted): Reading uncommitted changes made by another active transaction that might subsequently abort.'
        ]
      }
    ]
  },
  {
    id: 'ai-heuristics',
    title: 'AI Search & Heuristics',
    category: 'Artificial Intelligence',
    readTime: '4 min read',
    accentColor: '#D9A441',
    summary: 'Mastering state-space formulation, informed vs uninformed search, A* admissibility, and heuristic design principles.',
    sections: [
      {
        heading: '1. State Space Problem Formulation',
        icon: '💡',
        content: [
          'Components: Initial State, Actions(s), Transition Model Result(s, a), Goal Test, and Path Cost c(s, a, s\').',
          'Search Strategy Evaluation: Completeness (finds solution if one exists), Time Complexity, Space Complexity, and Optimality (finds lowest-cost path).'
        ]
      },
      {
        heading: '2. The A* Search Algorithm & Evaluation Function',
        icon: '⚡',
        content: [
          'Evaluation Function: f(n) = g(n) + h(n), where g(n) is the exact cost from start to node n, and h(n) is the estimated cost from n to goal.',
          'Admissibility: A heuristic h(n) is admissible if it never overestimates the true cost to reach the goal (h(n) <= h*(n)). Guarantee for tree search optimality.',
          'Consistency (Monotonicity): h(n) <= c(n, a, n\') + h(n\'). A consistent heuristic guarantees graph search optimality without reopening closed nodes.'
        ]
      },
      {
        heading: '3. Dominance & Heuristic Design',
        icon: '🎯',
        content: [
          'Dominance: If h2(n) >= h1(n) for all non-goal nodes n (and both are admissible), h2 dominates h1. A* with h2 expands fewer or equal nodes than with h1.',
          'Relaxed Problems: Construct admissible heuristics by removing constraints from the original problem (e.g. Manhattan distance in the 8-puzzle ignores tile blocking).'
        ]
      }
    ]
  }
];

export const NotesPage = () => {
  const { success } = useToast();
  const [selectedNote, setSelectedNote] = useState(SUMMARIZED_NOTES[0]);
  const [isReadingMode, setIsReadingMode] = useState(false);
  const [copied, setCopied] = useState(false);
  const readerRef = useRef(null);

  // Directly open note reader
  const handleOpenNote = (note) => {
    setSelectedNote(note);
    setIsReadingMode(true);
    setTimeout(() => {
      if (readerRef.current) {
        readerRef.current.scrollIntoView({ behavior: 'smooth' });
      }
    }, 150);
  };

  // One-click PDF generation via native print-optimized document stream
  const handleDownloadPDF = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert('Please allow popups to download your PDF.');
      return;
    }

    const htmlContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8" />
          <title>${selectedNote.title} - StudyBuddy AI Notes</title>
          <style>
            @page {
              size: A4;
              margin: 18mm 20mm 20mm 20mm;
            }
            body {
              font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
              color: #1a202c;
              line-height: 1.6;
              padding: 0;
              margin: 0;
            }
            .header {
              border-bottom: 2px solid ${selectedNote.accentColor};
              padding-bottom: 14px;
              margin-bottom: 24px;
            }
            .badge {
              display: inline-block;
              background: #f3f4f6;
              color: #4b5563;
              font-size: 11px;
              font-weight: 700;
              text-transform: uppercase;
              letter-spacing: 0.05em;
              padding: 3px 8px;
              border-radius: 4px;
              margin-bottom: 8px;
            }
            h1 {
              font-size: 26px;
              font-weight: 800;
              color: #111827;
              margin: 4px 0 8px 0;
              letter-spacing: -0.02em;
            }
            .summary {
              font-size: 14px;
              color: #4b5563;
              background: #f9fafb;
              border-left: 4px solid ${selectedNote.accentColor};
              padding: 12px 16px;
              border-radius: 4px;
              margin-bottom: 24px;
              font-style: italic;
            }
            .section {
              margin-bottom: 22px;
              page-break-inside: avoid;
            }
            .section-title {
              font-size: 16px;
              font-weight: 700;
              color: #1f2937;
              border-bottom: 1px solid #e5e7eb;
              padding-bottom: 6px;
              margin-bottom: 10px;
            }
            ul {
              margin: 0;
              padding-left: 22px;
            }
            li {
              font-size: 13.5px;
              margin-bottom: 8px;
              color: #374151;
            }
            .footer {
              margin-top: 36px;
              border-top: 1px solid #e5e7eb;
              padding-top: 12px;
              font-size: 11px;
              color: #9ca3af;
              display: flex;
              justify-content: space-between;
            }
          </style>
        </head>
        <body>
          <div class="header">
            <div class="badge">${selectedNote.category} • ${selectedNote.readTime}</div>
            <h1>${selectedNote.title}</h1>
            <div class="summary">${selectedNote.summary}</div>
          </div>

          ${selectedNote.sections
            .map(
              (sec) => `
            <div class="section">
              <div class="section-title">${sec.icon} ${sec.heading}</div>
              <ul>
                ${sec.content.map((item) => `<li>${item}</li>`).join('')}
              </ul>
            </div>
          `
            )
            .join('')}

          <div class="footer">
            <span>StudyBuddy AI — Personalized Academic Support</span>
            <span>Downloaded on ${new Date().toLocaleDateString()}</span>
          </div>

          <script>
            window.onload = function() {
              window.print();
            }
          </script>
        </body>
      </html>
    `;

    printWindow.document.write(htmlContent);
    printWindow.document.close();
    success(`Generated printable PDF for "${selectedNote.title}"!`);
  };

  const handleCopyNote = () => {
    const text =
      `# ${selectedNote.title}\n` +
      `*${selectedNote.category} • ${selectedNote.readTime}*\n\n` +
      `${selectedNote.summary}\n\n` +
      selectedNote.sections
        .map((s) => `### ${s.heading}\n` + s.content.map((c) => `- ${c}`).join('\n'))
        .join('\n\n');

    navigator.clipboard.writeText(text);
    setCopied(true);
    success('Note copied to clipboard in clean Markdown!');
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '28px', maxWidth: '1100px', margin: '0 auto', paddingBottom: '60px' }}>
      
      {/* ========================================================================= */}
      {/* 1. INTERACTIVE PARTICLE TEXT HERO HEADING */}
      {/* ========================================================================= */}
      <div
        className="workspace-card"
        style={{
          background: 'var(--surface)',
          padding: '24px 20px',
          textAlign: 'center',
          position: 'relative',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
          <span
            style={{
              fontSize: '11px',
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.08em',
              padding: '3px 10px',
              borderRadius: '6px',
              background: 'rgba(22, 204, 168, 0.12)',
              color: '#16cca8',
            }}
          >
            Interactive Concept Heading
          </span>
          <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
            • Click the animated text to open notes
          </span>
        </div>

        {/* Dynamic Interactive ParticleText Component */}
        <div style={{ width: '100%', height: 260, maxWidth: '900px', margin: '0 auto' }}>
          <ParticleText
            text={selectedNote.title}
            particleSize={2.2}
            density={4}
            color="currentColor"
            highlightColor="#16cca8"
            highlightMode="motion"
            shape="circle"
            intro="gather"
            scatter={190}
            gatherDuration={1600}
            stagger={420}
            clickBurst
            burstStrength={1}
            pointerRepel={42}
            repelRadius={120}
            idleDrift={0.8}
            trigger="mount"
            fontSize="clamp(2.6rem, 7.5vw, 4.8rem)"
            fontWeight={800}
            fontFamily="Plus Jakarta Sans, sans-serif"
            glow
            onClick={() => handleOpenNote(selectedNote)}
          />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '12px', flexWrap: 'wrap', justifyContent: 'center' }}>
          <span style={{ fontSize: '12.5px', color: 'var(--text-secondary)' }}>
            Switch Topic:
          </span>
          {SUMMARIZED_NOTES.map((note) => {
            const isSelected = selectedNote.id === note.id;
            return (
              <button
                key={note.id}
                onClick={() => {
                  setSelectedNote(note);
                  setIsReadingMode(false);
                }}
                style={{
                  padding: '6px 14px',
                  borderRadius: '20px',
                  fontSize: '12px',
                  fontWeight: 600,
                  border: isSelected ? '1.5px solid #16cca8' : '1px solid var(--border)',
                  background: isSelected ? 'rgba(22, 204, 168, 0.12)' : 'var(--surface-secondary)',
                  color: isSelected ? '#16cca8' : 'var(--text-secondary)',
                  cursor: 'pointer',
                  transition: 'all var(--motion-fast)',
                }}
              >
                {note.title}
              </button>
            );
          })}
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 2. SUMMARIZED NOTES PREVIEW & ACTION BAR */}
      {/* ========================================================================= */}
      <div
        className="workspace-card"
        style={{
          padding: '20px 24px',
          background: 'var(--surface)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '14px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div
            style={{
              width: '40px',
              height: '40px',
              borderRadius: '10px',
              background: 'rgba(22, 204, 168, 0.12)',
              color: '#16cca8',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <BookOpen size={20} />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <h3 style={{ fontSize: '16px', fontWeight: 700, margin: 0, color: 'var(--text-primary)' }}>
                {selectedNote.title}
              </h3>
              <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                ({selectedNote.readTime})
              </span>
            </div>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', margin: '2px 0 0 0' }}>
              {selectedNote.summary}
            </p>
          </div>
        </div>

        {/* Action Buttons: Direct Read & Download PDF */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <button
            onClick={() => handleOpenNote(selectedNote)}
            className="btn-primary"
            style={{
              padding: '8px 16px',
              fontSize: '13px',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              background: '#16cca8',
              borderColor: '#16cca8',
              color: '#0D1412',
              fontWeight: 700,
            }}
          >
            <Eye size={15} />
            <span>Read on Website</span>
          </button>

          <button
            onClick={handleDownloadPDF}
            className="btn-secondary"
            style={{
              padding: '8px 16px',
              fontSize: '13px',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
            }}
            title="Download formatted PDF document"
          >
            <Download size={15} />
            <span>Download PDF</span>
          </button>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 3. DIRECT WEBSITE NOTES READER (NO DOWNLOAD REQUIRED) */}
      {/* ========================================================================= */}
      <div ref={readerRef}>
        <AnimatePresence>
          {isReadingMode && (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 16 }}
              transition={{ duration: 0.25 }}
              className="workspace-card"
              style={{
                padding: '36px',
                background: 'var(--surface)',
                borderRadius: '16px',
                border: '1px solid var(--border)',
                boxShadow: 'var(--card-shadow-hover)',
              }}
            >
              {/* Document Header */}
              <div style={{ borderBottom: '2px solid var(--border)', paddingBottom: '20px', marginBottom: '28px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span
                      style={{
                        fontSize: '11px',
                        fontWeight: 700,
                        textTransform: 'uppercase',
                        padding: '3px 8px',
                        borderRadius: '4px',
                        background: 'rgba(22, 204, 168, 0.12)',
                        color: '#16cca8',
                      }}
                    >
                      {selectedNote.category}
                    </span>
                    <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                      • {selectedNote.readTime}
                    </span>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <button
                      onClick={handleCopyNote}
                      className="btn-ghost"
                      style={{ padding: '6px 12px', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '5px' }}
                    >
                      {copied ? <Check size={14} color="var(--success)" /> : <Copy size={14} />}
                      <span>{copied ? 'Copied' : 'Copy Text'}</span>
                    </button>
                    <button
                      onClick={handleDownloadPDF}
                      className="btn-secondary"
                      style={{ padding: '6px 12px', fontSize: '12px', display: 'flex', alignItems: 'center', gap: '5px' }}
                    >
                      <Download size={14} />
                      <span>Download PDF</span>
                    </button>
                  </div>
                </div>

                <h1 style={{ fontSize: '28px', fontWeight: 800, color: 'var(--text-primary)', margin: '0 0 10px 0', letterSpacing: '-0.02em' }}>
                  {selectedNote.title}
                </h1>
                <p style={{ fontSize: '14.5px', color: 'var(--text-secondary)', lineHeight: 1.6, margin: 0, fontStyle: 'italic' }}>
                  {selectedNote.summary}
                </p>
              </div>

              {/* Sections Breakdown */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
                {selectedNote.sections.map((section, idx) => (
                  <div
                    key={idx}
                    style={{
                      padding: '20px 24px',
                      borderRadius: '12px',
                      background: 'var(--bg)',
                      border: '1px solid var(--border)',
                    }}
                  >
                    <h3
                      style={{
                        fontSize: '16.5px',
                        fontWeight: 700,
                        color: 'var(--text-primary)',
                        marginBottom: '14px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                      }}
                    >
                      <span>{section.icon}</span>
                      <span>{section.heading}</span>
                    </h3>

                    <ul style={{ margin: 0, paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                      {section.content.map((point, pIdx) => (
                        <li
                          key={pIdx}
                          style={{
                            fontSize: '13.5px',
                            color: 'var(--text-secondary)',
                            lineHeight: 1.65,
                          }}
                        >
                          {point}
                        </li>
                      ))}
                    </ul>

                    {/* Interactive In-Book Annotation Simulation Studio */}
                    {selectedNote.id === 'active-reading' && idx === 1 && (
                      <div style={{ marginTop: '24px', paddingTop: '20px', borderTop: '1px solid var(--border)' }}>
                        <AnnotationTechniquesSimulator />
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {/* Document Footer */}
              <div
                style={{
                  marginTop: '36px',
                  paddingTop: '18px',
                  borderTop: '1px solid var(--border)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: '12px',
                }}
              >
                <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                  StudyBuddy AI High-Yield Notes • Ready for study & revision
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <button
                    onClick={handleDownloadPDF}
                    className="btn-primary"
                    style={{ padding: '8px 16px', fontSize: '12.5px', display: 'flex', alignItems: 'center', gap: '6px' }}
                  >
                    <Download size={14} />
                    <span>Download as PDF</span>
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

    </div>
  );
};

export default NotesPage;
