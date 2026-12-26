import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from '../components/common/Navbar';
import Sidebar from '../components/common/Sidebar';
import EmptyState from '../components/common/EmptyState';
import { getSubjects } from '../api/subjects';
import { getTasks, updateTask } from '../api/tasks';
import { useToast } from '../context/ToastContext';
import '../styles/layout.css';
import './TasksPage.css';

function isOverdue(dueDate) {
  if (!dueDate) return false;
  const target = new Date(dueDate);
  const today = new Date();
  target.setHours(0, 0, 0, 0);
  today.setHours(0, 0, 0, 0);
  return target < today;
}

function TasksPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [tasks, setTasks] = useState([]);
  const [filter, setFilter] = useState('pending');
  const [hoveredTaskId, setHoveredTaskId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    const loadAllTasks = async () => {
      try {
        const subjects = await getSubjects();
        const nested = await Promise.all(
          subjects.map(async (subject) => {
            try {
              const items = await getTasks(subject.id);
              return items.map((task) => ({
                ...task,
                subject_name: subject.name,
                subject_color: subject.color,
              }));
            } catch {
              return [];
            }
          })
        );
        const flat = nested.flat().sort((a, b) => {
          if (!a.due_date && !b.due_date) return 0;
          if (!a.due_date) return 1;
          if (!b.due_date) return -1;
          return new Date(a.due_date) - new Date(b.due_date);
        });
        setTasks(flat);
      } catch (err) {
        console.error(err);
        showToast('Could not load tasks.', 'error');
      } finally {
        setLoading(false);
      }
    };
    loadAllTasks();
  }, [showToast]);

  const handleToggle = async (task) => {
    const nextStatus = task.status === 'completed' ? 'pending' : 'completed';
    setTasks((prev) => prev.map((t) => (t.id === task.id ? { ...t, status: nextStatus } : t)));
    try {
      await updateTask(task.id, { status: nextStatus });
      showToast(nextStatus === 'completed' ? 'Task completed' : 'Task reopened', 'success');
    } catch (err) {
      console.error(err);
      setTasks((prev) => prev.map((t) => (t.id === task.id ? { ...t, status: task.status } : t)));
      showToast('Could not update task.', 'error');
    }
  };

  const filteredTasks = tasks.filter((t) => {
    if (filter === 'pending') return t.status !== 'completed';
    if (filter === 'overdue') return t.status !== 'completed' && isOverdue(t.due_date);
    if (filter === 'completed') return t.status === 'completed';
    return true;
  });

  const counts = {
    all: tasks.length,
    pending: tasks.filter((t) => t.status !== 'completed').length,
    overdue: tasks.filter((t) => t.status !== 'completed' && isOverdue(t.due_date)).length,
    completed: tasks.filter((t) => t.status === 'completed').length,
  };

  return (
    <div>
      <Navbar onMenuClick={() => setSidebarOpen(!sidebarOpen)} />
      <div className="page-layout">
        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        <div className="page-content">
          <div className="tasks-page-header">
            <div>
              <h1 className="tasks-page-heading">All Tasks</h1>
              <p className="tasks-page-subtitle">Hover a task to preview context, or check off directly</p>
            </div>
            <div className="tasks-filter-bar" role="tablist" aria-label="Filter tasks">
              {[
                { id: 'pending', label: `Pending (${counts.pending})` },
                { id: 'overdue', label: `Overdue (${counts.overdue})` },
                { id: 'completed', label: `Completed (${counts.completed})` },
                { id: 'all', label: `All (${counts.all})` },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={filter === tab.id}
                  className={`tasks-filter-btn ${filter === tab.id ? 'active' : ''}`}
                  onClick={() => setFilter(tab.id)}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div className="skeleton-list" aria-label="Loading tasks">
              <div className="skeleton-row" />
              <div className="skeleton-row" />
              <div className="skeleton-row" />
              <div className="skeleton-row" />
            </div>
          ) : filteredTasks.length === 0 ? (
            <EmptyState
              variant="tasks"
              title="No assignments in this filter"
              description="Switch filters above or add a due-dated task from any course or your Dashboard quick capture."
            />
          ) : (
            <ul className="global-tasks-list">
              {filteredTasks.map((task) => {
                const done = task.status === 'completed';
                const overdue = !done && isOverdue(task.due_date);
                const color = task.subject_color || '#3985c6';
                const isHovered = hoveredTaskId === task.id;
                return (
                  <li
                    key={task.id}
                    className={`global-task-row ${done ? 'done' : ''}`}
                    onMouseEnter={() => setHoveredTaskId(task.id)}
                    onMouseLeave={() => setHoveredTaskId(null)}
                  >
                    <div className="global-task-left">
                      <input
                        type="checkbox"
                        className="global-task-check"
                        checked={done}
                        aria-label={`Mark ${task.title} as ${done ? 'pending' : 'completed'}`}
                        onChange={() => handleToggle(task)}
                      />
                      <span className="global-task-title">{task.title}</span>
                    </div>

                    <div className="global-task-right">
                      <button
                        type="button"
                        className="global-task-course"
                        style={{
                          color,
                          backgroundColor: `${color}14`,
                          borderColor: `${color}30`,
                        }}
                        onClick={() => navigate(`/subjects/${task.subject_id}`)}
                      >
                        {task.subject_name}
                      </button>
                      {task.due_date && (
                        <span className={`global-task-due ${overdue ? 'overdue' : ''}`}>
                          {new Date(task.due_date).toLocaleDateString()}
                        </span>
                      )}
                    </div>

                    <AnimatePresence>
                      {isHovered && (
                        <motion.div
                          className="task-hover-preview"
                          initial={{ opacity: 0, y: 8, scale: 0.95 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: 6, scale: 0.95 }}
                          transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                          style={{ borderColor: `${color}50` }}
                        >
                          <div className="task-preview-bar" style={{ backgroundColor: color }} />
                          <div className="task-preview-body">
                            <span className="task-preview-kicker font-mono" style={{ color }}>
                              {task.subject_name} · {done ? 'COMPLETED' : overdue ? 'OVERDUE' : 'ACTIVE'}
                            </span>
                            <strong className="task-preview-title">{task.title}</strong>
                            <span className="task-preview-meta">
                              {task.due_date
                                ? `Due ${new Date(task.due_date).toLocaleDateString()}`
                                : 'No due date set'}
                            </span>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

export default TasksPage;
