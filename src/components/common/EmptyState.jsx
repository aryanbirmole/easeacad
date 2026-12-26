import './EmptyState.css';

const ILLUSTRATIONS = {
  courses: (
    <svg width="36" height="36" viewBox="0 0 36 36" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="6" y="7" width="24" height="22" rx="4" />
      <path d="M12 7v22" />
      <path d="M17 13h8" />
      <path d="M17 18h6" />
    </svg>
  ),
  notes: (
    <svg width="36" height="36" viewBox="0 0 36 36" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M9 6h14l5 5v19a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2Z" />
      <path d="M23 6v5h5" />
      <path d="M12 17h12" />
      <path d="M12 22h8" />
    </svg>
  ),
  tasks: (
    <svg width="36" height="36" viewBox="0 0 36 36" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="7" y="7" width="22" height="22" rx="4" />
      <path d="m13 18 3.5 3.5L24 14" />
    </svg>
  ),
  dates: (
    <svg width="36" height="36" viewBox="0 0 36 36" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="6" y="8" width="24" height="21" rx="4" />
      <path d="M12 5v5" />
      <path d="M24 5v5" />
      <path d="M6 15h24" />
      <circle cx="18" cy="22" r="1.5" fill="currentColor" />
    </svg>
  ),
};

function EmptyState({ variant = 'notes', title, description }) {
  return (
    <div className="ea-empty-state">
      <div className="ea-empty-icon">
        {ILLUSTRATIONS[variant] || ILLUSTRATIONS.notes}
      </div>
      <strong className="ea-empty-title">{title}</strong>
      {description && <p className="ea-empty-desc">{description}</p>}
    </div>
  );
}

export default EmptyState;
