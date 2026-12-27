import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { AudioControls } from './components/AudioControls';
import { EnvelopeScene } from './components/EnvelopeScene';
import { FinalSurpriseView } from './components/FinalSurpriseView';
import { HeartCursor } from './components/HeartCursor';
import { LetterGallery } from './components/LetterGallery';
import { LoveLetterView } from './components/LoveLetterView';
import { RosePetals } from './components/RosePetals';
import { letterConfig, type LoveLetterItem } from './config/letterConfig';
import { usePrefersReducedMotion } from './hooks/useReducedMotion';
import { soundEngine } from './utils/soundEngine';

type PageView = 'gallery' | 'envelope' | 'letter' | 'finale';

interface LetterProgress {
  typedCount: number;
  completed: boolean;
}

interface SavedState {
  page: PageView;
  activeLetterId: string;
  openedIds: string[];
  progressByLetter: Record<string, LetterProgress>;
  reactionsByLetter: Record<string, string[]>;
  loveCount: number;
  replyNote: string;
}

interface DeskHeart {
  id: number;
  x: number;
  y: number;
}

const STORAGE_KEY = 'love-letter-6-envelopes-v1';

function loadState(): SavedState {
  const defaultState: SavedState = {
    page: 'gallery',
    activeLetterId: letterConfig.letters[0].id,
    openedIds: [],
    progressByLetter: {},
    reactionsByLetter: {},
    loveCount: 0,
    replyNote: '',
  };
  if (typeof window === 'undefined') return defaultState;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState;
    const parsed = JSON.parse(raw) as Partial<SavedState>;
    const validPage: PageView =
      parsed.page === 'envelope' ||
      parsed.page === 'letter' ||
      parsed.page === 'finale'
        ? parsed.page
        : 'gallery';
    const validId = letterConfig.letters.some((l) => l.id === parsed.activeLetterId)
      ? (parsed.activeLetterId as string)
      : letterConfig.letters[0].id;
    return {
      page: validPage,
      activeLetterId: validId,
      openedIds: Array.isArray(parsed.openedIds) ? parsed.openedIds : [],
      progressByLetter:
        parsed.progressByLetter && typeof parsed.progressByLetter === 'object'
          ? parsed.progressByLetter
          : {},
      reactionsByLetter:
        parsed.reactionsByLetter && typeof parsed.reactionsByLetter === 'object'
          ? parsed.reactionsByLetter
          : {},
      loveCount: typeof parsed.loveCount === 'number' ? parsed.loveCount : 0,
      replyNote: typeof parsed.replyNote === 'string' ? parsed.replyNote : '',
    };
  } catch {
    return defaultState;
  }
}

export function App() {
  const prefersReducedMotion = usePrefersReducedMotion();
  const [initial] = useState<SavedState>(() => loadState());
  const [currentPage, setCurrentPage] = useState<PageView>(initial.page);
  const [activeLetterId, setActiveLetterId] = useState<string>(initial.activeLetterId);
  const [openedIds, setOpenedIds] = useState<string[]>(initial.openedIds);
  const [progressByLetter, setProgressByLetter] = useState<
    Record<string, LetterProgress>
  >(initial.progressByLetter);
  const [reactionsByLetter, setReactionsByLetter] = useState<
    Record<string, string[]>
  >(initial.reactionsByLetter);
  const [loveCount, setLoveCount] = useState<number>(initial.loveCount);
  const [replyNote, setReplyNote] = useState<string>(initial.replyNote);
  const [deskHearts, setDeskHearts] = useState<DeskHeart[]>([]);

  const [isMusicPlaying, setIsMusicPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);

  const activeIndex = useMemo(() => {
    const idx = letterConfig.letters.findIndex((l) => l.id === activeLetterId);
    return idx >= 0 ? idx : 0;
  }, [activeLetterId]);

  const activeLetter = letterConfig.letters[activeIndex];
  const hasNextLetter = activeIndex < letterConfig.letters.length - 1;

  useEffect(() => {
    document.title = `${letterConfig.websiteTitle} — ${letterConfig.recipientName}`;
  }, []);

  useEffect(() => {
    try {
      const payload: SavedState = {
        page: currentPage,
        activeLetterId,
        openedIds,
        progressByLetter,
        reactionsByLetter,
        loveCount,
        replyNote,
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage errors
    }
  }, [
    currentPage,
    activeLetterId,
    openedIds,
    progressByLetter,
    reactionsByLetter,
    loveCount,
    replyNote,
  ]);

  const handleFirstInteraction = useCallback(() => {
    if (!hasInteracted) {
      setHasInteracted(true);
      if (!isMuted) {
        soundEngine.startMusic();
        setIsMusicPlaying(true);
      }
    }
  }, [hasInteracted, isMuted]);

  const handleToggleMusic = useCallback(() => {
    setHasInteracted(true);
    const playing = soundEngine.toggleMusic();
    setIsMusicPlaying(playing);
    if (playing && isMuted) {
      soundEngine.setMuted(false);
      setIsMuted(false);
    }
  }, [isMuted]);

  const handleToggleMute = useCallback(() => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    soundEngine.setMuted(nextMuted);
  }, [isMuted]);

  const handleSelectLetter = useCallback(
    (letter: LoveLetterItem) => {
      handleFirstInteraction();
      setActiveLetterId(letter.id);
      setCurrentPage('envelope');
    },
    [handleFirstInteraction]
  );

  const handleEnvelopeOpened = useCallback(() => {
    setOpenedIds((prev) =>
      prev.includes(activeLetter.id) ? prev : [...prev, activeLetter.id]
    );
    setCurrentPage('letter');
  }, [activeLetter.id]);

  const handleProgressChange = useCallback(
    (typedCount: number, completed: boolean) => {
      setProgressByLetter((prev) => ({
        ...prev,
        [activeLetter.id]: { typedCount, completed },
      }));
    },
    [activeLetter.id]
  );

  const handleToggleReaction = useCallback(
    (reactionId: string) => {
      setReactionsByLetter((prev) => {
        const current = prev[activeLetter.id] ?? [];
        const updated = current.includes(reactionId)
          ? current.filter((id) => id !== reactionId)
          : [...current, reactionId];
        return { ...prev, [activeLetter.id]: updated };
      });
    },
    [activeLetter.id]
  );

  const handleNextLetter = useCallback(() => {
    if (!hasNextLetter) return;
    const nextLetter = letterConfig.letters[activeIndex + 1];
    if (nextLetter.preludeQuote) {
      setCurrentPage('gallery');
      return;
    }
    setActiveLetterId(nextLetter.id);
    setCurrentPage('envelope');
  }, [activeIndex, hasNextLetter]);

  const handleReplay = useCallback(() => {
    setProgressByLetter((prev) => {
      const next = { ...prev };
      delete next[activeLetter.id];
      return next;
    });
    setCurrentPage('envelope');
  }, [activeLetter.id]);

  const handleDeskClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (prefersReducedMotion) return;
    const target = e.target as HTMLElement | null;
    if (target?.closest('button, a, input, textarea, [role="dialog"]')) return;
    const id = Date.now() + Math.random();
    setDeskHearts((prev) => [...prev.slice(-6), { id, x: e.clientX, y: e.clientY }]);
    window.setTimeout(() => {
      setDeskHearts((prev) => prev.filter((h) => h.id !== id));
    }, 950);
  };

  const activeProgress = progressByLetter[activeLetter.id];
  const activeReactions = reactionsByLetter[activeLetter.id] ?? [];

  return (
    <MotionConfig reducedMotion="user">
      <div
        onClick={handleDeskClick}
        className="relative min-h-dvh w-full overflow-x-hidden bg-[#faf5ec] text-[#3b2820]"
      >
        {/* Ambient Background Layers */}
        <div
          aria-hidden="true"
          className="ambient-vignette pointer-events-none fixed inset-0 z-0"
        />
        <div
          aria-hidden="true"
          className="paper-grain pointer-events-none fixed inset-0 z-30 opacity-85"
        />

        {/* Subtle Click-Anywhere Floating Hearts */}
        <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-40">
          <AnimatePresence>
            {deskHearts.map((h) => (
              <motion.span
                key={h.id}
                initial={{ opacity: 0.85, y: 0, scale: 0.6 }}
                animate={{ opacity: 0, y: -42, scale: 1.25 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
                style={{ left: h.x - 8, top: h.y - 8 }}
                className="fixed text-sm text-[#911d2f]"
              >
                ♥
              </motion.span>
            ))}
          </AnimatePresence>
        </div>

        {/* Floating Rose Petals */}
        <RosePetals
          intensity={
            currentPage === 'gallery' || currentPage === 'envelope'
              ? 'subtle'
              : 'romantic'
          }
        />

        {/* Custom Desktop Heart Cursor */}
        <HeartCursor />

        {/* Audio & Replay Controls */}
        <AudioControls
          isPlaying={isMusicPlaying}
          isMuted={isMuted}
          showReplay={currentPage === 'letter' || currentPage === 'finale'}
          onToggleMusic={handleToggleMusic}
          onToggleMute={handleToggleMute}
          onReplay={handleReplay}
        />

        {/* Main View Transitions */}
        <main className="relative z-20 min-h-dvh w-full">
          <AnimatePresence mode="wait">
            {currentPage === 'gallery' && (
              <motion.div
                key="page-gallery"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, scale: 0.99 }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              >
                <LetterGallery
                  openedIds={openedIds}
                  onSelectLetter={handleSelectLetter}
                  onOpenFinale={() => setCurrentPage('finale')}
                />
              </motion.div>
            )}

            {currentPage === 'envelope' && (
              <motion.div
                key={`page-envelope-${activeLetter.id}`}
                initial={{ opacity: 0, scale: 0.99 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.99 }}
                transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              >
                <EnvelopeScene
                  letter={activeLetter}
                  onFirstInteraction={handleFirstInteraction}
                  onBackToGallery={() => setCurrentPage('gallery')}
                  onOpened={handleEnvelopeOpened}
                />
              </motion.div>
            )}

            {currentPage === 'letter' && (
              <motion.div
                key={`page-letter-${activeLetter.id}`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              >
                <LoveLetterView
                  letter={activeLetter}
                  hasNextLetter={hasNextLetter}
                  initialTypedCount={activeProgress?.typedCount ?? 0}
                  initialCompleted={activeProgress?.completed ?? false}
                  selectedReactions={activeReactions}
                  onToggleReaction={handleToggleReaction}
                  onProgressChange={handleProgressChange}
                  onBackToGallery={() => setCurrentPage('gallery')}
                  onNextLetter={handleNextLetter}
                  onFinishReading={() => setCurrentPage('finale')}
                />
              </motion.div>
            )}

            {currentPage === 'finale' && (
              <motion.div
                key="page-finale"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              >
                <FinalSurpriseView
                  loveCount={loveCount}
                  savedReply={replyNote}
                  onIncrementLove={() => setLoveCount((c) => c + 1)}
                  onSaveReply={setReplyNote}
                  onBackToLetter={() => setCurrentPage('gallery')}
                  onReplay={handleReplay}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </div>
    </MotionConfig>
  );
}

export default App;
