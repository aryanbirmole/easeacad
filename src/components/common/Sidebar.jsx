import { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { getSubjects } from '../../api/subjects';
import Icon from './Icon';
import './Sidebar.css';

function Sidebar({ isOpen, onClose }) {
  const [courses, setCourses] = useState([]);

  const todayFormatted = new Date().toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });

  const [timerSeconds, setTimerSeconds] = useState(25 * 60);
  const [timerRunning, setTimerRunning] = useState(false);
  const [timerMode, setTimerMode] = useState('focus');
  const [showTimer, setShowTimer] = useState(false);
  const [timerNotice, setTimerNotice] = useState('');

  useEffect(() => {
    let active = true;
    getSubjects()
      .then((data) => {
        if (active && Array.isArray(data)) {
          setCourses(data.slice(0, 6));
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!timerRunning) return undefined;
    const interval = setInterval(() => {
      setTimerSeconds((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          if (timerMode === 'focus') {
            setTimerMode('break');
            setTimerNotice('Focus complete. 5m break ready.');
            return 5 * 60;
          }
          setTimerMode('focus');
          setTimerNotice('Break complete. Ready to focus.');
          return 25 * 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [timerRunning, timerMode]);

  const toggleTimerRunning = () => {
    setTimerNotice('');
    setTimerRunning((prev) => !prev);
  };

  const resetTimer = () => {
    setTimerRunning(false);
    setTimerNotice('');
    setTimerSeconds(timerMode === 'focus' ? 25 * 60 : 5 * 60);
  };

  const formatTimerTime = (totalSeconds) => {
    const m = Math.floor(totalSeconds / 60).toString().padStart(2, '0');
    const s = (totalSeconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const totalModeSeconds = timerMode === 'focus' ? 25 * 60 : 5 * 60;
  const timerProgress = Math.max(0, Math.min(1, 1 - timerSeconds / totalModeSeconds));
  const ringCircumference = 43.98;

  return (
    <>
      <div className={`sidebar-overlay ${isOpen ? 'active' : ''}`} onClick={onClose} />
      <aside className={`sidebar ${isOpen ? 'sidebar-open' : ''}`}>
        <div className="sidebar-scroll-area">
          <div className="sidebar-nav">
            <div className="sidebar-section-title">Workspace</div>
            <NavLink
              to="/dashboard"
              className={({ isActive }) => (isActive ? 'sidebar-link active active-dashboard' : 'sidebar-link')}
              onClick={onClose}
            >
              <Icon name="dashboard" size={18} />
              <span>Overview</span>
            </NavLink>
            <NavLink
              to="/subjects"
              className={({ isActive }) => (isActive ? 'sidebar-link active active-courses' : 'sidebar-link')}
              onClick={onClose}
            >
              <Icon name="bookOpen" size={18} />
              <span>Courses</span>
            </NavLink>
            <NavLink
              to="/tasks"
              className={({ isActive }) => (isActive ? 'sidebar-link active active-tasks' : 'sidebar-link')}
              onClick={onClose}
            >
              <Icon name="listChecks" size={18} />
              <span>All Tasks</span>
            </NavLink>
            <NavLink
              to="/calendar"
              className={({ isActive }) => (isActive ? 'sidebar-link active active-calendar' : 'sidebar-link')}
              onClick={onClose}
            >
              <Icon name="calendar" size={18} />
              <span>Calendar</span>
            </NavLink>
          </div>

          {courses.length > 0 && (
            <div className="sidebar-nav sidebar-courses-group">
              <div className="sidebar-section-title">Quick Jump</div>
              {courses.map((course) => (
                <NavLink
                  key={course.id}
                  to={`/subjects/${course.id}`}
                  className={({ isActive }) => (isActive ? 'sidebar-course-link active' : 'sidebar-course-link')}
                  onClick={onClose}
                >
                  <span
                    className="sidebar-course-dot"
                    style={{ backgroundColor: course.color || 'var(--color-ui-accent-primary)' }}
                  />
                  <span className="sidebar-course-name">{course.name}</span>
                </NavLink>
              ))}
            </div>
          )}
        </div>

        <div className="sidebar-footer">
          <div className="sidebar-date-pill" title="Today's Date">
            <Icon name="calendar" size={15} />
            <span className="sidebar-date-text">{todayFormatted}</span>
          </div>

          <div className="sidebar-pomodoro-wrapper">
            <button
              className={`sidebar-pomodoro-toggle ${showTimer ? 'active' : ''} ${timerRunning ? (timerMode === 'focus' ? 'active-focus' : 'active-break') : ''}`}
              type="button"
              onClick={() => setShowTimer(!showTimer)}
              title="Toggle Focus Timer"
            >
              <span className="pomodoro-title-group">
                <svg width="18" height="18" viewBox="0 0 18 18" className="pomodoro-ring" aria-hidden="true">
                  <circle cx="9" cy="9" r="7" fill="none" stroke="var(--color-border)" strokeWidth="2" />
                  <circle
                    cx="9"
                    cy="9"
                    r="7"
                    fill="none"
                    stroke={timerMode === 'focus' ? 'var(--color-success)' : 'var(--color-accent-orange)'}
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeDasharray={ringCircumference}
                    strokeDashoffset={ringCircumference * (1 - timerProgress)}
                    transform="rotate(-90 9 9)"
                  />
                </svg>
                <span>{timerMode === 'focus' ? 'Focus Timer' : 'Break Timer'}</span>
              </span>
              <span className="sidebar-pomodoro-readout font-mono">{formatTimerTime(timerSeconds)}</span>
            </button>

            <AnimatePresence>
              {showTimer && (
                <motion.div
                  className="sidebar-pomodoro-panel"
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                >
                  {timerNotice && <p className="pomodoro-notice">{timerNotice}</p>}
                  <div className="sidebar-pomodoro-modes">
                    <button
                      type="button"
                      className={`pomodoro-mode-btn ${timerMode === 'focus' ? 'active' : ''}`}
                      onClick={() => { setTimerMode('focus'); setTimerSeconds(25 * 60); setTimerRunning(false); setTimerNotice(''); }}
                    >
                      25m Focus
                    </button>
                    <button
                      type="button"
                      className={`pomodoro-mode-btn ${timerMode === 'break' ? 'active' : ''}`}
                      onClick={() => { setTimerMode('break'); setTimerSeconds(5 * 60); setTimerRunning(false); setTimerNotice(''); }}
                    >
                      5m Break
                    </button>
                  </div>
                  <div className="sidebar-pomodoro-controls">
                    <button
                      type="button"
                      className={`pomodoro-action-btn ${timerRunning ? 'pause' : 'start'}`}
                      onClick={toggleTimerRunning}
                    >
                      {timerRunning ? 'Pause' : 'Start'}
                    </button>
                    <button
                      type="button"
                      className="pomodoro-reset-btn"
                      onClick={resetTimer}
                      title="Reset Timer"
                      aria-label="Reset Timer"
                    >
                      ↺
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
