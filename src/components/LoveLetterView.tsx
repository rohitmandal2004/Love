import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Eye, Gauge, Pause, Play } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { letterConfig, type LoveLetterItem } from '../config/letterConfig';
import { usePrefersReducedMotion } from '../hooks/useReducedMotion';
import { soundEngine } from '../utils/soundEngine';

type TypingSpeed = 'slow' | 'normal' | 'fast';

const SPEED_MS: Record<TypingSpeed, number> = {
  slow: 42,
  normal: letterConfig.typewriterSpeedMs,
  fast: 11,
};

const REACTIONS = [
  { id: 'smile', emoji: '❤️', label: 'Made me smile' },
  { id: 'miss', emoji: '🥺', label: 'Miss you too' },
  { id: 'hug', emoji: '🫂', label: 'Sending a hug' },
  { id: 'kiss', emoji: '💋', label: 'Flying kiss' },
];

interface LoveLetterViewProps {
  letter: LoveLetterItem;
  hasNextLetter: boolean;
  initialTypedCount?: number;
  initialCompleted?: boolean;
  selectedReactions?: string[];
  onToggleReaction?: (reactionId: string) => void;
  onProgressChange: (typedCount: number, completed: boolean) => void;
  onBackToGallery: () => void;
  onNextLetter: () => void;
  onFinishReading: () => void;
}

function renderFormattedText(text: string) {
  const parts = text.split('**');
  return parts.map((segment, index) => {
    const isBold = index % 2 === 1;
    if (!segment) return null;
    return isBold ? (
      <strong key={index} className="font-semibold text-[#5c1725]">
        {segment}
      </strong>
    ) : (
      <span key={index}>{segment}</span>
    );
  });
}

export function LoveLetterView({
  letter,
  hasNextLetter,
  initialTypedCount = 0,
  initialCompleted = false,
  selectedReactions = [],
  onToggleReaction,
  onProgressChange,
  onBackToGallery,
  onNextLetter,
  onFinishReading,
}: LoveLetterViewProps) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const fullText = useMemo(() => letter.paragraphs.join('\n\n'), [letter]);

  const [typedCount, setTypedCount] = useState<number>(() => {
    if (prefersReducedMotion || initialCompleted) return fullText.length;
    return Math.min(initialTypedCount, fullText.length);
  });
  const [isPaused, setIsPaused] = useState(false);
  const [speed, setSpeed] = useState<TypingSpeed>('normal');
  const [floatingBurst, setFloatingBurst] = useState<{
    id: number;
    emoji: string;
  } | null>(null);

  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const userScrolledRef = useRef(false);

  // Reset typing state if letter changes
  useEffect(() => {
    userScrolledRef.current = false;
    setIsPaused(false);
    if (prefersReducedMotion || initialCompleted) {
      setTypedCount(fullText.length);
    } else {
      setTypedCount(Math.min(initialTypedCount, fullText.length));
    }
  }, [letter.id, fullText.length, initialCompleted, initialTypedCount, prefersReducedMotion]);

  const isComplete = typedCount >= fullText.length;

  // Typewriter interval
  useEffect(() => {
    if (isComplete || isPaused) return;

    const currentChar = fullText[typedCount] ?? '';
    const extraPause =
      currentChar === '\n'
        ? 160
        : currentChar === '।' || currentChar === '.' || currentChar === ','
          ? 60
          : 0;

    const timer = window.setTimeout(() => {
      setTypedCount((prev) => {
        const next = Math.min(prev + 1, fullText.length);
        onProgressChange(next, next >= fullText.length);
        return next;
      });
    }, SPEED_MS[speed] + extraPause);

    return () => window.clearTimeout(timer);
  }, [fullText, isComplete, isPaused, onProgressChange, speed, typedCount]);

  // Gentle auto-scroll while typing unless user scrolled manually
  useEffect(() => {
    const el = scrollContainerRef.current;
    if (!el || userScrolledRef.current || isComplete) return;
    el.scrollTo({
      top: el.scrollHeight,
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
  }, [typedCount, isComplete, prefersReducedMotion]);

  const handleManualScroll = () => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    userScrolledRef.current = distanceFromBottom > 48;
  };

  const handleRevealAll = () => {
    setTypedCount(fullText.length);
    setIsPaused(false);
    onProgressChange(fullText.length, true);
  };

  const cycleSpeed = () => {
    setSpeed((prev) =>
      prev === 'normal' ? 'fast' : prev === 'fast' ? 'slow' : 'normal'
    );
  };

  const handleReactionClick = (reactionId: string, emoji: string) => {
    soundEngine.playReactionChime();
    onToggleReaction?.(reactionId);
    setFloatingBurst({ id: Date.now(), emoji });
    window.setTimeout(() => setFloatingBurst(null), 1100);
  };

  const visibleText = fullText.slice(0, typedCount);
  const paragraphs = visibleText.split('\n\n');
  const progress = fullText.length > 0 ? typedCount / fullText.length : 1;

  return (
    <section
      aria-label={`${letter.numberLabel}: ${letter.title}`}
      className="relative z-20 flex min-h-dvh w-full items-center justify-center px-4 py-14 sm:px-8 sm:py-12"
    >
      {/* Back to all letters */}
      <button
        type="button"
        id="letter-back-gallery-btn"
        onClick={onBackToGallery}
        className="fixed top-4 left-4 z-40 inline-flex items-center gap-1.5 rounded-full border border-[#c7a46c]/35 bg-[#fbf7ef]/85 px-3.5 py-1.5 text-xs font-medium tracking-wide text-[#5a3e33] shadow-[0_8px_24px_rgba(59,40,32,0.08)] backdrop-blur-md transition-colors hover:bg-[#ebd9c1]/60 hover:text-[#6e1e2e] sm:top-6 sm:left-6"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>All Letters</span>
      </button>

      <motion.article
        initial={{ opacity: 0, y: 28, scale: 0.94 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        className="stationery-paper relative w-full max-w-2xl overflow-hidden rounded-md border border-[#dcc7a6] px-6 py-7 sm:px-11 sm:py-8"
      >
        {/* Delicate Reading Progress Ribbon */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-[2.5px] bg-[#c7a46c]/18"
        >
          <motion.div
            className="h-full origin-left bg-gradient-to-r from-[#c48486] via-[#911d2f] to-[#c7a46c]"
            animate={{ scaleX: progress }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
          />
        </div>

        {/* Subtle Pressed-Rose Watermark */}
        <svg
          aria-hidden="true"
          viewBox="0 0 120 120"
          className="pointer-events-none absolute top-1/2 left-1/2 h-64 w-64 -translate-x-1/2 -translate-y-1/2 text-[#911d2f] opacity-[0.04]"
          fill="currentColor"
        >
          <path d="M60 98c-3-4-28-23-28-44 0-12 9.5-21 20.5-21 5.5 0 9.5 2.5 11.5 5.5 2-3 6-5.5 11.5-5.5C86.5 33 96 42 96 54c0 21-25 40-28 44l-4 4-4-4z" />
        </svg>

        {/* Subtle vintage corner ornaments */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-3 left-3 h-5 w-5 border-t border-l border-[#c7a46c]/55"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-3 right-3 h-5 w-5 border-t border-r border-[#c7a46c]/55"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-3 left-3 h-5 w-5 border-b border-l border-[#c7a46c]/55"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-3 bottom-3 h-5 w-5 border-r border-b border-[#c7a46c]/55"
        />

        {/* Header & Controls */}
        <header className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-[#c7a46c]/35 pb-4">
          <div>
            <p className="font-serif-display text-xs tracking-[0.2em] text-[#8b7163] uppercase">
              {letter.numberLabel} {letter.emoji} • {letter.title}
            </p>
            <h1 className="font-bengali mt-1.5 text-xl font-semibold text-[#5c1725] sm:text-2xl">
              {letter.salutation}
            </h1>
          </div>

          {!isComplete && (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                id="speed-typing-btn"
                onClick={cycleSpeed}
                aria-label={`Change typing speed (currently ${speed})`}
                className="inline-flex items-center gap-1 rounded-full border border-[#c7a46c]/45 bg-[#faf5ec]/90 px-2.5 py-1.5 text-xs font-medium capitalize text-[#5a3e33] transition-colors hover:border-[#8c2d3e]/50 hover:text-[#6e1e2e] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6e1e2e]"
              >
                <Gauge className="h-3 w-3" />
                <span>{speed}</span>
              </button>

              <button
                type="button"
                id="toggle-typing-btn"
                onClick={() => setIsPaused((p) => !p)}
                aria-label={isPaused ? 'Resume typing' : 'Pause typing'}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#c7a46c]/45 bg-[#faf5ec]/90 px-3 py-1.5 text-xs font-medium text-[#5a3e33] transition-colors hover:border-[#8c2d3e]/50 hover:text-[#6e1e2e] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6e1e2e]"
              >
                {isPaused ? (
                  <>
                    <Play className="h-3 w-3" />
                    <span>Resume</span>
                  </>
                ) : (
                  <>
                    <Pause className="h-3 w-3" />
                    <span>Pause</span>
                  </>
                )}
              </button>

              <button
                type="button"
                id="reveal-letter-btn"
                onClick={handleRevealAll}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#8c2d3e]/35 bg-[#6e1e2e]/10 px-3 py-1.5 text-xs font-medium text-[#6e1e2e] transition-colors hover:bg-[#6e1e2e]/18 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6e1e2e]"
              >
                <Eye className="h-3 w-3" />
                <span>Reveal All</span>
              </button>
            </div>
          )}
        </header>

        {/* Scrollable Letter Paper Body */}
        <div
          ref={scrollContainerRef}
          onScroll={handleManualScroll}
          tabIndex={0}
          aria-label="Letter content"
          className="letter-scroll max-h-[45dvh] overflow-y-auto pr-2 focus-visible:outline-1 focus-visible:outline-[#c7a46c] sm:max-h-[49dvh] sm:pr-3"
        >
          <div className="space-y-4">
            {paragraphs.map((para, idx) => {
              const isLastVisible = idx === paragraphs.length - 1;
              return (
                <p
                  key={idx}
                  className="font-bengali text-[1.02rem] leading-[1.85] text-[#3b2820] sm:text-[1.12rem]"
                >
                  {renderFormattedText(para)}
                  {isLastVisible && !isComplete && (
                    <motion.span
                      aria-hidden="true"
                      animate={{ opacity: [1, 0, 1] }}
                      transition={{
                        duration: 0.85,
                        repeat: Infinity,
                        ease: 'easeInOut',
                      }}
                      className="ml-0.5 inline-block h-[1.1em] w-[2px] translate-y-[3px] bg-[#6e1e2e]"
                    />
                  )}
                </p>
              );
            })}
          </div>

          {/* Handwritten Signature */}
          {isComplete && (
            <motion.footer
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
              className="mt-8 border-t border-[#c7a46c]/30 pt-5 text-right"
            >
              <p className="font-bengali text-sm text-[#644b3e] sm:text-base">
                {letter.closing}
              </p>
              <p className="font-bengali mt-1 text-lg font-semibold text-[#6e1e2e] sm:text-xl">
                {letter.signature}
              </p>
            </motion.footer>
          )}
        </div>

        {/* Interactive Reactions & Next Action */}
        {isComplete && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.25 }}
            className="relative mt-5 space-y-4 border-t border-[#c7a46c]/25 pt-4"
          >
            {/* Floating Reaction Burst */}
            <AnimatePresence>
              {floatingBurst && !prefersReducedMotion && (
                <motion.span
                  key={floatingBurst.id}
                  aria-hidden="true"
                  initial={{ opacity: 1, y: 0, scale: 0.8 }}
                  animate={{ opacity: 0, y: -46, scale: 1.6 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
                  className="pointer-events-none absolute -top-4 left-1/2 -translate-x-1/2 text-2xl"
                >
                  {floatingBurst.emoji}
                </motion.span>
              )}
            </AnimatePresence>

            {/* Reaction Pills */}
            <div className="flex flex-wrap items-center justify-center gap-2">
              {REACTIONS.map((r) => {
                const active = selectedReactions.includes(r.id);
                return (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => handleReactionClick(r.id, r.emoji)}
                    aria-pressed={active}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs transition-all ${
                      active
                        ? 'border-[#911d2f]/50 bg-[#911d2f]/12 font-medium text-[#5c1725] shadow-xs'
                        : 'border-[#c7a46c]/40 bg-[#faf5ec]/75 text-[#644b3e] hover:border-[#8c2d3e]/40 hover:bg-[#ebd9c1]/40'
                    }`}
                  >
                    <span aria-hidden="true">{r.emoji}</span>
                    <span>{r.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3">
              {hasNextLetter ? (
                <button
                  type="button"
                  id="next-letter-btn"
                  onClick={onNextLetter}
                  className="group inline-flex items-center gap-2.5 rounded-full bg-[#6e1e2e] px-6 py-2.5 font-serif-display text-base tracking-wide text-[#faf5ec] shadow-[0_10px_24px_-6px_rgba(110,30,46,0.45)] transition-all hover:bg-[#521322] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6e1e2e]"
                >
                  <span>Open Next Envelope</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </button>
              ) : (
                <button
                  type="button"
                  id="continue-finale-btn"
                  onClick={onFinishReading}
                  className="group inline-flex items-center gap-2.5 rounded-full bg-[#6e1e2e] px-6 py-2.5 font-serif-display text-base tracking-wide text-[#faf5ec] shadow-[0_10px_24px_-6px_rgba(110,30,46,0.45)] transition-all hover:bg-[#521322] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6e1e2e]"
                >
                  <span>One last thing for you</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </button>
              )}
            </div>
          </motion.div>
        )}
      </motion.article>
    </section>
  );
}
