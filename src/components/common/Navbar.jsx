import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { searchAll } from '../../api/search';
import { getSubjects } from '../../api/subjects';
import ChangePasswordModal from './ChangePasswordModal';
import ChangeNameModal from './ChangeNameModal';
import Icon from './Icon';
import '../../styles/layout.css';
import './Navbar.css';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', meta: 'Overview & agenda' },
  { to: '/subjects', label: 'Courses', meta: 'Notes, tasks & dates' },
  { to: '/tasks', label: 'All Tasks', meta: 'Cross-course tracker' },
  { to: '/profile', label: 'Profile', meta: 'Account & theme' },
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
    transition: {
      duration: 0.24,
      ease: [0.4, 0, 1, 1],
    },
  },
};

const drawerLinkVariants = {
  hidden: { opacity: 0, y: -14 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.28, ease: [0.22, 1, 0.36, 1] },
  },
};

function Navbar({ onMenuClick }) {
  const [showDropdown, setShowDropdown] = useState(false);
  const [showTopNav, setShowTopNav] = useState(false);
  const [showChangePassword, setShowChangePassword] = useState(false);
  const [showChangeName, setShowChangeName] = useState(false);

  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState(null);
  const [isSearching, setIsSearching] = useState(false);
  const [subjectColors, setSubjectColors] = useState({});
  const searchInputRef = useRef(null);
  const profileRef = useRef(null);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
        searchInputRef.current?.select();
      } else if (e.key === 'Escape') {
        if (showTopNav) {
          setShowTopNav(false);
        }
        if (showDropdown) {
          setShowDropdown(false);
        }
        if (document.activeElement === searchInputRef.current || searchQuery) {
          searchInputRef.current?.blur();
          setSearchQuery('');
          setSearchResults(null);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [searchQuery, showDropdown, showTopNav]);

  useEffect(() => {
    setShowTopNav(false);
  }, [pathname]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    let active = true;
    getSubjects()
      .then((subjects) => {
        if (active) {
          setSubjectColors(Object.fromEntries(subjects.map((subject) => [subject.id, subject.color])));
        }
      })
      .catch((err) => {
        console.error(err);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (searchQuery.trim() === '') {
      setSearchResults(null);
      setIsSearching(false);
      return;
    }

    setIsSearching(true);

    const timer = setTimeout(async () => {
      try {
        const data = await searchAll(searchQuery.trim());
        setSearchResults(data);
      } catch (err) {
        console.error(err);
        setSearchResults(null);
      } finally {
        setIsSearching(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  const handleResultClick = (subjectId) => {
    setSearchQuery('');
    setSearchResults(null);
    navigate(`/subjects/${subjectId}`);
  };

  const getSubjectColor = (subjectId, color) =>
    color || subjectColors[subjectId] || 'var(--color-text-main)';

  const handleLogout = () => {
    setShowDropdown(false);
    logout();
    navigate('/login');
  };

  const hasResults =
    searchResults &&
    (searchResults.subjects.length > 0 ||
      searchResults.notes.length > 0 ||
      searchResults.tasks.length > 0 ||
      searchResults.dates.length > 0);

  return (
    <nav className="navbar">
      <div className="navbar-brand-section">
        <button className="hamburger-btn" type="button" onClick={onMenuClick} aria-label="Open sidebar">
          <Icon name="menu" />
        </button>
        <Link to="/" className="navbar-brand-link">
          <div className="navbar-logo-badge">
            <span>EA</span>
          </div>
          <span className="navbar-title">EaseAcad</span>
        </Link>
        <button
          type="button"
          className={`navbar-menu-pill ${showTopNav ? 'is-open' : ''}`}
          onClick={() => setShowTopNav((prev) => !prev)}
          aria-expanded={showTopNav}
        >
          <span>{showTopNav ? 'Close' : 'Menu'}</span>
        </button>
      </div>

      <div className="navbar-search-wrapper">
        <Icon className="navbar-search-icon" name="search" size={16} />
        <input
          ref={searchInputRef}
          type="text"
          className="navbar-search-input"
          placeholder="Search courses, notes, assignments..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
        <kbd className="navbar-search-kbd" onClick={() => searchInputRef.current?.focus()}>⌘K</kbd>

        {searchQuery.trim() !== '' && (
          <div className="navbar-search-dropdown">
            {isSearching ? (
              <p className="navbar-search-empty">Searching...</p>
            ) : !hasResults ? (
              <p className="navbar-search-empty">No results found.</p>
            ) : (
              <>
                {searchResults.subjects.length > 0 && (
                  <div className="navbar-search-group">
                    <h4>Courses</h4>
                    {searchResults.subjects.map((s) => (
                      <div key={s.id} className="navbar-search-item" onClick={() => handleResultClick(s.id)}>
                        <span className="navbar-search-subject-name" style={{ color: getSubjectColor(s.id, s.color) }}>
                          {s.name}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                {searchResults.notes.length > 0 && (
                  <div className="navbar-search-group">
                    <h4>Notes</h4>
                    {searchResults.notes.map((n) => (
                      <div key={n.id} className="navbar-search-item" onClick={() => handleResultClick(n.subject_id)}>
                        {n.title} <span className="navbar-search-context">in <span className="navbar-search-subject-name" style={{ color: getSubjectColor(n.subject_id, n.subject_color) }}>{n.subject_name}</span></span>
                      </div>
                    ))}
                  </div>
                )}

                {searchResults.tasks.length > 0 && (
                  <div className="navbar-search-group">
                    <h4>Tasks</h4>
                    {searchResults.tasks.map((t) => (
                      <div key={t.id} className="navbar-search-item" onClick={() => handleResultClick(t.subject_id)}>
                        {t.title} <span className="navbar-search-context">in <span className="navbar-search-subject-name" style={{ color: getSubjectColor(t.subject_id, t.subject_color) }}>{t.subject_name}</span></span>
                      </div>
                    ))}
                  </div>
                )}

                {searchResults.dates.length > 0 && (
                  <div className="navbar-search-group">
                    <h4>Important Dates</h4>
                    {searchResults.dates.map((d) => (
                      <div key={d.id} className="navbar-search-item" onClick={() => handleResultClick(d.subject_id)}>
                        {d.title} <span className="navbar-search-context">in <span className="navbar-search-subject-name" style={{ color: getSubjectColor(d.subject_id, d.subject_color) }}>{d.subject_name}</span></span>
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </div>

      <div className="navbar-profile-area">
        <div className="navbar-profile-wrapper" ref={profileRef}>
          <button
            className="navbar-profile"
            type="button"
            aria-haspopup="menu"
            aria-expanded={showDropdown}
            aria-label={user?.name ? `Profile menu for ${user.name}` : 'Profile menu'}
            onClick={() => setShowDropdown(!showDropdown)}
          >
            <span className="navbar-avatar">
              {user?.name ? user.name[0].toUpperCase() : 'U'}
            </span>
            <span className="navbar-username">{user?.name}</span>
            <span className="navbar-chevron">▾</span>
          </button>
          {showDropdown && (
            <div className="navbar-dropdown" role="menu">
              <button
                type="button"
                className="navbar-dropdown-item"
                role="menuitem"
                onClick={() => { setShowDropdown(false); navigate('/profile'); }}
              >
                Profile & Settings
              </button>
              <button
                type="button"
                className="navbar-dropdown-item"
                role="menuitem"
                onClick={() => { setShowChangeName(true); setShowDropdown(false); }}
              >
                Change Name
              </button>
              <button
                type="button"
                className="navbar-dropdown-item"
                role="menuitem"
                onClick={() => { setShowChangePassword(true); setShowDropdown(false); }}
              >
                Change Password
              </button>
              <button
                type="button"
                className="navbar-dropdown-item dropdown-logout"
                role="menuitem"
                onClick={handleLogout}
              >
                Log out
              </button>
            </div>
          )}
        </div>
      </div>

      {showChangePassword && (
        <ChangePasswordModal onClose={() => setShowChangePassword(false)} />
      )}
      {showChangeName && (
        <ChangeNameModal onClose={() => setShowChangeName(false)} />
      )}

      <AnimatePresence>
        {showTopNav && (
          <motion.div
            className="topnav-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={() => setShowTopNav(false)}
          >
            <motion.div
              className="topnav-sheet"
              variants={drawerContainerVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="topnav-sheet-header">
                <span className="topnav-sheet-brand font-mono">EA // WORKSPACE</span>
                <button
                  type="button"
                  className="topnav-close-btn"
                  onClick={() => setShowTopNav(false)}
                  aria-label="Close navigation"
                >
                  ✕
                </button>
              </div>
              <nav className="topnav-links" aria-label="Primary navigation">
                {NAV_ITEMS.map((item, idx) => (
                  <motion.button
                    key={item.to}
                    type="button"
                    variants={drawerLinkVariants}
                    className={`topnav-link-row ${pathname === item.to ? 'active' : ''}`}
                    onClick={() => {
                      setShowTopNav(false);
                      navigate(item.to);
                    }}
                  >
                    <span className="topnav-link-index font-mono">0{idx + 1}</span>
                    <span className="topnav-link-label">{item.label}</span>
                    <span className="topnav-link-meta">{item.meta}</span>
                  </motion.button>
                ))}
              </nav>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}

export default Navbar;
