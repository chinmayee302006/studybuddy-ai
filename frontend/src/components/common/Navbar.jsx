import React, { useState, useRef, useEffect } from 'react';
import {
  Menu,
  Sun,
  Moon,
  Laptop,
  Search,
  Bell,
  LogOut,
  ChevronDown,
  User,
  Shield,
  BookOpen,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import GooeyInput from '../ui/gooey-input';
import StudyBuddyLogo from './StudyBuddyLogo';

const Navbar = ({ activePage, onOpenMobileMenu, onOpenSearch }) => {
  const { user, logout, isAdmin } = useAuth();
  const { themeMode, setThemeMode, activeTheme } = useTheme();
  const [profileOpen, setProfileOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const getPageTitle = () => {
    switch (activePage) {
      case 'dashboard':
        return 'Academic Workspace';
      case 'materials':
        return 'Study Materials';
      case 'planner':
        return 'Syllabus Completion Plan';
      case 'quiz':
        return 'Quiz';
      case 'tutor':
        return 'AI Tutor';
      case 'notes':
        return 'Active Reading & Notes Vault';
      case 'cards':
        return 'Active Recall Flashcard Decks';
      case 'progress':
        return 'Learner Knowledge Model & Gap Analysis';
      case 'admin':
        return 'System Administration';
      default:
        if (activePage.startsWith('coming_soon_')) {
          const feature = activePage.replace('coming_soon_', '');
          return feature.charAt(0).toUpperCase() + feature.slice(1) + ' (Preview)';
        }
        return 'StudyBuddy AI';
    }
  };

  const cycleTheme = () => {
    if (themeMode === 'dark') setThemeMode('light');
    else if (themeMode === 'light') setThemeMode('system');
    else setThemeMode('dark');
  };

  return (
    <header
      className="floating-navbar"
      style={{
        width: '100%',
        height: '56px',
        padding: '0 20px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        background: 'var(--surface)',
        borderRadius: '24px',
        border: '1px solid var(--border)',
        boxShadow: '0 8px 30px -4px rgba(0, 0, 0, 0.06), 0 2px 8px -2px rgba(0, 0, 0, 0.04)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        position: 'relative',
        zIndex: 30,
        transition: 'all var(--motion-normal)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <button
          onClick={onOpenMobileMenu}
          className="btn-ghost"
          style={{ display: window.innerWidth <= 768 ? 'flex' : 'none', padding: '6px' }}
          aria-label="Open navigation menu"
        >
          <Menu size={18} />
        </button>

        {/* Brand & Page Context */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <StudyBuddyLogo size={24} />
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span
              style={{
                fontSize: '14px',
                fontWeight: 700,
                color: 'var(--text-primary)',
                letterSpacing: '-0.02em',
              }}
            >
              StudyBuddy <span style={{ color: 'var(--primary)' }}>AI</span>
            </span>
            <span style={{ color: 'var(--border-hover)', fontSize: '13px' }}>/</span>
            <h1
              style={{
                fontSize: '13.5px',
                fontWeight: 600,
                color: 'var(--text-secondary)',
                margin: 0,
              }}
            >
              {getPageTitle()}
            </h1>
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        {/* Properly Aligned Gooey Input */}
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <GooeyInput
            placeholder="Search notes, topics..."
            onFocus={() => {
              if (onOpenSearch) onOpenSearch();
            }}
            onSubmit={() => {
              if (onOpenSearch) onOpenSearch();
            }}
            style={{ width: '240px' }}
          />
        </div>

        {/* Theme Cycle Button */}
        <button
          type="button"
          onClick={cycleTheme}
          className="btn-ghost"
          title={`Theme: ${themeMode} (Click to toggle)`}
          style={{ padding: '6px 10px', display: 'flex', alignItems: 'center', gap: '6px' }}
          aria-label="Toggle theme mode"
        >
          {activeTheme === 'dark' ? (
            <Moon size={15} color="var(--primary)" />
          ) : (
            <Sun size={15} color="var(--accent)" />
          )}
          <span style={{ fontSize: '12px', textTransform: 'capitalize' }}>{themeMode}</span>
        </button>

        {/* User Profile Dropdown */}
        <div style={{ position: 'relative' }} ref={dropdownRef}>
          <button
            type="button"
            onClick={() => setProfileOpen(!profileOpen)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '4px 10px',
              borderRadius: '8px',
              background: 'var(--surface-secondary)',
              border: '1px solid var(--border)',
              cursor: 'pointer',
              transition: 'all var(--motion-fast)',
            }}
          >
            <div
              style={{
                width: '22px',
                height: '22px',
                borderRadius: '50%',
                background: 'var(--primary)',
                color: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '11px',
                fontWeight: 700,
              }}
            >
              {user?.full_name?.charAt(0) || 'S'}
            </div>
            <span
              style={{
                fontSize: '13px',
                fontWeight: 600,
                color: 'var(--text-primary)',
                maxWidth: '120px',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {user?.full_name?.split(' ')[0] || 'Student'}
            </span>
            <ChevronDown size={13} color="var(--text-muted)" />
          </button>

          {profileOpen && (
            <div
              className="workspace-card"
              style={{
                position: 'absolute',
                top: 'calc(100% + 8px)',
                right: 0,
                width: '240px',
                padding: '14px',
                background: 'var(--surface)',
                boxShadow: 'var(--card-shadow-hover)',
                zIndex: 100,
                borderRadius: '14px',
              }}
            >
              {/* User info */}
              <div style={{ borderBottom: '1px solid var(--border)', paddingBottom: '10px', marginBottom: '10px' }}>
                <p style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)' }}>
                  {user?.full_name || 'StudyBuddy Student'}
                </p>
                <p style={{ fontSize: '11.5px', color: 'var(--text-muted)' }}>
                  {user?.email || 'student@studybuddy.ai'}
                </p>
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px',
                    fontSize: '10px',
                    fontWeight: 600,
                    padding: '2px 7px',
                    borderRadius: '4px',
                    background: 'var(--primary-light)',
                    color: 'var(--primary)',
                    marginTop: '6px',
                    textTransform: 'uppercase',
                  }}
                >
                  {isAdmin ? <Shield size={10} /> : <User size={10} />}
                  {user?.role || 'Learner'}
                </span>
              </div>

              {/* Theme selector options */}
              <div style={{ paddingBottom: '8px', marginBottom: '8px', borderBottom: '1px solid var(--border)' }}>
                <p style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 600, marginBottom: '6px', textTransform: 'uppercase' }}>
                  Theme Preference
                </p>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '4px' }}>
                  {[
                    { id: 'light', label: 'Light', icon: Sun },
                    { id: 'dark', label: 'Dark', icon: Moon },
                    { id: 'system', label: 'Auto', icon: Laptop },
                  ].map((t) => {
                    const Icon = t.icon;
                    const isActive = themeMode === t.id;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setThemeMode(t.id)}
                        style={{
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          gap: '4px',
                          padding: '6px 4px',
                          borderRadius: '6px',
                          border: `1px solid ${isActive ? 'var(--primary)' : 'var(--border)'}`,
                          background: isActive ? 'var(--primary-light)' : 'transparent',
                          color: isActive ? 'var(--primary)' : 'var(--text-secondary)',
                          cursor: 'pointer',
                          fontSize: '11px',
                        }}
                      >
                        <Icon size={13} />
                        <span>{t.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Sign out */}
              <button
                type="button"
                onClick={logout}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  width: '100%',
                  padding: '8px 10px',
                  borderRadius: '7px',
                  border: 'none',
                  background: 'transparent',
                  color: 'var(--error)',
                  cursor: 'pointer',
                  fontSize: '13px',
                  fontWeight: 500,
                  transition: 'background var(--motion-fast)',
                }}
                onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--surface-secondary)')}
                onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
              >
                <LogOut size={14} />
                <span>Sign out</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
