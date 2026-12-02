import React, { useState, useEffect } from 'react';
import {
  Compass,
  Sparkles,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  RotateCw,
  Layers,
  ListTodo,
  ArrowRight,
  HelpCircle,
  Lightbulb,
  Check,
  ChevronRight,
  TrendingUp,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import InfiniteSpiral from '../components/planner/InfiniteSpiral';
import { plannerService } from '../services/plannerService';
import { materialService } from '../services/materialService';
import { useToast } from '../context/ToastContext';

const PACE_OPTIONS = [
  { id: 'sprint', label: 'Sprint', desc: '3–5 Days • High-Yield Fast Track', icon: '⚡' },
  { id: 'balanced', label: 'Balanced', desc: '5–8 Days • Recommended Pace', icon: '⚖️' },
  { id: 'comprehensive', label: 'Comprehensive', desc: '8–12 Days • Deep Mastery', icon: '📚' },
];

export const PlannerPage = ({ onOpenTutorWithMaterial, initialMaterial = null }) => {
  const { success, error: toastError } = useToast();

  const [materials, setMaterials] = useState([]);
  const [selectedMaterial, setSelectedMaterial] = useState(initialMaterial);
  const [studyPlan, setStudyPlan] = useState(null);
  const [selectedPace, setSelectedPace] = useState('balanced');
  const [activeStepIndex, setActiveStepIndex] = useState(0);
  const [loadingPlan, setLoadingPlan] = useState(false);
  const [loadingMaterials, setLoadingMaterials] = useState(true);
  const [viewMode, setViewMode] = useState('spiral'); // 'spiral' | 'timeline'

  // Load materials list
  useEffect(() => {
    const fetchMaterials = async () => {
      try {
        setLoadingMaterials(true);
        const data = await materialService.getMaterials();
        setMaterials(data || []);

        if (initialMaterial) {
          const match = data.find((m) => m.id === initialMaterial.id);
          setSelectedMaterial(match || initialMaterial);
        } else if (data && data.length > 0) {
          setSelectedMaterial(data[0]);
        }
      } catch (err) {
        console.error('Failed to load materials for planner:', err);
      } finally {
        setLoadingMaterials(false);
      }
    };
    fetchMaterials();
  }, [initialMaterial]);

  // Load or generate study plan for selected material
  useEffect(() => {
    if (!selectedMaterial?.id) {
      setStudyPlan(null);
      return;
    }

    const fetchPlan = async () => {
      try {
        setLoadingPlan(true);
        const plan = await plannerService.getStudyPlan(selectedMaterial.id, selectedPace);
        setStudyPlan(plan);
        if (plan?.pace) {
          setSelectedPace(plan.pace);
        }
        setActiveStepIndex(0);
      } catch (err) {
        console.error('Failed to load study plan:', err);
        toastError('Failed to load syllabus plan for this document.');
      } finally {
        setLoadingPlan(false);
      }
    };

    fetchPlan();
  }, [selectedMaterial?.id]);

  const handleGeneratePlan = async (pace = selectedPace) => {
    if (!selectedMaterial?.id) return;
    try {
      setLoadingPlan(true);
      setSelectedPace(pace);
      const plan = await plannerService.generateStudyPlan(selectedMaterial.id, pace);
      setStudyPlan(plan);
      setActiveStepIndex(0);
      success(`Generated ${pace} syllabus plan with AI!`);
    } catch (err) {
      console.error('Failed to generate study plan:', err);
      toastError('Could not generate plan. Please try again.');
    } finally {
      setLoadingPlan(false);
    }
  };

  const handleToggleComplete = async (stepNumber, completed) => {
    if (!selectedMaterial?.id) return;
    try {
      const updated = await plannerService.updateStepProgress(
        selectedMaterial.id,
        stepNumber,
        completed
      );
      setStudyPlan(updated);

      if (completed) {
        success(`Step ${stepNumber} completed! Keep going! 🚀`);
        if (updated.completed_steps === updated.total_steps) {
          confetti({
            particleCount: 80,
            spread: 70,
            origin: { y: 0.6 },
          });
        }
      }
    } catch (err) {
      console.error('Failed to update step progress:', err);
      toastError('Could not save step progress.');
    }
  };

  const handleOpenTutorForStep = (step) => {
    if (!selectedMaterial) return;
    if (onOpenTutorWithMaterial) {
      onOpenTutorWithMaterial({
        ...selectedMaterial,
        studyPlanStepPrompt: `Hi StudyBuddy! I am currently working on Step ${step.step}: "${step.title}" from "${selectedMaterial.title}" covering Pages ${step.page_start} to ${step.page_end}.\n\nPlease give me an engaging, structured breakdown of the core concepts, and quiz me on the key mechanisms!`,
      });
    }
  };

  const steps = studyPlan?.steps || [];
  const activeStep = steps[activeStepIndex] || steps[0] || null;
  const completedCount = studyPlan?.completed_steps || 0;
  const totalCount = studyPlan?.total_steps || steps.length;
  const progressPercent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const totalMinutes = steps.reduce((acc, s) => acc + (s.duration_minutes || 45), 0);
  const remainingMinutes = steps
    .filter((s) => s.status !== 'completed')
    .reduce((acc, s) => acc + (s.duration_minutes || 45), 0);

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '20px',
        maxWidth: '1240px',
        margin: '0 auto',
      }}
    >
      {/* 1. Header Bar with Document Selector & Controls */}
      <div
        className="workspace-card"
        style={{
          padding: '20px 24px',
          background: 'var(--surface)',
          display: 'flex',
          flexDirection: 'column',
          gap: '16px',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '14px',
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                  fontSize: '11px',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  color: 'var(--primary)',
                  background: 'var(--primary-light)',
                  padding: '2px 8px',
                  borderRadius: '6px',
                }}
              >
                <Compass size={12} />
                Syllabus Mastery Roadmap
              </span>
            </div>
            <h2 style={{ fontSize: '20px', fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>
              AI Step-by-Step Study Plan
            </h2>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', margin: 0 }}>
              Structured helical roadmap designed to complete your course materials methodically.
            </p>
          </div>

          {/* Right: Document Selector */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)' }}>
              Course Document:
            </label>
            <select
              value={selectedMaterial?.id || ''}
              onChange={(e) => {
                const found = materials.find((m) => m.id === Number(e.target.value));
                setSelectedMaterial(found || null);
              }}
              style={{
                padding: '7px 12px',
                borderRadius: '10px',
                border: '1px solid var(--border)',
                background: 'var(--surface-secondary)',
                color: 'var(--text-primary)',
                fontSize: '13px',
                fontWeight: 600,
                outline: 'none',
                cursor: 'pointer',
                maxWidth: '240px',
              }}
            >
              {materials.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.title} ({m.total_pages || 1} pgs)
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Sub-bar: Pace Selector, View Switcher & Regenerate Button */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '12px',
            borderTop: '1px solid var(--border)',
            paddingTop: '14px',
          }}
        >
          {/* Pace Selector */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: 600, marginRight: '4px' }}>
              Study Pace:
            </span>
            {PACE_OPTIONS.map((pace) => {
              const isSelected = selectedPace === pace.id;
              return (
                <button
                  key={pace.id}
                  type="button"
                  onClick={() => handleGeneratePlan(pace.id)}
                  disabled={loadingPlan}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    padding: '5px 12px',
                    borderRadius: '8px',
                    fontSize: '12.5px',
                    fontWeight: isSelected ? 700 : 500,
                    cursor: 'pointer',
                    transition: 'all var(--motion-fast)',
                    border: `1px solid ${isSelected ? 'var(--primary)' : 'var(--border)'}`,
                    background: isSelected ? 'var(--primary-light)' : 'transparent',
                    color: isSelected ? 'var(--primary)' : 'var(--text-secondary)',
                  }}
                  title={pace.desc}
                >
                  <span>{pace.icon}</span>
                  <span>{pace.label}</span>
                </button>
              );
            })}
          </div>

          {/* View Mode & Re-generate */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                background: 'var(--surface-secondary)',
                borderRadius: '8px',
                padding: '2px',
                border: '1px solid var(--border)',
              }}
            >
              <button
                type="button"
                onClick={() => setViewMode('spiral')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '5px',
                  padding: '5px 10px',
                  borderRadius: '6px',
                  fontSize: '12px',
                  fontWeight: 600,
                  border: 'none',
                  cursor: 'pointer',
                  background: viewMode === 'spiral' ? 'var(--surface)' : 'transparent',
                  color: viewMode === 'spiral' ? 'var(--primary)' : 'var(--text-muted)',
                  boxShadow: viewMode === 'spiral' ? '0 1px 4px rgba(0,0,0,0.08)' : 'none',
                }}
              >
                <Compass size={13} />
                <span>3D Spiral</span>
              </button>

              <button
                type="button"
                onClick={() => setViewMode('timeline')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '5px',
                  padding: '5px 10px',
                  borderRadius: '6px',
                  fontSize: '12px',
                  fontWeight: 600,
                  border: 'none',
                  cursor: 'pointer',
                  background: viewMode === 'timeline' ? 'var(--surface)' : 'transparent',
                  color: viewMode === 'timeline' ? 'var(--primary)' : 'var(--text-muted)',
                  boxShadow: viewMode === 'timeline' ? '0 1px 4px rgba(0,0,0,0.08)' : 'none',
                }}
              >
                <ListTodo size={13} />
                <span>Roadmap List</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => handleGeneratePlan(selectedPace)}
              disabled={loadingPlan}
              className="btn-secondary"
              style={{ padding: '6px 12px', fontSize: '12px' }}
              title="Regenerate syllabus plan using AI"
            >
              <RotateCw size={13} className={loadingPlan ? 'animate-spin' : ''} />
              <span>{loadingPlan ? 'Synthesizing...' : 'Regenerate'}</span>
            </button>
          </div>
        </div>

        {/* Progress & Time Estimates */}
        {studyPlan && (
          <div
            style={{
              padding: '12px 16px',
              borderRadius: '12px',
              background: 'var(--surface-secondary)',
              border: '1px solid var(--border)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '12px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flex: 1, minWidth: '220px' }}>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                  <span style={{ fontSize: '12.5px', fontWeight: 700, color: 'var(--text-primary)' }}>
                    {progressPercent}% Complete
                  </span>
                  <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                    {completedCount} of {totalCount} Steps
                  </span>
                </div>
                <div
                  style={{
                    height: '8px',
                    borderRadius: '4px',
                    background: 'var(--border)',
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      height: '100%',
                      width: `${progressPercent}%`,
                      background: 'linear-gradient(90deg, var(--primary) 0%, var(--success) 100%)',
                      borderRadius: '4px',
                      transition: 'width 0.4s ease',
                    }}
                  />
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Clock size={14} color="var(--primary)" />
                <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                  Total: <strong>{Math.round(totalMinutes / 60 * 10) / 10} hrs</strong>
                </span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <TrendingUp size={14} color="var(--accent)" />
                <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                  Remaining: <strong>{Math.round(remainingMinutes / 60 * 10) / 10} hrs</strong>
                </span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 2. Main Content Area */}
      {loadingMaterials || loadingPlan ? (
        <div
          className="workspace-card"
          style={{
            padding: '60px 20px',
            textAlign: 'center',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '14px',
          }}
        >
          <RotateCw size={32} color="var(--primary)" className="animate-spin" />
          <h4 style={{ fontSize: '16px', color: 'var(--text-primary)', margin: 0 }}>
            Crafting Personalized 3D Syllabus Plan...
          </h4>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)', maxWidth: '420px', margin: 0 }}>
            Analyzing course topics, pages, and key concepts to formulate the optimal milestone spiral.
          </p>
        </div>
      ) : !selectedMaterial ? (
        <div
          className="workspace-card"
          style={{
            padding: '48px 24px',
            textAlign: 'center',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '12px',
          }}
        >
          <BookOpen size={40} color="var(--text-muted)" style={{ opacity: 0.4 }} />
          <h3 style={{ fontSize: '17px', color: 'var(--text-primary)', margin: 0 }}>
            No Course Documents Uploaded Yet
          </h3>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)', maxWidth: '440px', margin: 0 }}>
            Upload lecture notes, syllabus slides, or textbook chapters in the Study Materials section
            to let AI construct your personalized 3D completion roadmap.
          </p>
        </div>
      ) : viewMode === 'spiral' ? (
        /* ========================================================================= */
        /* VIEW 1: 3D INFINITE SPIRAL & ACTIVE STEP INSPECTOR                        */
        /* ========================================================================= */
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* 3D Infinite Spiral Interactive Canvas */}
          <div
            className="workspace-card"
            style={{
              padding: '24px 16px 20px 16px',
              background: 'var(--surface)',
              overflow: 'hidden',
            }}
          >
            <InfiniteSpiral
              steps={steps}
              activeStepIndex={activeStepIndex}
              onSelectStep={(idx) => setActiveStepIndex(idx)}
              onToggleComplete={handleToggleComplete}
              onOpenTutor={handleOpenTutorForStep}
            />
          </div>

          {/* Active Step Detailed Inspector */}
          {activeStep && (
            <div
              className="workspace-card"
              style={{
                padding: '24px',
                background: 'var(--surface)',
                borderLeft: `4px solid ${
                  activeStep.status === 'completed' ? 'var(--success)' : 'var(--primary)'
                }`,
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: '14px',
                  marginBottom: '16px',
                }}
              >
                <div>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      marginBottom: '6px',
                    }}
                  >
                    <span
                      style={{
                        fontSize: '11px',
                        fontWeight: 700,
                        textTransform: 'uppercase',
                        padding: '3px 8px',
                        borderRadius: '6px',
                        background: 'var(--primary-light)',
                        color: 'var(--primary)',
                      }}
                    >
                      {activeStep.day_label || `Step ${activeStep.step}`}
                    </span>
                    <span
                      style={{
                        fontSize: '12px',
                        color: 'var(--text-muted)',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px',
                      }}
                    >
                      <BookOpen size={12} /> Pages {activeStep.page_start}–{activeStep.page_end}
                    </span>
                    <span
                      style={{
                        fontSize: '12px',
                        color: 'var(--text-muted)',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px',
                      }}
                    >
                      <Clock size={12} /> {activeStep.duration_minutes || 45} mins
                    </span>
                  </div>

                  <h3
                    style={{
                      fontSize: '18px',
                      fontWeight: 700,
                      color: 'var(--text-primary)',
                      margin: 0,
                    }}
                  >
                    {activeStep.title}
                  </h3>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <button
                    type="button"
                    onClick={() =>
                      handleToggleComplete(
                        activeStep.step,
                        activeStep.status !== 'completed'
                      )
                    }
                    className={activeStep.status === 'completed' ? 'btn-secondary' : 'btn-primary'}
                    style={{
                      padding: '8px 16px',
                      fontSize: '13px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      borderColor:
                        activeStep.status === 'completed' ? 'var(--success)' : undefined,
                      color:
                        activeStep.status === 'completed' ? 'var(--success)' : '#FFFFFF',
                    }}
                  >
                    <CheckCircle2 size={16} />
                    <span>
                      {activeStep.status === 'completed'
                        ? 'Completed (Click to Reset)'
                        : 'Mark as Completed'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleOpenTutorForStep(activeStep)}
                    className="btn-primary"
                    style={{
                      padding: '8px 16px',
                      fontSize: '13px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      background: 'var(--ai-gradient)',
                    }}
                  >
                    <Sparkles size={15} />
                    <span>Study in AI Tutor</span>
                  </button>
                </div>
              </div>

              {/* Summary and Concepts */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: window.innerWidth > 768 ? '1.4fr 1fr' : '1fr',
                  gap: '20px',
                }}
              >
                <div>
                  <h4 style={{ fontSize: '13.5px', color: 'var(--text-primary)', marginBottom: '6px' }}>
                    Milestone Overview
                  </h4>
                  <p
                    style={{
                      fontSize: '13px',
                      color: 'var(--text-secondary)',
                      lineHeight: 1.5,
                      marginBottom: '14px',
                    }}
                  >
                    {activeStep.summary}
                  </p>

                  <h4 style={{ fontSize: '13.5px', color: 'var(--text-primary)', marginBottom: '8px' }}>
                    Core Concepts to Master
                  </h4>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                    {activeStep.key_concepts?.map((kc, idx) => (
                      <span
                        key={idx}
                        style={{
                          fontSize: '12px',
                          fontWeight: 500,
                          padding: '4px 10px',
                          borderRadius: '8px',
                          background: 'var(--surface-secondary)',
                          color: 'var(--text-primary)',
                          border: '1px solid var(--border)',
                        }}
                      >
                        • {kc}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Right side: Study Strategy & Quiz Check */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {activeStep.study_tips && (
                    <div
                      style={{
                        padding: '12px 14px',
                        borderRadius: '10px',
                        background: 'rgba(217, 181, 109, 0.1)',
                        border: '1px solid rgba(217, 181, 109, 0.25)',
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '6px',
                          fontSize: '12px',
                          fontWeight: 700,
                          color: 'var(--highlight)',
                          marginBottom: '4px',
                        }}
                      >
                        <Lightbulb size={13} />
                        Study Technique Recommendation
                      </div>
                      <p style={{ fontSize: '12.5px', color: 'var(--text-secondary)', margin: 0 }}>
                        {activeStep.study_tips}
                      </p>
                    </div>
                  )}

                  {activeStep.quiz_question && (
                    <div
                      style={{
                        padding: '12px 14px',
                        borderRadius: '10px',
                        background: 'var(--surface-secondary)',
                        border: '1px solid var(--border)',
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '6px',
                          fontSize: '12px',
                          fontWeight: 700,
                          color: 'var(--primary)',
                          marginBottom: '4px',
                        }}
                      >
                        <HelpCircle size={13} />
                        Active-Recall Checkpoint
                      </div>
                      <p style={{ fontSize: '12.5px', color: 'var(--text-secondary)', margin: 0 }}>
                        {activeStep.quiz_question}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      ) : (
        /* ========================================================================= */
        /* VIEW 2: ROADMAP TIMELINE / LIST VIEW                                      */
        /* ========================================================================= */
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {steps.map((st, idx) => {
            const isCompleted = st.status === 'completed';
            const isSelected = idx === activeStepIndex;

            return (
              <div
                key={st.step || idx}
                className="workspace-card"
                style={{
                  padding: '18px 20px',
                  background: isSelected ? 'var(--surface-elevated)' : 'var(--surface)',
                  borderLeft: `4px solid ${
                    isCompleted ? 'var(--success)' : isSelected ? 'var(--primary)' : 'var(--border)'
                  }`,
                  cursor: 'pointer',
                  transition: 'all var(--motion-fast)',
                }}
                onClick={() => setActiveStepIndex(idx)}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: '12px',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flex: 1 }}>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleToggleComplete(st.step, !isCompleted);
                      }}
                      style={{
                        background: 'transparent',
                        border: 'none',
                        cursor: 'pointer',
                        padding: 0,
                        color: isCompleted ? 'var(--success)' : 'var(--text-muted)',
                      }}
                    >
                      {isCompleted ? (
                        <CheckCircle2 size={24} fill="var(--success)" color="#FFFFFF" />
                      ) : (
                        <div
                          style={{
                            width: '24px',
                            height: '24px',
                            borderRadius: '50%',
                            border: '2px solid var(--border)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '11px',
                            fontWeight: 700,
                            color: 'var(--text-muted)',
                          }}
                        >
                          {st.step}
                        </div>
                      )}
                    </button>

                    <div>
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px',
                          marginBottom: '2px',
                        }}
                      >
                        <span
                          style={{
                            fontSize: '11px',
                            fontWeight: 700,
                            color: 'var(--primary)',
                            textTransform: 'uppercase',
                          }}
                        >
                          {st.day_label || `Step ${st.step}`}
                        </span>
                        <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                          • Pages {st.page_start}–{st.page_end}
                        </span>
                        <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                          • {st.duration_minutes || 45} mins
                        </span>
                      </div>
                      <h4
                        style={{
                          fontSize: '15px',
                          fontWeight: 700,
                          color: 'var(--text-primary)',
                          margin: 0,
                          textDecoration: isCompleted ? 'line-through' : 'none',
                          opacity: isCompleted ? 0.75 : 1,
                        }}
                      >
                        {st.title}
                      </h4>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleOpenTutorForStep(st);
                      }}
                      className="btn-ghost"
                      style={{ padding: '6px 10px', fontSize: '12px' }}
                    >
                      <Sparkles size={13} />
                      <span>Study</span>
                    </button>

                    <ChevronRight size={16} color="var(--text-muted)" />
                  </div>
                </div>

                {isSelected && (
                  <div
                    style={{
                      marginTop: '14px',
                      paddingTop: '14px',
                      borderTop: '1px solid var(--border)',
                    }}
                  >
                    <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '10px' }}>
                      {st.summary}
                    </p>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                      {st.key_concepts?.map((c, i) => (
                        <span
                          key={i}
                          style={{
                            fontSize: '11.5px',
                            padding: '3px 8px',
                            borderRadius: '6px',
                            background: 'var(--surface-secondary)',
                            color: 'var(--text-primary)',
                          }}
                        >
                          {c}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default PlannerPage;
