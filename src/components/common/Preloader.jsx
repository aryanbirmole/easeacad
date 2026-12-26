import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import './Preloader.css';

function Preloader({ onComplete }) {
  const [visible, setVisible] = useState(() => {
    if (typeof window === 'undefined') return false;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return false;
    return !sessionStorage.getItem('ea_preloaded');
  });

  useEffect(() => {
    if (!visible) {
      onComplete?.();
      return undefined;
    }

    const timer = setTimeout(() => {
      sessionStorage.setItem('ea_preloaded', '1');
      setVisible(false);
      onComplete?.();
    }, 1350);

    return () => clearTimeout(timer);
  }, [visible, onComplete]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="ea-preloader"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, y: -18 }}
          transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
          aria-hidden="true"
        >
          <div className="ea-preloader-lockup">
            <motion.div
              className="ea-preloader-mark"
              initial={{ scale: 0.72, opacity: 0, x: 26 }}
              animate={{
                scale: [0.72, 1, 1],
                opacity: [0, 1, 1],
                x: [26, 26, 0],
              }}
              transition={{
                duration: 0.8,
                times: [0, 0.45, 1],
                ease: [0.22, 1, 0.36, 1],
              }}
            >
              EA
            </motion.div>

            <motion.div
              className="ea-preloader-wordmark"
              initial={{ maxWidth: 0, opacity: 0, x: -8 }}
              animate={{ maxWidth: 160, opacity: 1, x: 0 }}
              transition={{
                delay: 0.38,
                duration: 0.55,
                ease: [0.22, 1, 0.36, 1],
              }}
            >
              <span>EaseAcad</span>
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default Preloader;
