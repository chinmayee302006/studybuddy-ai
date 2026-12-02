import React, { useState, useEffect, useRef } from 'react';
import { Send, Sparkles, BookOpen, AlertCircle, Mic, PanelRightClose, PanelRightOpen, ArrowUp } from 'lucide-react';
import ChatMessage from './ChatMessage';
import SuggestedPrompts from './SuggestedPrompts';
import LearningModeSelector from './LearningModeSelector';
import StudyBuddyLogo from '../common/StudyBuddyLogo';
import { tutorService } from '../../services/tutorService';

const ChatWindow = ({
  activeMaterial,
  activeSession,
  onSessionUpdated,
  isContextOpen,
  onToggleContext,
  externalPrompt,
}) => {
  const [messages, setMessages] = useState([]);
  const [inputQuery, setInputQuery] = useState('');
  const [learningMode, setLearningMode] = useState('explain');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  useEffect(() => {
    if (externalPrompt) {
      handleSend(externalPrompt);
    }
  }, [externalPrompt]);

  // Load session messages
  useEffect(() => {
    const loadSession = async () => {
      if (!activeSession?.id) {
        setMessages([
          {
            id: 'welcome',
            role: 'assistant',
            content:
              "### ✦ StudyBuddy Intelligent Workspace\n\n" +
              "Welcome to your calm study session. What concept would you like to explore today?\n\n" +
              "> I am grounded in your uploaded academic notes. " +
              "Ask me to explain difficult topics, synthesize flashcards, test your active recall, or generate practice questions with verified citations.",
            sources: [],
          },
        ]);
        return;
      }

      try {
        setLoading(true);
        const detail = await tutorService.getSessionDetail(activeSession.id);
        setMessages(detail.messages || []);
      } catch (err) {
        console.error('Error loading session:', err);
      } finally {
        setLoading(false);
      }
    };

    loadSession();
  }, [activeSession?.id]);

  const handleSend = async (customPrompt) => {
    const query = (customPrompt || inputQuery).trim();
    if (!query || loading) return;

    setError(null);
    setInputQuery('');

    const userMsg = {
      id: Date.now(),
      role: 'user',
      content: query,
      sources: [],
      created_at: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setLoading(true);

    try {
      const res = await tutorService.askTutor({
        question: query,
        materialId: activeMaterial?.id || null,
        sessionId: activeSession?.id || null,
        promptMode: learningMode,
      });

      const assistantMsg = {
        id: res.message_id || Date.now() + 1,
        role: 'assistant',
        content: res.answer,
        sources: res.sources || [],
        created_at: new Date().toISOString(),
      };

      setMessages((prev) => [...prev, assistantMsg]);
      if (onSessionUpdated) {
        onSessionUpdated(res.session_id);
      }
    } catch (err) {
      console.error('Tutor error:', err);
      setError(err.response?.data?.detail || 'Failed to generate response. Please check your connection.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="workspace-card"
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: 'calc(100vh - 110px)',
        overflow: 'hidden',
        background: 'var(--surface)',
      }}
    >
      {/* Header */}
      <div
        style={{
          padding: '14px 20px',
          borderBottom: '1px solid var(--border)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: 'var(--surface)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <StudyBuddyLogo size={30} />
          <div>
            <h3 style={{ fontSize: '15px', color: 'var(--text-primary)', fontWeight: 600 }}>
              AI Tutor Workspace
            </h3>
            <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
              {activeMaterial ? (
                <span>
                  Grounded in <strong>{activeMaterial.title}</strong>
                </span>
              ) : (
                'All study materials active (Global RAG)'
              )}
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {onToggleContext && (
            <button
              type="button"
              onClick={onToggleContext}
              className="btn-ghost"
              title={isContextOpen ? 'Hide Study Context' : 'Show Study Context'}
            >
              {isContextOpen ? <PanelRightClose size={17} /> : <PanelRightOpen size={17} />}
              <span style={{ fontSize: '12.5px' }}>{isContextOpen ? 'Hide Context' : 'Context'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Messages Feed */}
      <div
        style={{
          flex: 1,
          padding: '24px 24px',
          overflowY: 'auto',
        }}
      >
        {messages.map((m) => (
          <ChatMessage
            key={m.id}
            message={m}
            onActionClick={(actionQuery) => handleSend(actionQuery)}
          />
        ))}

        {/* Ambient Thinking Indicator */}
        {loading && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              marginBottom: '24px',
            }}
          >
            <StudyBuddyLogo size={24} />
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '8px 16px',
                borderRadius: '999px',
                background: 'var(--ai-bubble)',
                border: '1px solid var(--ai-border)',
                fontSize: '13px',
                color: 'var(--text-secondary)',
              }}
            >
              <span>Consulting notes & formulating explanation</span>
              <span className="dot-pulse-1" style={{ color: 'var(--primary)', fontWeight: 700 }}>●</span>
              <span className="dot-pulse-2" style={{ color: 'var(--accent)', fontWeight: 700 }}>●</span>
              <span className="dot-pulse-3" style={{ color: 'var(--highlight)', fontWeight: 700 }}>●</span>
            </div>
          </div>
        )}

        {error && (
          <div
            style={{
              padding: '12px 16px',
              borderRadius: '9px',
              background: 'rgba(186, 67, 55, 0.1)',
              border: '1px solid rgba(186, 67, 55, 0.25)',
              color: 'var(--error)',
              fontSize: '13px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              marginBottom: '16px',
            }}
          >
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Section */}
      <div
        style={{
          padding: '14px 20px',
          borderTop: '1px solid var(--border)',
          background: 'var(--surface)',
        }}
      >
        {/* Mode selector and suggested prompt chips */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
            marginBottom: '10px',
            flexWrap: 'wrap',
          }}
        >
          <LearningModeSelector
            selectedMode={learningMode}
            onSelectMode={setLearningMode}
          />
          <div style={{ flex: 1, minWidth: '220px' }}>
            <SuggestedPrompts onSelectPrompt={(promptQuery) => handleSend(promptQuery)} />
          </div>
        </div>

        {/* Prompt Input Form */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            background: 'var(--input-bg)',
            border: '1px solid var(--border)',
            borderRadius: '11px',
            padding: '5px 8px 5px 14px',
            transition: 'border-color var(--motion-fast), box-shadow var(--motion-fast)',
          }}
          onFocus={(e) => (e.currentTarget.style.borderColor = 'var(--border-focus)')}
          onBlur={(e) => (e.currentTarget.style.borderColor = 'var(--border)')}
        >
          <input
            type="text"
            placeholder="Ask StudyBuddy anything about your course..."
            value={inputQuery}
            onChange={(e) => setInputQuery(e.target.value)}
            disabled={loading}
            style={{
              flex: 1,
              background: 'transparent',
              border: 'none',
              outline: 'none',
              color: 'var(--text-primary)',
              fontFamily: 'var(--font-sans)',
              fontSize: '14px',
            }}
          />

          <button
            type="submit"
            disabled={!inputQuery.trim() || loading}
            className="btn-primary"
            style={{
              padding: '8px 14px',
              borderRadius: '9px',
              opacity: !inputQuery.trim() || loading ? 0.5 : 1,
            }}
            aria-label="Send query"
          >
            <ArrowUp size={16} />
          </button>
        </form>
      </div>
    </div>
  );
};

export default ChatWindow;
