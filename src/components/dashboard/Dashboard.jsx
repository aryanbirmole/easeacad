import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { getDashboardStats, getUpcoming, getThisWeek } from '../../api/dashboard';
import { getSubjects } from '../../api/subjects';
import { getTasks, createTask, updateTask } from '../../api/tasks';
import { getNotes } from '../../api/notes';
import ScrollGradientText from '../common/ScrollGradientText';
import './Dashboard.css';

function toDateKey(dateInput) {
  if (!dateInput) return '';
  const d = new Date(dateInput);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function getGreetingPeriod() {
  const hour = new Date().getHours();
  if (hour < 12) return 'MORNING BRIEF';
  if (hour < 17) return 'AFTERNOON BRIEF';
  return 'EVENING BRIEF';
}

function isOverdue(dateString) {
  if (!dateString) return false;
  const target = new Date(dateString);
  const today = new Date();
  target.setHours(0, 0, 0, 0);
  today.setHours(0, 0, 0, 0);
  return target < today;
}

function formatDateDistance(dateString) {
  const target = new Date(dateString);
  const today = new Date();
  target.setHours(0, 0, 0, 0);
  today.setHours(0, 0, 0, 0);
  const diffDays = Math.round((target - today) / (1000 * 60 * 60 * 24));
  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Tomorrow';
  if (diffDays > 1) return `In ${diffDays}d`;
  const pastDays = Math.abs(diffDays);
  return `${pastDays}d ago`;
}

function Dashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [stats, setStats] = useState({ total_subjects: 0, pending_tasks: 0, overdue_tasks: 0 });
  const [upcoming, setUpcoming] = useState([]);
  const [thisWeek, setThisWeek] = useState({ tasks: [], dates: [] });
  const [subjects, setSubjects] = useState([]);
  const [courseProgress, setCourseProgress] = useState({});
  const [pinnedNotes, setPinnedNotes] = useState([]);
  const [selectedDayKey, setSelectedDayKey] = useState('all');

  const [quickTitle, setQuickTitle] = useState('');
  const [quickSubjectId, setQuickSubjectId] = useState('');
  const [quickDueDate, setQuickDueDate] = useState(() => toDateKey(new Date()));
  const [addingTask, setAddingTask] = useState(false);

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [statsData, upcomingData, thisWeekData, subjectsData] = await Promise.all([
          getDashboardStats(),
          getUpcoming(),
          getThisWeek(),
          getSubjects().catch(() => []),
        ]);

        setStats(statsData);
        setUpcoming(upcomingData);
        setThisWeek(thisWeekData);
        setSubjects(subjectsData);
        if (subjectsData.length > 0) {
          setQuickSubjectId(String(subjectsData[0].id));
        }

        const [tasksBySubject, notesBySubject] = await Promise.all([
          Promise.all(
            subjectsData.map(async (s) => {
              try {
                const list = await getTasks(s.id);
                return [s.id, list];
              } catch {
                return [s.id, []];
              }
            })
          ),
          Promise.all(
            subjectsData.map(async (s) => {
              try {
                const notes = await getNotes(s.id);
                return notes.map((n) => ({
                  ...n,
                  subject_name: s.name,
                  subject_color: s.color,
                }));
              } catch {
                return [];
              }
            })
          ),
        ]);

        const progressMap = {};
        tasksBySubject.forEach(([id, list]) => {
          const completed = list.filter((t) => t.status === 'completed').length;
          progressMap[id] = { total: list.length, completed };
        });
        setCourseProgress(progressMap);

        const pinned = notesBySubject.flat().filter((n) => Boolean(n.pinned));
        setPinnedNotes(pinned.slice(0, 4));
        setLoadError(false);
      } catch (err) {
        console.error(err);
        setLoadError(true);
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, []);

  const subjectColorMap = useMemo(() => {
    return Object.fromEntries(subjects.map((s) => [s.id, s.color]));
  }, [subjects]);

  const getSubjectColor = (id, fallback) => subjectColorMap[id] || fallback || '#3985c6';

  const weekDays = useMemo(() => {
    const days = [];
    const base = new Date();
    base.setHours(0, 0, 0, 0);
    for (let i = 0; i < 7; i += 1) {
      const d = new Date(base);
      d.setDate(base.getDate() + i);
      const key = toDateKey(d);
      const dotColors = [];

      thisWeek.tasks.forEach((t) => {
        if (toDateKey(t.due_date) === key) {
          dotColors.push(getSubjectColor(t.subject_id, t.subject_color));
        }
      });
      thisWeek.dates.forEach((dt) => {
        if (toDateKey(dt.event_date) === key) {
          dotColors.push(getSubjectColor(dt.subject_id, dt.subject_color));
        }
      });

      days.push({
        key,
        weekday: d.toLocaleDateString('en-US', { weekday: 'short' }),
        dateNum: d.getDate(),
        dots: [...new Set(dotColors)].slice(0, 3),
      });
    }
    return days;
  }, [thisWeek, subjectColorMap]);

  const visibleWeekTasks = useMemo(() => {
    if (selectedDayKey === 'all') return thisWeek.tasks;
    return thisWeek.tasks.filter((t) => toDateKey(t.due_date) === selectedDayKey);
  }, [thisWeek.tasks, selectedDayKey]);

  const visibleWeekDates = useMemo(() => {
    if (selectedDayKey === 'all') return thisWeek.dates;
    return thisWeek.dates.filter((d) => toDateKey(d.event_date) === selectedDayKey);
  }, [thisWeek.dates, selectedDayKey]);

  const handleQuickAdd = async (e) => {
    e.preventDefault();
    if (!quickTitle.trim() || !quickSubjectId) return;
    setAddingTask(true);
    try {
      const created = await createTask({
        subject_id: Number(quickSubjectId),
        title: quickTitle.trim(),
        due_date: quickDueDate || null,
      });
      const subj = subjects.find((s) => String(s.id) === String(quickSubjectId));
      const enriched = {
        ...created,
        subject_name: subj?.name || 'Course',
        subject_color: subj?.color,
      };

      setThisWeek((prev) => ({
        ...prev,
        tasks: [enriched, ...prev.tasks],
      }));
      setStats((prev) => ({
        ...prev,
        pending_tasks: prev.pending_tasks + 1,
      }));
      setCourseProgress((prev) => {
        const cur = prev[Number(quickSubjectId)] || { total: 0, completed: 0 };
        return {
          ...prev,
          [Number(quickSubjectId)]: { ...cur, total: cur.total + 1 },
        };
      });
      setQuickTitle('');
      showToast('Task added to your schedule', 'success');
    } catch (err) {
      console.error(err);
      showToast('Could not add task', 'error');
    } finally {
      setAddingTask(false);
    }
  };

  const handleCompleteTask = async (e, task) => {
    e.stopPropagation();
    const prevTasks = thisWeek.tasks;
    const prevStats = stats;

    setThisWeek((prev) => ({
      ...prev,
      tasks: prev.tasks.filter((t) => t.id !== task.id),
    }));
    setStats((prev) => ({
      ...prev,
      pending_tasks: Math.max(0, prev.pending_tasks - 1),
      overdue_tasks: isOverdue(task.due_date)
        ? Math.max(0, prev.overdue_tasks - 1)
        : prev.overdue_tasks,
    }));
    setCourseProgress((prev) => {
      const cur = prev[task.subject_id] || { total: 1, completed: 0 };
      return {
        ...prev,
        [task.subject_id]: { ...cur, completed: Math.min(cur.total, cur.completed + 1) },
      };
    });

    try {
      await updateTask(task.id, { status: 'completed' });
      showToast('Task marked completed', 'success');
    } catch (err) {
      console.error(err);
      setThisWeek((prev) => ({ ...prev, tasks: prevTasks }));
      setStats(prevStats);
      showToast('Could not update task', 'error');
    }
  };

  const todayDisplay = new Date().toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  }).toUpperCase();

  const nextExam = upcoming[0];
  const briefHeadline = useMemo(() => {
    const parts = [];
    if (stats.pending_tasks > 0) {
      parts.push(`${stats.pending_tasks} pending ${stats.pending_tasks === 1 ? 'task' : 'tasks'}`);
    } else {
      parts.push('Zero pending tasks');
    }
    if (nextExam) {
      parts.push(`Next milestone: ${nextExam.title} (${formatDateDistance(nextExam.event_date)})`);
    } else if (stats.overdue_tasks > 0) {
      parts.push(`${stats.overdue_tasks} overdue to clear`);
    } else {
      parts.push(`Across ${stats.total_subjects} active ${stats.total_subjects === 1 ? 'course' : 'courses'}`);
    }
    return parts.join(' · ');
  }, [stats, nextExam]);

  if (loading) {
    return (
      <div className="skeleton-list" aria-label="Loading dashboard">
        <div className="skeleton-row" style={{ height: '74px' }} />
        <div className="skeleton-row" style={{ height: '240px' }} />
        <div className="skeleton-row" style={{ height: '180px' }} />
      </div>
    );
  }

  if (loadError) {
    return (
      <p className="load-error">Something went wrong loading your workspace. Please refresh.</p>
    );
  }

  return (
    <div className="dashboard">
      <motion.header
        className="bento-brief-header"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="brief-left">
          <span className="brief-kicker font-mono">
            {todayDisplay} · {getGreetingPeriod()} · {user?.name || 'STUDENT'}
          </span>
          <h1 className="brief-headline">{briefHeadline}</h1>
        </div>

        {subjects.length > 0 && (
          <form className="quick-capture-bar" onSubmit={handleQuickAdd}>
            <select
              aria-label="Course for quick task"
              value={quickSubjectId}
              onChange={(e) => setQuickSubjectId(e.target.value)}
            >
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
            <input
              type="text"
              placeholder="Quick-add task..."
              value={quickTitle}
              onChange={(e) => setQuickTitle(e.target.value)}
              required
            />
            <input
              type="date"
              aria-label="Due date"
              value={quickDueDate}
              onChange={(e) => setQuickDueDate(e.target.value)}
            />
            <button type="submit" disabled={addingTask}>
              {addingTask ? 'Adding...' : 'Add'}
            </button>
          </form>
        )}
      </motion.header>

      <div className="bento-grid">
        <motion.section
          className="bento-tile bento-radar"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.42, delay: 0.05, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="bento-tile-header">
            <div>
              <h2>7-Day Week Radar</h2>
              <p className="bento-tile-sub">Select a day to filter due work and dates</p>
            </div>
            <button
              type="button"
              className={`radar-all-btn ${selectedDayKey === 'all' ? 'active' : ''}`}
              onClick={() => setSelectedDayKey('all')}
            >
              All 7 days
            </button>
          </div>

          <div className="week-strip-grid">
            {weekDays.map((day) => {
              const active = selectedDayKey === day.key;
              return (
                <button
                  key={day.key}
                  type="button"
                  className={`week-day-tile ${active ? 'active' : ''}`}
                  onClick={() => setSelectedDayKey(active ? 'all' : day.key)}
                >
                  <span className="week-day-name">{day.weekday}</span>
                  <strong className="week-day-num">{day.dateNum}</strong>
                  <span className="week-day-dots">
                    {day.dots.map((dotColor, idx) => (
                      <span key={idx} className="week-dot" style={{ backgroundColor: dotColor }} />
                    ))}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="radar-agenda-block">
            <h3 className="bento-subhead">
              Tasks Due ({visibleWeekTasks.length})
            </h3>
            {visibleWeekTasks.length === 0 ? (
              <div className="bento-empty">No tasks scheduled for this view.</div>
            ) : (
              <ul className="bento-agenda-list">
                {visibleWeekTasks.map((task) => {
                  const color = getSubjectColor(task.subject_id, task.subject_color);
                  const overdue = isOverdue(task.due_date);
                  return (
                    <li
                      key={task.id}
                      className="bento-agenda-row"
                      onClick={() => navigate(`/subjects/${task.subject_id}`)}
                    >
                      <div className="agenda-row-left">
                        <input
                          type="checkbox"
                          className="agenda-check"
                          aria-label={`Complete ${task.title}`}
                          onClick={(e) => e.stopPropagation()}
                          onChange={(e) => handleCompleteTask(e, task)}
                        />
                        <span className="agenda-title">{task.title}</span>
                      </div>
                      <div className="agenda-row-right">
                        <span
                          className="agenda-course-pill"
                          style={{ color, backgroundColor: `${color}15`, borderColor: `${color}30` }}
                        >
                          {task.subject_name}
                        </span>
                        {task.due_date && (
                          <span className={`agenda-due ${overdue ? 'overdue' : ''}`}>
                            {formatDateDistance(task.due_date)}
                          </span>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}

            {visibleWeekDates.length > 0 && (
              <>
                <h3 className="bento-subhead">Milestones This Week</h3>
                <ul className="bento-agenda-list">
                  {visibleWeekDates.map((date) => {
                    const color = getSubjectColor(date.subject_id, date.subject_color);
                    return (
                      <li
                        key={date.id}
                        className="bento-agenda-row"
                        onClick={() => navigate(`/subjects/${date.subject_id}`)}
                      >
                        <div className="agenda-row-left">
                          <span className="agenda-dot" style={{ backgroundColor: color }} />
                          <span className="agenda-title">{date.title}</span>
                        </div>
                        <div className="agenda-row-right">
                          <span
                            className="agenda-course-pill"
                            style={{ color, backgroundColor: `${color}15`, borderColor: `${color}30` }}
                          >
                            {date.subject_name}
                          </span>
                          <span className="agenda-due">{formatDateDistance(date.event_date)}</span>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </>
            )}
          </div>
        </motion.section>

        <div className="bento-side-stack">
          <motion.section
            className="bento-tile bento-pinned"
            style={{ backgroundColor: 'var(--pastel-lavender)' }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.42, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="bento-tile-header">
              <div>
                <h2>Pinned Notes</h2>
                <p className="bento-tile-sub">Quick reference across your courses</p>
              </div>
              <span className="font-mono bento-count-badge">{pinnedNotes.length} pinned</span>
            </div>

            {pinnedNotes.length === 0 ? (
              <div className="bento-empty">
                Pin key formulas or summaries inside any course to surface them here.
              </div>
            ) : (
              <div className="pinned-notes-list">
                {pinnedNotes.map((note) => {
                  const color = note.subject_color || '#8054b8';
                  return (
                    <button
                      key={note.id}
                      type="button"
                      className="pinned-note-item"
                      onClick={() => navigate(`/subjects/${note.subject_id}`)}
                    >
                      <div className="pinned-note-top">
                        <span className="pinned-note-title">{note.title}</span>
                        <span className="pinned-note-course" style={{ color }}>
                          {note.subject_name}
                        </span>
                      </div>
                      {note.content && (
                        <p className="pinned-note-excerpt">{note.content}</p>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </motion.section>

          <motion.section
            className="bento-tile bento-progress"
            style={{ backgroundColor: 'var(--pastel-amber)' }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.42, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="bento-tile-header">
              <div>
                <h2>Course Completion</h2>
                <p className="bento-tile-sub">Progress based on completed tasks</p>
              </div>
              <button type="button" className="bento-link-btn" onClick={() => navigate('/subjects')}>
                All courses
              </button>
            </div>

            {subjects.length === 0 ? (
              <div className="bento-empty">Add your first course to track semester progress.</div>
            ) : (
              <div className="course-bars-list">
                {subjects.slice(0, 4).map((subj) => {
                  const prog = courseProgress[subj.id] || { total: 0, completed: 0 };
                  const pct = prog.total > 0 ? Math.round((prog.completed / prog.total) * 100) : 0;
                  const color = subj.color || '#3985c6';
                  return (
                    <button
                      key={subj.id}
                      type="button"
                      className="course-bar-row"
                      onClick={() => navigate(`/subjects/${subj.id}`)}
                    >
                      <div className="course-bar-meta">
                        <span className="course-bar-name">{subj.name}</span>
                        <span className="font-mono course-bar-pct">
                          {prog.total === 0 ? '0 tasks' : `${pct}%`}
                        </span>
                      </div>
                      <div className="course-bar-track">
                        <div className="course-bar-fill" style={{ width: `${pct}%`, backgroundColor: color }} />
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </motion.section>

          <motion.section
            className="bento-tile bento-milestones"
            style={{ backgroundColor: stats.overdue_tasks > 0 ? 'var(--pastel-pink)' : 'var(--pastel-sage)' }}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="bento-tile-header">
              <div>
                <h2>Exam & Overdue Radar</h2>
                <p className="bento-tile-sub">
                  {stats.overdue_tasks > 0
                    ? `${stats.overdue_tasks} overdue tasks need attention`
                    : 'No overdue backlog right now'}
                </p>
              </div>
              <button type="button" className="bento-link-btn" onClick={() => navigate('/calendar')}>
                Calendar
              </button>
            </div>

            {upcoming.length === 0 ? (
              <div className="bento-empty">No upcoming exams or milestones in the next 7 days.</div>
            ) : (
              <ul className="bento-agenda-list">
                {upcoming.map((date) => {
                  const color = getSubjectColor(date.subject_id, date.subject_color);
                  return (
                    <li
                      key={date.id}
                      className="bento-agenda-row"
                      onClick={() => navigate(`/subjects/${date.subject_id}`)}
                    >
                      <div className="agenda-row-left">
                        <span className="agenda-dot" style={{ backgroundColor: color }} />
                        <span className="agenda-title">{date.title}</span>
                      </div>
                      <span className="agenda-due">{formatDateDistance(date.event_date)}</span>
                    </li>
                  );
                })}
              </ul>
            )}
          </motion.section>
        </div>
      </div>

      <div className="dashboard-scroll-statement">
        <ScrollGradientText
          className="dashboard-statement-text"
          text={`${stats.total_subjects} courses organized · ${stats.pending_tasks} tasks remaining · stay steady one session at a time.`}
        />
      </div>
    </div>
  );
}

export default Dashboard;
