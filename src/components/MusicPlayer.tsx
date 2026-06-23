import { useState, useCallback } from 'react';
import { useMusic } from '../context/MusicContext';

function formatTime(s: number): string {
  if (!isFinite(s) || s < 0) return '0:00';
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60);
  return `${m}:${String(sec).padStart(2, '0')}`;
}

export default function MusicPlayer() {
  const {
    currentTrack,
    isPlaying,
    volume,
    currentTime,
    duration,
    toggle,
    next,
    prev,
    setVolume,
    seek,
  } = useMusic();

  const [expanded, setExpanded] = useState(false);
  const [dragging, setDragging] = useState(false);

  const handleSeek = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const t = parseFloat(e.target.value);
      seek(t);
    },
    [seek]
  );

  const handleProgressMouseDown = () => setDragging(true);
  const handleProgressMouseUp = () => setDragging(false);

  return (
    <div
      className="fixed bottom-5 right-5 z-50 flex flex-col gap-2
                 rounded-2xl backdrop-blur-md shadow-lg transition-all duration-300"
      style={{
        backgroundColor: 'rgba(255,255,255,0.35)',
        border: '1px solid rgba(255,255,255,0.3)',
        padding: expanded ? '12px 16px' : '8px 14px',
        minWidth: expanded ? '280px' : 'auto',
      }}
      onMouseEnter={() => setExpanded(true)}
      onMouseLeave={() => { if (!dragging) setExpanded(false); }}
    >
      {/* Main controls row */}
      <div className="flex items-center gap-3">
        {/* Prev */}
        <button
          onClick={prev}
          className="w-6 h-6 flex items-center justify-center flex-shrink-0
                     transition-opacity duration-300 cursor-pointer"
          style={{
            backgroundColor: 'transparent',
            border: 'none',
            color: '#8B7D6B',
            opacity: expanded ? 1 : 0,
            width: expanded ? '24px' : '0px',
            overflow: 'hidden',
          }}
          title="上一首"
        >
          <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="currentColor">
            <path d="M6 6h2v12H6zm3.5 6l8.5 6V6z" />
          </svg>
        </button>

        {/* Play/Pause */}
        <button
          onClick={toggle}
          className="w-9 h-9 rounded-full flex items-center justify-center
                     transition-all duration-300 cursor-pointer flex-shrink-0"
          style={{
            backgroundColor: isPlaying ? 'rgba(224,123,60,0.15)' : 'rgba(139,125,107,0.1)',
            border: 'none',
            color: isPlaying ? '#E07B3C' : '#8B7D6B',
          }}
          title={isPlaying ? '暂停' : '播放'}
        >
          {isPlaying ? (
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
              <rect x="6" y="4" width="4" height="16" rx="1" />
              <rect x="14" y="4" width="4" height="16" rx="1" />
            </svg>
          ) : (
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
              <path d="M8 5v14l11-7z" />
            </svg>
          )}
        </button>

        {/* Next */}
        <button
          onClick={next}
          className="w-6 h-6 flex items-center justify-center flex-shrink-0
                     transition-opacity duration-300 cursor-pointer"
          style={{
            backgroundColor: 'transparent',
            border: 'none',
            color: '#8B7D6B',
            opacity: expanded ? 1 : 0,
            width: expanded ? '24px' : '0px',
            overflow: 'hidden',
          }}
          title="下一首"
        >
          <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="currentColor">
            <path d="M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z" />
          </svg>
        </button>

        {/* Track name */}
        <span
          className="text-xs tracking-wider whitespace-nowrap"
          style={{
            color: '#8B7D6B',
            fontFamily: '"PingFang SC", "Microsoft YaHei", sans-serif',
          }}
        >
          {currentTrack.name}
        </span>
      </div>

      {/* Expanded controls: progress + volume */}
      <div
        className="flex flex-col gap-2 transition-all duration-300 overflow-hidden"
        style={{
          maxHeight: expanded ? '60px' : '0px',
          opacity: expanded ? 1 : 0,
        }}
      >
        {/* Progress bar */}
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-mono" style={{ color: '#B0A090' }}>
            {formatTime(currentTime)}
          </span>
          <input
            type="range"
            min="0"
            max={duration || 0}
            step="0.1"
            value={currentTime}
            onChange={handleSeek}
            onMouseDown={handleProgressMouseDown}
            onMouseUp={handleProgressMouseUp}
            className="flex-1 h-1 rounded-full appearance-none cursor-pointer"
            style={{
              accentColor: '#E07B3C',
              backgroundColor: 'rgba(139,125,107,0.2)',
            }}
          />
          <span className="text-[10px] font-mono" style={{ color: '#B0A090' }}>
            {formatTime(duration)}
          </span>
        </div>

        {/* Volume */}
        <div className="flex items-center gap-2">
          <svg className="w-3 h-3 flex-shrink-0" viewBox="0 0 24 24" fill="#B0A090">
            <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02z" />
          </svg>
          <input
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={volume}
            onChange={(e) => setVolume(parseFloat(e.target.value))}
            className="flex-1 h-1 rounded-full appearance-none cursor-pointer"
            style={{
              accentColor: '#E07B3C',
              backgroundColor: 'rgba(139,125,107,0.2)',
            }}
          />
        </div>
      </div>
    </div>
  );
}