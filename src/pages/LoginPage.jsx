import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'framer-motion';
import { loginUser, registerUser } from '../api/auth';
import { useAuth } from '../context/AuthContext';
import AcronymCollapse from '../components/common/AcronymCollapse';
import ScrollGradientText from '../components/common/ScrollGradientText';
import './LoginPage.css';

const PASTEL_CARDS = [
  { id: 'notes', title: 'Notes', meta: 'Markdown & tags', bg: 'var(--pastel-lavender)', accent: '#8054b8', rotate: -6, x: -26, y: 10 },
  { id: 'tasks', title: 'Tasks', meta: 'Due-date focus', bg: 'var(--pastel-pink)', accent: '#c34f91', rotate: 0, x: 0, y: 0 },
  { id: 'dates', title: 'Exams', meta: '7-day radar', bg: 'var(--pastel-amber)', accent: '#d97706', rotate: 6, x: 26, y: 12 },
];

function LoginPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
  });
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [loading, setLoading] = useState(false);
  const [deckSpread, setDeckSpread] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const zoomRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: zoomRef,
    offset: ['start end', 'center center'],
  });
  const mockupScale = useTransform(scrollYProgress, [0, 1], [0.86, 1]);
  const mockupRadius = useTransform(scrollYProgress, [0, 1], [24, 14]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setNotice('');
    setLoading(true);

    try {
      if (isLogin) {
        const res = await loginUser(formData.email, formData.password);
        login(res.token, res.user);
        navigate('/dashboard');
      } else {
        await registerUser(formData.name, formData.email, formData.password);
        setIsLogin(true);
        setFormData({ name: '', email: '', password: '' });
        setNotice('Account created. You can log in now.');
      }
    } catch (err) {
      const message = err.response?.data?.message || 'Something went wrong';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const toggleMode = () => {
    setIsLogin((prev) => !prev);
    setError('');
    setNotice('');
  };

  return (
    <div className="auth-page">
      <div className="auth-container">
        <motion.div
          className="auth-showcase"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="auth-acronym-row">
            <AcronymCollapse words={['Ease', 'Academic']} />
          </div>
          <h2 className="auth-hero-heading">
            One calm workspace for every course, note, and deadline.
          </h2>

          <div
            className="pastel-deck"
            onMouseEnter={() => setDeckSpread(true)}
            onMouseLeave={() => setDeckSpread(false)}
          >
            {PASTEL_CARDS.map((card, idx) => (
              <motion.div
                key={card.id}
                className="pastel-deck-card"
                style={{
                  backgroundColor: card.bg,
                  zIndex: idx === 1 ? 3 : 2 - Math.abs(idx - 1),
                }}
                animate={{
                  rotate: deckSpread ? card.rotate * 1.8 : card.rotate,
                  x: deckSpread ? card.x * 2.1 : card.x,
                  y: deckSpread ? card.y - 6 : card.y,
                }}
                transition={{ type: 'spring', stiffness: 260, damping: 22 }}
              >
                <span className="pastel-card-dot" style={{ backgroundColor: card.accent }} />
                <div className="pastel-card-body">
                  <span className="pastel-card-title">{card.title}</span>
                  <span className="pastel-card-meta">{card.meta}</span>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        <motion.div
          className="auth-card"
          initial={{ opacity: 0, y: 32, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.55, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="auth-brand">
            <div className="auth-logo">EA</div>
          </div>
          <h1 className="auth-title">EaseAcad</h1>
          <p className="auth-subtitle">
            {isLogin ? 'Sign in to your study workspace' : 'Create your student account'}
          </p>

          {error && <p className="auth-error" role="alert">{error}</p>}
          {notice && <p className="auth-success" role="status">{notice}</p>}

          <form className="auth-form" onSubmit={handleSubmit}>
            {!isLogin && (
              <div className="form-group">
                <label htmlFor="name">Full Name</label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  placeholder="Enter your name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </div>
            )}

            <div className="form-group">
              <label htmlFor="email">Email</label>
              <input
                type="email"
                id="email"
                name="email"
                placeholder="you@example.com"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="password">Password</label>
              <input
                type="password"
                id="password"
                name="password"
                placeholder="Enter your password"
                value={formData.password}
                onChange={handleChange}
                required
              />
            </div>

            <button type="submit" className="auth-button" disabled={loading}>
              {loading ? 'Please wait...' : isLogin ? 'Log In' : 'Sign Up'}
            </button>
          </form>

          <p className="auth-toggle">
            {isLogin ? "Don't have an account?" : 'Already have an account?'}{' '}
            <button type="button" className="auth-toggle-btn" onClick={toggleMode}>
              {isLogin ? 'Sign Up' : 'Log In'}
            </button>
          </p>
        </motion.div>
      </div>

      <section className="auth-story-band">
        <ScrollGradientText
          className="auth-story-quote"
          text="Built for students who want their lectures, tasks, and exam dates organized without clutter or noise."
        />

        <div ref={zoomRef} className="auth-zoom-stage">
          <motion.div
            className="auth-zoom-mockup"
            style={{ scale: mockupScale, borderRadius: mockupRadius }}
          >
            <div className="mockup-bar">
              <span className="mockup-pill">Dashboard</span>
              <span className="mockup-pill">Courses</span>
              <span className="mockup-pill">Tasks</span>
            </div>
            <div className="mockup-grid">
              <div className="mockup-tile" style={{ backgroundColor: 'var(--pastel-blue)' }}>
                <strong>5</strong>
                <span>Active Courses</span>
              </div>
              <div className="mockup-tile" style={{ backgroundColor: 'var(--pastel-amber)' }}>
                <strong>12</strong>
                <span>Pending Tasks</span>
              </div>
              <div className="mockup-tile" style={{ backgroundColor: 'var(--pastel-sage)' }}>
                <strong>100%</strong>
                <span>On Schedule</span>
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}

export default LoginPage;
