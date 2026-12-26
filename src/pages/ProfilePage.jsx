import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import Navbar from '../components/common/Navbar';
import Sidebar from '../components/common/Sidebar';
import Icon from '../components/common/Icon';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { updateName, changePassword } from '../api/auth';
import { getDashboardStats } from '../api/dashboard';
import '../styles/layout.css';
import './ProfilePage.css';

function ProfilePage() {
  const { user, updateUser, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [stats, setStats] = useState({ total_subjects: 0, pending_tasks: 0, overdue_tasks: 0 });
  const [name, setName] = useState(user?.name || '');
  const [savingName, setSavingName] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);

  const [isDark, setIsDark] = useState(() => document.documentElement.getAttribute('data-theme') === 'dark');

  useEffect(() => {
    getDashboardStats()
      .then((data) => setStats(data))
      .catch(() => {});
  }, []);

  const handleNameSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSavingName(true);
    try {
      const res = await updateName(name.trim());
      updateUser({ name: res.name });
      showToast('Display name updated', 'success');
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not update name', 'error');
    } finally {
      setSavingName(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (!currentPassword || !newPassword) return;
    setSavingPassword(true);
    try {
      await changePassword(currentPassword, newPassword);
      setCurrentPassword('');
      setNewPassword('');
      showToast('Password updated successfully', 'success');
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not update password', 'error');
    } finally {
      setSavingPassword(false);
    }
  };

  const handleThemeToggle = () => {
    const nextTheme = isDark ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', nextTheme);
    localStorage.setItem('theme', nextTheme);
    setIsDark(nextTheme === 'dark');
    showToast(`Switched to ${nextTheme} mode`, 'info');
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div>
      <Navbar onMenuClick={() => setSidebarOpen(!sidebarOpen)} />
      <div className="page-layout">
        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        <div className="page-content">
          <motion.div
            className="profile-page"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          >
            <section className="profile-hero-card">
              <div className="profile-identity">
                <div className="profile-avatar-lg">
                  {user?.name ? user.name[0].toUpperCase() : 'U'}
                </div>
                <div>
                  <h1 className="profile-heading">{user?.name || 'Student'}</h1>
                  <p className="profile-email">{user?.email || 'EaseAcad Account'}</p>
                </div>
              </div>

              <div className="profile-stats-row">
                <div className="profile-stat-tile" style={{ backgroundColor: 'var(--pastel-blue)' }}>
                  <strong>{stats.total_subjects}</strong>
                  <span>Courses</span>
                </div>
                <div className="profile-stat-tile" style={{ backgroundColor: 'var(--pastel-amber)' }}>
                  <strong>{stats.pending_tasks}</strong>
                  <span>Pending Tasks</span>
                </div>
                <div className="profile-stat-tile" style={{ backgroundColor: 'var(--pastel-sage)' }}>
                  <strong>{stats.overdue_tasks}</strong>
                  <span>Overdue</span>
                </div>
              </div>
            </section>

            <div className="profile-grid">
              <section className="profile-panel">
                <h2>Display Name</h2>
                <p className="profile-panel-desc">Update the name shown in your workspace greeting and menu.</p>
                <form onSubmit={handleNameSubmit} className="profile-form">
                  <div className="profile-field">
                    <label htmlFor="profile-name">Full Name</label>
                    <input
                      id="profile-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                    />
                  </div>
                  <button type="submit" className="profile-btn-primary" disabled={savingName}>
                    {savingName ? 'Saving...' : 'Save Name'}
                  </button>
                </form>
              </section>

              <section className="profile-panel">
                <h2>Security</h2>
                <p className="profile-panel-desc">Keep your student account protected with a strong password.</p>
                <form onSubmit={handlePasswordSubmit} className="profile-form">
                  <div className="profile-field">
                    <label htmlFor="profile-current-pw">Current Password</label>
                    <input
                      id="profile-current-pw"
                      type="password"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      required
                    />
                  </div>
                  <div className="profile-field">
                    <label htmlFor="profile-new-pw">New Password</label>
                    <input
                      id="profile-new-pw"
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      required
                    />
                  </div>
                  <button type="submit" className="profile-btn-primary" disabled={savingPassword}>
                    {savingPassword ? 'Updating...' : 'Update Password'}
                  </button>
                </form>
              </section>

              <section className="profile-panel profile-panel-row">
                <div>
                  <h2>Appearance</h2>
                  <p className="profile-panel-desc">
                    Currently using {isDark ? 'Dark' : 'Light'} mode.
                  </p>
                </div>
                <button type="button" className="profile-btn-secondary" onClick={handleThemeToggle}>
                  <Icon name={isDark ? 'sun' : 'moon'} size={16} />
                  <span>Switch to {isDark ? 'Light' : 'Dark'}</span>
                </button>
              </section>

              <section className="profile-panel profile-panel-row">
                <div>
                  <h2>Session</h2>
                  <p className="profile-panel-desc">Sign out of EaseAcad on this browser.</p>
                </div>
                <button type="button" className="profile-btn-danger" onClick={handleLogout}>
                  Log out
                </button>
              </section>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}

export default ProfilePage;
