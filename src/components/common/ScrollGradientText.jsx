import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import './ScrollGradientText.css';

function GradientWord({ word, range, progress }) {
  const fillProgress = useTransform(progress, range, ['0% 100%', '100% 100%']);
  const opacity = useTransform(progress, range, [0.38, 1]);

  return (
    <motion.span
      className="scroll-gradient-word"
      style={{
        backgroundSize: fillProgress,
        opacity,
      }}
    >
      {word}{' '}
    </motion.span>
  );
}

function ScrollGradientText({ text, className = '' }) {
  const containerRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start 0.88', 'end 0.45'],
  });

  const words = text.split(' ');

  return (
    <p ref={containerRef} className={`scroll-gradient-text ${className}`}>
      {words.map((word, index) => {
        const start = index / words.length;
        const end = (index + 1) / words.length;
        return (
          <GradientWord
            key={`${word}-${index}`}
            word={word}
            range={[start, end]}
            progress={scrollYProgress}
          />
        );
      })}
    </p>
  );
}

export default ScrollGradientText;
