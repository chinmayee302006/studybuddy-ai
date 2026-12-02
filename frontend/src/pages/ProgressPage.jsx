import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BarChart3,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Sparkles,
  ArrowRight,
  BookOpen,
  Layers,
  MessageSquare,
  Zap,
  Target,
  ChevronRight,
  Filter,
  Sliders,
  HelpCircle,
  RefreshCw,
  Award,
  X,
  RotateCw,
  RotateCcw
} from 'lucide-react';
import {
  ResponsiveContainer,
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
} from 'recharts';
import confetti from 'canvas-confetti';
import { useToast } from '../context/ToastContext';
import knowledgeService from '../services/knowledgeService';

// 7-Day Retention Trend Data
const RETENTION_HISTORY = [
  { day: 'Mon', accuracy: 72, reviews: 18 },
  { day: 'Tue', accuracy: 75, reviews: 24 },
  { day: 'Wed', accuracy: 68, reviews: 14 },
  { day: 'Thu', accuracy: 82, reviews: 32 },
  { day: 'Fri', accuracy: 78, reviews: 28 },
  { day: 'Sat', accuracy: 86, reviews: 40 },
  { day: 'Sun', accuracy: 92, reviews: 45 },
];

export const ProgressPage = ({ onNavigate }) => {
  const { success } = useToast();
  const [topics, setTopics] = useState(() => knowledgeService.getTopics());
  const [selectedFilter, setSelectedFilter] = useState('all'); // all, gap, fragile, mastered
  const [selectedDomain, setSelectedDomain] = useState('all');
  const [selectedTopicId, setSelectedTopicId] = useState('dbms-2pl');
  const [remediationCount, setRemediationCount] = useState(1);

  // Active Recall In-Situ Practice Modal State
  const [practiceModalOpen, setPracticeModalOpen] = useState(false);
  const [currentCardIdx, setCurrentCardIdx] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [sessionResults, setSessionResults] = useState([]);
  const [practiceFinished, setPracticeFinished] = useState(false);

  // Sync state with storage events
  useEffect(() => {
    const handleUpdate = (e) => {
      if (e.detail) {
        setTopics(e.detail);
      } else {
        setTopics(knowledgeService.getTopics());
      }
    };
    window.addEventListener('studybuddy-knowledge-updated', handleUpdate);
    return () => window.removeEventListener('studybuddy-knowledge-updated', handleUpdate);
  }, []);

  // Active inspected topic
  const activeTopic = useMemo(() => {
    return topics.find((t) => t.id === selectedTopicId) || topics[0];
  }, [topics, selectedTopicId]);

  // Practice cards for current topic
  const practiceCards = useMemo(() => {
    return activeTopic.practiceCards && activeTopic.practiceCards.length > 0
      ? activeTopic.practiceCards
      : [
          {
            id: 'gen1',
            front: `Core Principle of ${activeTopic.title}: What is the foundational premise?`,
            back: `Detailed solution and conceptual explanation for ${activeTopic.title}. Focus on the underlying rules and avoid standard misconceptions.`,
            hint: 'Recall the first-principles definition from your study notes.'
          },
          {
            id: 'gen2',
            front: `How does ${activeTopic.title} prevent errors under edge cases?`,
            back: `By enforcing strict invariants and verifying prerequisites before state transitions occur.`,
            hint: 'Think of stability under concurrent access.'
          }
        ];
  }, [activeTopic]);

  // Filtered topics
  const visibleTopics = useMemo(() => {
    return topics.filter((t) => {
      if (selectedFilter !== 'all' && t.status !== selectedFilter) return false;
      if (selectedDomain !== 'all' && t.domain !== selectedDomain) return false;
      return true;
    });
  }, [topics, selectedFilter, selectedDomain]);

  // High-level aggregate metrics
  const stats = useMemo(() => {
    const total = topics.length;
    const gaps = topics.filter((t) => t.status === 'gap').length;
    const fragile = topics.filter((t) => t.status === 'fragile').length;
    const mastered = topics.filter((t) => t.status === 'mastered').length;
    const avgMastery = Math.round(
      topics.reduce((acc, curr) => acc + curr.mastery, 0) / Math.max(total, 1)
    );
    return { total, gaps, fragile, mastered, avgMastery };
  }, [topics]);

  // Dynamic Radar Chart Data computed from active topics
  const radarData = useMemo(() => {
    const findMastery = (id) => topics.find((t) => t.id === id)?.mastery || 70;
    return [
      { pillar: 'Transactions & ACID', current: findMastery('dbms-acid'), target: 85 },
      { pillar: 'Concurrency & 2PL', current: findMastery('dbms-2pl'), target: 85 },
      { pillar: 'Search & Heuristics', current: Math.round((findMastery('ai-heuristics') + findMastery('ai-dominance')) / 2), target: 85 },
      { pillar: 'Memory & Paging', current: findMastery('os-paging'), target: 85 },
      { pillar: 'Active Annotation', current: findMastery('cog-annotation'), target: 85 },
      { pillar: 'Cognitive Retrieval', current: findMastery('cog-dialogue'), target: 85 },
    ];
  }, [topics]);

  // Simulated exam readiness score based on slider
  const simulatedReadiness = useMemo(() => {
    const base = stats.avgMastery;
    const boost = remediationCount * 4.5;
    return Math.min(98, Math.round(base + boost));
  }, [stats.avgMastery, remediationCount]);

  // Launch In-Situ Practice Drill
  const handleStartPractice = () => {
    setCurrentCardIdx(0);
    setIsFlipped(false);
    setSessionResults([]);
    setPracticeFinished(false);
    setPracticeModalOpen(true);
  };

  // Answer card in drill
  const handleAnswerCard = (rating) => {
    const updatedResults = [...sessionResults, { cardId: practiceCards[currentCardIdx].id, rating }];
    setSessionResults(updatedResults);

    if (currentCardIdx + 1 < practiceCards.length) {
      setIsFlipped(false);
      setCurrentCardIdx((prev) => prev + 1);
    } else {
      // Completed all cards!
      setPracticeFinished(true);
      
      // Calculate boost based on ratings
      const goodOrEasy = updatedResults.filter((r) => r.rating === 'easy' || r.rating === 'good').length;
      const boostAmount = Math.max(35, Math.round((goodOrEasy / updatedResults.length) * 52));

      // Remediate in persistent store
      const updated = knowledgeService.remediateTopic(activeTopic.id, boostAmount);
      setTopics(updated);

      confetti({
        particleCount: 80,
        spread: 90,
        origin: { y: 0.55 },
      });

      success(`🎉 Gap Remediated! "${activeTopic.title}" mastery increased by +${boostAmount}%!`);
    }
  };

  const handleResetData = () => {
    const initial = knowledgeService.resetAll();
    setTopics(initial);
    success('Knowledge Model reset to initial diagnostic baseline.');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', maxWidth: '1240px', margin: '0 auto', paddingBottom: '60px' }}>
      
      {/* ========================================================================= */}
      {/* 1. TOP HEADER & EXECUTIVE OVERVIEW                                        */}
      {/* ========================================================================= */}
      <div
        className="workspace-card"
        style={{
          padding: '24px 28px',
          background: 'var(--surface)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '16px',
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
            <span
              style={{
                fontSize: '11px',
                fontWeight: 800,
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
                padding: '3px 8px',
                borderRadius: '6px',
                background: 'rgba(22, 204, 168, 0.12)',
                color: '#16cca8',
              }}
            >
              Knowledge Tracing Engine
            </span>
            <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
              • Continuous Gap Analysis & Active Recall Sync
            </span>
          </div>
          <h1 style={{ fontSize: '26px', fontWeight: 800, color: 'var(--text-primary)', margin: '2px 0 4px 0' }}>
            Learner Knowledge Model & Gap Analysis
          </h1>
          <p style={{ fontSize: '13.5px', color: 'var(--text-secondary)', margin: 0 }}>
            Dynamic diagnostic tracing pinpointing conceptual weaknesses so you master what matters before exams.
          </p>
        </div>

        {/* Action Buttons */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <button
            onClick={() => {
              setSelectedFilter(selectedFilter === 'gap' ? 'all' : 'gap');
              success(selectedFilter === 'gap' ? 'Showing all topics' : 'Filtered to Critical Knowledge Gaps only!');
            }}
            className="btn-secondary"
            style={{
              padding: '9px 16px',
              fontSize: '13px',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              background: selectedFilter === 'gap' ? 'rgba(239, 68, 68, 0.14)' : undefined,
              borderColor: selectedFilter === 'gap' ? '#ef4444' : undefined,
              color: selectedFilter === 'gap' ? '#ef4444' : undefined,
            }}
          >
            <AlertTriangle size={15} color={selectedFilter === 'gap' ? '#ef4444' : 'currentColor'} />
            <span>{selectedFilter === 'gap' ? 'Show All' : `Show Gaps (${stats.gaps})`}</span>
          </button>

          <button
            onClick={handleStartPractice}
            className="btn-primary"
            style={{
              padding: '9px 16px',
              fontSize: '13px',
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              background: '#16cca8',
              borderColor: '#16cca8',
              color: '#04070c',
            }}
          >
            <Zap size={15} />
            <span>Practice Active Recall</span>
          </button>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 2. STATS KPI TILES                                                        */}
      {/* ========================================================================= */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px' }}>
        
        {/* Exam Readiness Index */}
        <div
          className="workspace-card"
          style={{
            padding: '20px 22px',
            background: 'var(--surface)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div>
            <span style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: 600 }}>Exam Readiness</span>
            <div style={{ fontSize: '28px', fontWeight: 800, color: '#16cca8', margin: '4px 0' }}>
              {stats.avgMastery}%
            </div>
            <span style={{ fontSize: '11.5px', color: 'var(--text-secondary)' }}>
              Target: <strong>85%</strong> (Active Sync)
            </span>
          </div>
          <div
            style={{
              width: '46px',
              height: '46px',
              borderRadius: '12px',
              background: 'rgba(22, 204, 168, 0.12)',
              color: '#16cca8',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Award size={24} />
          </div>
        </div>

        {/* Critical Gaps Tile */}
        <div
          className="workspace-card"
          style={{
            padding: '20px 22px',
            background: 'var(--surface)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            border: stats.gaps > 0 ? '1px solid rgba(239, 68, 68, 0.25)' : '1px solid var(--border)',
          }}
        >
          <div>
            <span style={{ fontSize: '12px', color: '#ef4444', fontWeight: 700 }}>Critical Gaps</span>
            <div style={{ fontSize: '28px', fontWeight: 800, color: '#ef4444', margin: '4px 0' }}>
              {stats.gaps} <span style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-muted)' }}>topics</span>
            </div>
            <span style={{ fontSize: '11.5px', color: 'var(--text-secondary)' }}>
              {stats.gaps === 0 ? 'All gaps remediated! 🎉' : 'Requires active recall practice'}
            </span>
          </div>
          <div
            style={{
              width: '46px',
              height: '46px',
              borderRadius: '12px',
              background: 'rgba(239, 68, 68, 0.12)',
              color: '#ef4444',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <AlertTriangle size={24} />
          </div>
        </div>

        {/* Fragile Topics */}
        <div
          className="workspace-card"
          style={{
            padding: '20px 22px',
            background: 'var(--surface)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div>
            <span style={{ fontSize: '12px', color: '#f59e0b', fontWeight: 700 }}>Fragile Topics</span>
            <div style={{ fontSize: '28px', fontWeight: 800, color: '#f59e0b', margin: '4px 0' }}>
              {stats.fragile} <span style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-muted)' }}>topics</span>
            </div>
            <span style={{ fontSize: '11.5px', color: 'var(--text-secondary)' }}>
              Decay within 48–72 hours
            </span>
          </div>
          <div
            style={{
              width: '46px',
              height: '46px',
              borderRadius: '12px',
              background: 'rgba(245, 158, 11, 0.12)',
              color: '#f59e0b',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Clock size={24} />
          </div>
        </div>

        {/* Mastered Topics */}
        <div
          className="workspace-card"
          style={{
            padding: '20px 22px',
            background: 'var(--surface)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div>
            <span style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: 600 }}>Mastered</span>
            <div style={{ fontSize: '28px', fontWeight: 800, color: 'var(--text-primary)', margin: '4px 0' }}>
              {stats.mastered} <span style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-muted)' }}>topics</span>
            </div>
            <span style={{ fontSize: '11.5px', color: 'var(--text-secondary)' }}>
              Solid retention stability
            </span>
          </div>
          <div
            style={{
              width: '46px',
              height: '46px',
              borderRadius: '12px',
              background: 'var(--surface-secondary)',
              color: '#16cca8',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <CheckCircle2 size={24} />
          </div>
        </div>

      </div>

      {/* ========================================================================= */}
      {/* 3. MAIN SECTION: MASTERY MATRIX & RADAR (LEFT) vs GAP DIAGNOSIS (RIGHT)    */}
      {/* ========================================================================= */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1.45fr) minmax(360px, 1fr)',
          gap: '20px',
          alignItems: 'start',
        }}
      >
        {/* ===================================================================== */}
        {/* LEFT COLUMN: RADAR + TOPIC MATRIX                                      */}
        {/* ===================================================================== */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          {/* Radar Chart: Cognitive Pillar Balance */}
          <div
            className="workspace-card"
            style={{
              padding: '24px',
              background: 'var(--surface)',
              borderRadius: '16px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
              <div>
                <h3 style={{ fontSize: '16px', fontWeight: 700, margin: 0, color: 'var(--text-primary)' }}>
                  Cognitive Mastery Radar
                </h3>
                <p style={{ fontSize: '12.5px', color: 'var(--text-muted)', margin: '2px 0 0 0' }}>
                  Live proficiencies dynamically synchronized with your active recall drill history.
                </p>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '11.5px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#16cca8' }} />
                  <span style={{ color: 'var(--text-secondary)' }}>Your Mastery</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: 'rgba(255,255,255,0.3)' }} />
                  <span style={{ color: 'var(--text-muted)' }}>Target (85%)</span>
                </div>
              </div>
            </div>

            <div style={{ width: '100%', height: '280px' }}>
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={radarData}>
                  <PolarGrid stroke="var(--border)" strokeOpacity={0.6} />
                  <PolarAngleAxis dataKey="pillar" tick={{ fill: 'var(--text-secondary)', fontSize: 11 }} />
                  <PolarRadiusAxis angle={30} domain={[0, 100]} stroke="var(--border)" tick={false} />
                  <Radar name="Target Goal" dataKey="target" stroke="rgba(255, 255, 255, 0.25)" fill="rgba(255, 255, 255, 0.05)" fillOpacity={0.2} strokeDasharray="3 3" />
                  <Radar name="Your Mastery" dataKey="current" stroke="#16cca8" fill="#16cca8" fillOpacity={0.35} />
                  <Tooltip
                    contentStyle={{
                      background: 'var(--surface)',
                      border: '1px solid var(--border)',
                      borderRadius: '8px',
                      fontSize: '12px',
                    }}
                  />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Topic-by-Topic Mastery Matrix */}
          <div
            className="workspace-card"
            style={{
              padding: '24px',
              background: 'var(--surface)',
              borderRadius: '16px',
            }}
          >
            {/* Filter Bar */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px', marginBottom: '18px' }}>
              <div>
                <h3 style={{ fontSize: '16px', fontWeight: 700, margin: 0, color: 'var(--text-primary)' }}>
                  Topic Mastery Tracing Matrix
                </h3>
                <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                  Select any topic to inspect misconception & practice its active recall deck.
                </span>
              </div>

              {/* Status Filter Pills */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                {[
                  { id: 'all', label: 'All' },
                  { id: 'gap', label: '🚨 Gaps', color: '#ef4444' },
                  { id: 'fragile', label: '⏳ Fragile', color: '#f59e0b' },
                  { id: 'mastered', label: '🌟 Mastered', color: '#16cca8' },
                ].map((f) => {
                  const isSelected = selectedFilter === f.id;
                  return (
                    <button
                      key={f.id}
                      onClick={() => setSelectedFilter(f.id)}
                      style={{
                        padding: '4px 10px',
                        borderRadius: '16px',
                        fontSize: '11.5px',
                        fontWeight: 700,
                        cursor: 'pointer',
                        border: isSelected ? '1px solid var(--text-primary)' : '1px solid var(--border)',
                        background: isSelected ? 'var(--text-primary)' : 'var(--surface-secondary)',
                        color: isSelected ? 'var(--bg)' : 'var(--text-secondary)',
                        transition: 'all 0.15s ease',
                      }}
                    >
                      {f.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Topic List */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {visibleTopics.map((topic) => {
                const isSelected = topic.id === activeTopic.id;
                const isGap = topic.status === 'gap';
                const isFragile = topic.status === 'fragile';

                let accent = '#16cca8';
                if (isGap) accent = '#ef4444';
                else if (isFragile) accent = '#f59e0b';

                return (
                  <button
                    key={topic.id}
                    onClick={() => setSelectedTopicId(topic.id)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '14px 18px',
                      borderRadius: '12px',
                      textAlign: 'left',
                      cursor: 'pointer',
                      border: isSelected ? `1.5px solid ${accent}` : '1px solid var(--border)',
                      background: isSelected ? 'var(--surface-secondary)' : 'var(--surface)',
                      boxShadow: isSelected ? `0 4px 14px ${accent}18` : 'none',
                      transition: 'all 0.16s ease',
                      gap: '12px',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flex: 1 }}>
                      {/* Score Badge */}
                      <div
                        style={{
                          width: '38px',
                          height: '38px',
                          borderRadius: '8px',
                          background: `${accent}18`,
                          color: accent,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontWeight: 800,
                          fontSize: '13px',
                          flexShrink: 0,
                          transition: 'all 0.3s ease',
                        }}
                      >
                        {topic.mastery}%
                      </div>

                      <div>
                        <div style={{ fontSize: '13.5px', fontWeight: 700, color: 'var(--text-primary)' }}>
                          {topic.title}
                        </div>
                        <div style={{ fontSize: '11.5px', color: 'var(--text-muted)', marginTop: '2px' }}>
                          {topic.domain} • {topic.examFrequency} • Last: {topic.lastPracticed}
                        </div>
                      </div>
                    </div>

                    {/* Status Pill */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span
                        style={{
                          fontSize: '11px',
                          fontWeight: 700,
                          padding: '3px 8px',
                          borderRadius: '6px',
                          background: `${accent}14`,
                          color: accent,
                        }}
                      >
                        {isGap ? 'Critical Gap' : isFragile ? 'Fragile' : 'Mastered'}
                      </span>
                      <ChevronRight size={15} style={{ color: isSelected ? accent : 'var(--text-muted)' }} />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

        </div>

        {/* ===================================================================== */}
        {/* RIGHT COLUMN: COGNITIVE GAP DIAGNOSTIC DOSSIER & REMEDIATION          */}
        {/* ===================================================================== */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTopic.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.18 }}
            className="workspace-card"
            style={{
              padding: '26px 28px',
              background: 'var(--surface)',
              borderRadius: '16px',
              display: 'flex',
              flexDirection: 'column',
              gap: '20px',
              position: 'sticky',
              top: '90px',
              border: activeTopic.status === 'gap' ? '1.5px solid rgba(239, 68, 68, 0.35)' : '1px solid var(--border)',
            }}
          >
            {/* Header: Tag + Domain */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span
                style={{
                  fontSize: '11px',
                  fontWeight: 800,
                  textTransform: 'uppercase',
                  letterSpacing: '0.06em',
                  padding: '4px 10px',
                  borderRadius: '6px',
                  background: activeTopic.status === 'gap'
                    ? 'rgba(239, 68, 68, 0.14)'
                    : activeTopic.status === 'fragile'
                    ? 'rgba(245, 158, 11, 0.14)'
                    : 'rgba(22, 204, 168, 0.14)',
                  color: activeTopic.status === 'gap'
                    ? '#ef4444'
                    : activeTopic.status === 'fragile'
                    ? '#f59e0b'
                    : '#16cca8',
                }}
              >
                {activeTopic.status === 'gap'
                  ? '🚨 Cognitive Gap Diagnosis'
                  : activeTopic.status === 'fragile'
                  ? '⏳ At Risk of Forgetting'
                  : '🌟 Mastered Benchmark'}
              </span>

              <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                {activeTopic.domain}
              </span>
            </div>

            {/* Title & Mastery Bar */}
            <div>
              <h2 style={{ fontSize: '20px', fontWeight: 800, color: 'var(--text-primary)', margin: '0 0 10px 0' }}>
                {activeTopic.title}
              </h2>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Mastery Level</span>
                <span
                  style={{
                    fontSize: '14px',
                    fontWeight: 800,
                    color: activeTopic.status === 'gap' ? '#ef4444' : activeTopic.status === 'fragile' ? '#f59e0b' : '#16cca8',
                  }}
                >
                  {activeTopic.mastery}%
                </span>
              </div>

              <div style={{ width: '100%', height: '8px', background: 'var(--surface-secondary)', borderRadius: '4px', overflow: 'hidden' }}>
                <div
                  style={{
                    width: `${activeTopic.mastery}%`,
                    height: '100%',
                    background: activeTopic.status === 'gap' ? '#ef4444' : activeTopic.status === 'fragile' ? '#f59e0b' : '#16cca8',
                    transition: 'width 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
                  }}
                />
              </div>
            </div>

            {/* Identified Cognitive Misconception */}
            <div
              style={{
                padding: '16px',
                borderRadius: '12px',
                background: activeTopic.status === 'gap' ? 'rgba(239, 68, 68, 0.06)' : 'var(--surface-secondary)',
                border: activeTopic.status === 'gap' ? '1px solid rgba(239, 68, 68, 0.22)' : '1px solid var(--border)',
              }}
            >
              <div
                style={{
                  fontSize: '11px',
                  fontWeight: 800,
                  textTransform: 'uppercase',
                  letterSpacing: '0.06em',
                  color: activeTopic.status === 'gap' ? '#ef4444' : 'var(--text-muted)',
                  marginBottom: '6px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                }}
              >
                <AlertTriangle size={13} />
                <span>Identified Cognitive Misconception</span>
              </div>
              <p style={{ fontSize: '13px', color: 'var(--text-primary)', margin: 0, lineHeight: 1.55 }}>
                {activeTopic.misconception}
              </p>
            </div>

            {/* Quick Stats Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <div style={{ padding: '12px', borderRadius: '10px', background: 'var(--surface-secondary)', border: '1px solid var(--border)' }}>
                <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '2px' }}>
                  Exam Weight
                </div>
                <div style={{ fontSize: '12.5px', fontWeight: 700, color: 'var(--text-primary)' }}>
                  {activeTopic.examFrequency}
                </div>
              </div>

              <div style={{ padding: '12px', borderRadius: '10px', background: 'var(--surface-secondary)', border: '1px solid var(--border)' }}>
                <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '2px' }}>
                  Quiz Accuracy
                </div>
                <div style={{ fontSize: '12.5px', fontWeight: 700, color: 'var(--text-primary)' }}>
                  {activeTopic.accuracy} ({activeTopic.questionsAttempted} tested)
                </div>
              </div>
            </div>

            {/* Prerequisite Chain */}
            <div>
              <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '6px' }}>
                Prerequisite Status
              </div>
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                {activeTopic.prerequisites.map((p, idx) => (
                  <span
                    key={idx}
                    style={{
                      padding: '3px 8px',
                      borderRadius: '6px',
                      fontSize: '11px',
                      background: 'rgba(22, 204, 168, 0.08)',
                      color: '#16cca8',
                      border: '1px solid rgba(22, 204, 168, 0.2)',
                    }}
                  >
                    ✓ {p}
                  </span>
                ))}
              </div>
            </div>

            {/* Targeted Remediation Actions */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: 'auto', paddingTop: '10px' }}>
              <div style={{ fontSize: '11px', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                Recommended Remediation Actions
              </div>

              {/* 1. Launch Active Recall Drill (Opens Drill Modal) */}
              <button
                onClick={handleStartPractice}
                className="btn-primary"
                style={{
                  padding: '10px 14px',
                  fontSize: '13px',
                  fontWeight: 700,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  background: activeTopic.status === 'gap' ? '#ef4444' : '#16cca8',
                  borderColor: activeTopic.status === 'gap' ? '#ef4444' : '#16cca8',
                  color: '#ffffff',
                }}
              >
                <Zap size={15} />
                <span>Practice {practiceCards.length} Active Recall Cards</span>
              </button>

              {/* 2. Read Note */}
              <button
                onClick={() => {
                  success(`Opening "${activeTopic.noteTitle}"!`);
                  if (onNavigate) onNavigate('notes');
                }}
                className="btn-secondary"
                style={{
                  padding: '9px 14px',
                  fontSize: '12.5px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <BookOpen size={14} />
                  <span>Review Note: {activeTopic.noteTitle}</span>
                </div>
                <ChevronRight size={14} />
              </button>

              {/* 3. Ask AI Tutor */}
              <button
                onClick={() => {
                  success(`Opening AI Tutor with topic context!`);
                  if (onNavigate) onNavigate('tutor');
                }}
                className="btn-ghost"
                style={{
                  padding: '8px 12px',
                  fontSize: '12px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px',
                  color: 'var(--text-secondary)',
                }}
              >
                <MessageSquare size={13} />
                <span>Discuss Misconception with AI Tutor</span>
              </button>
            </div>

          </motion.div>
        </AnimatePresence>

      </div>

      {/* ========================================================================= */}
      {/* 4. FORECASTING SIMULATOR & 7-DAY RETENTION HISTORY                        */}
      {/* ========================================================================= */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))',
          gap: '20px',
        }}
      >
        {/* Exam Readiness Simulator */}
        <div
          className="workspace-card"
          style={{
            padding: '24px',
            background: 'var(--surface)',
            borderRadius: '16px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
            <div>
              <h3 style={{ fontSize: '16px', fontWeight: 700, margin: 0, color: 'var(--text-primary)' }}>
                Exam Readiness Forecast Simulator
              </h3>
              <p style={{ fontSize: '12.5px', color: 'var(--text-muted)', margin: '2px 0 0 0' }}>
                Simulate your predicted exam score if you resolve your critical cognitive gaps.
              </p>
            </div>
            <div
              style={{
                fontSize: '22px',
                fontWeight: 800,
                color: simulatedReadiness >= 85 ? '#16cca8' : '#f59e0b',
              }}
            >
              {simulatedReadiness}%
            </div>
          </div>

          <div style={{ marginTop: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '8px' }}>
              <span>If you remediate:</span>
              <strong style={{ color: 'var(--text-primary)' }}>
                {remediationCount} of {stats.gaps} Critical Gaps
              </strong>
            </div>

            <input
              type="range"
              min="0"
              max={Math.max(stats.gaps, 1)}
              value={remediationCount}
              onChange={(e) => setRemediationCount(Number(e.target.value))}
              style={{
                width: '100%',
                cursor: 'pointer',
                accentColor: '#16cca8',
              }}
            />

            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: 'var(--text-muted)', marginTop: '6px' }}>
              <span>Baseline ({stats.avgMastery}%)</span>
              <span>Full Gap Mastery (~98%)</span>
            </div>
          </div>
        </div>

        {/* 7-Day Active Recall Retention History */}
        <div
          className="workspace-card"
          style={{
            padding: '24px',
            background: 'var(--surface)',
            borderRadius: '16px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
            <div>
              <h3 style={{ fontSize: '16px', fontWeight: 700, margin: 0, color: 'var(--text-primary)' }}>
                7-Day Recall Retention Trend
              </h3>
              <p style={{ fontSize: '12.5px', color: 'var(--text-muted)', margin: '2px 0 0 0' }}>
                Retention rate over your last 180 active recall card flips.
              </p>
            </div>
            <span style={{ fontSize: '14px', fontWeight: 700, color: '#16cca8' }}>
              92% Peak
            </span>
          </div>

          <div style={{ width: '100%', height: '140px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={RETENTION_HISTORY}>
                <defs>
                  <linearGradient id="progressGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#16cca8" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#16cca8" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="day" stroke="var(--text-muted)" fontSize={11} tickLine={false} />
                <YAxis domain={[50, 100]} stroke="var(--text-muted)" fontSize={11} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    background: 'var(--surface)',
                    border: '1px solid var(--border)',
                    borderRadius: '8px',
                    fontSize: '12px',
                  }}
                />
                <Area type="monotone" dataKey="accuracy" stroke="#16cca8" strokeWidth={2.5} fill="url(#progressGradient)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      {/* ========================================================================= */}
      {/* 5. INTERACTIVE ACTIVE RECALL PRACTICE MODAL (IN-SITU GAP REMEDIATION)      */}
      {/* ========================================================================= */}
      <AnimatePresence>
        {practiceModalOpen && (
          <div
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 100,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: 'rgba(0, 0, 0, 0.65)',
              backdropFilter: 'blur(8px)',
              padding: '20px',
            }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 15 }}
              transition={{ duration: 0.2 }}
              className="workspace-card"
              style={{
                maxWidth: '620px',
                width: '100%',
                background: 'var(--surface)',
                borderRadius: '20px',
                border: '1px solid var(--border)',
                boxShadow: 'var(--card-shadow-hover)',
                padding: '28px 32px',
                display: 'flex',
                flexDirection: 'column',
                gap: '20px',
                position: 'relative',
              }}
            >
              {/* Modal Top Bar */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span
                    style={{
                      fontSize: '11px',
                      fontWeight: 800,
                      textTransform: 'uppercase',
                      padding: '3px 8px',
                      borderRadius: '6px',
                      background: 'rgba(239, 68, 68, 0.12)',
                      color: '#ef4444',
                    }}
                  >
                    Active Recall Drill
                  </span>
                  <span style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-primary)' }}>
                    {activeTopic.title}
                  </span>
                </div>

                <button
                  onClick={() => setPracticeModalOpen(false)}
                  className="btn-ghost"
                  style={{ padding: '6px', borderRadius: '50%' }}
                >
                  <X size={18} />
                </button>
              </div>

              {!practiceFinished ? (
                <>
                  {/* Progress Indicator */}
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                      Card {currentCardIdx + 1} of {practiceCards.length}
                    </span>
                    <span style={{ fontSize: '11.5px', color: 'var(--text-muted)' }}>
                      Click card to flip
                    </span>
                  </div>

                  {/* 3D Flip Flashcard */}
                  <div
                    onClick={() => setIsFlipped(!isFlipped)}
                    style={{
                      minHeight: '220px',
                      perspective: '1200px',
                      cursor: 'pointer',
                    }}
                  >
                    <motion.div
                      animate={{ rotateY: isFlipped ? 180 : 0 }}
                      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                      style={{
                        position: 'relative',
                        width: '100%',
                        minHeight: '220px',
                        transformStyle: 'preserve-3d',
                      }}
                    >
                      {/* Front of Card (Question) */}
                      <div
                        style={{
                          position: 'absolute',
                          inset: 0,
                          backfaceVisibility: 'hidden',
                          borderRadius: '16px',
                          background: 'var(--surface-secondary)',
                          border: '1.5px solid var(--border)',
                          padding: '24px 28px',
                          display: 'flex',
                          flexDirection: 'column',
                          justifyContent: 'space-between',
                          boxShadow: 'var(--card-shadow)',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                          <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                            Prompt / Question
                          </span>
                          <span style={{ fontSize: '11.5px', color: '#16cca8', display: 'flex', alignItems: 'center', gap: '4px' }}>
                            <RotateCw size={12} />
                            <span>Click to Flip</span>
                          </span>
                        </div>

                        <div style={{ fontSize: '16px', fontWeight: 700, color: 'var(--text-primary)', lineHeight: 1.5, margin: '14px 0' }}>
                          {practiceCards[currentCardIdx]?.front}
                        </div>

                        <div style={{ fontSize: '12px', color: 'var(--text-muted)', fontStyle: 'italic' }}>
                          💡 Hint: {practiceCards[currentCardIdx]?.hint || 'Think of foundational database guarantees.'}
                        </div>
                      </div>

                      {/* Back of Card (Answer) */}
                      <div
                        style={{
                          position: 'absolute',
                          inset: 0,
                          backfaceVisibility: 'hidden',
                          transform: 'rotateY(180deg)',
                          borderRadius: '16px',
                          background: 'var(--surface-elevated, var(--surface))',
                          border: '1.5px solid #16cca8',
                          padding: '24px 28px',
                          display: 'flex',
                          flexDirection: 'column',
                          justifyContent: 'space-between',
                          boxShadow: '0 8px 24px rgba(22, 204, 168, 0.15)',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                          <span style={{ fontSize: '11px', fontWeight: 800, color: '#16cca8', textTransform: 'uppercase' }}>
                            ✓ Key Concept Solution
                          </span>
                          <span style={{ fontSize: '11.5px', color: 'var(--text-muted)' }}>
                            Rate your recall below
                          </span>
                        </div>

                        <div style={{ fontSize: '14px', color: 'var(--text-primary)', lineHeight: 1.6, margin: '12px 0' }}>
                          {practiceCards[currentCardIdx]?.back}
                        </div>

                        <div style={{ fontSize: '11.5px', color: 'var(--text-secondary)' }}>
                          Clicking rating updates your mastery live.
                        </div>
                      </div>

                    </motion.div>
                  </div>

                  {/* Rating Actions */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)', textAlign: 'center', textTransform: 'uppercase' }}>
                      How well did you recall this answer?
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px' }}>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleAnswerCard('hard');
                        }}
                        style={{
                          padding: '10px',
                          borderRadius: '10px',
                          border: '1px solid rgba(239, 68, 68, 0.25)',
                          background: 'rgba(239, 68, 68, 0.08)',
                          color: '#ef4444',
                          fontWeight: 700,
                          fontSize: '12.5px',
                          cursor: 'pointer',
                        }}
                      >
                        Needs Review (1)
                      </button>

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleAnswerCard('good');
                        }}
                        style={{
                          padding: '10px',
                          borderRadius: '10px',
                          border: '1px solid rgba(245, 158, 11, 0.25)',
                          background: 'rgba(245, 158, 11, 0.08)',
                          color: '#f59e0b',
                          fontWeight: 700,
                          fontSize: '12.5px',
                          cursor: 'pointer',
                        }}
                      >
                        Solid Recall (2)
                      </button>

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleAnswerCard('easy');
                        }}
                        style={{
                          padding: '10px',
                          borderRadius: '10px',
                          border: '1px solid rgba(22, 204, 168, 0.25)',
                          background: 'rgba(22, 204, 168, 0.08)',
                          color: '#16cca8',
                          fontWeight: 700,
                          fontSize: '12.5px',
                          cursor: 'pointer',
                        }}
                      >
                        Mastered (3)
                      </button>
                    </div>
                  </div>
                </>
              ) : (
                /* Completion Celebration Screen */
                <div style={{ textAlign: 'center', padding: '16px 0', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '14px' }}>
                  <div
                    style={{
                      width: '64px',
                      height: '64px',
                      borderRadius: '50%',
                      background: 'rgba(22, 204, 168, 0.15)',
                      color: '#16cca8',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <CheckCircle2 size={36} />
                  </div>

                  <div>
                    <h2 style={{ fontSize: '22px', fontWeight: 800, color: 'var(--text-primary)', margin: '0 0 6px 0' }}>
                      Cognitive Gap Remediated!
                    </h2>
                    <p style={{ fontSize: '13.5px', color: 'var(--text-secondary)', margin: 0, maxWidth: '420px' }}>
                      You successfully reviewed the active recall deck for <strong>{activeTopic.title}</strong>. Your mastery score has surged to <strong>{activeTopic.mastery}%</strong>!
                    </p>
                  </div>

                  <div
                    style={{
                      padding: '12px 20px',
                      borderRadius: '12px',
                      background: 'var(--surface-secondary)',
                      border: '1px solid var(--border)',
                      display: 'flex',
                      gap: '20px',
                      justifyContent: 'center',
                      width: '100%',
                    }}
                  >
                    <div>
                      <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Previous Mastery</div>
                      <div style={{ fontSize: '16px', fontWeight: 700, color: '#ef4444' }}>38%</div>
                    </div>
                    <div style={{ fontSize: '18px', color: 'var(--text-muted)' }}>➔</div>
                    <div>
                      <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Current Mastery</div>
                      <div style={{ fontSize: '16px', fontWeight: 800, color: '#16cca8' }}>{activeTopic.mastery}% (Mastered)</div>
                    </div>
                  </div>

                  <button
                    onClick={() => setPracticeModalOpen(false)}
                    className="btn-primary"
                    style={{
                      padding: '10px 24px',
                      fontSize: '13px',
                      fontWeight: 700,
                      background: '#16cca8',
                      borderColor: '#16cca8',
                      color: '#04070c',
                      marginTop: '6px',
                    }}
                  >
                    View Updated Knowledge Model
                  </button>
                </div>
              )}

            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
};

export default ProgressPage;
