import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, Heart, PenLine, RotateCcw, Send } from 'lucide-react';
import { useState } from 'react';
import { letterConfig } from '../config/letterConfig';
import { usePrefersReducedMotion } from '../hooks/useReducedMotion';
import { soundEngine } from '../utils/soundEngine';

interface FinalSurpriseViewProps {
  loveCount: number;
  savedReply: string;
  onIncrementLove: () => void;
  onSaveReply: (note: string) => void;
  onBackToLetter: () => void;
  onReplay: () => void;
}

interface BurstParticle {
  id: number;
  x: number;
  y: number;
  scale: number;
  rotation: number;
  duration: number;
  color: string;
}

const BURST_COLORS = ['#911d2f', '#c48486', '#b83347', '#6e1e2e', '#d99b9d'];
const QUICK_REPLIES = [
  'I love you too, Rohit ❤️',
  'Missing you right now 🥺',
  'Come hug me soon 🫂',
];

export function FinalSurpriseView({
  loveCount,
  savedReply,
  onIncrementLove,
  onSaveReply,
  onBackToLetter,
  onReplay,
}: FinalSurpriseViewProps) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const [loveSent, setLoveSent] = useState(loveCount > 0);
  const [particles, setParticles] = useState<BurstParticle[]>([]);
  const [showReplyBox, setShowReplyBox] = useState(false);
  const [draftReply, setDraftReply] = useState(savedReply);
  const [replySealed, setReplySealed] = useState(Boolean(savedReply));

  const handleSendLove = () => {
    setLoveSent(true);
    onIncrementLove();
    soundEngine.playHeartChime();

    if (prefersReducedMotion) return;

    const batchId = Date.now();
    const newParticles: BurstParticle[] = Array.from({ length: 32 }, (_, i) => {
      const angle = (Math.PI * 2 * i) / 32 + (i % 3) * 0.12;
      const distance = 85 + (i % 6) * 34;
      return {
        id: batchId + i,
        x: Math.cos(angle) * distance,
        y: Math.sin(angle) * distance - 44,
        scale: 0.6 + (i % 4) * 0.24,
        rotation: (i % 2 === 0 ? 1 : -1) * (12 + (i % 5) * 14),
        duration: 1.25 + (i % 4) * 0.22,
        color: BURST_COLORS[i % BURST_COLORS.length],
      };
    });

    setParticles(newParticles);
    window.setTimeout(() => {
      setParticles([]);
    }, 2200);
  };

  const handleSealReply = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = draftReply.trim();
    if (!trimmed) return;
    soundEngine.playReactionChime();
    onSaveReply(trimmed);
    setReplySealed(true);
    setShowReplyBox(false);
  };

  return (
    <section
      aria-label="Final surprise"
      className="relative z-20 flex min-h-dvh w-full items-center justify-center px-5 py-16 sm:px-8"
    >
      <motion.div
        initial={{ opacity: 0, y: 22, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        className="relative flex w-full max-w-xl flex-col items-center text-center"
      >
        <p className="font-serif-display text-sm tracking-[0.22em] text-[#8b7163] uppercase">
          Forever & Always
        </p>

        <h1 className="font-serif-display mt-3 text-3xl font-medium text-[#4e1320] italic sm:text-5xl">
          {letterConfig.finale.heading}
        </h1>

        {/* Beating Layered Heart */}
        <div className="relative my-8 flex items-center justify-center">
          {!prefersReducedMotion && (
            <>
              <motion.div
                aria-hidden="true"
                animate={{ scale: [1, 1.48, 1], opacity: [0.28, 0, 0.28] }}
                transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
                className="absolute h-28 w-28 rounded-full bg-[#c48486]/35 blur-md"
              />
              <motion.div
                aria-hidden="true"
                animate={{ scale: [1, 1.28, 1], opacity: [0.45, 0.1, 0.45] }}
                transition={{
                  duration: 2.4,
                  repeat: Infinity,
                  ease: 'easeInOut',
                  delay: 0.2,
                }}
                className="absolute h-22 w-22 rounded-full border border-[#c7a46c]/40"
              />
            </>
          )}

          <motion.button
            type="button"
            onClick={handleSendLove}
            aria-label="Tap heart to send love"
            animate={
              prefersReducedMotion
                ? undefined
                : { scale: [1, 1.09, 1, 1.055, 1] }
            }
            transition={{
              duration: 2.1,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            className="relative flex h-20 w-20 items-center justify-center rounded-full border border-[#c7a46c]/50 bg-[#fbf7ef] shadow-[0_16px_36px_rgba(110,30,46,0.22)] transition-transform active:scale-95"
          >
            <Heart
              className="h-9 w-9 fill-[#911d2f] text-[#911d2f]"
              aria-hidden="true"
            />
          </motion.button>

          {/* Heart Particle Burst */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 flex items-center justify-center"
          >
            <AnimatePresence>
              {particles.map((p) => (
                <motion.div
                  key={p.id}
                  initial={{ x: 0, y: 0, scale: 0.2, opacity: 1, rotate: 0 }}
                  animate={{
                    x: p.x,
                    y: p.y,
                    scale: p.scale,
                    opacity: 0,
                    rotate: p.rotation,
                  }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: p.duration, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill={p.color}>
                    <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                  </svg>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>

        <blockquote className="font-handwritten max-w-md text-2xl leading-relaxed text-[#3b2820] sm:text-3xl">
          “{letterConfig.finale.quote}”
        </blockquote>

        {/* Interactive Send Love Button & Counter */}
        <div className="mt-7 flex flex-col items-center gap-3">
          <button
            type="button"
            id="send-love-btn"
            onClick={handleSendLove}
            className="inline-flex items-center gap-2 rounded-full bg-[#911d2f] px-7 py-3.5 font-serif-display text-lg tracking-wide text-[#faf5ec] shadow-[0_12px_28px_-6px_rgba(145,29,47,0.48)] transition-all hover:scale-[1.02] hover:bg-[#6e1e2e] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6e1e2e]"
          >
            <span>{letterConfig.finale.buttonText}</span>
          </button>

          {loveCount > 0 && (
            <p className="font-serif-display text-xs tracking-[0.16em] text-[#8b7163] uppercase">
              Love sent: {loveCount} {loveCount === 1 ? 'time' : 'times'} ❤️
            </p>
          )}

          <AnimatePresence>
            {loveSent && (
              <motion.p
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.6 }}
                role="status"
                className="font-serif-display text-xl font-medium text-[#6e1e2e] italic sm:text-2xl"
              >
                {letterConfig.finale.revealedMessage}
              </motion.p>
            )}
          </AnimatePresence>
        </div>

        {/* Interactive Reply Note Card */}
        <div className="mt-7 w-full max-w-md">
          {!showReplyBox && !replySealed && (
            <button
              type="button"
              id="open-reply-btn"
              onClick={() => setShowReplyBox(true)}
              className="inline-flex items-center gap-2 rounded-full border border-[#c7a46c]/45 bg-[#fbf7ef]/85 px-4 py-2 text-xs font-medium tracking-wide text-[#5a3e33] transition-colors hover:border-[#8c2d3e]/45 hover:text-[#6e1e2e]"
            >
              <PenLine className="h-3.5 w-3.5" />
              <span>Write a tiny note back to {letterConfig.senderName}</span>
            </button>
          )}

          {replySealed && !showReplyBox && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="stationery-paper rounded-md border border-[#d6bfa0] px-5 py-4 text-left"
            >
              <div className="flex items-center justify-between">
                <span className="font-serif-display text-[11px] tracking-[0.18em] text-[#8b7163] uppercase">
                  Bubu&apos;s Note • Sealed 💋
                </span>
                <button
                  type="button"
                  onClick={() => setShowReplyBox(true)}
                  className="text-xs text-[#6e1e2e] underline-offset-2 hover:underline"
                >
                  Edit
                </button>
              </div>
              <p className="font-handwritten mt-1.5 text-xl text-[#4e1320]">
                {savedReply}
              </p>
            </motion.div>
          )}

          <AnimatePresence>
            {showReplyBox && (
              <motion.form
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 6 }}
                onSubmit={handleSealReply}
                className="stationery-paper rounded-md border border-[#d6bfa0] p-4 text-left"
              >
                <label
                  htmlFor="bubu-reply-input"
                  className="font-serif-display block text-xs tracking-[0.18em] text-[#8b7163] uppercase"
                >
                  Your note for {letterConfig.senderName}
                </label>

                <div className="mt-2 flex flex-wrap gap-1.5">
                  {QUICK_REPLIES.map((qr) => (
                    <button
                      key={qr}
                      type="button"
                      onClick={() => setDraftReply(qr)}
                      className="rounded-full border border-[#c7a46c]/40 bg-[#faf5ec] px-2.5 py-1 text-[11px] text-[#644b3e] transition-colors hover:border-[#8c2d3e]/40 hover:text-[#6e1e2e]"
                    >
                      {qr}
                    </button>
                  ))}
                </div>

                <textarea
                  id="bubu-reply-input"
                  rows={2}
                  value={draftReply}
                  onChange={(e) => setDraftReply(e.target.value)}
                  placeholder="Write something sweet..."
                  className="font-handwritten mt-2.5 w-full resize-none rounded border border-[#c7a46c]/40 bg-[#faf5ec]/80 px-3 py-2 text-xl text-[#3b2820] placeholder:text-[#8b7163]/60 focus:border-[#911d2f]/50 focus:outline-none"
                />

                <div className="mt-3 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowReplyBox(false)}
                    className="rounded-full px-3 py-1.5 text-xs text-[#7a5d4f] hover:text-[#3b2820]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    id="seal-reply-btn"
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#6e1e2e] px-4 py-1.5 text-xs font-medium text-[#faf5ec] transition-colors hover:bg-[#521322]"
                  >
                    <Send className="h-3 w-3" />
                    <span>Seal with a Kiss 💋</span>
                  </button>
                </div>
              </motion.form>
            )}
          </AnimatePresence>
        </div>

        {/* Navigation / Replay Actions */}
        <div className="mt-9 flex flex-wrap items-center justify-center gap-4 text-xs tracking-wide text-[#7a5d4f]">
          <button
            type="button"
            id="back-to-letter-btn"
            onClick={onBackToLetter}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#c7a46c]/40 bg-[#fbf7ef]/80 px-4 py-2 transition-colors hover:border-[#8c2d3e]/45 hover:text-[#6e1e2e] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6e1e2e]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>All 6 letters</span>
          </button>

          <button
            type="button"
            id="replay-experience-btn"
            onClick={onReplay}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#c7a46c]/40 bg-[#fbf7ef]/80 px-4 py-2 transition-colors hover:border-[#8c2d3e]/45 hover:text-[#6e1e2e] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6e1e2e]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Open envelope again</span>
          </button>
        </div>
      </motion.div>
    </section>
  );
}
