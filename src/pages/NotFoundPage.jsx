import { Link } from 'react-router-dom';
import './NotFoundPage.css';

function NotFoundPage() {
  return (
    <div className="not-found-container">
      <div className="not-found-card">
        <span className="not-found-code font-mono">404</span>
        <h1 className="not-found-title">Page not found</h1>
        <p className="not-found-text">
          The page you are looking for does not exist or has been moved.
        </p>
        <Link to="/" className="not-found-link">
          Back to EaseAcad
        </Link>
      </div>
    </div>
  );
}

export default NotFoundPage;
