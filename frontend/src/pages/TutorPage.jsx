import React, { useState, useEffect, useCallback } from 'react';
import { Plus, MessageSquare, Trash2 } from 'lucide-react';
import ChatWindow from '../components/tutor/ChatWindow';
import StudyContextPanel from '../components/tutor/StudyContextPanel';
import { tutorService } from '../services/tutorService';
import { materialService } from '../services/materialService';
import { topicService } from '../services/topicService';
import { useToast } from '../context/ToastContext';

const TutorPage = ({ initialMaterial }) => {
  const { success } = useToast();
  const [sessions, setSessions] = useState([]);
  const [activeSession, setActiveSession] = useState(null);
  const [materials, setMaterials] = useState([]);
  const [activeMaterial, setActiveMaterial] = useState(initialMaterial || null);
  const [topics, setTopics] = useState([]);
  const [isContextOpen, setIsContextOpen] = useState(window.innerWidth > 1180);
  const [quickPrompt, setQuickPrompt] = useState(null);

  const loadData = useCallback(async () => {
    try {
      const [sessList, matList] = await Promise.all([
        tutorService.getSessions(),
        materialService.getMaterials(),
      ]);
      setSessions(sessList || []);
      setMaterials(matList || []);

      const chosenMat = initialMaterial || (matList && matList.length > 0 ? matList[0] : null);
      setActiveMaterial(chosenMat);

      if (chosenMat) {
        const topList = await topicService.getTopicsByMaterial(chosenMat.id);
        setTopics(topList || []);
      }

      if (sessList && sessList.length > 0 && !activeSession) {
        setActiveSession(sessList[0]);
      }
    } catch (err) {
      console.error('Error loading tutor data:', err);
    }
  }, [initialMaterial, activeSession]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    if (initialMaterial?.studyPlanStepPrompt) {
      setQuickPrompt(initialMaterial.studyPlanStepPrompt);
      const timer = setTimeout(() => setQuickPrompt(null), 300);
      return () => clearTimeout(timer);
    }
  }, [initialMaterial]);


  const handleMaterialChange = async (materialId) => {
    const found = materials.find((m) => m.id === materialId);
    setActiveMaterial(found || null);
    if (found) {
      try {
        const topList = await topicService.getTopicsByMaterial(found.id);
        setTopics(topList || []);
      } catch (_err) {
        setTopics([]);
      }
    } else {
      setTopics([]);
    }
  };

  const handleNewSession = async () => {
    try {
      const title = activeMaterial
        ? `Study: ${activeMaterial.title}`
        : 'General Study Session';
      const newSess = await tutorService.createSession(title, activeMaterial?.id || null);
      setSessions([newSess, ...sessions]);
      setActiveSession(newSess);
      success('New study session started');
    } catch (err) {
      console.error('Create session error:', err);
    }
  };

  const handleDeleteSession = async (id, e) => {
    e.stopPropagation();
    try {
      await tutorService.deleteSession(id);
      const updated = sessions.filter((s) => s.id !== id);
      setSessions(updated);
      if (activeSession?.id === id) {
        setActiveSession(updated[0] || null);
      }
      success('Session removed');
    } catch (err) {
      console.error('Delete session error:', err);
    }
  };

  return (
    <div
      style={{
        display: 'flex',
        gap: '16px',
        alignItems: 'stretch',
        height: 'calc(100vh - 88px)',
        position: 'relative',
        maxWidth: '1500px',
        margin: '0 auto',
      }}
    >
      {/* 1. Left Session & Material Drawer (230px) */}
      <div
        className="workspace-card"
        style={{
          width: '230px',
          padding: '16px 14px',
          display: window.innerWidth > 960 ? 'flex' : 'none',
          flexDirection: 'column',
          gap: '14px',
          flexShrink: 0,
          background: 'var(--surface)',
        }}
      >
        <div>
          <label style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', display: 'block', marginBottom: '6px' }}>
            Course Material
          </label>
          <select
            className="input-field"
            value={activeMaterial?.id || ''}
            onChange={(e) => handleMaterialChange(Number(e.target.value))}
            style={{ fontSize: '12.5px', padding: '7px 10px' }}
          >
            <option value="">All Materials (Global RAG)</option>
            {materials.map((m) => (
              <option key={m.id} value={m.id}>
                {m.title}
              </option>
            ))}
          </select>
        </div>

        <button
          onClick={handleNewSession}
          className="btn-primary"
          style={{ width: '100%', padding: '8px 12px', fontSize: '13px' }}
        >
          <Plus size={15} />
          <span>New Session</span>
        </button>

        <div style={{ borderTop: '1px solid var(--border)', paddingTop: '12px', flex: 1, overflowY: 'auto' }}>
          <p style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', marginBottom: '8px' }}>
            Sessions ({sessions.length})
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
            {sessions.map((sess) => {
              const isSelected = activeSession?.id === sess.id;

              return (
                <div
                  key={sess.id}
                  onClick={() => setActiveSession(sess)}
                  style={{
                    padding: '8px 10px',
                    borderRadius: '8px',
                    background: isSelected ? 'var(--primary-light)' : 'transparent',
                    border: `1px solid ${isSelected ? 'var(--primary)' : 'transparent'}`,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    transition: 'all var(--motion-fast)',
                  }}
                  onMouseEnter={(e) => {
                    if (!isSelected) e.currentTarget.style.background = 'var(--surface-secondary)';
                  }}
                  onMouseLeave={(e) => {
                    if (!isSelected) e.currentTarget.style.background = 'transparent';
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', overflow: 'hidden' }}>
                    <MessageSquare
                      size={13}
                      color={isSelected ? 'var(--primary)' : 'var(--text-muted)'}
                      style={{ flexShrink: 0 }}
                    />
                    <span
                      style={{
                        fontSize: '12.5px',
                        color: isSelected ? 'var(--primary)' : 'var(--text-primary)',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        fontWeight: isSelected ? 600 : 400,
                      }}
                    >
                      {sess.title}
                    </span>
                  </div>

                  <button
                    onClick={(e) => handleDeleteSession(sess.id, e)}
                    style={{
                      background: 'transparent',
                      border: 'none',
                      color: 'var(--text-muted)',
                      cursor: 'pointer',
                      padding: '3px',
                      borderRadius: '4px',
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--error)')}
                    onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--text-muted)')}
                    aria-label="Delete session"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* 2. Center Panel: AI Tutor Workspace (Flexible) */}
      <div style={{ flex: 1, minWidth: 0, height: '100%' }}>
        <ChatWindow
          activeMaterial={activeMaterial}
          activeSession={activeSession}
          externalPrompt={quickPrompt}
          onSessionUpdated={(_sessionId) => {
            tutorService.getSessions().then((s) => setSessions(s || []));
          }}
          isContextOpen={isContextOpen}
          onToggleContext={() => setIsContextOpen(!isContextOpen)}
        />
      </div>

      {/* 3. Right Context Panel */}
      {isContextOpen && (
        <div style={{ flexShrink: 0, height: '100%' }}>
          <StudyContextPanel
            activeMaterial={activeMaterial}
            topics={topics}
            onQuickAsk={(queryText) => {
              setQuickPrompt(queryText);
              setTimeout(() => setQuickPrompt(null), 100);
            }}
          />
        </div>
      )}
    </div>
  );
};

export default TutorPage;
