import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import './NotFoundPage.css';

function NotFoundPage() {
  return (
    <div className="not-found-container">
      <motion.div
        className="not-found-card"
        initial={{ opacity: 0, y: 20, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      >
        <span className="not-found-code font-mono">404</span>
        <h1 className="not-found-title">Page not found</h1>
        <p className="not-found-text">
          The page you are looking for does not exist or has been moved.
        </p>
        <Link to="/" className="not-found-link">
          Back to EaseAcad
        </Link>
      </motion.div>
    </div>
  );
}

export default NotFoundPage;
