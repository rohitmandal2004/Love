import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Check, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { letterConfig, type LoveLetterItem } from '../config/letterConfig';
import { usePrefersReducedMotion } from '../hooks/useReducedMotion';

interface LetterGalleryProps {
  openedIds: string[];
  onSelectLetter: (letter: LoveLetterItem) => void;
  onOpenFinale: () => void;
}

export function LetterGallery({
  openedIds,
  onSelectLetter,
  onOpenFinale,
}: LetterGalleryProps) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const [preludeLetter, setPreludeLetter] = useState<LoveLetterItem | null>(null);

  const handleCardClick = (letter: LoveLetterItem) => {
    if (letter.preludeQuote) {
      setPreludeLetter(letter);
      return;
    }
    onSelectLetter(letter);
  };

  const nextUnreadLetter = letterConfig.letters.find(
    (l) => !openedIds.includes(l.id)
  );
  const openedCount = openedIds.length;
  const totalCount = letterConfig.letters.length;
  const progressPercent = (openedCount / totalCount) * 100;

  return (
    <section
      aria-label="Letters for My Bubu"
      className="relative z-20 flex min-h-dvh w-full flex-col items-center justify-center px-5 py-16 sm:px-8 sm:py-20"
    >
      {/* Header */}
      <motion.header
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        className="mb-8 max-w-2xl text-center sm:mb-10"
      >
        <p className="font-serif-display text-xs tracking-[0.26em] text-[#8b7163] uppercase">
          For {letterConfig.recipientName}, With Love
        </p>
        <h1 className="font-serif-display mt-2 text-4xl font-medium tracking-wide text-[#4e1320] italic sm:text-5xl">
          {letterConfig.gallery.heading}
        </h1>
        <p className="font-body mt-2.5 text-sm tracking-wide text-[#6e5245] sm:text-base">
          {letterConfig.gallery.subheading}
        </p>

        {/* Interactive Reading Progress + Quick Jump */}
        <div className="mt-5 flex flex-col items-center gap-3">
          <div className="flex items-center gap-3">
            <span className="font-serif-display text-xs tracking-[0.16em] text-[#7a5d4f] uppercase">
              {openedCount} of {totalCount} envelopes opened
            </span>
            <div className="h-1.5 w-28 overflow-hidden rounded-full bg-[#dcc7a6]/45">
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-[#c48486] to-[#911d2f]"
                initial={{ width: 0 }}
                animate={{ width: `${progressPercent}%` }}
                transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              />
            </div>
          </div>

          {nextUnreadLetter && (
            <button
              type="button"
              id="open-next-unread-btn"
              onClick={() => handleCardClick(nextUnreadLetter)}
              className="group inline-flex items-center gap-2 rounded-full border border-[#8c2d3e]/30 bg-[#fbf7ef]/90 px-4 py-1.5 text-xs font-medium tracking-wide text-[#6e1e2e] shadow-xs transition-all hover:border-[#6e1e2e]/50 hover:bg-[#6e1e2e] hover:text-[#faf5ec] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6e1e2e]"
            >
              <span>
                Open {openedCount === 0 ? 'First' : 'Next'} Envelope (
                {nextUnreadLetter.numberLabel})
              </span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </button>
          )}
        </div>
      </motion.header>

      {/* 6 Envelopes Grid */}
      <div className="grid w-full max-w-4xl grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {letterConfig.letters.map((letter, idx) => {
          const isOpened = openedIds.includes(letter.id);
          return (
            <motion.button
              key={letter.id}
              id={`select-${letter.id}`}
              type="button"
              onClick={() => handleCardClick(letter)}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.65,
                delay: prefersReducedMotion ? 0 : idx * 0.08,
                ease: [0.22, 1, 0.36, 1],
              }}
              whileHover={prefersReducedMotion ? undefined : { y: -6, scale: 1.015 }}
              whileTap={prefersReducedMotion ? undefined : { scale: 0.985 }}
              className="envelope-paper group relative flex h-48 flex-col justify-between overflow-hidden rounded-md border border-[#d6bfa0] p-5 text-left shadow-[0_14px_32px_-12px_rgba(59,40,32,0.22),0_4px_12px_-4px_rgba(59,40,32,0.1)] transition-shadow hover:shadow-[0_22px_42px_-12px_rgba(110,30,46,0.25)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#6e1e2e]"
            >
              {/* Subtle Flap Triangle Lines */}
              <svg
                aria-hidden="true"
                viewBox="0 0 300 180"
                preserveAspectRatio="none"
                className="pointer-events-none absolute inset-0 h-full w-full opacity-55"
              >
                <path
                  d="M0 0 L150 94 L300 0"
                  fill="rgba(255, 250, 242, 0.42)"
                  stroke="rgba(165, 134, 102, 0.35)"
                  strokeWidth="1.2"
                />
                <rect
                  x="8"
                  y="8"
                  width="284"
                  height="164"
                  rx="3"
                  fill="none"
                  stroke="rgba(199, 164, 108, 0.25)"
                  strokeWidth="0.9"
                />
              </svg>

              {/* Top Row: Emoji + Opened Badge */}
              <div className="relative z-10 flex items-center justify-between">
                <span className="text-2xl leading-none drop-shadow-xs" aria-hidden="true">
                  {letter.emoji}
                </span>
                {isOpened ? (
                  <span className="inline-flex items-center gap-1 rounded-full border border-[#8c2d3e]/25 bg-[#faf5ec]/90 px-2.5 py-0.5 text-[10px] font-medium tracking-wider text-[#6e1e2e] uppercase">
                    <Check className="h-2.5 w-2.5" />
                    Opened
                  </span>
                ) : (
                  <span className="text-[10px] font-medium tracking-[0.18em] text-[#8b7163] uppercase">
                    Sealed
                  </span>
                )}
              </div>

              {/* Center Mini Wax Seal */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-[50%] left-1/2 z-10 -translate-x-1/2 -translate-y-1/2"
              >
                <div
                  className="flex h-9 w-9 items-center justify-center rounded-full shadow-[0_4px_10px_rgba(78,19,32,0.34)] transition-transform duration-300 group-hover:scale-110"
                  style={{
                    background: isOpened
                      ? 'radial-gradient(circle at 35% 30%, #c98a8b 0%, #9b5a63 65%, #7a3e47 100%)'
                      : 'radial-gradient(circle at 35% 30%, #bc364b 0%, #911d2f 60%, #5f0f1d 100%)',
                  }}
                >
                  <svg
                    viewBox="0 0 24 24"
                    className="h-4 w-4 fill-[#f9e1e4]/90"
                  >
                    <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                  </svg>
                </div>
              </div>

              {/* Bottom Row: Letter Number + Bengali Title */}
              <div className="relative z-10 mt-auto pt-8">
                <p className="font-serif-display text-[11px] font-semibold tracking-[0.22em] text-[#8b7163] uppercase">
                  {letter.numberLabel}
                </p>
                <h2 className="font-bengali mt-0.5 text-xl font-semibold text-[#4e1320] transition-colors group-hover:text-[#911d2f]">
                  {letter.title}
                </h2>
              </div>
            </motion.button>
          );
        })}
      </div>

      {/* Footer Quote & Optional Finale Shortcut */}
      <motion.footer
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8, delay: 0.45 }}
        className="mt-10 flex flex-col items-center gap-4 text-center sm:mt-12"
      >
        <p className="font-serif-display text-lg text-[#6e5245] italic sm:text-xl">
          “{letterConfig.gallery.footerQuote}”
        </p>

        {openedIds.length > 0 && (
          <button
            type="button"
            id="gallery-finale-btn"
            onClick={onOpenFinale}
            className="inline-flex items-center gap-2 rounded-full border border-[#c7a46c]/50 bg-[#fbf7ef]/85 px-5 py-2 text-xs font-medium tracking-wide text-[#6e1e2e] shadow-xs transition-all hover:border-[#8c2d3e]/50 hover:bg-[#fbf7ef] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6e1e2e]"
          >
            <Sparkles className="h-3.5 w-3.5 text-[#911d2f]" />
            <span>One last thing, {letterConfig.recipientName}</span>
          </button>
        )}
      </motion.footer>

      {/* Special Prelude Modal for Letter 06 */}
      <AnimatePresence>
        {preludeLetter && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="prelude-title"
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#2c1914]/45 px-5 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="stationery-paper relative w-full max-w-lg rounded-md border border-[#d6bfa0] p-8 text-center sm:p-10"
            >
              <span className="text-3xl" aria-hidden="true">
                {preludeLetter.emoji}
              </span>
              <p
                id="prelude-title"
                className="font-serif-display mt-3 text-xs tracking-[0.24em] text-[#8b7163] uppercase"
              >
                {preludeLetter.numberLabel} — {preludeLetter.title}
              </p>
              <p className="font-serif-display mt-5 text-2xl leading-relaxed font-medium text-[#4e1320] italic sm:text-3xl">
                “{preludeLetter.preludeQuote}”
              </p>

              <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setPreludeLetter(null)}
                  className="rounded-full border border-[#c7a46c]/50 px-5 py-2.5 text-xs font-medium tracking-wide text-[#644b3e] transition-colors hover:bg-[#ebd9c1]/45"
                >
                  Go back
                </button>
                <button
                  type="button"
                  id="proceed-letter-06-btn"
                  onClick={() => {
                    const target = preludeLetter;
                    setPreludeLetter(null);
                    onSelectLetter(target);
                  }}
                  className="inline-flex items-center gap-2 rounded-full bg-[#6e1e2e] px-6 py-2.5 font-serif-display text-base tracking-wide text-[#faf5ec] shadow-[0_10px_24px_-6px_rgba(110,30,46,0.45)] transition-all hover:bg-[#521322]"
                >
                  <span>Open {preludeLetter.numberLabel}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
