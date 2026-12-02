import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  HelpCircle,
  BookOpen,
  CheckCircle2,
  XCircle,
  ArrowRight,
  ArrowLeft,
  RotateCcw,
  Trophy,
  Sparkles,
  Zap,
  Play,
  FastForward,
  Flame,
  AlertTriangle,
  ChevronDown,
  Layers,
  Heart,
  Bot
} from 'lucide-react';
import DinoRunTrack from '../components/quiz/DinoRunTrack';
import materialService from '../services/materialService';
import quizService from '../services/quizService';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import { playCorrectSound, playDamageSound, playUiTick } from '../utils/quizSounds';

const QuizPage = ({ initialMaterial, onOpenTutorWithMaterial }) => {
  const { activeTheme } = useTheme();
  const isDarkMode = activeTheme === 'dark';
  const { addToast } = useToast();

  // Materials & Active Selection
  const [materials, setMaterials] = useState([]);
  const [selectedMaterial, setSelectedMaterial] = useState(initialMaterial || null);
  const [materialsLoading, setMaterialsLoading] = useState(true);

  // Quiz Data
  const [quiz, setQuiz] = useState(null);
  const [quizLoading, setQuizLoading] = useState(false);
  const [generating, setGenerating] = useState(false);


  // Mode Selection: 'realtime' (instant answer feedback + real-time Dino jumps/crashes)
  // vs 'exam' (answer all first -> automated evaluation replay through obstacles)
  const [quizMode, setQuizMode] = useState('realtime');

  // Gameplay State
  const [currentIndex, setCurrentIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState({}); // { [questionIdx]: selectedOptionIdx }
  const [questionEvaluations, setQuestionEvaluations] = useState([]); // [boolean | null]
  const [actionState, setActionState] = useState('idle'); // 'idle' | 'running' | 'jumping' | 'crashing' | 'victory' | 'wounded'
  const [currentScore, setCurrentScore] = useState(0);
  const [isCompleted, setIsCompleted] = useState(false);
  const [finalResult, setFinalResult] = useState(null);

  // Exam Mode Automated Replay State
  const [isReplaying, setIsReplaying] = useState(false);
  const [replaySpeed, setReplaySpeed] = useState(1); // 1x or 2x
  const [replayMessage, setReplayMessage] = useState('');
  const replayTimeoutRef = useRef(null);

  // Load Materials on Mount
  useEffect(() => {
    const fetchMaterials = async () => {
      try {
        setMaterialsLoading(true);
        const data = await materialService.getMaterials();
        setMaterials(data || []);
        if (!selectedMaterial && data && data.length > 0) {
          setSelectedMaterial(data[0]);
        }
      } catch (err) {
        console.error('Error fetching materials for quiz:', err);
      } finally {
        setMaterialsLoading(false);
      }
    };
    fetchMaterials();
  }, []);

  // Fetch or Auto-Generate Quiz when Selected Material changes
  useEffect(() => {
    if (selectedMaterial && selectedMaterial.id) {
      loadQuiz(selectedMaterial.id);
    }
  }, [selectedMaterial?.id]);

  const loadQuiz = async (materialId) => {
    try {
      setQuizLoading(true);
      resetQuizState();
      const data = await quizService.getQuiz(materialId, 10, 'standard');
      setQuiz(data);
    } catch (err) {
      console.error('Error loading quiz:', err);
      addToast({
        title: 'Quiz Generation',
        message: 'Could not load quiz questions. Please try generating a new quiz.',
        type: 'error',
      });
    } finally {
      setQuizLoading(false);
    }
  };

  const handleRegenerateQuiz = async (numQuestions = 10, difficulty = 'standard') => {
    if (!selectedMaterial) return;
    try {
      setGenerating(true);
      resetQuizState();
      playUiTick();
      const data = await quizService.generateQuiz(selectedMaterial.id, numQuestions, difficulty);
      setQuiz(data);
      addToast({
        title: 'New Quiz Ready!',
        message: `Generated ${data.questions.length} questions from ${selectedMaterial.title}`,
        type: 'success',
      });
    } catch (err) {
      console.error('Error generating quiz:', err);
      addToast({
        title: 'Generation Failed',
        message: 'Unable to synthesize questions. Try again shortly.',
        type: 'error',
      });
    } finally {
      setGenerating(false);
    }
  };

  const resetQuizState = () => {
    setCurrentIndex(0);
    setUserAnswers({});
    setQuestionEvaluations([]);
    setActionState('idle');
    setCurrentScore(0);
    setIsCompleted(false);
    setFinalResult(null);
    setIsReplaying(false);
    setReplayMessage('');
    if (replayTimeoutRef.current) {
      clearTimeout(replayTimeoutRef.current);
    }
  };


  // ===========================================================================
  // REAL-TIME MODE: Instant Feedback & Real-Time Dino Jumps / Damage
  // ===========================================================================
  const handleSelectOptionRealtime = (optionIdx) => {
    // If already attempted this question in real-time mode, ignore further clicks
    if (userAnswers[currentIndex] !== undefined || !quiz) return;

    playUiTick();
    const currQ = quiz.questions[currentIndex];
    const isCorrect = optionIdx === currQ.correct_index;

    // Record answer
    const nextAnswers = { ...userAnswers, [currentIndex]: optionIdx };
    setUserAnswers(nextAnswers);

    // Record evaluation for the track cacti
    const nextEvals = [...questionEvaluations];
    nextEvals[currentIndex] = isCorrect;
    setQuestionEvaluations(nextEvals);

    if (isCorrect) {
      setCurrentScore((prev) => prev + 1);
      setActionState('jumping');
      playCorrectSound();
    } else {
      setActionState('crashing');
      playDamageSound();
    }
  };

  const handleNextQuestionRealtime = () => {
    playUiTick();
    if (!quiz) return;

    if (currentIndex < quiz.questions.length - 1) {
      setCurrentIndex((prev) => prev + 1);
      setActionState('running');
    } else {
      // Reached End of Real-time Quiz -> Final Evaluation
      finishRealtimeQuiz();
    }
  };

  const finishRealtimeQuiz = async () => {
    if (!quiz || !selectedMaterial) return;

    try {
      const result = await quizService.submitQuiz(
        selectedMaterial.id,
        quiz.id,
        userAnswers,
        'realtime'
      );
      setFinalResult(result);
      setIsCompleted(true);

      const passed = result.score >= 5;
      setActionState(passed ? 'victory' : 'wounded');
    } catch (err) {
      console.error('Error submitting quiz:', err);
      // Fallback local completion
      const score = questionEvaluations.filter((r) => r === true).length;
      const passed = score >= 5;
      setIsCompleted(true);
      setActionState(passed ? 'victory' : 'wounded');
    }
  };

  // ===========================================================================
  // EXAM MODE: Answer All First -> Automated Replay Through Obstacles
  // ===========================================================================
  const handleSelectOptionExam = (optionIdx) => {
    if (isCompleted || isReplaying) return;
    playUiTick();
    setUserAnswers((prev) => ({
      ...prev,
      [currentIndex]: optionIdx,
    }));
  };

  const handleSubmitExam = async () => {
    if (!quiz || !selectedMaterial) return;

    try {
      setQuizLoading(true);
      const result = await quizService.submitQuiz(
        selectedMaterial.id,
        quiz.id,
        userAnswers,
        'exam'
      );
      setFinalResult(result);

      // Prepare question results array for the track
      const evals = result.evaluations.map((e) => e.is_correct);
      setQuestionEvaluations(evals);

      // Start the exhilarating Replay Course!
      startEvaluationReplay(result, evals);
    } catch (err) {
      console.error('Error submitting exam:', err);
      addToast({
        title: 'Submission Error',
        message: 'Failed to record quiz submission. Please retry.',
        type: 'error',
      });
    } finally {
      setQuizLoading(false);
    }
  };

  const startEvaluationReplay = (result, evals) => {
    setIsReplaying(true);
    let step = 0;
    setCurrentIndex(0);
    setCurrentScore(0);
    setActionState('running');

    const runNextObstacle = () => {
      if (step >= evals.length) {
        // Reached Finish Line
        setIsReplaying(false);
        setIsCompleted(true);
        const passed = result.score >= 5;
        setActionState(passed ? 'victory' : 'wounded');
        setReplayMessage(
          passed
            ? '🏆 FINISH LINE! Dino stands strong as Champion!'
            : '🩹 FINISH LINE! Dino is wounded, but ready for another run!'
        );
        return;
      }

      setCurrentIndex(step);
      const isCorrect = evals[step];
      const qNum = step + 1;

      // First run towards the obstacle
      setActionState('running');
      setReplayMessage(`🏃 Dino dashing towards Cactus #${qNum}...`);

      const stepDelay = replaySpeed === 2 ? 800 : 1500;

      replayTimeoutRef.current = setTimeout(() => {
        if (isCorrect) {
          setActionState('jumping');
          setCurrentScore((prev) => prev + 1);
          setReplayMessage(`✨ Q${qNum}: CORRECT! Dino leaps over the cactus!`);
        } else {
          setActionState('crashing');
          setReplayMessage(`💥 Q${qNum}: MISSED! Dino collides with the cactus!`);
        }

        step++;
        replayTimeoutRef.current = setTimeout(runNextObstacle, stepDelay);
      }, stepDelay / 2);
    };

    runNextObstacle();
  };

  const handleSkipReplay = () => {
    if (replayTimeoutRef.current) {
      clearTimeout(replayTimeoutRef.current);
    }
    if (finalResult) {
      setCurrentIndex(finalResult.total_questions - 1);
      setCurrentScore(finalResult.score);
      setIsReplaying(false);
      setIsCompleted(true);
      setActionState(finalResult.score >= 5 ? 'victory' : 'wounded');
    }
  };

  const currentQuestion = quiz?.questions ? quiz.questions[currentIndex] : null;
  const totalQuestions = quiz?.questions ? quiz.questions.length : 10;
  const answeredCount = Object.keys(userAnswers).length;

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '20px',
        maxWidth: '1150px',
        margin: '0 auto',
      }}
    >
      {/* ===================================================================== */}
      {/* 1. TOP HEADER & MATERIAL SELECTOR                                     */}
      {/* ===================================================================== */}
      <div
        className="workspace-card"
        style={{
          padding: '20px 24px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '16px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div
            style={{
              width: '44px',
              height: '44px',
              borderRadius: '12px',
              background: 'var(--primary-light)',
              border: '1px solid var(--primary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--primary)',
            }}
          >
            <Zap size={22} />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <h2 style={{ fontSize: '20px', fontWeight: 700, color: 'var(--text-primary)' }}>
                Quiz — Dino Obstacle Runner
              </h2>
              <span
                style={{
                  fontSize: '11px',
                  fontWeight: 700,
                  padding: '2px 8px',
                  borderRadius: '12px',
                  background: 'var(--accent-subtle)',
                  color: 'var(--accent)',
                  border: '1px solid var(--accent)',
                }}
              >
                🦖 GAMIFIED RETRO RUNNER
              </span>
            </div>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
              Answer syllabus questions to jump cacti obstacles. Score 5+ to stand strong in victory!
            </p>
          </div>
        </div>

        {/* Material Switcher Dropdown & Regenerate Action */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          {materials.length > 0 && (
            <div style={{ position: 'relative' }}>
              <select
                value={selectedMaterial?.id || ''}
                onChange={(e) => {
                  const m = materials.find((item) => item.id === parseInt(e.target.value));
                  if (m) setSelectedMaterial(m);
                }}
                disabled={generating || isReplaying}
                style={{
                  padding: '8px 32px 8px 12px',
                  borderRadius: '10px',
                  border: '1px solid var(--border)',
                  background: 'var(--surface-secondary)',
                  color: 'var(--text-primary)',
                  fontSize: '13px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  appearance: 'none',
                }}
              >
                {materials.map((m) => (
                  <option key={m.id} value={m.id}>
                    📄 {m.title}
                  </option>
                ))}
              </select>
              <ChevronDown
                size={14}
                style={{
                  position: 'absolute',
                  right: '10px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  pointerEvents: 'none',
                  color: 'var(--text-muted)',
                }}
              />
            </div>
          )}

          <button
            onClick={() => handleRegenerateQuiz(10, 'standard')}
            disabled={generating || isReplaying}
            className="btn-secondary"
            style={{ padding: '8px 14px', fontSize: '12.5px' }}
            title="Generate 10 fresh questions from this document"
          >
            <RotateCcw size={14} className={generating ? 'spin' : ''} />
            <span>{generating ? 'Generating...' : 'New 10-Q Quiz'}</span>
          </button>
        </div>
      </div>

      {/* ===================================================================== */}
      {/* DINO RUNNER MODE                                                      */}
      {/* ===================================================================== */}
          {/* Dino Mode Selector */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '12px',
              background: 'var(--surface)',
              padding: '10px 16px',
              borderRadius: '14px',
              border: '1px solid var(--border)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)' }}>
                Gameplay Feedback Mode:
              </span>
              <div
                style={{
                  display: 'flex',
                  background: 'var(--surface-secondary)',
                  borderRadius: '10px',
                  padding: '3px',
                  border: '1px solid var(--border)',
                }}
              >
                <button
                  type="button"
                  onClick={() => {
                    if (answeredCount > 0 && !isCompleted) {
                      if (confirm('Switching modes will reset your current quiz progress. Proceed?')) {
                        setQuizMode('realtime');
                        resetQuizState();
                      }
                    } else {
                      setQuizMode('realtime');
                      resetQuizState();
                    }
                  }}
                  disabled={isReplaying}
                  style={{
                    padding: '6px 14px',
                    borderRadius: '8px',
                    border: 'none',
                    background: quizMode === 'realtime' ? 'var(--primary)' : 'transparent',
                    color: quizMode === 'realtime' ? '#FFFFFF' : 'var(--text-secondary)',
                    fontSize: '12.5px',
                    fontWeight: 600,
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                  }}
                >
                  ⚡ Real-time Arcade (Instant Jump/Crash)
                </button>

                <button
                  type="button"
                  onClick={() => {
                    if (answeredCount > 0 && !isCompleted) {
                      if (confirm('Switching modes will reset your current quiz progress. Proceed?')) {
                        setQuizMode('exam');
                        resetQuizState();
                      }
                    } else {
                      setQuizMode('exam');
                      resetQuizState();
                    }
                  }}
                  disabled={isReplaying}
                  style={{
                    padding: '6px 14px',
                    borderRadius: '8px',
                    border: 'none',
                    background: quizMode === 'exam' ? 'var(--primary)' : 'transparent',
                    color: quizMode === 'exam' ? '#FFFFFF' : 'var(--text-secondary)',
                    fontSize: '12.5px',
                    fontWeight: 600,
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                  }}
                >
                  📝 Exam Challenge (Full Run at End)
                </button>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '12.5px', color: 'var(--text-muted)' }}>
                {quizMode === 'realtime'
                  ? 'Dino reacts live as each answer is picked!'
                  : 'Answer all 10 first, then watch Dino sprint the course!'}
              </span>
            </div>
          </div>

      {/* ===================================================================== */}
      {/* 3. DINO GAME ANIMATED RUNNER CANVAS                                   */}
      {/* ===================================================================== */}
      <DinoRunTrack
        totalQuestions={totalQuestions}
        currentQuestionIndex={currentIndex}
        actionState={actionState}
        score={currentScore}
        questionResults={questionEvaluations}
        isDarkMode={isDarkMode}
        onActionComplete={() => {
          // Reset jumping/crashing back to idle if not final
          if (actionState === 'jumping' || actionState === 'crashing') {
            if (!isCompleted && !isReplaying) {
              setActionState('idle');
            }
          }
        }}
      />

      {/* Replay Banner when in Exam Replay */}
      {isReplaying && (
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          style={{
            background: 'var(--primary-light)',
            border: '1px solid var(--primary)',
            color: 'var(--primary)',
            padding: '10px 18px',
            borderRadius: '12px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontWeight: 600,
            fontSize: '13.5px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span className="spin" style={{ display: 'inline-block' }}>⚙️</span>
            <span>{replayMessage || 'Evaluating obstacle course...'}</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <button
              onClick={() => setReplaySpeed((s) => (s === 1 ? 2 : 1))}
              className="btn-secondary"
              style={{ padding: '4px 10px', fontSize: '11px' }}
            >
              <FastForward size={12} />
              <span>{replaySpeed}x Speed</span>
            </button>
            <button
              onClick={handleSkipReplay}
              className="btn-ghost"
              style={{ padding: '4px 8px', fontSize: '11px', color: 'var(--primary)' }}
            >
              Skip to Results →
            </button>
          </div>
        </motion.div>
      )}

      {/* Loading State */}
      {quizLoading && (
        <div
          className="workspace-card"
          style={{
            padding: '48px',
            textAlign: 'center',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '12px',
          }}
        >
          <div className="spin" style={{ fontSize: '28px' }}>🦖</div>
          <h3 style={{ fontSize: '16px', color: 'var(--text-primary)' }}>
            Preparing your 10-Question Dino Course...
          </h3>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
            Synthesizing academic multiple-choice hurdles from {selectedMaterial?.title}
          </p>
        </div>
      )}

      {/* ===================================================================== */}
      {/* 4. MAIN QUIZ QUESTION CARD & INTERACTION                              */}
      {/* ===================================================================== */}
      {!quizLoading && quiz && !isCompleted && !isReplaying && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* Question Stepper Indicator */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '0 4px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ fontSize: '13px', fontWeight: 700, color: 'var(--primary)' }}>
                OBSTACLE {currentIndex + 1} OF {totalQuestions}
              </span>
              <span style={{ color: 'var(--text-muted)' }}>•</span>
              <span
                style={{
                  fontSize: '12px',
                  color: 'var(--text-muted)',
                  background: 'var(--surface-secondary)',
                  padding: '2px 8px',
                  borderRadius: '6px',
                }}
              >
                {currentQuestion?.topic || 'Concept Review'}
              </span>
            </div>

            {/* In Exam Mode: clickable question dots to jump between questions */}
            {quizMode === 'exam' && (
              <div style={{ display: 'flex', gap: '5px' }}>
                {quiz.questions.map((_, qIdx) => {
                  const isAns = userAnswers[qIdx] !== undefined;
                  const isCur = qIdx === currentIndex;
                  return (
                    <button
                      key={qIdx}
                      type="button"
                      onClick={() => setCurrentIndex(qIdx)}
                      style={{
                        width: '26px',
                        height: '26px',
                        borderRadius: '6px',
                        border: isCur ? '2px solid var(--primary)' : '1px solid var(--border)',
                        background: isAns ? 'var(--primary-light)' : 'var(--surface)',
                        color: isCur ? 'var(--primary)' : isAns ? 'var(--primary)' : 'var(--text-muted)',
                        fontSize: '11px',
                        fontWeight: 700,
                        cursor: 'pointer',
                        padding: 0,
                      }}
                    >
                      {qIdx + 1}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Active Question Box */}
          <div
            className="workspace-card"
            style={{
              padding: '28px 30px',
              display: 'flex',
              flexDirection: 'column',
              gap: '20px',
            }}
          >
            <h3
              style={{
                fontSize: '17px',
                fontWeight: 600,
                color: 'var(--text-primary)',
                lineHeight: 1.45,
              }}
            >
              {currentQuestion?.question}
            </h3>

            {/* 4 Options Grid */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {currentQuestion?.options.map((optText, optIdx) => {
                const optLetter = String.fromCharCode(65 + optIdx); // A, B, C, D
                const isSelected = userAnswers[currentIndex] === optIdx;
                const isAnswered = userAnswers[currentIndex] !== undefined;
                const isCorrect = optIdx === currentQuestion.correct_index;

                // Color calculation based on mode
                let optBorder = 'var(--border)';
                let optBg = 'var(--surface-secondary)';
                let optColor = 'var(--text-primary)';

                if (quizMode === 'realtime') {
                  if (isAnswered) {
                    if (isCorrect) {
                      optBorder = '#10B981';
                      optBg = 'rgba(16, 185, 129, 0.12)';
                      optColor = '#10B981';
                    } else if (isSelected && !isCorrect) {
                      optBorder = '#EF4444';
                      optBg = 'rgba(239, 68, 68, 0.12)';
                      optColor = '#EF4444';
                    }
                  }
                } else {
                  // Exam mode: just highlight selected
                  if (isSelected) {
                    optBorder = 'var(--primary)';
                    optBg = 'var(--primary-light)';
                    optColor = 'var(--primary)';
                  }
                }

                return (
                  <motion.button
                    key={optIdx}
                    type="button"
                    whileHover={!isAnswered || quizMode === 'exam' ? { scale: 1.008 } : {}}
                    whileTap={!isAnswered || quizMode === 'exam' ? { scale: 0.995 } : {}}
                    onClick={() => {
                      if (quizMode === 'realtime') {
                        handleSelectOptionRealtime(optIdx);
                      } else {
                        handleSelectOptionExam(optIdx);
                      }
                    }}
                    style={{
                      width: '100%',
                      padding: '14px 18px',
                      borderRadius: '12px',
                      border: `1.5px solid ${optBorder}`,
                      background: optBg,
                      color: optColor,
                      display: 'flex',
                      alignItems: 'center',
                      gap: '14px',
                      cursor:
                        quizMode === 'realtime' && isAnswered ? 'default' : 'pointer',
                      textAlign: 'left',
                      fontSize: '14px',
                      transition: 'border 0.2s, background 0.2s',
                    }}
                  >
                    <span
                      style={{
                        width: '28px',
                        height: '28px',
                        borderRadius: '8px',
                        background: 'var(--surface)',
                        border: '1px solid var(--border)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: 700,
                        fontSize: '12px',
                        flexShrink: 0,
                      }}
                    >
                      {optLetter}
                    </span>
                    <span style={{ flex: 1, lineHeight: 1.4 }}>{optText}</span>

                    {/* Feedback Icons in Realtime mode */}
                    {quizMode === 'realtime' && isAnswered && (
                      <>
                        {isCorrect && <CheckCircle2 size={18} color="#10B981" />}
                        {isSelected && !isCorrect && <XCircle size={18} color="#EF4444" />}
                      </>
                    )}
                  </motion.button>
                );
              })}
            </div>

            {/* Realtime Mode: Explanation Card Reveal */}
            {quizMode === 'realtime' && userAnswers[currentIndex] !== undefined && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                style={{
                  padding: '16px 20px',
                  borderRadius: '12px',
                  background:
                    userAnswers[currentIndex] === currentQuestion.correct_index
                      ? 'rgba(16, 185, 129, 0.08)'
                      : 'rgba(239, 68, 68, 0.08)',
                  border: `1px solid ${
                    userAnswers[currentIndex] === currentQuestion.correct_index
                      ? 'rgba(16, 185, 129, 0.3)'
                      : 'rgba(239, 68, 68, 0.3)'
                  }`,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '6px',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Sparkles
                    size={15}
                    color={
                      userAnswers[currentIndex] === currentQuestion.correct_index
                        ? '#10B981'
                        : '#EF4444'
                    }
                  />
                  <span
                    style={{
                      fontSize: '12px',
                      fontWeight: 700,
                      color:
                        userAnswers[currentIndex] === currentQuestion.correct_index
                          ? '#10B981'
                          : '#EF4444',
                    }}
                  >
                    {userAnswers[currentIndex] === currentQuestion.correct_index
                      ? 'PERFECT JUMP! WHY THIS IS CORRECT:'
                      : 'CACTUS DAMAGE! EXPLANATION & RATIONALE:'}
                  </span>
                </div>
                <p style={{ fontSize: '13px', color: 'var(--text-primary)', lineHeight: 1.5 }}>
                  {currentQuestion?.explanation}
                </p>
              </motion.div>
            )}

            {/* Bottom Actions */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                paddingTop: '10px',
                borderTop: '1px solid var(--border)',
              }}
            >
              {quizMode === 'realtime' ? (
                <>
                  <div style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
                    {userAnswers[currentIndex] === undefined
                      ? 'Select an option to leap or take damage'
                      : 'Review explanation, then jump to next hurdle'}
                  </div>

                  {userAnswers[currentIndex] !== undefined && (
                    <button
                      onClick={handleNextQuestionRealtime}
                      className="btn-primary"
                      style={{ padding: '8px 20px', fontSize: '13.5px' }}
                    >
                      <span>
                        {currentIndex < totalQuestions - 1
                          ? 'Next Obstacle →'
                          : 'Finish Course & View Results 🏆'}
                      </span>
                    </button>
                  )}
                </>
              ) : (
                // Exam Mode Controls: Previous, Next, and Submit
                <>
                  <button
                    onClick={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
                    disabled={currentIndex === 0}
                    className="btn-secondary"
                    style={{ padding: '8px 16px', fontSize: '12.5px' }}
                  >
                    <ArrowLeft size={14} />
                    <span>Previous</span>
                  </button>

                  <div style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
                    {answeredCount} of {totalQuestions} answered
                  </div>

                  {currentIndex < totalQuestions - 1 ? (
                    <button
                      onClick={() => setCurrentIndex((prev) => Math.min(totalQuestions - 1, prev + 1))}
                      className="btn-primary"
                      style={{ padding: '8px 18px', fontSize: '12.5px' }}
                    >
                      <span>Next</span>
                      <ArrowRight size={14} />
                    </button>
                  ) : (
                    <button
                      onClick={handleSubmitExam}
                      className="btn-primary"
                      style={{
                        padding: '8px 22px',
                        fontSize: '13.5px',
                        background: 'linear-gradient(135deg, #10B981, #059669)',
                      }}
                    >
                      <Play size={14} />
                      <span>Submit & Run Obstacle Course! 🏃</span>
                    </button>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* 5. FINAL RESULTS SCREEN & COMPREHENSIVE BREAKDOWN                     */}
      {/* ===================================================================== */}
      {isCompleted && (
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}
        >
          {/* Dino-Specific Victory / Wounded Card */}
          <div
              className="workspace-card"
              style={{
                padding: '36px 30px',
              textAlign: 'center',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '14px',
              background:
                currentScore >= 5
                  ? 'radial-gradient(circle at center, rgba(16, 185, 129, 0.12), var(--surface) 70%)'
                  : 'radial-gradient(circle at center, rgba(239, 68, 68, 0.12), var(--surface) 70%)',
              borderColor: currentScore >= 5 ? '#10B981' : '#EF4444',
            }}
          >
            {currentScore >= 5 ? (
              // VICTORY POSE
              <>
                <div
                  style={{
                    width: '68px',
                    height: '68px',
                    borderRadius: '50%',
                    background: 'rgba(16, 185, 129, 0.15)',
                    border: '2px solid #10B981',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#10B981',
                    boxShadow: '0 0 25px rgba(16, 185, 129, 0.3)',
                  }}
                >
                  <Trophy size={36} color="#F59E0B" />
                </div>
                <h2 style={{ fontSize: '26px', fontWeight: 800, color: 'var(--text-primary)' }}>
                  🏆 VICTORY! DINO STANDS STRONG!
                </h2>
                <p style={{ fontSize: '14.5px', color: 'var(--text-secondary)', maxWidth: '580px', lineHeight: 1.5 }}>
                  Incredible jumping! You successfully conquered the obstacle course with{' '}
                  <strong style={{ color: '#10B981' }}>{currentScore} out of {totalQuestions}</strong> hurdles cleared cleanly!
                  Your mastery of this syllabus material is proven.
                </p>
              </>
            ) : (
              // WOUNDED POSE
              <>
                <div
                  style={{
                    width: '68px',
                    height: '68px',
                    borderRadius: '50%',
                    background: 'rgba(239, 68, 68, 0.15)',
                    border: '2px solid #EF4444',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#EF4444',
                    boxShadow: '0 0 25px rgba(239, 68, 68, 0.3)',
                  }}
                >
                  <AlertTriangle size={36} color="#EF4444" />
                </div>
                <h2 style={{ fontSize: '26px', fontWeight: 800, color: 'var(--text-primary)' }}>
                  🩹 DINO IS WOUNDED! KEEP TRAINING!
                </h2>
                <p style={{ fontSize: '14.5px', color: 'var(--text-secondary)', maxWidth: '580px', lineHeight: 1.5 }}>
                  Dino took heavy damage with <strong style={{ color: '#EF4444' }}>{currentScore} out of {totalQuestions}</strong> hurdles cleared (5+ required for the trophy). Don't give up—review the detailed solutions below and jump right back in!
                </p>
              </>
            )}

            {/* Score Metrics Bar */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '24px',
                margin: '12px 0',
                background: 'var(--surface-secondary)',
                padding: '12px 28px',
                borderRadius: '16px',
                border: '1px solid var(--border)',
              }}
            >
              <div>
                <p style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 600 }}>CLEAN JUMPS</p>
                <p style={{ fontSize: '20px', fontWeight: 800, color: '#10B981' }}>
                  {currentScore} / {totalQuestions}
                </p>
              </div>
              <div style={{ width: '1px', height: '32px', background: 'var(--border)' }} />
              <div>
                <p style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 600 }}>MASTERY RATE</p>
                <p style={{ fontSize: '20px', fontWeight: 800, color: 'var(--text-primary)' }}>
                  {Math.round((currentScore / totalQuestions) * 100)}%
                </p>
              </div>
              <div style={{ width: '1px', height: '32px', background: 'var(--border)' }} />
              <div>
                <p style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 600 }}>DINO HEALTH</p>
                <p
                  style={{
                    fontSize: '20px',
                    fontWeight: 800,
                    color: currentScore >= 5 ? '#10B981' : '#EF4444',
                  }}
                >
                  {currentScore >= 5 ? 'Undefeated 🛡️' : 'Injured 🩹'}
                </p>
              </div>
            </div>

            {/* Action Buttons */}
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
              <button
                onClick={resetQuizState}
                className="btn-primary"
                style={{ padding: '9px 20px', fontSize: '13.5px' }}
              >
                <RotateCcw size={15} />
                <span>Play Course Again</span>
              </button>

              {onOpenTutorWithMaterial && selectedMaterial && (
                <button
                  onClick={() => onOpenTutorWithMaterial(selectedMaterial)}
                  className="btn-secondary"
                  style={{ padding: '9px 18px', fontSize: '13.5px' }}
                >
                  <Bot size={15} />
                  <span>Ask AI Tutor for Review</span>
                </button>
              )}
            </div>
          </div>

          {/* ================================================================= */}
          {/* COMPREHENSIVE QUESTION-BY-QUESTION EVALUATION REVIEW              */}
          {/* ================================================================= */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <h3 style={{ fontSize: '17px', fontWeight: 700, color: 'var(--text-primary)' }}>
              Comprehensive Obstacle Breakdown & Explanations:
            </h3>

            {quiz.questions.map((q, idx) => {
              const userOpt = userAnswers[idx];
              const isCorrect = userOpt === q.correct_index;

              return (
                <div
                  key={idx}
                  className="workspace-card"
                  style={{
                    padding: '20px 24px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '12px',
                    borderLeft: `4px solid ${isCorrect ? '#10B981' : '#EF4444'}`,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span
                        style={{
                          fontSize: '11px',
                          fontWeight: 700,
                          padding: '2px 8px',
                          borderRadius: '6px',
                          background: isCorrect ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.15)',
                          color: isCorrect ? '#10B981' : '#EF4444',
                        }}
                      >
                        {isCorrect ? 'CLEAN JUMP ✓' : 'CRASH / DAMAGE ✕'}
                      </span>
                      <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-muted)' }}>
                        Obstacle #{idx + 1}
                      </span>
                    </div>

                    <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                      {q.topic}
                    </span>
                  </div>

                  <h4 style={{ fontSize: '15px', fontWeight: 600, color: 'var(--text-primary)', lineHeight: 1.4 }}>
                    {q.question}
                  </h4>

                  {/* Options List */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    {q.options.map((opt, oIdx) => {
                      const isUserChoice = userOpt === oIdx;
                      const isTheRightAnswer = q.correct_index === oIdx;

                      let bg = 'transparent';
                      let color = 'var(--text-secondary)';
                      let border = '1px solid transparent';

                      if (isTheRightAnswer) {
                        bg = 'rgba(16, 185, 129, 0.12)';
                        color = '#10B981';
                        border = '1px solid #10B981';
                      } else if (isUserChoice && !isCorrect) {
                        bg = 'rgba(239, 68, 68, 0.12)';
                        color = '#EF4444';
                        border = '1px solid #EF4444';
                      }

                      return (
                        <div
                          key={oIdx}
                          style={{
                            padding: '8px 14px',
                            borderRadius: '8px',
                            background: bg,
                            color: color,
                            border: border,
                            fontSize: '13px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                          }}
                        >
                          <span>
                            <strong>{String.fromCharCode(65 + oIdx)}.</strong> {opt}
                          </span>
                          {isTheRightAnswer && (
                            <span style={{ fontSize: '11px', fontWeight: 700 }}>CORRECT ANSWER</span>
                          )}
                          {isUserChoice && !isTheRightAnswer && (
                            <span style={{ fontSize: '11px', fontWeight: 700 }}>YOUR CHOICE</span>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {/* Educational Rationale */}
                  <div
                    style={{
                      background: 'var(--surface-secondary)',
                      padding: '10px 14px',
                      borderRadius: '8px',
                      fontSize: '12.5px',
                      color: 'var(--text-primary)',
                      lineHeight: 1.5,
                      border: '1px solid var(--border)',
                    }}
                  >
                    <strong>Academic Explanation: </strong>
                    {q.explanation}
                  </div>
                </div>
              );
            })}
          </div>
        </motion.div>
      )}
    </div>
  );
};

export default QuizPage;
