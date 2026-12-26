import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import Navbar from '../components/common/Navbar';
import Sidebar from '../components/common/Sidebar';
import { getSubjects } from '../api/subjects';
import { getTasks } from '../api/tasks';
import { getImportantDates } from '../api/importantDates';
import '../styles/layout.css';
import './CalendarPage.css';

function toDateKey(dateInput) {
  if (!dateInput) return '';
  const d = new Date(dateInput);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function CalendarPage() {
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewDate, setViewDate] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [selectedKey, setSelectedKey] = useState(() => toDateKey(new Date()));

  useEffect(() => {
    const loadCalendar = async () => {
      try {
        const subjects = await getSubjects();
        const nested = await Promise.all(
          subjects.map(async (subject) => {
            const [tasks, dates] = await Promise.all([
              getTasks(subject.id).catch(() => []),
              getImportantDates(subject.id).catch(() => []),
            ]);
            const taskEvents = tasks
              .filter((t) => Boolean(t.due_date))
              .map((t) => ({
                id: `task-${t.id}`,
                kind: 'Task',
                title: t.title,
                dateKey: toDateKey(t.due_date),
                done: t.status === 'completed',
                subject_id: subject.id,
                subject_name: subject.name,
                color: subject.color || '#3985c6',
              }));
            const dateEvents = dates.map((d) => ({
              id: `date-${d.id}`,
              kind: 'Milestone',
              title: d.title,
              dateKey: toDateKey(d.event_date),
              done: Boolean(d.is_done),
              subject_id: subject.id,
              subject_name: subject.name,
              color: subject.color || '#8054b8',
            }));
            return [...taskEvents, ...dateEvents];
          })
        );
        setEvents(nested.flat());
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    loadCalendar();
  }, []);

  const eventsByDate = useMemo(() => {
    const map = {};
    events.forEach((ev) => {
      if (!ev.dateKey) return;
      if (!map[ev.dateKey]) map[ev.dateKey] = [];
      map[ev.dateKey].push(ev);
    });
    return map;
  }, [events]);

  const calendarCells = useMemo(() => {
    const year = viewDate.getFullYear();
    const month = viewDate.getMonth();
    const firstDayIndex = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const cells = [];

    for (let i = 0; i < firstDayIndex; i += 1) {
      cells.push(null);
    }
    for (let day = 1; day <= daysInMonth; day += 1) {
      const dateObj = new Date(year, month, day);
      cells.push({
        day,
        dateKey: toDateKey(dateObj),
      });
    }
    return cells;
  }, [viewDate]);

  const todayKey = toDateKey(new Date());
  const selectedEvents = eventsByDate[selectedKey] || [];
  const monthLabel = viewDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  const shiftMonth = (delta) => {
    setViewDate((prev) => new Date(prev.getFullYear(), prev.getMonth() + delta, 1));
  };

  const jumpToToday = () => {
    const now = new Date();
    setViewDate(new Date(now.getFullYear(), now.getMonth(), 1));
    setSelectedKey(toDateKey(now));
  };

  return (
    <div>
      <Navbar onMenuClick={() => setSidebarOpen(!sidebarOpen)} />
      <div className="page-layout">
        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        <div className="page-content">
          <div className="calendar-header">
            <div>
              <h1 className="calendar-heading">Calendar</h1>
              <p className="calendar-subtitle">Assignments and milestone deadlines across your semester</p>
            </div>
            <div className="calendar-controls">
              <button type="button" className="cal-ctrl-btn" onClick={() => shiftMonth(-1)}>Prev</button>
              <span className="cal-month-label">{monthLabel}</span>
              <button type="button" className="cal-ctrl-btn" onClick={() => shiftMonth(1)}>Next</button>
              <button type="button" className="cal-today-btn" onClick={jumpToToday}>Today</button>
            </div>
          </div>

          {loading ? (
            <div className="skeleton-list" aria-label="Loading calendar">
              <div className="skeleton-row" style={{ height: '320px' }} />
            </div>
          ) : (
            <motion.div
              className="calendar-layout"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="calendar-grid-card">
                <div className="calendar-weekdays">
                  {WEEKDAYS.map((day) => (
                    <span key={day}>{day}</span>
                  ))}
                </div>
                <div className="calendar-days-grid">
                  {calendarCells.map((cell, idx) => {
                    if (!cell) {
                      return <div key={`empty-${idx}`} className="calendar-cell is-empty" />;
                    }
                    const cellEvents = eventsByDate[cell.dateKey] || [];
                    const isToday = cell.dateKey === todayKey;
                    const isSelected = cell.dateKey === selectedKey;
                    return (
                      <button
                        key={cell.dateKey}
                        type="button"
                        className={`calendar-cell ${isToday ? 'is-today' : ''} ${isSelected ? 'is-selected' : ''}`}
                        onClick={() => setSelectedKey(cell.dateKey)}
                      >
                        <span className="calendar-day-num">{cell.day}</span>
                        <div className="calendar-cell-dots">
                          {cellEvents.slice(0, 3).map((ev) => (
                            <span
                              key={ev.id}
                              className={`calendar-event-chip ${ev.done ? 'is-done' : ''}`}
                              style={{ backgroundColor: `${ev.color}20`, color: ev.color }}
                            >
                              {ev.title}
                            </span>
                          ))}
                          {cellEvents.length > 3 && (
                            <span className="calendar-more-label">+{cellEvents.length - 3} more</span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <aside className="calendar-agenda-panel">
                <div className="calendar-agenda-header">
                  <h2>
                    {selectedKey
                      ? new Date(`${selectedKey}T00:00:00`).toLocaleDateString('en-US', {
                          weekday: 'long',
                          month: 'short',
                          day: 'numeric',
                        })
                      : 'Selected Day'}
                  </h2>
                  <span className="font-mono cal-day-count">{selectedEvents.length} items</span>
                </div>

                {selectedEvents.length === 0 ? (
                  <p className="calendar-empty-day">Nothing scheduled on this date.</p>
                ) : (
                  <ul className="calendar-day-list">
                    {selectedEvents.map((ev) => (
                      <li
                        key={ev.id}
                        className={`calendar-day-item ${ev.done ? 'is-done' : ''}`}
                        onClick={() => navigate(`/subjects/${ev.subject_id}`)}
                      >
                        <div className="cal-item-top">
                          <span className="cal-item-dot" style={{ backgroundColor: ev.color }} />
                          <span className="cal-item-course" style={{ color: ev.color }}>{ev.subject_name}</span>
                          <span className="font-mono cal-item-kind">{ev.kind}</span>
                        </div>
                        <div className="cal-item-title">{ev.title}</div>
                      </li>
                    ))}
                  </ul>
                )}
              </aside>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}

export default CalendarPage;
