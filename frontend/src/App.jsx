import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import UniverseBackground from './components/background/UniverseBackground';
import Sidebar from './components/common/Sidebar';
import Navbar from './components/common/Navbar';
import SearchModal from './components/common/SearchModal';
import StudyBuddyLogo from './components/common/StudyBuddyLogo';
import StartPage from './pages/StartPage';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import MaterialsPage from './pages/MaterialsPage';
import TutorPage from './pages/TutorPage';
import PlannerPage from './pages/PlannerPage';
import QuizPage from './pages/QuizPage';
import AdminPage from './pages/AdminPage';
import NotesPage from './pages/NotesPage';
import CardsPage from './pages/CardsPage';
import ProgressPage from './pages/ProgressPage';
import ComingSoonPage from './pages/ComingSoonPage';
import NotFoundPage from './pages/NotFoundPage';
import CursorGlow from './components/common/CursorGlow';

const AppContent = () => {
  const { isAuthenticated, loading } = useAuth();
  const [hasStarted, setHasStarted] = useState(false);
  const [activePage, setActivePage] = useState('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [tutorMaterial, setTutorMaterial] = useState(null);
  const [plannerMaterial, setPlannerMaterial] = useState(null);
  const [quizMaterial, setQuizMaterial] = useState(null);

  // Global keyboard shortcut for search (⌘K / Ctrl+K)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  if (loading) {
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '16px',
          background: 'var(--bg)',
          color: 'var(--text-primary)',
          fontSize: '1rem',
          fontWeight: 600,
          fontFamily: 'var(--font-sans)',
        }}
      >
        <StudyBuddyLogo size={42} />
        <span style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>
          Preparing your StudyBuddy workspace...
        </span>
      </div>
    );
  }

  // 1. Initial Blank Start Landing Page ("hi welcome to buddy" -> "lets dive in")
  if (!hasStarted) {
    return <StartPage onStart={() => setHasStarted(true)} />;
  }

  // 2. Authentication Gate: If not logged in, go to Login Page
  if (!isAuthenticated) {
    return <LoginPage />;
  }

  const handleOpenTutorWithMaterial = (material) => {
    setTutorMaterial(material);
    setActivePage('tutor');
  };

  const handleOpenPlannerWithMaterial = (material) => {
    setPlannerMaterial(material);
    setActivePage('planner');
  };

  const handleOpenQuizWithMaterial = (material) => {
    setQuizMaterial(material);
    setActivePage('quiz');
  };

  const renderActivePage = () => {
    if (activePage.startsWith('coming_soon_')) {
      return (
        <ComingSoonPage
          featureId={activePage}
          onBackToDashboard={() => setActivePage('dashboard')}
        />
      );
    }

    switch (activePage) {
      case 'dashboard':
        return (
          <DashboardPage
            onNavigate={(page) => setActivePage(page)}
            onOpenTutorWithMaterial={handleOpenTutorWithMaterial}
            onOpenPlannerWithMaterial={handleOpenPlannerWithMaterial}
            onOpenQuizWithMaterial={handleOpenQuizWithMaterial}
          />
        );
      case 'materials':
        return (
          <MaterialsPage
            onOpenTutorWithMaterial={handleOpenTutorWithMaterial}
            onOpenPlannerWithMaterial={handleOpenPlannerWithMaterial}
            onOpenQuizWithMaterial={handleOpenQuizWithMaterial}
          />
        );
      case 'planner':
        return (
          <PlannerPage
            initialMaterial={plannerMaterial}
            onOpenTutorWithMaterial={handleOpenTutorWithMaterial}
          />
        );
      case 'quiz':
        return (
          <QuizPage
            initialMaterial={quizMaterial}
            onOpenTutorWithMaterial={handleOpenTutorWithMaterial}
          />
        );
      case 'tutor':
        return <TutorPage initialMaterial={tutorMaterial} />;
      case 'notes':
        return <NotesPage onOpenTutorWithMaterial={handleOpenTutorWithMaterial} />;
      case 'cards':
        return <CardsPage />;
      case 'progress':
        return <ProgressPage onNavigate={(p) => setActivePage(p)} />;
      case 'admin':
        return <AdminPage />;
      default:
        return (
          <NotFoundPage
            onBackHome={() => setActivePage('dashboard')}
          />
        );
    }
  };


  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', position: 'relative' }}>
      {/* Top Bar: Rounded edge bar that runs perfectly along the top from right-most to left-most edge */}
      <div
        style={{
          width: '100%',
          padding: '10px 16px 0 16px',
          position: 'sticky',
          top: 0,
          zIndex: 40,
        }}
      >
        <Navbar
          activePage={activePage}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onOpenSearch={() => setSearchOpen(true)}
        />
      </div>

      {/* Main Workspace below Top Bar */}
      <div style={{ display: 'flex', flex: 1, position: 'relative' }}>
        <Sidebar
          activePage={activePage}
          setActivePage={setActivePage}
          isOpen={mobileMenuOpen}
          onClose={() => setMobileMenuOpen(false)}
        />

        <div className="studybuddy-main-layout">
          <main style={{ flex: 1, padding: '20px 24px' }}>
            <AnimatePresence mode="wait">
              <motion.div
                key={activePage}
                initial={{ opacity: 0, y: 8, scale: 0.995 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -6, scale: 0.995 }}
                transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              >
                {renderActivePage()}
              </motion.div>
            </AnimatePresence>
          </main>
        </div>
      </div>

      <SearchModal
        isOpen={searchOpen}
        onClose={() => setSearchOpen(false)}
        onNavigate={(page) => setActivePage(page)}
      />
    </div>
  );
};

function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <CursorGlow />
          <UniverseBackground />
          <AppContent />
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}

export default App;
