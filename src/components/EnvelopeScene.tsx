import { AnimatePresence, motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { useEffect, useState } from 'react';
import { letterConfig } from '../config/letterConfig';
import { usePrefersReducedMotion } from '../hooks/useReducedMotion';
import { soundEngine } from '../utils/soundEngine';

type OpeningStage =
  | 'idle'
  | 'seal-breaking'
  | 'flap-opening'
  | 'letter-sliding'
  | 'expanding';

interface EnvelopeSceneProps {
  onOpened: () => void;
  onFirstInteraction: () => void;
}

export function EnvelopeScene({ onOpened, onFirstInteraction }: EnvelopeSceneProps) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const [stage, setStage] = useState<OpeningStage>('idle');

  // Subtle parallax tilt on desktop mouse movement
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const smoothX = useSpring(mouseX, { stiffness: 120, damping: 20 });
  const smoothY = useSpring(mouseY, { stiffness: 120, damping: 20 });

  const tiltX = useTransform(smoothY, [-0.5, 0.5], [5, -5]);
  const tiltY = useTransform(smoothX, [-0.5, 0.5], [-6, 6]);

  useEffect(() => {
    if (prefersReducedMotion || stage !== 'idle') return;
    const handleMouseMove = (e: MouseEvent) => {
      mouseX.set(e.clientX / window.innerWidth - 0.5);
      mouseY.set(e.clientY / window.innerHeight - 0.5);
    };
    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [mouseX, mouseY, prefersReducedMotion, stage]);

  const handleOpen = () => {
    if (stage !== 'idle') return;
    onFirstInteraction();
    soundEngine.playWaxBreak();

    if (prefersReducedMotion) {
      setStage('expanding');
      window.setTimeout(onOpened, 320);
      return;
    }

    setStage('seal-breaking');

    window.setTimeout(() => {
      setStage('flap-opening');
    }, 520);

    window.setTimeout(() => {
      soundEngine.playPaperSlide();
      setStage('letter-sliding');
    }, 1300);

    window.setTimeout(() => {
      setStage('expanding');
    }, 2250);

    window.setTimeout(() => {
      onOpened();
    }, 2850);
  };

  const isOpening = stage !== 'idle';
  const isFlapOpen =
    stage === 'flap-opening' || stage === 'letter-sliding' || stage === 'expanding';
  const isLetterSliding = stage === 'letter-sliding' || stage === 'expanding';
  const isExpanding = stage === 'expanding';

  return (
    <section
      aria-label="Welcome and envelope opening"
      className="relative flex min-h-dvh w-full flex-col items-center justify-center px-5 py-14 sm:px-8"
    >
      {/* Welcome Headline */}
      <motion.header
        initial={{ opacity: 0, y: 18 }}
        animate={{
          opacity: isOpening ? 0 : 1,
          y: isOpening ? -14 : 0,
        }}
        transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
        className="mb-10 max-w-xl text-center sm:mb-12"
      >
        <p className="font-serif-display text-2xl leading-snug font-medium tracking-wide text-[#3b2820] italic sm:text-4xl">
          {letterConfig.welcome.headline}
        </p>
        <p className="font-body mt-3 text-sm tracking-[0.06em] text-[#7a5d4f] sm:text-base">
          {letterConfig.welcome.subheadline}
        </p>
      </motion.header>

      {/* 3D Envelope Container */}
      <div className="perspective-1200 relative flex flex-col items-center">
        <motion.div
          style={
            prefersReducedMotion || isOpening
              ? undefined
              : { rotateX: tiltX, rotateY: tiltY }
          }
          animate={
            isExpanding
              ? { y: 80, scale: 0.92, opacity: 0 }
              : isLetterSliding
                ? { y: 36 }
                : isOpening
                  ? { y: 10 }
                  : prefersReducedMotion
                    ? { y: 0 }
                    : { y: [0, -8, 0] }
          }
          transition={
            isOpening
              ? { duration: 0.75, ease: [0.22, 1, 0.36, 1] }
              : { duration: 4.4, repeat: Infinity, ease: 'easeInOut' }
          }
          className="preserve-3d relative"
        >
          <button
            type="button"
            id="open-envelope-btn"
            onClick={handleOpen}
            disabled={isOpening}
            aria-label={`Open love letter envelope addressed to ${letterConfig.recipientName}`}
            className="preserve-3d group relative block h-[215px] w-[310px] rounded-md text-left focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-[#6e1e2e] sm:h-[260px] sm:w-[390px]"
          >
            {/* Envelope Back Base */}
            <div className="envelope-paper absolute inset-0 rounded-md border border-[#d6bfa0] shadow-[0_24px_48px_-14px_rgba(59,40,32,0.28),0_10px_20px_-10px_rgba(59,40,32,0.16)]" />

            {/* Decorative Inner Liner (visible when flap opens) */}
            <div
              className="absolute inset-[6px] rounded-sm opacity-90"
              style={{
                background:
                  'radial-gradient(circle at 50% 35%, #8f3445 0%, #681c2b 100%)',
                boxShadow: 'inset 0 4px 14px rgba(34, 8, 14, 0.35)',
              }}
            >
              <div
                className="h-full w-full opacity-20"
                style={{
                  backgroundImage:
                    'radial-gradient(#f8ead8 0.8px, transparent 0.8px)',
                  backgroundSize: '14px 14px',
                }}
              />
            </div>

            {/* Folded Letter Inside Envelope */}
            <motion.div
              initial={{ y: 0, scale: 0.96 }}
              animate={
                isExpanding
                  ? { y: -195, scale: 1.08, opacity: 0 }
                  : isLetterSliding
                    ? { y: -145, scale: 1.01, opacity: 1 }
                    : isFlapOpen
                      ? { y: -16, scale: 0.98, opacity: 1 }
                      : { y: 0, scale: 0.96, opacity: 1 }
              }
              transition={{
                duration: isExpanding ? 0.55 : 0.95,
                ease: [0.22, 1, 0.36, 1],
              }}
              style={{
                zIndex: isLetterSliding ? 25 : 8,
              }}
              className="stationery-paper absolute inset-x-4 top-3 bottom-3 flex flex-col justify-between rounded-[4px] border border-[#dfccb0] p-5 shadow-[0_8px_24px_rgba(59,40,32,0.18)] sm:inset-x-5 sm:p-6"
            >
              <div>
                <div className="mb-2 flex items-center justify-between border-b border-[#c7a46c]/30 pb-1.5">
                  <span className="font-serif-display text-[11px] tracking-[0.18em] text-[#8b7163] uppercase">
                    {letterConfig.letter.dateLabel}
                  </span>
                  <span className="text-xs text-[#911d2f]" aria-hidden="true">
                    ♥
                  </span>
                </div>
                <p className="font-handwritten text-xl text-[#4e1320] sm:text-2xl">
                  {letterConfig.letter.salutation}
                </p>
                <p className="font-handwritten mt-1.5 line-clamp-3 text-base leading-snug text-[#4d372d]/85 sm:text-lg">
                  {letterConfig.letter.paragraphs[0]}
                </p>
              </div>
              <div className="flex justify-end">
                <span className="font-signature text-lg text-[#6e1e2e]/80">
                  {letterConfig.senderName}
                </span>
              </div>
            </motion.div>

            {/* Front Left & Right Envelope Pocket Flaps */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-10 overflow-hidden rounded-md"
            >
              {/* Left triangle */}
              <div
                className="envelope-paper absolute inset-0"
                style={{
                  clipPath: 'polygon(0 0, 52% 54%, 0 100%)',
                  filter: 'brightness(0.98)',
                }}
              />
              {/* Right triangle */}
              <div
                className="envelope-paper absolute inset-0"
                style={{
                  clipPath: 'polygon(100% 0, 48% 54%, 100% 100%)',
                  filter: 'brightness(0.96)',
                }}
              />
              {/* Bottom pocket triangle */}
              <div
                className="envelope-paper absolute inset-0 border-t border-[#d7c0a1]"
                style={{
                  clipPath: 'polygon(0 100%, 50% 45%, 100% 100%)',
                  boxShadow: 'inset 0 6px 16px rgba(59, 40, 32, 0.08)',
                }}
              />
              {/* Subtle crease lines */}
              <svg
                viewBox="0 0 390 260"
                preserveAspectRatio="none"
                className="absolute inset-0 h-full w-full"
              >
                <path
                  d="M0 260 L195 117 L390 260"
                  fill="none"
                  stroke="rgba(165, 134, 102, 0.35)"
                  strokeWidth="1.2"
                />
              </svg>
            </div>

            {/* Recipient Name & Delicate Vintage Stamp on Front Pocket */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-4 z-15 flex flex-col items-center sm:bottom-5"
            >
              <span className="font-signature text-3xl text-[#4e1320] drop-shadow-[0_1px_0_rgba(255,255,255,0.6)] sm:text-4xl">
                {letterConfig.welcome.envelopeLabel}
              </span>
              <span className="mt-0.5 h-px w-24 bg-[#c7a46c]/55" />
            </div>

            {/* Top 3D Envelope Flap */}
            <motion.div
              initial={{ rotateX: 0 }}
              animate={{
                rotateX: isFlapOpen ? 180 : 0,
              }}
              transition={{
                duration: 0.85,
                ease: [0.22, 1, 0.36, 1],
              }}
              style={{
                transformOrigin: 'top center',
                zIndex: isFlapOpen ? 4 : 20,
              }}
              className="preserve-3d pointer-events-none absolute inset-x-0 top-0 h-[58%]"
            >
              {/* Outer Front Flap */}
              <div
                className="backface-hidden envelope-paper absolute inset-0"
                style={{
                  clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
                  filter: 'drop-shadow(0 5px 8px rgba(59, 40, 32, 0.16))',
                }}
              >
                <div
                  className="h-full w-full opacity-30"
                  style={{
                    background:
                      'linear-gradient(to bottom, rgba(255,255,255,0.45), rgba(185,152,115,0.22))',
                  }}
                />
              </div>

              {/* Inner Flap Lining (seen when flipped open) */}
              <div
                className="backface-hidden absolute inset-0"
                style={{
                  transform: 'rotateX(180deg)',
                  clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
                  background:
                    'linear-gradient(to top, #7f2939 0%, #5c1725 100%)',
                }}
              />
            </motion.div>

            {/* Red Wax Seal with Heart */}
            <AnimatePresence>
              {stage === 'idle' || stage === 'seal-breaking' ? (
                <motion.div
                  key="wax-seal"
                  initial={{ scale: 1, opacity: 1 }}
                  animate={
                    stage === 'seal-breaking'
                      ? {
                          scale: [1, 1.14, 0.72],
                          rotate: [0, -8, 12],
                          opacity: [1, 0.9, 0],
                        }
                      : { scale: 1, opacity: 1 }
                  }
                  exit={{ scale: 0.6, opacity: 0 }}
                  transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
                  className="pointer-events-none absolute top-[51%] left-1/2 z-30 -translate-x-1/2 -translate-y-1/2"
                >
                  <div className="relative flex h-14 w-14 items-center justify-center rounded-full shadow-[0_6px_16px_rgba(78,19,32,0.42),inset_0_2px_4px_rgba(255,190,195,0.35)] transition-transform duration-300 group-hover:scale-105 sm:h-16 sm:w-16"
                    style={{
                      background:
                        'radial-gradient(circle at 34% 30%, #b83347 0%, #911d2f 58%, #63101e 100%)',
                    }}
                  >
                    {/* Organic wax rim */}
                    <div className="absolute inset-[4px] rounded-full border border-[#e7a5ae]/30 shadow-[inset_0_2px_6px_rgba(45,6,14,0.5)]" />
                    {/* Embossed Heart */}
                    <svg
                      viewBox="0 0 24 24"
                      className="relative h-6 w-6 fill-[#f5d5d8]/90 drop-shadow-[0_1px_2px_rgba(50,8,16,0.6)] sm:h-7 sm:w-7"
                      aria-hidden="true"
                    >
                      <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                    </svg>
                  </div>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </button>
        </motion.div>

        {/* Soft Dynamic Ground Shadow */}
        <motion.div
          aria-hidden="true"
          animate={
            isExpanding
              ? { opacity: 0, scale: 0.7 }
              : prefersReducedMotion || isOpening
                ? { opacity: 0.28, scale: 1 }
                : { opacity: [0.24, 0.16, 0.24], scale: [1, 0.93, 1] }
          }
          transition={{ duration: 4.4, repeat: Infinity, ease: 'easeInOut' }}
          className="mt-7 h-5 w-56 rounded-full bg-[#3b2820]/25 blur-xl sm:w-72"
        />
      </div>

      {/* Tap Instruction */}
      <motion.p
        initial={{ opacity: 0, y: 10 }}
        animate={{
          opacity: isOpening ? 0 : 1,
          y: isOpening ? 8 : 0,
        }}
        transition={{ duration: 0.6, delay: isOpening ? 0 : 0.35 }}
        className="font-body mt-5 text-center text-sm tracking-wide text-[#7a5d4f] sm:text-base"
      >
        {letterConfig.welcome.tapInstruction}
      </motion.p>
    </section>
  );
}
