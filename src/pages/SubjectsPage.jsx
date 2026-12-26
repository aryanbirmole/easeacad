import { useState, useEffect } from 'react';
import Navbar from '../components/common/Navbar';
import Sidebar from '../components/common/Sidebar';
import '../styles/layout.css';
import SubjectCard from '../components/subjects/SubjectCard';
import SubjectForm from '../components/subjects/SubjectForm';
import { getSubjects, createSubject, deleteSubject } from '../api/subjects';
import { getTasks } from '../api/tasks';
import { useToast } from '../context/ToastContext';
import './SubjectsPage.css';

function SubjectsPage() {
  const { showToast } = useToast();
  const [subjects, setSubjects] = useState([]);
  const [taskStats, setTaskStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const fetchSubjects = async () => {
    try {
      const data = await getSubjects();
      setSubjects(data);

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
    showToast('Course added', 'success');
  };

  const handleDelete = async (id) => {
    try {
      await deleteSubject(id);
      setSubjects((prev) => prev.filter((s) => s.id !== id));
      showToast('Course deleted', 'success');
    } catch (err) {
      console.error(err);
      showToast('Could not delete course.', 'error');
    }
  };

  return (
    <div>
      <Navbar onMenuClick={() => setSidebarOpen(!sidebarOpen)} />
      <div className="page-layout">
        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        <div className="page-content">
          <h1 className="subjects-heading">Courses</h1>
          <p className="subjects-subtitle">Organize your active courses and track task progress</p>

          <SubjectForm onAdd={handleAdd} />

          {loading ? (
            <p>Loading...</p>
          ) : subjects.length === 0 ? (
            <p className="subjects-empty">
              No courses yet — add one above to get started.
            </p>
          ) : (
            <div className="subjects-grid">
              {subjects.map((subject) => (
                <SubjectCard
                  key={subject.id}
                  subject={subject}
                  progress={taskStats[subject.id]}
                  onDelete={handleDelete}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default SubjectsPage;
