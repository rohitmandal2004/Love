import { motion } from 'framer-motion';
import { useMemo } from 'react';
import { usePrefersReducedMotion } from '../hooks/useReducedMotion';

interface RosePetalsProps {
  intensity?: 'subtle' | 'romantic';
}

interface PetalSpec {
  id: number;
  leftPercent: number;
  size: number;
  duration: number;
  delay: number;
  swayX: number;
  rotateStart: number;
  rotateEnd: number;
  opacity: number;
  color: string;
}

const PETAL_COLORS = [
  '#C98A8B',
  '#B66D70',
  '#D9A5A6',
  '#8C3B4A',
  '#DEC2BC',
];

export function RosePetals({ intensity = 'subtle' }: RosePetalsProps) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const count = intensity === 'romantic' ? 16 : 10;

  const petals = useMemo<PetalSpec[]>(() => {
    return Array.from({ length: count }, (_, i) => {
      // Deterministic pseudo-random distribution for smooth, consistent visuals
      const seed = (i * 37 + 13) % 100;
      return {
        id: i,
        leftPercent: (i * 11 + (seed % 9)) % 96 + 2,
        size: 12 + (seed % 11),
        duration: 13 + (seed % 9),
        delay: -(seed % 14),
        swayX: (i % 2 === 0 ? 1 : -1) * (24 + (seed % 32)),
        rotateStart: (seed * 3) % 360,
        rotateEnd: ((seed * 3) % 360) + (i % 2 === 0 ? 220 : -220),
        opacity: 0.28 + ((seed % 25) / 100),
        color: PETAL_COLORS[i % PETAL_COLORS.length],
      };
    });
  }, [count]);

  if (prefersReducedMotion) {
    return null;
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-10 overflow-hidden"
    >
      {petals.map((petal) => (
        <motion.div
          key={petal.id}
          initial={{
            y: '-10vh',
            x: 0,
            rotate: petal.rotateStart,
            opacity: 0,
          }}
          animate={{
            y: '112vh',
            x: [0, petal.swayX, -petal.swayX * 0.65, petal.swayX * 0.45, 0],
            rotate: [petal.rotateStart, (petal.rotateStart + petal.rotateEnd) / 2, petal.rotateEnd],
            opacity: [0, petal.opacity, petal.opacity * 0.95, 0],
          }}
          transition={{
            duration: petal.duration,
            delay: petal.delay,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          style={{
            position: 'absolute',
            left: `${petal.leftPercent}%`,
            width: petal.size,
            height: petal.size * 1.25,
            filter: petal.id % 3 === 0 ? 'blur(0.6px)' : undefined,
            willChange: 'transform, opacity',
          }}
        >
          <svg
            viewBox="0 0 24 30"
            fill="none"
            className="h-full w-full drop-shadow-[0_2px_4px_rgba(78,19,32,0.12)]"
          >
            <path
              d="M12 1C17.5 4.5 22 10.5 21 18.2C20.2 24.4 15.8 28.5 12 29C8.2 28.5 3.8 24.4 3 18.2C2 10.5 6.5 4.5 12 1Z"
              fill={petal.color}
            />
            <path
              d="M12 4C14.8 9 15.5 15 13 24"
              stroke="rgba(255,250,245,0.28)"
              strokeWidth="0.9"
              strokeLinecap="round"
            />
          </svg>
        </motion.div>
      ))}
    </div>
  );
}
