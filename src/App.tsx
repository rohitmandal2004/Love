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
}

const STORAGE_KEY = 'love-letter-6-envelopes-v1';

function loadState(): SavedState {
  const defaultState: SavedState = {
    page: 'gallery',
    activeLetterId: letterConfig.letters[0].id,
    openedIds: [],
    progressByLetter: {},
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
    };
  } catch {
    return defaultState;
  }
}

export function App() {
  const [initial] = useState<SavedState>(() => loadState());
  const [currentPage, setCurrentPage] = useState<PageView>(initial.page);
  const [activeLetterId, setActiveLetterId] = useState<string>(initial.activeLetterId);
  const [openedIds, setOpenedIds] = useState<string[]>(initial.openedIds);
  const [progressByLetter, setProgressByLetter] = useState<
    Record<string, LetterProgress>
  >(initial.progressByLetter);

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
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage errors
    }
  }, [currentPage, activeLetterId, openedIds, progressByLetter]);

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

  const handleNextLetter = useCallback(() => {
    if (!hasNextLetter) return;
    const nextLetter = letterConfig.letters[activeIndex + 1];
    // If next is Letter 06 with a prelude quote, return to gallery or open envelope directly?
    // Let's go to gallery if next has a preludeQuote so she sees the special message, otherwise open its envelope!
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

  const activeProgress = progressByLetter[activeLetter.id];

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-dvh w-full overflow-x-hidden bg-[#faf5ec] text-[#3b2820]">
        {/* Ambient Background Layers */}
        <div
          aria-hidden="true"
          className="ambient-vignette pointer-events-none fixed inset-0 z-0"
        />
        <div
          aria-hidden="true"
          className="paper-grain pointer-events-none fixed inset-0 z-30 opacity-85"
        />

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
