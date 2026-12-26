import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { searchAll } from '../../api/search';
import { getSubjects } from '../../api/subjects';
import Icon from './Icon';
import '../../styles/layout.css';
import './Navbar.css';

const ROUTE_LABELS = {
  '/dashboard': 'Overview',
  '/subjects': 'Courses',
  '/tasks': 'All Tasks',
  '/calendar': 'Calendar',
  '/profile': 'Profile',
};

function Navbar({ onMenuClick }) {
  const [showDropdown, setShowDropdown] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);

  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState(null);
  const [isSearching, setIsSearching] = useState(false);
  const [subjectColors, setSubjectColors] = useState({});
  const [subjectNames, setSubjectNames] = useState({});
  const searchInputRef = useRef(null);
  const searchWrapperRef = useRef(null);
  const profileRef = useRef(null);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchFocused(true);
        searchInputRef.current?.focus();
        searchInputRef.current?.select();
      } else if (e.key === 'Escape') {
        if (showDropdown) {
          setShowDropdown(false);
        }
        if (searchFocused || document.activeElement === searchInputRef.current || searchQuery) {
          searchInputRef.current?.blur();
          setSearchFocused(false);
          setSearchQuery('');
          setSearchResults(null);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [searchQuery, showDropdown, searchFocused]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setShowDropdown(false);
      }
      if (searchWrapperRef.current && !searchWrapperRef.current.contains(e.target)) {
        setSearchFocused(false);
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
          setSubjectColors(Object.fromEntries(subjects.map((s) => [s.id, s.color])));
          setSubjectNames(Object.fromEntries(subjects.map((s) => [String(s.id), s.name])));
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
      return undefined;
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
    }, 250);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  const handleResultClick = (path) => {
    setSearchQuery('');
    setSearchResults(null);
    setSearchFocused(false);
    navigate(path);
  };

  const handleToggleThemeCommand = () => {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const nextTheme = isDark ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', nextTheme);
    localStorage.setItem('theme', nextTheme);
    setSearchQuery('');
    setSearchFocused(false);
  };

  const getSubjectColor = (subjectId, color) =>
    color || subjectColors[subjectId] || 'var(--color-text-main)';

  const handleLogout = () => {
    setShowDropdown(false);
    logout();
    navigate('/login');
  };

  const quickCommands = [
    { label: 'Go to Overview', hint: 'Dashboard', action: () => handleResultClick('/dashboard') },
    { label: 'Go to Courses', hint: 'Workspace', action: () => handleResultClick('/subjects') },
    { label: 'Go to All Tasks', hint: 'Assignments', action: () => handleResultClick('/tasks') },
    { label: 'Go to Calendar', hint: 'Schedule', action: () => handleResultClick('/calendar') },
    { label: 'Open Profile & Settings', hint: 'Account', action: () => handleResultClick('/profile') },
    { label: 'Switch Light / Dark Theme', hint: 'Appearance', action: handleToggleThemeCommand },
  ];

  const q = searchQuery.trim().toLowerCase();
  const matchingCommands = q === ''
    ? quickCommands
    : quickCommands.filter((c) => c.label.toLowerCase().includes(q) || c.hint.toLowerCase().includes(q));

  const hasResults =
    searchResults &&
    (searchResults.subjects.length > 0 ||
      searchResults.notes.length > 0 ||
      searchResults.tasks.length > 0 ||
      searchResults.dates.length > 0);

  const subjectIdMatch = pathname.startsWith('/subjects/') ? pathname.split('/')[2] : null;
  const breadcrumbLabel = subjectIdMatch
    ? subjectNames[subjectIdMatch] || 'Course Workspace'
    : ROUTE_LABELS[pathname] || 'Workspace';

  return (
    <nav className="navbar">
      <div className="navbar-brand-section">
        <button className="hamburger-btn" type="button" onClick={onMenuClick} aria-label="Open workspace sidebar">
          <Icon name="menu" />
        </button>
        <Link to="/" className="navbar-brand-link">
          <div className="navbar-logo-badge">
            <span>EA</span>
          </div>
          <span className="navbar-title">EaseAcad</span>
        </Link>
        <span className="navbar-crumb-sep" aria-hidden="true">/</span>
        <span className="navbar-crumb-current">{breadcrumbLabel}</span>
      </div>

      <div className="navbar-search-wrapper" ref={searchWrapperRef}>
        <Icon className="navbar-search-icon" name="search" size={16} />
        <input
          ref={searchInputRef}
          type="text"
          className="navbar-search-input"
          placeholder="Search courses, notes, tasks, or commands..."
          value={searchQuery}
          onFocus={() => setSearchFocused(true)}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
        <kbd className="navbar-search-kbd" onClick={() => searchInputRef.current?.focus()}>⌘K</kbd>

        {(searchFocused || searchQuery.trim() !== '') && (
          <div className="navbar-search-dropdown">
            {matchingCommands.length > 0 && (
              <div className="navbar-search-group">
                <h4>Commands</h4>
                {matchingCommands.map((cmd) => (
                  <div key={cmd.label} className="navbar-search-item navbar-command-row" onClick={cmd.action}>
                    <span>{cmd.label}</span>
                    <span className="navbar-search-context">{cmd.hint}</span>
                  </div>
                ))}
              </div>
            )}

            {searchQuery.trim() !== '' && (
              isSearching ? (
                <p className="navbar-search-empty">Searching...</p>
              ) : !hasResults && matchingCommands.length === 0 ? (
                <p className="navbar-search-empty">No results found.</p>
              ) : hasResults ? (
                <>
                  {searchResults.subjects.length > 0 && (
                    <div className="navbar-search-group">
                      <h4>Courses</h4>
                      {searchResults.subjects.map((s) => (
                        <div key={s.id} className="navbar-search-item" onClick={() => handleResultClick(`/subjects/${s.id}`)}>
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
                        <div key={n.id} className="navbar-search-item" onClick={() => handleResultClick(`/subjects/${n.subject_id}`)}>
                          {n.title} <span className="navbar-search-context">in <span className="navbar-search-subject-name" style={{ color: getSubjectColor(n.subject_id, n.subject_color) }}>{n.subject_name}</span></span>
                        </div>
                      ))}
                    </div>
                  )}

                  {searchResults.tasks.length > 0 && (
                    <div className="navbar-search-group">
                      <h4>Tasks</h4>
                      {searchResults.tasks.map((t) => (
                        <div key={t.id} className="navbar-search-item" onClick={() => handleResultClick(`/subjects/${t.subject_id}`)}>
                          {t.title} <span className="navbar-search-context">in <span className="navbar-search-subject-name" style={{ color: getSubjectColor(t.subject_id, t.subject_color) }}>{t.subject_name}</span></span>
                        </div>
                      ))}
                    </div>
                  )}

                  {searchResults.dates.length > 0 && (
                    <div className="navbar-search-group">
                      <h4>Important Dates</h4>
                      {searchResults.dates.map((d) => (
                        <div key={d.id} className="navbar-search-item" onClick={() => handleResultClick(`/subjects/${d.subject_id}`)}>
                          {d.title} <span className="navbar-search-context">in <span className="navbar-search-subject-name" style={{ color: getSubjectColor(d.subject_id, d.subject_color) }}>{d.subject_name}</span></span>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              ) : null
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
            aria-label={user?.name ? `Account menu for ${user.name}` : 'Account menu'}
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
    </nav>
  );
}

export default Navbar;
