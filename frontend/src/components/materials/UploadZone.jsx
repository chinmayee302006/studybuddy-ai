import React, { useState, useRef } from 'react';
import { UploadCloud, FileText, CheckCircle2, AlertCircle, Loader2, Compass, Sparkles, X } from 'lucide-react';
import { materialService } from '../../services/materialService';
import { useToast } from '../../context/ToastContext';

const UploadZone = ({ onUploadSuccess, onOpenPlanner }) => {
  const { success, error: toastError } = useToast();
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [error, setError] = useState(null);
  const [recommendedMaterial, setRecommendedMaterial] = useState(null);
  const fileInputRef = useRef(null);

  const steps = [
    'Uploading PDF to workspace',
    'Extracting document text (PyMuPDF)',
    'Synthesizing syllabus concepts',
    'Indexing semantic embeddings (RAG)',
    'Ready for personalized AI tutoring',
  ];

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileSelect = (e) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const processFile = async (file) => {
    if (!file.name.toLowerCase().endsWith('.pdf')) {
      const msg = 'Please select a valid PDF file.';
      setError(msg);
      toastError(msg);
      return;
    }

    setError(null);
    setUploading(true);
    setCurrentStep(0);

    try {
      const stepInterval = setInterval(() => {
        setCurrentStep((prev) => (prev < 3 ? prev + 1 : prev));
      }, 600);

      const res = await materialService.uploadMaterial(file);
      clearInterval(stepInterval);
      setCurrentStep(4);

      setTimeout(() => {
        setUploading(false);
        setCurrentStep(0);
        setRecommendedMaterial(res);
        success(`"${file.name}" indexed successfully!`);
        if (onUploadSuccess) onUploadSuccess(res);
      }, 700);
    } catch (err) {
      console.error('Upload error:', err);
      const errMsg = err.response?.data?.detail || 'Failed to process document. Please try again.';
      setError(errMsg);
      toastError(errMsg);
      setUploading(false);
    }
  };

  return (
    <div
      className="workspace-card"
      style={{
        padding: '24px',
        background: 'var(--surface)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px', flexWrap: 'wrap', gap: '10px' }}>
        <div>
          <h3 style={{ fontSize: '16px', color: 'var(--text-primary)' }}>Add Study Material</h3>
          <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
            Upload lecture slides, syllabus notes, or textbook chapters in PDF format.
          </p>
        </div>

        <button
          onClick={() => fileInputRef.current?.click()}
          className="btn-primary"
          style={{ padding: '8px 16px', fontSize: '13.5px' }}
          disabled={uploading}
        >
          <UploadCloud size={16} />
          <span>Select PDF</span>
        </button>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,application/pdf"
        style={{ display: 'none' }}
        onChange={handleFileSelect}
      />

      {/* Drag & Drop Area */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => !uploading && fileInputRef.current?.click()}
        style={{
          border: `2px dashed ${isDragging ? 'var(--primary)' : 'var(--border)'}`,
          borderRadius: '12px',
          padding: '32px 20px',
          textAlign: 'center',
          background: isDragging ? 'var(--primary-subtle)' : 'var(--surface-secondary)',
          cursor: uploading ? 'default' : 'pointer',
          transition: 'all var(--motion-fast)',
        }}
      >
        {uploading ? (
          <div style={{ maxWidth: '400px', margin: '0 auto' }}>
            <Loader2 size={28} color="var(--primary)" className="animate-spin" style={{ margin: '0 auto 12px' }} />
            <h4 style={{ fontSize: '14.5px', marginBottom: '4px', color: 'var(--text-primary)' }}>
              {steps[currentStep]}
            </h4>
            <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '14px' }}>
              Step {currentStep + 1} of {steps.length}
            </p>

            {/* Progress Bar */}
            <div
              style={{
                height: '6px',
                borderRadius: '3px',
                background: 'var(--border)',
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  height: '100%',
                  width: `${((currentStep + 1) / steps.length) * 100}%`,
                  background: 'var(--primary)',
                  transition: 'width 0.4s ease',
                }}
              />
            </div>
          </div>
        ) : (
          <div>
            <UploadCloud
              size={36}
              color={isDragging ? 'var(--primary)' : 'var(--text-muted)'}
              style={{ margin: '0 auto 10px', transition: 'color 0.2s ease' }}
            />
            <p style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px' }}>
              Drop your PDF here, or click to browse
            </p>
            <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
              Supports academic PDFs up to 50MB
            </p>
          </div>
        )}
      </div>

      {/* Recommended Syllabus Completion Plan Banner */}
      {recommendedMaterial && (
        <div
          style={{
            marginTop: '16px',
            padding: '14px 18px',
            borderRadius: '12px',
            background: 'linear-gradient(135deg, rgba(95, 113, 86, 0.12) 0%, rgba(200, 138, 90, 0.12) 100%)',
            border: '1px solid var(--primary)',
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
                width: '36px',
                height: '36px',
                borderRadius: '50%',
                background: 'var(--primary)',
                color: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <Compass size={20} />
            </div>
            <div>
              <h4 style={{ fontSize: '14px', fontWeight: 700, margin: 0, color: 'var(--text-primary)' }}>
                Recommended Syllabus Completion Plan Ready
              </h4>
              <p style={{ fontSize: '12px', color: 'var(--text-secondary)', margin: '2px 0 0 0' }}>
                AI structured a step-by-step roadmap for <strong>"{recommendedMaterial.title}"</strong> ({recommendedMaterial.total_pages || 1} pages).
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            {onOpenPlanner && (
              <button
                type="button"
                onClick={() => {
                  onOpenPlanner(recommendedMaterial);
                  setRecommendedMaterial(null);
                }}
                className="btn-primary"
                style={{ padding: '7px 14px', fontSize: '12.5px', display: 'flex', alignItems: 'center', gap: '6px' }}
              >
                <Sparkles size={14} />
                <span>View 3D Spiral Plan</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setRecommendedMaterial(null)}
              className="btn-ghost"
              style={{ padding: '6px', borderRadius: '50%' }}
              title="Dismiss"
            >
              <X size={15} />
            </button>
          </div>
        </div>
      )}

      {error && (
        <div
          style={{
            marginTop: '12px',
            padding: '10px 14px',
            borderRadius: '8px',
            background: 'rgba(186, 67, 55, 0.1)',
            border: '1px solid rgba(186, 67, 55, 0.25)',
            color: 'var(--error)',
            fontSize: '13px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}
        >
          <AlertCircle size={15} />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
};

export default UploadZone;

