import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import './AcronymCollapse.css';

function AcronymCollapse({ words = ['Ease', 'Academic'], autoCollapse = true, className = '' }) {
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    if (!autoCollapse) return undefined;
    const timer = setTimeout(() => setCollapsed(true), 1200);
    return () => clearTimeout(timer);
  }, [autoCollapse]);

  return (
    <span
      className={`acronym-collapse ${collapsed ? 'is-collapsed' : ''} ${className}`}
      onMouseEnter={() => setCollapsed((prev) => !prev)}
      title={words.join(' ')}
    >
      {words.map((word, idx) => {
        const first = word.slice(0, 1);
        const rest = word.slice(1);
        return (
          <span key={word + idx} className="acronym-word">
            <motion.span layout className="acronym-initial">
              {first}
            </motion.span>
            <motion.span
              className="acronym-rest"
              initial={false}
              animate={{
                opacity: collapsed ? 0 : 1,
                maxWidth: collapsed ? 0 : 160,
                marginRight: collapsed ? 0 : 6,
              }}
              transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
            >
              {rest}
            </motion.span>
          </span>
        );
      })}
    </span>
  );
}

export default AcronymCollapse;
