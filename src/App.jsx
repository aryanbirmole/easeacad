import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import SubjectsPage from './pages/SubjectsPage';
import SubjectDetailPage from './pages/SubjectDetailPage';
import TasksPage from './pages/TasksPage';
import CalendarPage from './pages/CalendarPage';
import ProfilePage from './pages/ProfilePage';
import NotFoundPage from './pages/NotFoundPage';
import ProtectedRoute from './components/common/ProtectedRoute';
import Preloader from './components/common/Preloader';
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
      '/calendar': 'Calendar — EaseAcad',
      '/profile': 'Profile — EaseAcad',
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
  const [bootReady, setBootReady] = useState(false);

  return (
    <ToastProvider>
      <Preloader onComplete={() => setBootReady(true)} />
      <motion.div
        initial={{ opacity: 0.9, y: 24, scale: 0.97 }}
        animate={bootReady ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0.9, y: 24, scale: 0.97 }}
        transition={{ duration: 0.52, ease: [0.22, 1, 0.36, 1] }}
      >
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
            <Route
              path="/calendar"
              element={
                <ProtectedRoute>
                  <CalendarPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <ProfilePage />
                </ProtectedRoute>
              }
            />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </BrowserRouter>
      </motion.div>
    </ToastProvider>
  );
}

export default App;
