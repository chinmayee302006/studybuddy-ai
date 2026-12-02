import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles,
  Shield,
  User,
  Lock,
  Mail,
  ArrowRight,
  Eye,
  EyeOff,
  CheckCircle2,
  BookOpen,
  HelpCircle,
  BarChart3,
  RotateCcw,
  KeyRound,
  ArrowLeft,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import StudyBuddyLogo from '../components/common/StudyBuddyLogo';

const LoginPage = () => {
  const { login, register } = useAuth();
  const [isRegister, setIsRegister] = useState(false);
  const [isForgotPassword, setIsForgotPassword] = useState(false);
  const [forgotSent, setForgotSent] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState('student');
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const calculatePasswordStrength = (pass) => {
    if (!pass) return { score: 0, text: 'Empty', color: 'var(--border)' };
    let score = 0;
    if (pass.length >= 6) score += 1;
    if (pass.length >= 10) score += 1;
    if (/[A-Z]/.test(pass)) score += 1;
    if (/[0-9]/.test(pass)) score += 1;
    if (/[^A-Za-z0-9]/.test(pass)) score += 1;

    if (score <= 2) return { score: 25, text: 'Weak', color: 'var(--error)' };
    if (score <= 3) return { score: 50, text: 'Fair', color: 'var(--warning)' };
    if (score <= 4) return { score: 75, text: 'Good', color: 'var(--primary)' };
    return { score: 100, text: 'Strong', color: 'var(--success)' };
  };

  const passwordStrength = calculatePasswordStrength(password);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (isRegister) {
        await register(fullName, email, password, role);
      } else {
        await login(email, password);
      }
    } catch (err) {
      console.error('Auth error:', err);
      setError(
        err.response?.data?.detail ||
          'Authentication failed. Please check your credentials and try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleForgotSubmit = (e) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setForgotSent(true);
    }, 600);
  };

  const fillDemo = (demoType) => {
    setError(null);
    setIsForgotPassword(false);
    if (demoType === 'student') {
      setIsRegister(false);
      setEmail('student_demo@studybuddy.ai');
      setPassword('password123');
    } else {
      setIsRegister(false);
      setEmail('admin@studybuddy.ai');
      setPassword('admin123');
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '32px 20px',
        position: 'relative',
        zIndex: 1,
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '1020px',
          display: 'grid',
          gridTemplateColumns: window.innerWidth > 860 ? '1.1fr 1fr' : '1fr',
          gap: '40px',
          alignItems: 'center',
        }}
      >
        {/* Left Side: Brand Narrative & Learning Loop */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          style={{ padding: '10px' }}
        >
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '6px 14px',
              borderRadius: '999px',
              background: 'var(--primary-light)',
              border: '1px solid var(--primary)',
              marginBottom: '20px',
            }}
          >
            <Sparkles size={15} color="var(--primary)" />
            <span style={{ fontSize: '0.82rem', color: 'var(--primary)', fontWeight: 600 }}>
              Intelligent Academic Workspace
            </span>
          </div>

          <h1
            style={{
              fontSize: '2.9rem',
              lineHeight: 1.15,
              color: 'var(--text-primary)',
              marginBottom: '16px',
              letterSpacing: '-0.03em',
            }}
          >
            A calm place to learn. <br />
            <span className="gradient-text">Understand deeper.</span>
          </h1>

          <p
            style={{
              fontSize: '1.05rem',
              color: 'var(--text-secondary)',
              lineHeight: 1.6,
              marginBottom: '32px',
            }}
          >
            Your grounded AI study partner. Turn complex syllabus PDFs and lecture slides into
            interactive conceptual explanations, active recall diagnostics, and exam mastery.
          </p>

          {/* Educational Loop Card */}
          <div
            className="workspace-card"
            style={{
              padding: '22px',
              background: 'var(--surface)',
              boxShadow: 'var(--card-shadow)',
            }}
          >
            <p
              style={{
                fontSize: '0.72rem',
                color: 'var(--text-muted)',
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
                marginBottom: '16px',
                fontWeight: 700,
              }}
            >
              The Four Pillars of Academic Mastery
            </p>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(4, 1fr)',
                gap: '12px',
                textAlign: 'center',
              }}
            >
              {[
                { title: 'Learn', desc: 'RAG Retrieval', color: 'var(--primary)', icon: BookOpen },
                { title: 'Assess', desc: 'Active Recall', color: 'var(--accent)', icon: HelpCircle },
                { title: 'Diagnose', desc: 'Knowledge Gaps', color: 'var(--highlight)', icon: BarChart3 },
                { title: 'Retain', desc: 'Spaced Review', color: 'var(--success)', icon: RotateCcw },
              ].map((step, idx) => {
                const StepIcon = step.icon;
                return (
                  <div
                    key={idx}
                    style={{
                      padding: '12px 6px',
                      borderRadius: '10px',
                      background: 'var(--surface-secondary)',
                      border: '1px solid var(--border)',
                    }}
                  >
                    <div
                      style={{
                        width: '24px',
                        height: '24px',
                        borderRadius: '6px',
                        background: 'var(--surface)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        margin: '0 auto 8px',
                        color: step.color,
                        boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
                      }}
                    >
                      <StepIcon size={13} />
                    </div>
                    <h4 style={{ fontSize: '0.85rem', color: 'var(--text-primary)', marginBottom: '2px' }}>
                      {step.title}
                    </h4>
                    <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)', display: 'block' }}>
                      {step.desc}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </motion.div>

        {/* Right Side: Seamless Login / Register / Forgot Password Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="workspace-card"
          style={{
            padding: '36px 32px',
            background: 'var(--surface)',
            boxShadow: 'var(--card-shadow-hover)',
          }}
        >
          {isForgotPassword ? (
            /* Forgot Password Flow */
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
                <button
                  type="button"
                  onClick={() => {
                    setIsForgotPassword(false);
                    setForgotSent(false);
                  }}
                  className="btn-ghost"
                  style={{ padding: '6px', fontSize: '12px', gap: '4px' }}
                >
                  <ArrowLeft size={14} />
                  <span>Back to Sign In</span>
                </button>
              </div>

              <div style={{ marginBottom: '22px' }}>
                <div
                  style={{
                    width: '38px',
                    height: '38px',
                    borderRadius: '10px',
                    background: 'var(--primary-light)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'var(--primary)',
                    marginBottom: '12px',
                  }}
                >
                  <KeyRound size={20} />
                </div>
                <h3 style={{ fontSize: '1.45rem', color: 'var(--text-primary)', marginBottom: '4px' }}>
                  Reset Workspace Password
                </h3>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                  Enter your registered academic email address to receive password recovery instructions.
                </p>
              </div>

              {forgotSent ? (
                <div
                  style={{
                    padding: '16px',
                    borderRadius: '10px',
                    background: 'var(--primary-light)',
                    border: '1px solid var(--primary)',
                    textAlign: 'center',
                    marginBottom: '20px',
                  }}
                >
                  <CheckCircle2 size={24} color="var(--primary)" style={{ margin: '0 auto 8px' }} />
                  <h4 style={{ fontSize: '14px', color: 'var(--text-primary)', marginBottom: '4px' }}>
                    Reset Link Dispatched
                  </h4>
                  <p style={{ fontSize: '12.5px', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                    If an account exists for <strong>{forgotEmail}</strong>, password reset instructions have been sent to your inbox.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleForgotSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                  <div>
                    <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '6px', display: 'block', fontWeight: 500 }}>
                      Registered Email
                    </label>
                    <div style={{ position: 'relative' }}>
                      <Mail size={15} color="var(--text-muted)" style={{ position: 'absolute', left: '14px', top: '13px' }} />
                      <input
                        type="email"
                        required
                        className="input-field"
                        placeholder="student@studybuddy.ai"
                        value={forgotEmail}
                        onChange={(e) => setForgotEmail(e.target.value)}
                        style={{ paddingLeft: '40px' }}
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading || !forgotEmail.trim()}
                    className="btn-primary"
                    style={{ width: '100%', padding: '12px', marginTop: '6px' }}
                  >
                    {loading ? 'Dispatching...' : 'Send Recovery Instructions'}
                  </button>
                </form>
              )}
            </div>
          ) : (
            /* Standard Login / Signup Flow */
            <div>
              {/* Seamless Mode Switcher */}
              <div
                style={{
                  display: 'flex',
                  padding: '4px',
                  borderRadius: '10px',
                  background: 'var(--surface-secondary)',
                  border: '1px solid var(--border)',
                  marginBottom: '24px',
                  position: 'relative',
                }}
              >
                <button
                  type="button"
                  onClick={() => {
                    setIsRegister(false);
                    setError(null);
                  }}
                  style={{
                    flex: 1,
                    padding: '8px 0',
                    borderRadius: '7px',
                    border: 'none',
                    background: !isRegister ? 'var(--surface)' : 'transparent',
                    color: !isRegister ? 'var(--text-primary)' : 'var(--text-muted)',
                    fontWeight: !isRegister ? 600 : 500,
                    cursor: 'pointer',
                    boxShadow: !isRegister ? 'var(--card-shadow)' : 'none',
                    transition: 'all var(--motion-fast)',
                    fontSize: '13.5px',
                  }}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsRegister(true);
                    setError(null);
                  }}
                  style={{
                    flex: 1,
                    padding: '8px 0',
                    borderRadius: '7px',
                    border: 'none',
                    background: isRegister ? 'var(--surface)' : 'transparent',
                    color: isRegister ? 'var(--text-primary)' : 'var(--text-muted)',
                    fontWeight: isRegister ? 600 : 500,
                    cursor: 'pointer',
                    boxShadow: isRegister ? 'var(--card-shadow)' : 'none',
                    transition: 'all var(--motion-fast)',
                    fontSize: '13.5px',
                  }}
                >
                  Sign Up
                </button>
              </div>

              <div style={{ marginBottom: '22px' }}>
                <h3 style={{ fontSize: '1.45rem', color: 'var(--text-primary)', marginBottom: '4px' }}>
                  {isRegister ? 'Create your Workspace' : 'Welcome Back'}
                </h3>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                  {isRegister
                    ? 'Begin your personalized, stress-free academic journey.'
                    : 'Sign in to access your notes, knowledge graphs, and AI tutor.'}
                </p>
              </div>

              <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                {/* Full Name (Registration only) */}
                <AnimatePresence>
                  {isRegister && (
                    <motion.div
                      initial={{ opacity: 0, height: 0, overflow: 'hidden' }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      <label
                        style={{
                          fontSize: '0.8rem',
                          color: 'var(--text-secondary)',
                          marginBottom: '6px',
                          display: 'block',
                          fontWeight: 500,
                        }}
                      >
                        Full Name
                      </label>
                      <div style={{ position: 'relative' }}>
                        <User
                          size={15}
                          color="var(--text-muted)"
                          style={{ position: 'absolute', left: '14px', top: '13px' }}
                        />
                        <input
                          type="text"
                          required
                          className="input-field"
                          placeholder="e.g. Alex Rivera"
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          style={{ paddingLeft: '40px' }}
                        />
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Email */}
                <div>
                  <label
                    style={{
                      fontSize: '0.8rem',
                      color: 'var(--text-secondary)',
                      marginBottom: '6px',
                      display: 'block',
                      fontWeight: 500,
                    }}
                  >
                    Email Address
                  </label>
                  <div style={{ position: 'relative' }}>
                    <Mail
                      size={15}
                      color="var(--text-muted)"
                      style={{ position: 'absolute', left: '14px', top: '13px' }}
                    />
                    <input
                      type="email"
                      required
                      className="input-field"
                      placeholder="student@studybuddy.ai"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      style={{ paddingLeft: '40px' }}
                    />
                  </div>
                </div>

                {/* Password */}
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                    <label
                      style={{
                        fontSize: '0.8rem',
                        color: 'var(--text-secondary)',
                        fontWeight: 500,
                      }}
                    >
                      Password
                    </label>
                    {!isRegister && (
                      <button
                        type="button"
                        onClick={() => {
                          setForgotEmail(email);
                          setIsForgotPassword(true);
                        }}
                        style={{
                          background: 'transparent',
                          border: 'none',
                          color: 'var(--primary)',
                          fontSize: '11.5px',
                          cursor: 'pointer',
                          fontWeight: 500,
                        }}
                      >
                        Forgot password?
                      </button>
                    )}
                  </div>
                  <div style={{ position: 'relative' }}>
                    <Lock
                      size={15}
                      color="var(--text-muted)"
                      style={{ position: 'absolute', left: '14px', top: '13px' }}
                    />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      className="input-field"
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      style={{ paddingLeft: '40px', paddingRight: '40px' }}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      style={{
                        position: 'absolute',
                        right: '12px',
                        top: '12px',
                        background: 'transparent',
                        border: 'none',
                        color: 'var(--text-muted)',
                        cursor: 'pointer',
                        padding: '2px',
                      }}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>

                  {/* Password strength indicator (Registration only) */}
                  {isRegister && password && (
                    <div style={{ marginTop: '8px' }}>
                      <div
                        style={{
                          height: '4px',
                          borderRadius: '2px',
                          background: 'var(--border)',
                          overflow: 'hidden',
                          marginBottom: '4px',
                        }}
                      >
                        <div
                          style={{
                            height: '100%',
                            width: `${passwordStrength.score}%`,
                            background: passwordStrength.color,
                            transition: 'all 0.3s ease',
                          }}
                        />
                      </div>
                      <span style={{ fontSize: '11px', color: passwordStrength.color, fontWeight: 500 }}>
                        Password Strength: {passwordStrength.text}
                      </span>
                    </div>
                  )}
                </div>

                {/* Account Role Selector (Registration only) */}
                <AnimatePresence>
                  {isRegister && (
                    <motion.div
                      initial={{ opacity: 0, height: 0, overflow: 'hidden' }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      <label
                        style={{
                          fontSize: '0.8rem',
                          color: 'var(--text-secondary)',
                          marginBottom: '6px',
                          display: 'block',
                          fontWeight: 500,
                        }}
                      >
                        Workspace Role
                      </label>
                      <select
                        value={role}
                        onChange={(e) => setRole(e.target.value)}
                        className="input-field"
                        style={{ cursor: 'pointer' }}
                      >
                        <option value="student">Student Learner</option>
                        <option value="admin">System Administrator</option>
                      </select>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Error Banner */}
                {error && (
                  <motion.div
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    style={{
                      padding: '10px 14px',
                      borderRadius: '9px',
                      background: 'rgba(186, 67, 55, 0.1)',
                      border: '1px solid rgba(186, 67, 55, 0.3)',
                      color: 'var(--error)',
                      fontSize: '0.82rem',
                    }}
                  >
                    {error}
                  </motion.div>
                )}

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={loading}
                  className="btn-primary"
                  style={{
                    width: '100%',
                    padding: '12px',
                    marginTop: '6px',
                    fontSize: '0.95rem',
                  }}
                >
                  {loading ? (
                    <span>Processing...</span>
                  ) : (
                    <>
                      <span>{isRegister ? 'Create Account' : 'Sign In'}</span>
                      <ArrowRight size={15} />
                    </>
                  )}
                </button>
              </form>

              {/* Quick Demo Shortcuts */}
              <div
                style={{
                  marginTop: '24px',
                  paddingTop: '18px',
                  borderTop: '1px solid var(--border)',
                  textAlign: 'center',
                }}
              >
                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '10px' }}>
                  Quick Test Credentials:
                </p>
                <div style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
                  <button
                    type="button"
                    onClick={() => fillDemo('student')}
                    className="btn-secondary"
                    style={{ padding: '6px 12px', fontSize: '0.78rem' }}
                  >
                    <User size={13} color="var(--primary)" />
                    Demo Student
                  </button>
                  <button
                    type="button"
                    onClick={() => fillDemo('admin')}
                    className="btn-secondary"
                    style={{ padding: '6px 12px', fontSize: '0.78rem' }}
                  >
                    <Shield size={13} color="var(--accent)" />
                    Demo Admin
                  </button>
                </div>
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default LoginPage;
