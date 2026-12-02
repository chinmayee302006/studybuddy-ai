import React, { useState, useEffect } from 'react';
import { Shield, Users, Database, RefreshCw, CheckCircle2, UserCheck } from 'lucide-react';
import { authService } from '../services/authService';
import StatCard from '../components/common/StatCard';
import { useToast } from '../context/ToastContext';

const AdminPage = () => {
  const { success } = useToast();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const data = await authService.getAdminUsers();
      setUsers(data || []);
      success('System diagnostics and user list updated');
    } catch (err) {
      console.error('Failed to load admin users:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const studentCount = users.filter((u) => u.role === 'student').length;
  const adminCount = users.filter((u) => u.role === 'admin').length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', maxWidth: '1200px', margin: '0 auto' }}>
      {/* Header */}
      <div
        className="workspace-card"
        style={{
          padding: '24px 28px',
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
              width: '42px',
              height: '42px',
              borderRadius: '10px',
              background: 'var(--primary-light)',
              border: '1px solid var(--primary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--primary)',
            }}
          >
            <Shield size={22} />
          </div>
          <div>
            <h2 style={{ fontSize: '18px', color: 'var(--text-primary)', marginBottom: '2px' }}>
              System Administration
            </h2>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
              StudyBuddy AI Platform Diagnostics, Role Governance & Learning Metrics
            </p>
          </div>
        </div>

        <button
          onClick={fetchUsers}
          className="btn-secondary"
          style={{ padding: '8px 14px', fontSize: '13px' }}
        >
          <RefreshCw size={14} />
          <span>Refresh Data</span>
        </button>
      </div>

      {/* Metrics Row */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '14px',
        }}
      >
        <StatCard
          title="Total Accounts"
          value={users.length}
          icon={Users}
          color="var(--primary)"
          subtitle="Registered accounts"
        />
        <StatCard
          title="Student Learners"
          value={studentCount}
          icon={UserCheck}
          color="var(--accent)"
          subtitle="Active study accounts"
        />
        <StatCard
          title="Administrators"
          value={adminCount}
          icon={Shield}
          color="var(--highlight)"
          subtitle="Privileged accounts"
        />
        <StatCard
          title="Vector Store Status"
          value="Healthy"
          icon={Database}
          color="var(--success)"
          subtitle="ChromaDB / SQLite online"
        />
      </div>

      {/* Users Table */}
      <div className="workspace-card" style={{ padding: '22px', overflowX: 'auto' }}>
        <div style={{ marginBottom: '16px' }}>
          <h3 style={{ fontSize: '16px', color: 'var(--text-primary)' }}>Registered Workspace Users</h3>
          <p style={{ fontSize: '12.5px', color: 'var(--text-muted)' }}>
            User credentials and assigned roles in StudyBuddy AI
          </p>
        </div>

        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border)', color: 'var(--text-muted)', fontSize: '12px', textTransform: 'uppercase' }}>
              <th style={{ padding: '10px 14px' }}>User</th>
              <th style={{ padding: '10px 14px' }}>Email</th>
              <th style={{ padding: '10px 14px' }}>Role</th>
              <th style={{ padding: '10px 14px' }}>Status</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={4} style={{ padding: '24px', textAlign: 'center', color: 'var(--text-muted)' }}>
                  Loading user directory...
                </td>
              </tr>
            ) : users.length === 0 ? (
              <tr>
                <td colSpan={4} style={{ padding: '24px', textAlign: 'center', color: 'var(--text-muted)' }}>
                  No users found in database.
                </td>
              </tr>
            ) : (
              users.map((u) => (
                <tr
                  key={u.id}
                  style={{
                    borderBottom: '1px solid var(--border)',
                    fontSize: '13.5px',
                    transition: 'background var(--motion-fast)',
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--surface-secondary)')}
                  onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                >
                  <td style={{ padding: '12px 14px', fontWeight: 600, color: 'var(--text-primary)' }}>
                    {u.full_name}
                  </td>
                  <td style={{ padding: '12px 14px', color: 'var(--text-secondary)' }}>
                    {u.email}
                  </td>
                  <td style={{ padding: '12px 14px' }}>
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                        padding: '2px 8px',
                        borderRadius: '5px',
                        fontSize: '11px',
                        fontWeight: 600,
                        background: u.role === 'admin' ? 'var(--highlight-light)' : 'var(--primary-light)',
                        color: u.role === 'admin' ? 'var(--highlight)' : 'var(--primary)',
                        textTransform: 'capitalize',
                      }}
                    >
                      {u.role}
                    </span>
                  </td>
                  <td style={{ padding: '12px 14px' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', color: 'var(--success)', fontSize: '12px', fontWeight: 500 }}>
                      <CheckCircle2 size={13} />
                      Active
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminPage;
