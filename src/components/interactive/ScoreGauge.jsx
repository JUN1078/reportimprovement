import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

export default function ScoreGauge({ value, max = 100, label, sublabel, color = '#435f9c', size = 160, delay = 0 }) {
  const [animatedValue, setAnimatedValue] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => setAnimatedValue(value || 0), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  const radius = (size - 20) / 2;
  const circumference = 2 * Math.PI * radius;
  const progress = (animatedValue / max) * circumference;
  const rotation = -90;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5, delay: delay / 1000 }}
      className="flex flex-col items-center"
    >
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          {/* Background circle */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="var(--surface-3)"
            strokeWidth="8"
            opacity="0.5"
          />
          {/* Animated progress */}
          <motion.circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: circumference - progress }}
            transition={{ duration: 1.2, delay: delay / 1000, ease: 'easeOut' }}
            transform={`rotate(${rotation} ${size / 2} ${size / 2})`}
          />
        </svg>
        {/* Center value */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <motion.span
            className="text-3xl font-extrabold"
            style={{ color }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: delay / 1000 + 0.5 }}
          >
            {Math.round(animatedValue)}
          </motion.span>
          {sublabel && (
            <span className="text-[10px] text-[var(--muted)] font-medium mt-0.5">{sublabel}</span>
          )}
        </div>
      </div>
      {label && (
        <span className="text-sm font-semibold text-[var(--text-primary)] mt-2">{label}</span>
      )}
    </motion.div>
  );
}
