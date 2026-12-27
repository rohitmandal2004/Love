import { AnimatePresence, motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import { useEffect, useState } from 'react';
import { letterConfig, type LoveLetterItem } from '../config/letterConfig';
import { usePrefersReducedMotion } from '../hooks/useReducedMotion';
import { soundEngine } from '../utils/soundEngine';

type OpeningStage =
  | 'idle'
  | 'seal-breaking'
  | 'flap-opening'
  | 'letter-sliding'
  | 'expanding';

interface EnvelopeSceneProps {
  letter: LoveLetterItem;
  onOpened: () => void;
  onBackToGallery: () => void;
  onFirstInteraction: () => void;
}

const SEAL_SPARKLES = [
  { x: -34, y: -26, delay: 0.04, size: 5 },
  { x: 32, y: -22, delay: 0.08, size: 6 },
  { x: -24, y: 26, delay: 0.06, size: 4 },
  { x: 28, y: 24, delay: 0.1, size: 5 },
  { x: 0, y: -38, delay: 0.05, size: 4 },
  { x: 40, y: 4, delay: 0.09, size: 4 },
];

export function EnvelopeScene({
  letter,
  onOpened,
  onBackToGallery,
  onFirstInteraction,
}: EnvelopeSceneProps) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const [stage, setStage] = useState<OpeningStage>('idle');

  // Subtle parallax tilt on desktop mouse movement
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const smoothX = useSpring(mouseX, { stiffness: 90, damping: 22 });
  const smoothY = useSpring(mouseY, { stiffness: 90, damping: 22 });

  const tiltX = useTransform(smoothY, [-0.5, 0.5], [5.5, -5.5]);
  const tiltY = useTransform(smoothX, [-0.5, 0.5], [-6.5, 6.5]);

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
    }, 460);

    window.setTimeout(() => {
      soundEngine.playPaperSlide();
      setStage('letter-sliding');
    }, 1150);

    window.setTimeout(() => {
      setStage('expanding');
    }, 2150);

    window.setTimeout(() => {
      onOpened();
    }, 2750);
  };

  const isOpening = stage !== 'idle';
  const isFlapOpen =
    stage === 'flap-opening' || stage === 'letter-sliding' || stage === 'expanding';
  const isLetterSliding = stage === 'letter-sliding' || stage === 'expanding';
  const isExpanding = stage === 'expanding';

  return (
    <section
      aria-label={`Envelope for ${letter.numberLabel}: ${letter.title}`}
      className="relative flex min-h-dvh w-full flex-col items-center justify-center px-5 py-12 sm:px-8"
    >
      {/* Back to all letters */}
      {!isOpening && (
        <button
          type="button"
          onClick={onBackToGallery}
          className="fixed top-4 left-4 z-40 inline-flex items-center gap-1.5 rounded-full border border-[#c7a46c]/35 bg-[#fbf7ef]/85 px-3.5 py-1.5 text-xs font-medium tracking-wide text-[#5a3e33] shadow-[0_8px_24px_rgba(59,40,32,0.08)] backdrop-blur-md transition-colors hover:bg-[#ebd9c1]/60 hover:text-[#6e1e2e] sm:top-6 sm:left-6"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>All Letters</span>
        </button>
      )}

      {/* Welcome / Letter Header */}
      <motion.header
        initial={{ opacity: 0, y: 18 }}
        animate={{
          opacity: isOpening ? 0 : 1,
          y: isOpening ? -16 : 0,
        }}
        transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
        className="mb-9 max-w-xl text-center sm:mb-12"
      >
        <p className="font-serif-display text-xs tracking-[0.24em] text-[#8b7163] uppercase">
          {letter.numberLabel} {letter.emoji}
        </p>
        <h1 className="font-bengali mt-2 text-2xl font-semibold tracking-wide text-[#4e1320] sm:text-4xl">
          {letter.title}
        </h1>
        <p className="font-bengali mt-2 text-sm text-[#7a5d4f] sm:text-base">
          {letter.moodSubtitle}
        </p>
      </motion.header>

      {/* 3D Envelope Container */}
      <div className="perspective-1200 relative flex flex-col items-center">
        {/* Soft Warm Halo Behind Envelope */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-10 rounded-full bg-[radial-gradient(circle,rgba(255,244,225,0.75)_0%,rgba(226,185,186,0.18)_48%,transparent_72%)] blur-xl"
        />

        <motion.div
          style={
            prefersReducedMotion || isOpening
              ? undefined
              : { rotateX: tiltX, rotateY: tiltY }
          }
          animate={
            isExpanding
              ? { y: 84, scale: 0.92, opacity: 0 }
              : isLetterSliding
                ? { y: 42 }
                : isOpening
                  ? { y: 12 }
                  : prefersReducedMotion
                    ? { y: 0 }
                    : { y: [0, -9, 0] }
          }
          transition={
            isOpening
              ? { type: 'spring', stiffness: 70, damping: 18, mass: 1.05 }
              : { duration: 4.8, repeat: Infinity, ease: 'easeInOut' }
          }
          className="preserve-3d relative"
        >
          <button
            type="button"
            id="open-envelope-btn"
            onClick={handleOpen}
            disabled={isOpening}
            aria-label={`Open love letter envelope addressed to ${letterConfig.recipientName}`}
            className="preserve-3d group relative block h-[215px] w-[310px] rounded-md text-left focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-[#6e1e2e] sm:h-[264px] sm:w-[396px]"
          >
            {/* Envelope Back Base */}
            <div className="envelope-paper absolute inset-0 rounded-md border border-[#d6bfa0] shadow-[0_28px_56px_-16px_rgba(59,40,32,0.3),0_12px_24px_-10px_rgba(59,40,32,0.16)]" />

            {/* Decorative Inner Liner (visible when flap opens) */}
            <div
              className="absolute inset-[6px] rounded-sm opacity-95"
              style={{
                background:
                  'radial-gradient(circle at 50% 35%, #943648 0%, #631928 100%)',
                boxShadow: 'inset 0 6px 18px rgba(34, 8, 14, 0.38)',
              }}
            >
              <div
                className="h-full w-full opacity-22"
                style={{
                  backgroundImage:
                    'radial-gradient(#f9ecdc 0.85px, transparent 0.85px)',
                  backgroundSize: '13px 13px',
                }}
              />
            </div>

            {/* Folded Letter Inside Envelope */}
            <motion.div
              initial={{ y: 0, scale: 0.96 }}
              animate={
                isExpanding
                  ? { y: -205, scale: 1.07, opacity: 0 }
                  : isLetterSliding
                    ? { y: -152, scale: 1.02, opacity: 1 }
                    : isFlapOpen
                      ? { y: -18, scale: 0.98, opacity: 1 }
                      : { y: 0, scale: 0.96, opacity: 1 }
              }
              transition={{
                type: 'spring',
                stiffness: isExpanding ? 85 : 62,
                damping: isExpanding ? 18 : 16,
                mass: 1,
              }}
              style={{
                zIndex: isLetterSliding ? 25 : 8,
              }}
              className="stationery-paper absolute inset-x-4 top-3 bottom-3 flex flex-col justify-between rounded-[4px] border border-[#dfccb0] p-5 shadow-[0_10px_28px_rgba(59,40,32,0.2)] sm:inset-x-5 sm:p-6"
            >
              <div>
                <div className="mb-2 flex items-center justify-between border-b border-[#c7a46c]/35 pb-1.5">
                  <span className="font-serif-display text-[11px] tracking-[0.18em] text-[#8b7163] uppercase">
                    {letter.numberLabel}
                  </span>
                  <span className="text-xs text-[#911d2f]" aria-hidden="true">
                    {letter.emoji}
                  </span>
                </div>
                <p className="font-bengali text-base font-semibold text-[#4e1320] sm:text-lg">
                  {letter.salutation}
                </p>
                <p className="font-bengali mt-1.5 line-clamp-3 text-xs leading-relaxed text-[#4d372d]/85 sm:text-sm">
                  {letter.paragraphs[0]}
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
                  filter: 'brightness(0.985)',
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
                  boxShadow: 'inset 0 8px 18px rgba(59, 40, 32, 0.08)',
                }}
              />
              {/* Subtle crease & gold-leaf inner rule */}
              <svg
                viewBox="0 0 396 264"
                preserveAspectRatio="none"
                className="absolute inset-0 h-full w-full"
              >
                <path
                  d="M0 264 L198 118 L396 264"
                  fill="none"
                  stroke="rgba(165, 134, 102, 0.36)"
                  strokeWidth="1.2"
                />
                <rect
                  x="10"
                  y="10"
                  width="376"
                  height="244"
                  rx="4"
                  fill="none"
                  stroke="rgba(199, 164, 108, 0.25)"
                  strokeWidth="0.9"
                />
              </svg>

              {/* Vintage Postage Stamp & Postmark */}
              <div className="absolute top-3.5 right-3.5 flex items-center gap-1.5 opacity-70 sm:top-4 sm:right-4">
                <div className="flex h-8 w-8 items-center justify-center rounded-full border border-dashed border-[#8b7163]/45 text-[7px] tracking-wider text-[#7a5d4f] uppercase">
                  ♥
                </div>
                <div className="flex h-10 w-8 flex-col items-center justify-center rounded-[2px] border border-[#b99672]/55 bg-[#fbf7ef]/65 p-1 shadow-[0_1px_3px_rgba(59,40,32,0.08)]">
                  <span className="text-[10px] leading-none text-[#911d2f]">♥</span>
                  <span className="font-serif-display mt-0.5 text-[7px] tracking-widest text-[#644b3e] uppercase">
                    LOVE
                  </span>
                </div>
              </div>
            </div>

            {/* Recipient Name on Front Pocket */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-4 z-15 flex flex-col items-center sm:bottom-5"
            >
              <span className="font-signature text-3xl text-[#4e1320] drop-shadow-[0_1px_0_rgba(255,255,255,0.65)] sm:text-4xl">
                For my {letterConfig.recipientName}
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
                type: 'spring',
                stiffness: 65,
                damping: 17,
                mass: 1.05,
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
                  filter: 'drop-shadow(0 6px 10px rgba(59, 40, 32, 0.16))',
                }}
              >
                <div
                  className="h-full w-full opacity-35"
                  style={{
                    background:
                      'linear-gradient(to bottom, rgba(255,255,255,0.5), rgba(185,152,115,0.22))',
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
                    'linear-gradient(to top, #852b3c 0%, #5c1725 100%)',
                }}
              />
            </motion.div>

            {/* Red Wax Seal with Heart + Break Sparkles */}
            <AnimatePresence>
              {stage === 'idle' || stage === 'seal-breaking' ? (
                <motion.div
                  key="wax-seal"
                  initial={{ scale: 1, opacity: 1 }}
                  animate={
                    stage === 'seal-breaking'
                      ? {
                          scale: [1, 1.15, 0.68],
                          rotate: [0, -7, 10],
                          opacity: [1, 0.9, 0],
                        }
                      : { scale: 1, opacity: 1 }
                  }
                  exit={{ scale: 0.6, opacity: 0 }}
                  transition={{ duration: 0.46, ease: [0.22, 1, 0.36, 1] }}
                  className="pointer-events-none absolute top-[51%] left-1/2 z-30 -translate-x-1/2 -translate-y-1/2"
                >
                  <div
                    className="relative flex h-14 w-14 items-center justify-center rounded-full shadow-[0_8px_18px_rgba(78,19,32,0.44),inset_0_2px_5px_rgba(255,195,200,0.38)] transition-transform duration-300 group-hover:scale-106 sm:h-16 sm:w-16"
                    style={{
                      background:
                        'radial-gradient(circle at 34% 30%, #bc364b 0%, #911d2f 56%, #5f0f1d 100%)',
                    }}
                  >
                    {/* Organic wax rim */}
                    <div className="absolute inset-[4px] rounded-full border border-[#e7a5ae]/35 shadow-[inset_0_2px_6px_rgba(45,6,14,0.5)]" />
                    {/* Embossed Heart */}
                    <svg
                      viewBox="0 0 24 24"
                      className="relative h-6 w-6 fill-[#f7dadd]/92 drop-shadow-[0_1px_2px_rgba(50,8,16,0.65)] sm:h-7 sm:w-7"
                      aria-hidden="true"
                    >
                      <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                    </svg>
                  </div>
                </motion.div>
              ) : null}
            </AnimatePresence>

            {/* Gold & Rose Sparkles on Wax Break */}
            {stage === 'seal-breaking' && !prefersReducedMotion && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-[51%] left-1/2 z-30 -translate-x-1/2 -translate-y-1/2"
              >
                {SEAL_SPARKLES.map((sp, idx) => (
                  <motion.span
                    key={idx}
                    initial={{ x: 0, y: 0, scale: 0, opacity: 1 }}
                    animate={{ x: sp.x, y: sp.y, scale: 1.2, opacity: 0 }}
                    transition={{
                      duration: 0.55,
                      delay: sp.delay,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    style={{ width: sp.size, height: sp.size }}
                    className="absolute block rounded-full bg-[#e6c489] shadow-[0_0_6px_rgba(230,196,137,0.9)]"
                  />
                ))}
              </div>
            )}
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
                : { opacity: [0.26, 0.16, 0.26], scale: [1, 0.92, 1] }
          }
          transition={{ duration: 4.8, repeat: Infinity, ease: 'easeInOut' }}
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
        transition={{ duration: 0.7, delay: isOpening ? 0 : 0.3 }}
        className="font-body mt-5 text-center text-sm tracking-wide text-[#7a5d4f] sm:text-base"
      >
        {letterConfig.welcome.tapInstruction}
      </motion.p>
    </section>
  );
}
