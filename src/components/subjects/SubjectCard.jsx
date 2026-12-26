import { useNavigate } from 'react-router-dom';
import Icon from '../common/Icon';
import './SubjectCard.css';

function SubjectCard({ subject, progress, onDelete }) {
  const navigate = useNavigate();

  const handleDelete = (e) => {
    e.stopPropagation();
    if (window.confirm(`Delete "${subject.name}"? This cannot be undone.`)) {
      onDelete(subject.id);
    }
  };

  const subjectColor = subject.color || 'var(--color-ui-accent-primary)';
  const total = progress?.total || 0;
  const completed = progress?.completed || 0;
  const percent = total > 0 ? Math.round((completed / total) * 100) : 0;

  return (
    <div
      className="subject-card"
      style={{ '--subject-color': subjectColor }}
      onClick={() => navigate(`/subjects/${subject.id}`)}
      role="button"
      tabIndex={0}
    >
      <div className="subject-card-stripe" style={{ backgroundColor: subjectColor }} />
      <div
        className="subject-card-content"
        style={{
          background: `linear-gradient(180deg, ${subjectColor}0c 0%, transparent 45%)`,
        }}
      >
        <div className="subject-card-header">
          <div className="subject-card-title-row">
            <span className="subject-card-dot" style={{ backgroundColor: subjectColor }} />
            <h3 className="subject-card-name">{subject.name}</h3>
          </div>
          <button
            className="subject-card-delete"
            onClick={handleDelete}
            aria-label={`Delete ${subject.name}`}
            title="Delete course"
          >
            <Icon name="trash" size={14} />
          </button>
        </div>

        <div className="subject-card-progress">
          <div className="subject-progress-meta">
            <span>{total === 0 ? 'No tasks yet' : `${completed} of ${total} tasks done`}</span>
            {total > 0 && <span className="font-mono">{percent}%</span>}
          </div>
          <div className="subject-progress-track">
            <div
              className="subject-progress-fill"
              style={{ width: `${percent}%`, backgroundColor: subjectColor }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export default SubjectCard;
