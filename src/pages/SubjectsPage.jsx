import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from '../components/common/Navbar';
import Sidebar from '../components/common/Sidebar';
import Icon from '../components/common/Icon';
import EmptyState from '../components/common/EmptyState';
import '../styles/layout.css';
import SubjectForm from '../components/subjects/SubjectForm';
import { getSubjects, createSubject, deleteSubject } from '../api/subjects';
import { getTasks } from '../api/tasks';
import { useToast } from '../context/ToastContext';
import './SubjectsPage.css';

function SubjectsPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [subjects, setSubjects] = useState([]);
  const [taskStats, setTaskStats] = useState({});
  const [activeSubjectId, setActiveSubjectId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const fetchSubjects = async () => {
    try {
      const data = await getSubjects();
      setSubjects(data);
      if (data.length > 0) {
        setActiveSubjectId(data[0].id);
      }

      const entries = await Promise.all(
        data.map(async (subject) => {
          try {
            const tasks = await getTasks(subject.id);
            const completed = tasks.filter((t) => t.status === 'completed').length;
            return [subject.id, { total: tasks.length, completed }];
          } catch {
            return [subject.id, { total: 0, completed: 0 }];
          }
        })
      );
      setTaskStats(Object.fromEntries(entries));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubjects();
  }, []);

  const handleAdd = async (name, color) => {
    const newSubject = await createSubject(name, color);
    setSubjects((prev) => [newSubject, ...prev]);
    setTaskStats((prev) => ({ ...prev, [newSubject.id]: { total: 0, completed: 0 } }));
    setActiveSubjectId(newSubject.id);
    showToast('Course added', 'success');
  };

  const handleDelete = async (e, id, name) => {
    e.stopPropagation();
    if (!window.confirm(`Delete "${name}"? This cannot be undone.`)) return;
    try {
      await deleteSubject(id);
      setSubjects((prev) => {
        const next = prev.filter((s) => s.id !== id);
        if (activeSubjectId === id) {
          setActiveSubjectId(next[0]?.id || null);
        }
        return next;
      });
      showToast('Course deleted', 'success');
    } catch (err) {
      console.error(err);
      showToast('Could not delete course.', 'error');
    }
  };

  const activeSubject = subjects.find((s) => s.id === activeSubjectId) || subjects[0] || null;
  const activeProgress = activeSubject ? taskStats[activeSubject.id] || { total: 0, completed: 0 } : { total: 0, completed: 0 };
  const activePercent = activeProgress.total > 0 ? Math.round((activeProgress.completed / activeProgress.total) * 100) : 0;
  const activeColor = activeSubject?.color || '#3985c6';

  return (
    <div>
      <Navbar onMenuClick={() => setSidebarOpen(!sidebarOpen)} />
      <div className="page-layout">
        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        <div className="page-content">
          <h1 className="subjects-heading">Courses</h1>
          <p className="subjects-subtitle">Hover a course to preview progress, or click to open its workspace</p>

          <SubjectForm onAdd={handleAdd} />

          {loading ? (
            <div className="skeleton-list" aria-label="Loading courses">
              <div className="skeleton-row" />
              <div className="skeleton-row" />
              <div className="skeleton-row" />
            </div>
          ) : subjects.length === 0 ? (
            <EmptyState
              variant="courses"
              title="No active courses this semester"
              description="Add a course above with its accent color to organize lecture notes, assignments, and exam dates."
            />
          ) : (
            <div className="subjects-showcase-layout">
              <ul className="subjects-minimal-list">
                {subjects.map((subject, idx) => {
                  const color = subject.color || '#3985c6';
                  const stats = taskStats[subject.id] || { total: 0, completed: 0 };
                  const isActive = activeSubject?.id === subject.id;
                  return (
                    <li
                      key={subject.id}
                      className={`subject-minimal-row ${isActive ? 'is-active' : ''}`}
                      onMouseEnter={() => setActiveSubjectId(subject.id)}
                      onClick={() => navigate(`/subjects/${subject.id}`)}
                      role="button"
                      tabIndex={0}
                    >
                      <div className="subject-row-left">
                        <span className="subject-row-arrow" aria-hidden="true">→</span>
                        <span className="subject-row-title">{subject.name}</span>
                      </div>
                      <div className="subject-row-right">
                        <span className="subject-row-count font-mono">
                          {stats.total === 0 ? '0 tasks' : `${stats.completed}/${stats.total}`}
                        </span>
                        <span className="subject-row-dot" style={{ backgroundColor: color }} />
                        <button
                          type="button"
                          className="subject-row-delete"
                          onClick={(e) => handleDelete(e, subject.id, subject.name)}
                          aria-label={`Delete ${subject.name}`}
                          title="Delete course"
                        >
                          <Icon name="trash" size={14} />
                        </button>
                      </div>
                      <span className="subject-row-index font-mono">0{idx + 1}</span>
                    </li>
                  );
                })}
              </ul>

              <div className="subjects-preview-column">
                <AnimatePresence mode="wait">
                  {activeSubject && (
                    <motion.div
                      key={activeSubject.id}
                      className="subject-preview-card"
                      style={{
                        background: `linear-gradient(160deg, ${activeColor}18 0%, var(--card-bg) 75%)`,
                        borderColor: `${activeColor}45`,
                      }}
                      initial={{ opacity: 0, y: 12, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -10, scale: 0.97 }}
                      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                    >
                      <div className="preview-card-top">
                        <span className="preview-card-dot" style={{ backgroundColor: activeColor }} />
                        <span className="preview-card-label font-mono">COURSE PREVIEW</span>
                      </div>

                      <h2 className="preview-card-title">{activeSubject.name}</h2>

                      <div className="preview-ring-row">
                        <svg width="72" height="72" viewBox="0 0 72 72" className="preview-ring-svg">
                          <circle
                            cx="36"
                            cy="36"
                            r="28"
                            fill="none"
                            stroke="var(--color-hover-bg)"
                            strokeWidth="6"
                          />
                          <circle
                            cx="36"
                            cy="36"
                            r="28"
                            fill="none"
                            stroke={activeColor}
                            strokeWidth="6"
                            strokeLinecap="round"
                            strokeDasharray={175.93}
                            strokeDashoffset={175.93 - (175.93 * activePercent) / 100}
                            transform="rotate(-90 36 36)"
                          />
                        </svg>
                        <div className="preview-ring-stats">
                          <strong className="font-mono">{activePercent}%</strong>
                          <span>
                            {activeProgress.total === 0
                              ? 'No tasks added yet'
                              : `${activeProgress.completed} of ${activeProgress.total} tasks completed`}
                          </span>
                        </div>
                      </div>

                      <button
                        type="button"
                        className="preview-open-btn"
                        style={{ backgroundColor: activeColor }}
                        onClick={() => navigate(`/subjects/${activeSubject.id}`)}
                      >
                        Open Workspace
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default SubjectsPage;
