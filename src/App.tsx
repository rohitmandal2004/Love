import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { useCallback, useEffect, useState } from 'react';
import { AudioControls } from './components/AudioControls';
import { EnvelopeScene } from './components/EnvelopeScene';
import { FinalSurpriseView } from './components/FinalSurpriseView';
import { HeartCursor } from './components/HeartCursor';
import { LoveLetterView } from './components/LoveLetterView';
import { RosePetals } from './components/RosePetals';
import { letterConfig } from './config/letterConfig';
import { soundEngine } from './utils/soundEngine';

type PageView = 'envelope' | 'letter' | 'finale';

interface SavedProgress {
  page: PageView;
  typedCount: number;
  completed: boolean;
}

const STORAGE_KEY = 'love-letter-progress-v1';

function loadProgress(): SavedProgress {
  if (typeof window === 'undefined') {
    return { page: 'envelope', typedCount: 0, completed: false };
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { page: 'envelope', typedCount: 0, completed: false };
    const parsed = JSON.parse(raw) as Partial<SavedProgress>;
    const validPage: PageView =
      parsed.page === 'letter' || parsed.page === 'finale'
        ? parsed.page
        : 'envelope';
    return {
      page: validPage,
      typedCount: typeof parsed.typedCount === 'number' ? parsed.typedCount : 0,
      completed: Boolean(parsed.completed),
    };
  } catch {
    return { page: 'envelope', typedCount: 0, completed: false };
  }
}

export function App() {
  const [initialProgress] = useState<SavedProgress>(() => loadProgress());
  const [currentPage, setCurrentPage] = useState<PageView>(initialProgress.page);
  const [typedCount, setTypedCount] = useState<number>(initialProgress.typedCount);
  const [letterCompleted, setLetterCompleted] = useState<boolean>(
    initialProgress.completed
  );
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);

  // Sync page title from config
  useEffect(() => {
    document.title = `${letterConfig.websiteTitle} — For ${letterConfig.recipientName}`;
  }, []);

  // Persist reading progress locally
  useEffect(() => {
    try {
      const payload: SavedProgress = {
        page: currentPage,
        typedCount,
        completed: letterCompleted,
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
    }
  }, [currentPage, typedCount, letterCompleted]);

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

  const handleProgressChange = useCallback(
    (nextCount: number, completed: boolean) => {
      setTypedCount(nextCount);
      setLetterCompleted(completed);
    },
    []
  );

  const handleReplay = useCallback(() => {
    setTypedCount(0);
    setLetterCompleted(false);
    setCurrentPage('envelope');
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
  }, []);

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
          intensity={currentPage === 'envelope' ? 'subtle' : 'romantic'}
        />

        {/* Custom Desktop Heart Cursor */}
        <HeartCursor />

        {/* Audio & Replay Controls */}
        <AudioControls
          isPlaying={isMusicPlaying}
          isMuted={isMuted}
          showReplay={currentPage !== 'envelope'}
          onToggleMusic={handleToggleMusic}
          onToggleMute={handleToggleMute}
          onReplay={handleReplay}
        />

        {/* Main View Transitions */}
        <main className="relative z-20 min-h-dvh w-full">
          <AnimatePresence mode="wait">
            {currentPage === 'envelope' && (
              <motion.div
                key="page-envelope"
                initial={{ opacity: 0, scale: 0.99 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.99 }}
                transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              >
                <EnvelopeScene
                  onFirstInteraction={handleFirstInteraction}
                  onOpened={() => setCurrentPage('letter')}
                />
              </motion.div>
            )}

            {currentPage === 'letter' && (
              <motion.div
                key="page-letter"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              >
                <LoveLetterView
                  initialTypedCount={typedCount}
                  initialCompleted={letterCompleted}
                  onProgressChange={handleProgressChange}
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
                  onBackToLetter={() => setCurrentPage('letter')}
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
