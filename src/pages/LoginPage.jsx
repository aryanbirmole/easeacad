import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence, useScroll, useTransform } from 'framer-motion';
import { loginUser, registerUser } from '../api/auth';
import { useAuth } from '../context/AuthContext';
import AcronymCollapse from '../components/common/AcronymCollapse';
import ScrollGradientText from '../components/common/ScrollGradientText';
import './LoginPage.css';

const PASTEL_CARDS = [
  { id: 'notes', title: 'Notes', meta: 'Pre-wrap & tags', bg: 'var(--pastel-lavender)', accent: '#8054b8', rotate: -8, x: -34, y: 12 },
  { id: 'tasks', title: 'Tasks', meta: 'Priority triage', bg: 'var(--pastel-pink)', accent: '#c34f91', rotate: -2, x: -10, y: 2 },
  { id: 'dates', title: 'Exams', meta: '7-day radar', bg: 'var(--pastel-amber)', accent: '#d97706', rotate: 4, x: 16, y: 8 },
  { id: 'focus', title: 'Focus', meta: '25m Pomodoro', bg: 'var(--pastel-sage)', accent: '#4d9b62', rotate: 10, x: 40, y: 18 },
];

const LANDING_NAV = [
  { id: 'stage-hero', label: 'Sign In & Deck', meta: 'Start here' },
  { id: 'stage-story', label: 'Why EaseAcad', meta: 'Built for students' },
  { id: 'stage-zoom', label: 'Workspace Zoom', meta: 'Interactive preview' },
  { id: 'stage-stories', label: 'Student Workflows', meta: 'Real routines' },
];

const drawerContainerVariants = {
  hidden: { opacity: 0, y: '-100%' },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.36,
      ease: [0.22, 1, 0.36, 1],
      when: 'beforeChildren',
      staggerChildren: 0.06,
    },
  },
  exit: {
    opacity: 0,
    y: '-100%',
    transition: { duration: 0.24, ease: [0.4, 0, 1, 1] },
  },
};

const drawerLinkVariants = {
  hidden: { opacity: 0, y: -14 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.26, ease: [0.22, 1, 0.36, 1] },
  },
};

function LoginPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [loading, setLoading] = useState(false);
  const [deckSpread, setDeckSpread] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [previewTab, setPreviewTab] = useState('radar');

  const { login } = useAuth();
  const navigate = useNavigate();

  const zoomStageRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: zoomStageRef,
    offset: ['start start', 'end end'],
  });
  const mockupScale = useTransform(scrollYProgress, [0, 0.65, 1], [0.8, 0.96, 1]);
  const mockupRadius = useTransform(scrollYProgress, [0, 1], [24, 14]);
  const mockupY = useTransform(scrollYProgress, [0, 1], [30, 0]);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  const scrollToSection = (id) => {
    setMenuOpen(false);
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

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
      setError(err.response?.data?.message || 'Something went wrong');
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
      <header className="landing-header">
        <div className="landing-header-inner">
          <div className="landing-brand">
            <div className="auth-logo">EA</div>
            <span className="landing-brand-name">EaseAcad</span>
          </div>
          <div className="landing-header-actions">
            <button
              type="button"
              className="landing-menu-btn"
              onClick={() => setMenuOpen(true)}
              aria-expanded={menuOpen}
            >
              Menu
            </button>
            <button
              type="button"
              className="landing-signin-pill"
              onClick={() => scrollToSection('auth-form-card')}
            >
              Sign In
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            className="landing-nav-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={() => setMenuOpen(false)}
          >
            <motion.div
              className="landing-nav-sheet"
              variants={drawerContainerVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="landing-nav-top">
                <span className="font-mono landing-nav-kicker">EASEACAD // EXPLORE</span>
                <button
                  type="button"
                  className="landing-nav-close"
                  onClick={() => setMenuOpen(false)}
                  aria-label="Close menu"
                >
                  ✕
                </button>
              </div>
              <nav className="landing-nav-links" aria-label="Landing navigation">
                {LANDING_NAV.map((item, idx) => (
                  <motion.button
                    key={item.id}
                    type="button"
                    variants={drawerLinkVariants}
                    className="landing-nav-row"
                    onClick={() => scrollToSection(item.id)}
                  >
                    <span className="font-mono landing-nav-idx">0{idx + 1}</span>
                    <span className="landing-nav-label">{item.label}</span>
                    <span className="landing-nav-meta">{item.meta}</span>
                  </motion.button>
                ))}
              </nav>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <section id="stage-hero" className="auth-container">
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
            Clear notes. Calm weeks. Zero missed deadlines.
          </h2>
          <p className="auth-hero-lead">
            A distraction-free academic workspace built to replace scattered tabs, messy folders, and forgotten exam dates.
          </p>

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
                  zIndex: idx === 1 ? 4 : 4 - Math.abs(idx - 1),
                }}
                animate={{
                  rotate: deckSpread ? card.rotate * 1.75 : card.rotate,
                  x: deckSpread ? card.x * 2.2 : card.x,
                  y: deckSpread ? card.y - 8 : card.y,
                }}
                transition={{ type: 'spring', stiffness: 250, damping: 22 }}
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
          id="auth-form-card"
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
      </section>

      <section id="stage-story" className="landing-empathy-band">
        <span className="font-mono landing-section-tag">WHY EASEACAD</span>
        <ScrollGradientText
          className="auth-story-quote"
          text="You should not spend Sunday night rebuilding complex templates when you just need your lecture notes, lab deadlines, and exam dates in one calm view."
        />
      </section>

      <section id="stage-zoom" ref={zoomStageRef} className="landing-sticky-zoom-stage">
        <div className="landing-sticky-viewport">
          <div className="landing-zoom-header">
            <span className="font-mono landing-section-tag">INSIDE THE WORKSPACE</span>
            <h3>Designed to keep focus without visual noise</h3>
          </div>

          <motion.div
            className="auth-zoom-mockup"
            style={{ scale: mockupScale, borderRadius: mockupRadius, y: mockupY }}
          >
            <div className="mockup-bar">
              <button
                type="button"
                className={`mockup-pill ${previewTab === 'radar' ? 'active' : ''}`}
                onClick={() => setPreviewTab('radar')}
              >
                7-Day Radar
              </button>
              <button
                type="button"
                className={`mockup-pill ${previewTab === 'notes' ? 'active' : ''}`}
                onClick={() => setPreviewTab('notes')}
              >
                Pinned Notes
              </button>
              <button
                type="button"
                className={`mockup-pill ${previewTab === 'focus' ? 'active' : ''}`}
                onClick={() => setPreviewTab('focus')}
              >
                Focus Timer
              </button>
            </div>

            {previewTab === 'radar' && (
              <div className="mockup-grid">
                <div className="mockup-tile" style={{ backgroundColor: 'var(--pastel-blue)' }}>
                  <strong>Linear Algebra</strong>
                  <span>Problem Set 4 · Due Tomorrow</span>
                </div>
                <div className="mockup-tile" style={{ backgroundColor: 'var(--pastel-amber)' }}>
                  <strong>Algorithms</strong>
                  <span>DP Lab Submission · In 3 days</span>
                </div>
                <div className="mockup-tile" style={{ backgroundColor: 'var(--pastel-lavender)' }}>
                  <strong>Quantum Physics</strong>
                  <span>Mid-Semester Exam · Hall 3B</span>
                </div>
              </div>
            )}

            {previewTab === 'notes' && (
              <div className="mockup-grid">
                <div className="mockup-tile" style={{ backgroundColor: 'var(--pastel-lavender)' }}>
                  <strong>Diagonalization</strong>
                  <span>det(A - λI) = 0 · Eigenvalues summary</span>
                </div>
                <div className="mockup-tile" style={{ backgroundColor: 'var(--pastel-sage)' }}>
                  <strong>Graph Paths</strong>
                  <span>Dijkstra vs Bellman-Ford trade-offs</span>
                </div>
                <div className="mockup-tile" style={{ backgroundColor: 'var(--pastel-pink)' }}>
                  <strong>Lab Formulas</strong>
                  <span>Pinned reference links & PDF exports</span>
                </div>
              </div>
            )}

            {previewTab === 'focus' && (
              <div className="mockup-grid">
                <div className="mockup-tile" style={{ backgroundColor: 'var(--pastel-sage)' }}>
                  <strong className="font-mono">25:00</strong>
                  <span>Deep Work Cycle · Active</span>
                </div>
                <div className="mockup-tile" style={{ backgroundColor: 'var(--pastel-amber)' }}>
                  <strong className="font-mono">05:00</strong>
                  <span>Rest Break · Automatic switch</span>
                </div>
                <div className="mockup-tile" style={{ backgroundColor: 'var(--pastel-blue)' }}>
                  <strong className="font-mono">⌘K</strong>
                  <span>Instant jump to any course</span>
                </div>
              </div>
            )}
          </motion.div>
        </div>
      </section>

      <section className="landing-bento-band">
        <div className="landing-zoom-header">
          <span className="font-mono landing-section-tag">CORE WORKFLOW</span>
          <h3>Everything maps cleanly to how a semester runs</h3>
        </div>
        <div className="landing-bento-grid">
          <motion.div
            className="landing-bento-card"
            style={{ backgroundColor: 'var(--pastel-lavender)' }}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
          >
            <span className="font-mono bento-step">01</span>
            <h4>Structured Lecture Notes</h4>
            <p>Preserve indentation, formulas, code snippets, tags, and reference favicons cleanly inside every course.</p>
          </motion.div>
          <motion.div
            className="landing-bento-card"
            style={{ backgroundColor: 'var(--pastel-pink)' }}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ delay: 0.06 }}
          >
            <span className="font-mono bento-step">02</span>
            <h4>Rapid Assignment Capture</h4>
            <p>Queue assignments in seconds with Shift+Enter batch entry and track overdue items across all courses.</p>
          </motion.div>
          <motion.div
            className="landing-bento-card"
            style={{ backgroundColor: 'var(--pastel-amber)' }}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ delay: 0.12 }}
          >
            <span className="font-mono bento-step">03</span>
            <h4>Monthly Exam & Viva Radar</h4>
            <p>Spot mid-sems, practicals, and submission dates ahead of time on a unified calendar and weekly strip.</p>
          </motion.div>
          <motion.div
            className="landing-bento-card"
            style={{ backgroundColor: 'var(--pastel-sage)' }}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ delay: 0.18 }}
          >
            <span className="font-mono bento-step">04</span>
            <h4>Built-In Study Cadence</h4>
            <p>Run 25/5 Pomodoro focus cycles right beside your courses without opening extra timer tabs.</p>
          </motion.div>
        </div>
      </section>

      <section id="stage-stories" className="landing-stories-band">
        <div className="landing-zoom-header">
          <span className="font-mono landing-section-tag">STUDENT SCENARIOS</span>
          <h3>How students structure a week with EaseAcad</h3>
        </div>
        <div className="landing-stories-grid">
          <article className="story-card">
            <span className="font-mono story-track" style={{ color: '#3985c6' }}>COMPUTER SCIENCE TRACK</span>
            <p className="story-quote">
              "Keeping lecture notes, lab assignment due dates, and reference links inside a single course workspace replaced three scattered apps before mid-sems."
            </p>
            <div className="story-footer">Undergraduate Workflow · Courses & Notes</div>
          </article>
          <article className="story-card">
            <span className="font-mono story-track" style={{ color: '#8054b8' }}>EXAM PREP ROUTINE</span>
            <p className="story-quote">
              "Having the 7-day exam radar right beside weekly tasks meant practical vivas and quiz dates stopped catching me off guard on Sunday night."
            </p>
            <div className="story-footer">Semester Planning · Calendar & Dates</div>
          </article>
          <article className="story-card">
            <span className="font-mono story-track" style={{ color: '#4d9b62' }}>DAILY DEEP WORK</span>
            <p className="story-quote">
              "Batch-entering weekly lab tasks with Shift+Enter and starting a 25-minute timer directly from the sidebar takes under 15 seconds."
            </p>
            <div className="story-footer">Study Sessions · Tasks & Focus Timer</div>
          </article>
        </div>
      </section>

      <footer className="landing-footer">
        <div className="landing-footer-inner">
          <div className="landing-brand">
            <div className="auth-logo">EA</div>
            <span className="landing-brand-name">EaseAcad</span>
          </div>
          <span className="landing-copyright">© {new Date().getFullYear()} EaseAcad · Academic Workspace</span>
          <button
            type="button"
            className="landing-signin-pill"
            onClick={() => scrollToSection('stage-hero')}
          >
            Back to Top
          </button>
        </div>
      </footer>
    </div>
  );
}

export default LoginPage;
