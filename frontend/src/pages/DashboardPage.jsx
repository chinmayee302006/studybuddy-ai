import React, { useState, useEffect } from 'react';
import { AnimatePresence } from 'framer-motion';
import {
  BookOpen,
  Layers,
  MessageSquare,
  TrendingUp,
  Bot,
  UploadCloud,
  Sparkles,
  ArrowRight,
  AlertTriangle,
  RefreshCw,
  Zap,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
} from 'recharts';
import StatCard from '../components/common/StatCard';
import MaterialCard from '../components/materials/MaterialCard';
import TiltCard from '../components/common/TiltCard';
import PlaceholdersAndVanishInput from '../components/ui/placeholders-and-vanish-input';
import { materialService } from '../services/materialService';
import { tutorService } from '../services/tutorService';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

const DashboardPage = ({ onNavigate, onOpenTutorWithMaterial, onOpenPlannerWithMaterial, onOpenQuizWithMaterial }) => {
  const { user } = useAuth();
  const { activeTheme } = useTheme();
  const [materials, setMaterials] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  const fetchData = async () => {
    try {
      setLoading(true);
      const [mats, sess] = await Promise.all([
        materialService.getMaterials(),
        tutorService.getSessions(),
      ]);
      setMaterials(mats || []);
      setSessions(sess || []);
    } catch (err) {
      console.error('Dashboard data load error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const totalTopics = materials.reduce((acc, m) => acc + (m.topic_count || 0), 0);
  const totalQuestions = sessions.reduce((acc, s) => acc + (s.message_count || 0), 0);

  const activityData = [
    { day: 'Mon', queries: 4 },
    { day: 'Tue', queries: 8 },
    { day: 'Wed', queries: 6 },
    { day: 'Thu', queries: 12 },
    { day: 'Fri', queries: 15 },
    { day: 'Sat', queries: 9 },
    { day: 'Sun', queries: totalQuestions > 0 ? totalQuestions : 14 },
  ];

  const chartColor = activeTheme === 'dark' ? '#91A685' : '#5F7156';
  const chartFillStart = activeTheme === 'dark' ? 'rgba(145, 166, 133, 0.35)' : 'rgba(95, 113, 86, 0.25)';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '22px', maxWidth: '1200px', margin: '0 auto' }}>
      {/* Top Welcome Card with subtle 3D Tilt */}
      <TiltCard
        className="workspace-card"
        style={{
          padding: '28px 30px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '18px',
          background: 'var(--surface)',
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
            <span style={{ color: 'var(--primary)', fontSize: '13px' }}>✦</span>
            <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--primary)', letterSpacing: '0.04em' }}>
              WARM ACADEMIC WORKSPACE
            </span>
          </div>

          <h2 style={{ fontSize: '24px', color: 'var(--text-primary)', marginBottom: '6px' }}>
            {getGreeting()}, {user?.full_name?.split(' ')[0] || 'Student'}
          </h2>
          <p style={{ fontSize: '14px', color: 'var(--text-secondary)', maxWidth: '580px', lineHeight: 1.5 }}>
            Your notes and syllabus chapters are indexed for grounded AI explanations, active recall practice, and exam preparation.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button
            onClick={() => onNavigate('quiz')}
            className="btn-primary"
            style={{ background: 'linear-gradient(135deg, #10B981, #059669)' }}
          >
            <Zap size={15} />
            <span>Quiz</span>
          </button>

          <button
            onClick={() => onNavigate('tutor')}
            className="btn-secondary"
          >
            <Bot size={15} />
            <span>AI Tutor</span>
          </button>
          <button
            onClick={() => onNavigate('materials')}
            className="btn-secondary"
          >
            <UploadCloud size={15} />
            <span>Upload Notes</span>
          </button>
        </div>
      </TiltCard>


      {/* Aceternity Placeholders & Vanish AI Search Bar */}
      <div
        style={{
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '8px',
          margin: '2px 0',
        }}
      >
        <PlaceholdersAndVanishInput
          placeholders={[
            "What's the first rule of Fight Club?",
            "Who is Tyler Durden?",
            "Where is Andrew Laeddis Hiding?",
            "Write a Javascript method to reverse a string",
            "Explain ACID properties in Database Systems",
            "How does two-phase locking prevent deadlocks?",
            "How to assemble your own PC?",
          ]}
          onSubmit={(e, query) => {
            if (query && query.trim()) {
              onNavigate('tutor');
            }
          }}
        />
        <span style={{ fontSize: '11.5px', color: 'var(--text-muted)' }}>
          Powered by Aceternity UI particle canvas disintegration • Press ↵ to search
        </span>
      </div>

      {/* Personalized AI Insight Card */}
      <div
        style={{
          padding: '16px 20px',
          borderRadius: '12px',
          background: 'var(--ai-bubble)',
          border: '1px solid var(--ai-border)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '12px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '8px',
              background: 'var(--primary)',
              color: '#FFFFFF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '15px',
              flexShrink: 0,
            }}
          >
            ✦
          </div>
          <div>
            <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--primary)', display: 'block' }}>
              StudyBuddy Focus Recommendation
            </span>
            <p style={{ fontSize: '13.5px', color: 'var(--text-primary)' }}>
              You've mastered ACID properties and database isolation levels. Practice two-phase locking and recovery logs next.
            </p>
          </div>
        </div>

        <button
          onClick={() => onNavigate('tutor')}
          className="btn-secondary"
          style={{ padding: '7px 14px', fontSize: '12.5px', borderColor: 'var(--primary)' }}
        >
          <span>Practice Topic</span>
          <ArrowRight size={13} />
        </button>
      </div>

      {/* Metrics Row */}
      {loading ? (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '14px',
          }}
        >
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="skeleton" style={{ height: '90px' }} />
          ))}
        </div>
      ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '14px',
          }}
        >
          <StatCard
            title="Study Materials"
            value={materials.length}
            icon={BookOpen}
            color="var(--primary)"
            subtitle="Indexed PDF notes"
          />
          <StatCard
            title="Topics Mapped"
            value={totalTopics}
            icon={Layers}
            color="var(--accent)"
            subtitle="Academic concepts"
          />
          <StatCard
            title="Questions Asked"
            value={totalQuestions}
            icon={MessageSquare}
            color="var(--highlight)"
            subtitle="Grounded AI chats"
          />
          <StatCard
            title="Concept Readiness"
            value="88%"
            icon={TrendingUp}
            color="var(--success)"
            subtitle="Average syllabus mastery"
          />
        </div>
      )}

      {/* Activity Chart & Weak Areas Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: window.innerWidth > 900 ? '1.4fr 1fr' : '1fr',
          gap: '16px',
        }}
      >
        {/* Weekly Queries Chart */}
        <div className="workspace-card" style={{ padding: '22px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
            <div>
              <h3 style={{ fontSize: '15px', color: 'var(--text-primary)' }}>Weekly Learning Activity</h3>
              <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Interactive questions asked over time</p>
            </div>
            <span style={{ fontSize: '12px', color: 'var(--success)', fontWeight: 600, background: 'var(--primary-subtle)', padding: '3px 8px', borderRadius: '6px' }}>
              +18% this week
            </span>
          </div>

          <div style={{ height: '190px', width: '100%' }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={activityData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <defs>
                  <linearGradient id="warmChartGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={chartColor} stopOpacity={0.35} />
                    <stop offset="95%" stopColor={chartColor} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="day" stroke="var(--text-muted)" fontSize={12} tickLine={false} />
                <YAxis stroke="var(--text-muted)" fontSize={12} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    background: 'var(--surface)',
                    border: '1px solid var(--border)',
                    borderRadius: '10px',
                    color: 'var(--text-primary)',
                    fontSize: '12px',
                    boxShadow: 'var(--card-shadow)',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="queries"
                  stroke={chartColor}
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#warmChartGradient)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Focus Recommendations */}
        <div className="workspace-card" style={{ padding: '22px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
              <AlertTriangle size={16} color="var(--warning)" />
              <h3 style={{ fontSize: '15px', color: 'var(--text-primary)' }}>Recommended Review</h3>
            </div>
            <p style={{ fontSize: '12.5px', color: 'var(--text-secondary)', lineHeight: 1.45, marginBottom: '14px' }}>
              Based on syllabus topic density, these two concepts will benefit from quick recall review:
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div
                style={{
                  padding: '10px 14px',
                  borderRadius: '8px',
                  background: 'var(--surface-secondary)',
                  border: '1px solid var(--border)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <div>
                  <p style={{ fontSize: '12.5px', fontWeight: 600, color: 'var(--text-primary)' }}>
                    Deadlock Recovery & Graphs
                  </p>
                  <p style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Page 4 · Wait-For Cycles</p>
                </div>
                <span style={{ fontSize: '12px', color: 'var(--warning)', fontWeight: 600 }}>58%</span>
              </div>

              <div
                style={{
                  padding: '10px 14px',
                  borderRadius: '8px',
                  background: 'var(--surface-secondary)',
                  border: '1px solid var(--border)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <div>
                  <p style={{ fontSize: '12.5px', fontWeight: 600, color: 'var(--text-primary)' }}>
                    Conflict Serializability
                  </p>
                  <p style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Page 2 · Swapping Instructions</p>
                </div>
                <span style={{ fontSize: '12px', color: 'var(--primary)', fontWeight: 600 }}>68%</span>
              </div>
            </div>
          </div>

          <button
            onClick={() => onNavigate('tutor')}
            className="btn-primary"
            style={{ width: '100%', marginTop: '16px', padding: '9px 14px', fontSize: '13px' }}
          >
            Practice Weak Areas
            <ArrowRight size={14} />
          </button>
        </div>
      </div>

      {/* Recent Materials */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' }}>
          <h3 style={{ fontSize: '16px', color: 'var(--text-primary)' }}>Recent Study Notes</h3>
          <button
            onClick={() => onNavigate('materials')}
            className="btn-ghost"
            style={{ fontSize: '13px' }}
          >
            <span>View All Library</span>
            <ArrowRight size={14} />
          </button>
        </div>

        {loading ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '14px' }}>
            {[1, 2, 3].map((i) => (
              <div key={i} className="skeleton" style={{ height: '140px' }} />
            ))}
          </div>
        ) : materials.length === 0 ? (
          <div className="workspace-card" style={{ padding: '36px', textAlign: 'center' }}>
            <BookOpen size={36} color="var(--text-muted)" style={{ margin: '0 auto 10px', opacity: 0.5 }} />
            <h4 style={{ fontSize: '15px', marginBottom: '4px' }}>No materials uploaded yet</h4>
            <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '16px' }}>
              Upload your syllabus or lecture slides PDF to begin grounded learning.
            </p>
            <button onClick={() => onNavigate('materials')} className="btn-primary" style={{ padding: '8px 16px' }}>
              <UploadCloud size={15} />
              <span>Upload PDF</span>
            </button>
          </div>
        ) : (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(270px, 1fr))',
              gap: '16px',
            }}
          >
            <AnimatePresence mode="popLayout">
              {materials.slice(0, 3).map((mat) => (
                <MaterialCard
                  key={mat.id}
                  material={mat}
                  onOpenTutor={(m) => onOpenTutorWithMaterial(m)}
                  onOpenPlanner={(m) => onOpenPlannerWithMaterial && onOpenPlannerWithMaterial(m)}
                  onOpenQuiz={(m) => onOpenQuizWithMaterial && onOpenQuizWithMaterial(m)}
                  onSelectMaterial={() => onNavigate('materials')}
                  onDelete={async (id) => {
                    await materialService.deleteMaterial(id);
                    setMaterials(materials.filter((m) => m.id !== id));
                  }}
                />
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
};

export default DashboardPage;
