import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import SubjectsPage from './pages/SubjectsPage';
import SubjectDetailPage from './pages/SubjectDetailPage';
import TasksPage from './pages/TasksPage';
import NotFoundPage from './pages/NotFoundPage';
import ProtectedRoute from './components/common/ProtectedRoute';
import { useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';

function RouteMetadata() {
  const { pathname } = useLocation();

  useEffect(() => {
    const titles = {
      '/login': 'Sign In — EaseAcad',
      '/dashboard': 'Dashboard — EaseAcad',
      '/subjects': 'Courses — EaseAcad',
      '/tasks': 'All Tasks — EaseAcad',
    };
    if (pathname.startsWith('/subjects/')) {
      document.title = 'Course Workspace — EaseAcad';
    } else {
      document.title = titles[pathname] || 'Page Not Found — EaseAcad';
    }
  }, [pathname]);

  return null;
}

function App() {
  const { user } = useAuth();

  return (
    <ToastProvider>
      <BrowserRouter>
        <RouteMetadata />
        <Routes>
          <Route path="/" element={<Navigate to={user ? '/dashboard' : '/login'} />} />
          <Route path="/login" element={<LoginPage />} />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/subjects"
            element={
              <ProtectedRoute>
                <SubjectsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/subjects/:id"
            element={
              <ProtectedRoute>
                <SubjectDetailPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/tasks"
            element={
              <ProtectedRoute>
                <TasksPage />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </BrowserRouter>
    </ToastProvider>
  );
}

export default App;
