import React, { useState, useEffect } from 'react';
import { AnimatePresence } from 'framer-motion';
import { BookOpen, Sparkles, Plus, AlertCircle, RefreshCw } from 'lucide-react';
import UploadZone from '../components/materials/UploadZone';
import MaterialCard from '../components/materials/MaterialCard';
import TopicList from '../components/materials/TopicList';
import { materialService } from '../services/materialService';
import { topicService } from '../services/topicService';
import { useToast } from '../context/ToastContext';

const MaterialsPage = ({ onOpenTutorWithMaterial, onOpenPlannerWithMaterial, onOpenQuizWithMaterial }) => {
  const { success, error: toastError } = useToast();
  const [materials, setMaterials] = useState([]);
  const [selectedMaterial, setSelectedMaterial] = useState(null);
  const [topics, setTopics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingTopics, setLoadingTopics] = useState(false);

  const fetchMaterials = async () => {
    try {
      setLoading(true);
      const data = await materialService.getMaterials();
      setMaterials(data || []);
      if (data && data.length > 0 && !selectedMaterial) {
        selectMaterial(data[0]);
      }
    } catch (err) {
      console.error('Failed to load materials:', err);
    } finally {
      setLoading(false);
    }
  };

  const selectMaterial = async (material) => {
    setSelectedMaterial(material);
    try {
      setLoadingTopics(true);
      const topicData = await topicService.getTopicsByMaterial(material.id);
      setTopics(topicData || []);
    } catch (err) {
      console.error('Failed to fetch topics:', err);
      setTopics([]);
    } finally {
      setLoadingTopics(false);
    }
  };

  useEffect(() => {
    fetchMaterials();
  }, []);

  const handleDelete = async (id) => {
    try {
      await materialService.deleteMaterial(id);
      const updated = materials.filter((m) => m.id !== id);
      setMaterials(updated);
      success('Material deleted.');
      if (selectedMaterial?.id === id) {
        if (updated.length > 0) {
          selectMaterial(updated[0]);
        } else {
          setSelectedMaterial(null);
          setTopics([]);
        }
      }
    } catch (err) {
      console.error('Delete error:', err);
      toastError('Failed to delete material.');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', maxWidth: '1200px', margin: '0 auto' }}>
      {/* Upload Zone */}
      <UploadZone
        onUploadSuccess={(newMat) => {
          fetchMaterials();
        }}
        onOpenPlanner={(mat) => {
          if (onOpenPlannerWithMaterial) onOpenPlannerWithMaterial(mat);
        }}
      />

      {/* Main Split View: Materials Grid & Topics Explorer */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: window.innerWidth > 960 ? '1.2fr 1fr' : '1fr',
          gap: '24px',
          alignItems: 'start',
        }}
      >
        {/* Materials Library */}
        <div>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '16px',
            }}
          >
            <div>
              <h3 style={{ fontSize: '16px', color: 'var(--text-primary)' }}>Your Academic Library</h3>
              <p style={{ fontSize: '12.5px', color: 'var(--text-muted)' }}>
                {materials.length} {materials.length === 1 ? 'document' : 'documents'} indexed for grounded AI study
              </p>
            </div>

            <button
              onClick={fetchMaterials}
              className="btn-secondary"
              style={{ padding: '6px 12px', fontSize: '12px' }}
              title="Refresh library"
            >
              <RefreshCw size={13} />
              <span>Refresh</span>
            </button>
          </div>

          {loading ? (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '14px' }}>
              {[1, 2].map((i) => (
                <div key={i} className="skeleton" style={{ height: '160px' }} />
              ))}
            </div>
          ) : materials.length === 0 ? (
            <div
              className="workspace-card"
              style={{
                padding: '36px 20px',
                textAlign: 'center',
              }}
            >
              <BookOpen size={36} color="var(--text-muted)" style={{ margin: '0 auto 12px', opacity: 0.4 }} />
              <h4 style={{ fontSize: '15px', marginBottom: '4px' }}>No documents in your library</h4>
              <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
                Upload your syllabus notes above to start learning with AI.
              </p>
            </div>
          ) : (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
                gap: '14px',
              }}
            >
              <AnimatePresence mode="popLayout">
                {materials.map((mat) => (
                  <MaterialCard
                    key={mat.id}
                    material={mat}
                    isSelected={selectedMaterial?.id === mat.id}
                    onSelectMaterial={(m) => selectMaterial(m)}
                    onOpenTutor={(m) => onOpenTutorWithMaterial(m)}
                    onOpenPlanner={(m) => onOpenPlannerWithMaterial && onOpenPlannerWithMaterial(m)}
                    onOpenQuiz={(m) => onOpenQuizWithMaterial && onOpenQuizWithMaterial(m)}
                    onDelete={handleDelete}
                  />
                ))}
              </AnimatePresence>
            </div>
          )}
        </div>


        {/* Topics Explorer */}
        <div>
          {loadingTopics ? (
            <div className="skeleton" style={{ height: '320px', borderRadius: '14px' }} />
          ) : (
            <TopicList
              topics={topics}
              materialTitle={selectedMaterial?.title}
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default MaterialsPage;
