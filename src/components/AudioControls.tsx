import { Music, Pause, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react';

interface AudioControlsProps {
  isPlaying: boolean;
  isMuted: boolean;
  showReplay: boolean;
  onToggleMusic: () => void;
  onToggleMute: () => void;
  onReplay: () => void;
}

export function AudioControls({
  isPlaying,
  isMuted,
  showReplay,
  onToggleMusic,
  onToggleMute,
  onReplay,
}: AudioControlsProps) {
  return (
    <nav
      aria-label="Experience controls"
      className="fixed top-4 right-4 z-40 flex items-center gap-2 rounded-full border border-[#c7a46c]/35 bg-[#fbf7ef]/85 px-3 py-1.5 shadow-[0_8px_24px_rgba(59,40,32,0.1)] backdrop-blur-md sm:top-6 sm:right-6"
    >
      <button
        type="button"
        onClick={onToggleMusic}
        aria-label={isPlaying ? 'Pause background music' : 'Play background music'}
        title={isPlaying ? 'Pause music' : 'Play music'}
        className="flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium tracking-wide text-[#5a3e33] transition-colors hover:bg-[#ebd9c1]/60 hover:text-[#6e1e2e] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6e1e2e]"
      >
        <Music className="h-3.5 w-3.5 text-[#8c2d3e]" />
        {isPlaying ? (
          <>
            <Pause className="h-3 w-3" />
            <span className="hidden sm:inline">Pause</span>
          </>
        ) : (
          <>
            <Play className="h-3 w-3" />
            <span className="hidden sm:inline">Play Music</span>
          </>
        )}
      </button>

      <span className="h-3.5 w-px bg-[#c7a46c]/35" aria-hidden="true" />

      <button
        type="button"
        onClick={onToggleMute}
        aria-label={isMuted ? 'Unmute audio' : 'Mute audio'}
        title={isMuted ? 'Unmute' : 'Mute'}
        className="flex items-center justify-center rounded-full p-1.5 text-[#5a3e33] transition-colors hover:bg-[#ebd9c1]/60 hover:text-[#6e1e2e] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6e1e2e]"
      >
        {isMuted ? (
          <VolumeX className="h-3.5 w-3.5 text-[#911d2f]" />
        ) : (
          <Volume2 className="h-3.5 w-3.5" />
        )}
      </button>

      {showReplay && (
        <>
          <span className="h-3.5 w-px bg-[#c7a46c]/35" aria-hidden="true" />
          <button
            type="button"
            onClick={onReplay}
            aria-label="Replay envelope opening experience"
            title="Replay envelope"
            className="flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium tracking-wide text-[#5a3e33] transition-colors hover:bg-[#ebd9c1]/60 hover:text-[#6e1e2e] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6e1e2e]"
          >
            <RotateCcw className="h-3 w-3" />
            <span className="hidden sm:inline">Replay</span>
          </button>
        </>
      )}
    </nav>
  );
}
