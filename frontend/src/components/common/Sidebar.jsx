import React, { useState } from 'react';
import {
  Home,
  MessageSquare,
  BookOpen,
  HelpCircle,
  FileText,
  Layers,
  BarChart2,
  Calendar,
  Compass,
  ShieldAlert,
  LogOut,
  X,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import StudyBuddyLogo from './StudyBuddyLogo';
import { useAuth } from '../../context/AuthContext';
import FloatingDock from '../ui/floating-dock';

const Sidebar = ({ activePage, setActivePage, isOpen, onClose }) => {
  const { user, logout, isAdmin } = useAuth();
  const [logoHovered, setLogoHovered] = useState(false);
  const [userHovered, setUserHovered] = useState(false);
  const [logoutHovered, setLogoutHovered] = useState(false);

  const navItems = [
    { id: 'dashboard', label: 'Home', icon: Home },
    { id: 'tutor', label: 'AI Tutor', icon: MessageSquare, highlight: true },
    { id: 'materials', label: 'Study Materials', icon: BookOpen },
    { id: 'planner', label: 'Study Plan', icon: Compass },
    { id: 'quiz', label: 'Quiz', icon: HelpCircle },
    { id: 'notes', label: 'Notes', icon: FileText },
    { id: 'cards', label: 'Cards', icon: Layers },
    { id: 'progress', label: 'Progress', icon: BarChart2 },
  ];


  if (isAdmin) {
    navItems.push({ id: 'admin', label: 'Admin Panel', icon: ShieldAlert });
  }

  const handleNavClick = (id, hasBadge) => {
    if (hasBadge) {
      setActivePage('coming_soon_' + id);
    } else {
      setActivePage(id);
    }
    if (onClose) onClose();
  };

  return (
    <>
      {/* ========================================================================= */}
      {/* 1. DESKTOP: Sleek Aceternity-Style Detached Vertical Floating Dock         */}
      {/* ========================================================================= */}
      <aside className="studybuddy-dock-aside" aria-label="Main Navigation">
        {/* Top: Brand Logo with interactive tooltip */}
        <div style={{ position: 'relative' }}>
          <motion.button
            type="button"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setActivePage('dashboard')}
            onMouseEnter={() => setLogoHovered(true)}
            onMouseLeave={() => setLogoHovered(false)}
            style={{
              cursor: 'pointer',
              padding: '6px',
              borderRadius: '50%',
              background: 'var(--surface-secondary)',
              border: '1px solid var(--border)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '42px',
              height: '42px',
              color: 'var(--primary)',
            }}
            aria-label="StudyBuddy Home"
          >
            <StudyBuddyLogo size={24} />
          </motion.button>

          <AnimatePresence>
            {logoHovered && (
              <motion.div
                initial={{ opacity: 0, x: 8, scale: 0.92 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, x: 4, scale: 0.92 }}
                transition={{ duration: 0.14 }}
                style={{
                  position: 'absolute',
                  left: 'calc(100% + 14px)',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  zIndex: 100,
                  padding: '6px 12px',
                  borderRadius: '10px',
                  background: 'var(--surface-elevated)',
                  border: '1px solid var(--border)',
                  boxShadow: 'var(--card-shadow-hover)',
                  color: 'var(--text-primary)',
                  fontSize: '12px',
                  fontWeight: 600,
                  whiteSpace: 'nowrap',
                  pointerEvents: 'none',
                }}
              >
                StudyBuddy AI
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Center: Aceternity Spring Physics Magnified Dock */}
        <FloatingDock
          items={navItems}
          activeId={activePage}
          onItemClick={handleNavClick}
          style={{ border: 'none', background: 'transparent', boxShadow: 'none', padding: 0 }}
        />

        {/* Separator */}
        <div
          style={{
            width: '28px',
            height: '1px',
            background: 'var(--border)',
            margin: '2px 0',
          }}
        />

        {/* Bottom Actions: User profile avatar & Sign out */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '8px',
            position: 'relative',
          }}
        >
          {/* User Avatar with Tooltip */}
          <div style={{ position: 'relative' }}>
            <motion.div
              whileHover={{ scale: 1.1 }}
              onMouseEnter={() => setUserHovered(true)}
              onMouseLeave={() => setUserHovered(false)}
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '50%',
                background: 'var(--primary-light)',
                border: '1px solid var(--primary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 700,
                fontSize: '12px',
                color: 'var(--primary)',
                cursor: 'pointer',
              }}
            >
              {user?.full_name ? user.full_name.charAt(0).toUpperCase() : 'S'}
            </motion.div>

            <AnimatePresence>
              {userHovered && (
                <motion.div
                  initial={{ opacity: 0, x: 8, scale: 0.92 }}
                  animate={{ opacity: 1, x: 0, scale: 1 }}
                  exit={{ opacity: 0, x: 4, scale: 0.92 }}
                  transition={{ duration: 0.14 }}
                  style={{
                    position: 'absolute',
                    left: 'calc(100% + 14px)',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    zIndex: 100,
                    padding: '6px 12px',
                    borderRadius: '10px',
                    background: 'var(--surface-elevated)',
                    border: '1px solid var(--border)',
                    boxShadow: 'var(--card-shadow-hover)',
                    color: 'var(--text-primary)',
                    fontSize: '12px',
                    fontWeight: 600,
                    whiteSpace: 'nowrap',
                    pointerEvents: 'none',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '2px',
                  }}
                >
                  <span>{user?.full_name || 'Student'}</span>
                  <span style={{ fontSize: '10px', color: 'var(--text-muted)', fontWeight: 500 }}>
                    {user?.role ? user.role.toUpperCase() : 'LEARNER'}
                  </span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Sign Out Button with Tooltip */}
          <div style={{ position: 'relative' }}>
            <motion.button
              type="button"
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              onClick={logout}
              onMouseEnter={() => setLogoutHovered(true)}
              onMouseLeave={() => setLogoutHovered(false)}
              aria-label="Sign out"
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '50%',
                border: '1px solid var(--border)',
                background: 'var(--surface-secondary)',
                color: 'var(--error)',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: 0,
              }}
            >
              <LogOut size={16} />
            </motion.button>

            <AnimatePresence>
              {logoutHovered && (
                <motion.div
                  initial={{ opacity: 0, x: 8, scale: 0.92 }}
                  animate={{ opacity: 1, x: 0, scale: 1 }}
                  exit={{ opacity: 0, x: 4, scale: 0.92 }}
                  transition={{ duration: 0.14 }}
                  style={{
                    position: 'absolute',
                    left: 'calc(100% + 14px)',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    zIndex: 100,
                    padding: '6px 12px',
                    borderRadius: '10px',
                    background: 'var(--surface-elevated)',
                    border: '1px solid var(--border)',
                    boxShadow: 'var(--card-shadow-hover)',
                    color: 'var(--error)',
                    fontSize: '12px',
                    fontWeight: 600,
                    whiteSpace: 'nowrap',
                    pointerEvents: 'none',
                  }}
                >
                  Sign Out
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </aside>

      {/* ========================================================================= */}
      {/* 2. MOBILE: Slide-out drawer when mobile menu is opened (<= 768px)          */}
      {/* ========================================================================= */}
      {isOpen && (
        <>
          <div
            onClick={onClose}
            style={{
              position: 'fixed',
              inset: 0,
              background: 'rgba(0, 0, 0, 0.45)',
              backdropFilter: 'blur(4px)',
              zIndex: 90,
            }}
          />

          <aside
            style={{
              width: '260px',
              height: '100vh',
              position: 'fixed',
              top: 0,
              left: 0,
              background: 'var(--surface)',
              borderRight: '1px solid var(--border)',
              display: 'flex',
              flexDirection: 'column',
              zIndex: 100,
              boxShadow: 'var(--card-shadow-hover)',
            }}
          >
            {/* Header */}
            <div
              style={{
                padding: '18px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                borderBottom: '1px solid var(--border)',
              }}
            >
              <div
                style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }}
                onClick={() => {
                  setActivePage('dashboard');
                  onClose();
                }}
              >
                <StudyBuddyLogo size={30} />
                <div>
                  <h2
                    style={{
                      fontSize: '15px',
                      fontWeight: 700,
                      color: 'var(--text-primary)',
                      lineHeight: 1.2,
                    }}
                  >
                    StudyBuddy <span style={{ color: 'var(--primary)' }}>AI</span>
                  </h2>
                  <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                    Academic Workspace
                  </span>
                </div>
              </div>

              <button
                onClick={onClose}
                className="btn-ghost"
                style={{ padding: '6px', borderRadius: '50%' }}
                aria-label="Close menu"
              >
                <X size={18} />
              </button>
            </div>

            {/* Nav List */}
            <nav style={{ flex: 1, padding: '14px 10px', overflowY: 'auto' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const isSelected =
                    activePage === item.id ||
                    (item.badge && activePage === 'coming_soon_' + item.id);

                  return (
                    <button
                      key={item.id}
                      onClick={() => handleNavClick(item.id, !!item.badge)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        width: '100%',
                        padding: '10px 14px',
                        borderRadius: '10px',
                        border: 'none',
                        background: isSelected ? 'var(--primary-light)' : 'transparent',
                        color: isSelected ? 'var(--primary)' : 'var(--text-secondary)',
                        cursor: 'pointer',
                        fontSize: '14px',
                        fontWeight: isSelected ? 600 : 500,
                        transition: 'all var(--motion-fast)',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <Icon size={18} color={isSelected ? 'var(--primary)' : 'currentColor'} />
                        <span>{item.label}</span>
                      </div>
                      {item.badge && (
                        <span
                          style={{
                            fontSize: '10px',
                            padding: '2px 6px',
                            borderRadius: '4px',
                            background: 'var(--surface-secondary)',
                            color: 'var(--text-muted)',
                            border: '1px solid var(--border)',
                            fontWeight: 600,
                          }}
                        >
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </nav>

            {/* Footer */}
            <div
              style={{
                padding: '16px',
                borderTop: '1px solid var(--border)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div
                  style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '50%',
                    background: 'var(--primary-light)',
                    border: '1px solid var(--primary)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 700,
                    fontSize: '12px',
                    color: 'var(--primary)',
                  }}
                >
                  {user?.full_name ? user.full_name.charAt(0).toUpperCase() : 'S'}
                </div>
                <div>
                  <p style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)' }}>
                    {user?.full_name || 'Student'}
                  </p>
                  <p style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                    {user?.role || 'Learner'}
                  </p>
                </div>
              </div>

              <button
                onClick={() => {
                  logout();
                  onClose();
                }}
                className="btn-ghost"
                style={{ padding: '8px', color: 'var(--error)' }}
                title="Sign out"
              >
                <LogOut size={16} />
              </button>
            </div>
          </aside>
        </>
      )}
    </>
  );
};

export default Sidebar;
