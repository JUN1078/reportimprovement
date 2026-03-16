import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

export default function AnimatedCounter({ value, suffix = '', prefix = '', duration = 1.5, className = '', delay = 0 }) {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    const start = Date.now();
    const startDelay = delay;
    const endVal = value || 0;

    const animate = () => {
      const elapsed = Date.now() - start - startDelay;
      if (elapsed < 0) {
        requestAnimationFrame(animate);
        return;
      }
      const progress = Math.min(elapsed / (duration * 1000), 1);
      // Ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(eased * endVal));
      if (progress < 1) requestAnimationFrame(animate);
    };

    requestAnimationFrame(animate);
  }, [value, duration, delay]);

  return (
    <motion.span
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: delay / 1000 }}
      className={className}
    >
      {prefix}{display}{suffix}
    </motion.span>
  );
}
