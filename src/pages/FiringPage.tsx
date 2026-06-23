import { useRef, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import gsap from 'gsap';
import MusicPlayer from '../components/MusicPlayer';
import { useMusic } from '../context/MusicContext';

export default function FiringPage() {
  const navigate = useNavigate();
  const { setPage } = useMusic();
  const [timeLeft, setTimeLeft] = useState(180); // 3 minutes in seconds
  const [isDone, setIsDone] = useState(false);
  const overlayRef = useRef<HTMLDivElement>(null);
  const doorRef = useRef<HTMLDivElement>(null);
  const doneTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => { setPage('firing'); }, [setPage]);

  useEffect(() => {
    // Entrance animation
    if (overlayRef.current) {
      gsap.fromTo(overlayRef.current, { opacity: 0 }, { opacity: 1, duration: 0.8, ease: 'power3.out' });
    }
    if (doorRef.current) {
      gsap.fromTo(doorRef.current, { scale: 0.9, opacity: 0 }, { scale: 1, opacity: 1, duration: 1.0, delay: 0.3, ease: 'back.out(1.5)' });
    }

    // Countdown
    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          setIsDone(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      clearInterval(interval);
      if (doneTimerRef.current) clearTimeout(doneTimerRef.current);
    };
  }, []);

  // Auto-navigate to finished page after countdown ends
  useEffect(() => {
    if (isDone) {
      doneTimerRef.current = setTimeout(() => {
        navigate('/finished');
      }, 2000);
    }
  }, [isDone, navigate]);

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const timeStr = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  const progress = ((180 - timeLeft) / 180) * 100;

  return (
    <div
      className="w-full h-screen flex flex-col relative overflow-hidden"
      style={{ backgroundColor: '#0D0A07' }}
    >
      {/* Ambient glow behind the door */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2
                   w-[500px] h-[500px] rounded-full blur-[120px] pointer-events-none
                   transition-all duration-1000"
        style={{
          backgroundColor: isDone ? '#ff8844' : '#ff5500',
          opacity: isDone ? 0.15 : 0.12,
        }}
      />

      {/* Overlay UI */}
      <div ref={overlayRef} className="relative z-10 flex flex-col h-full">
        {/* Top bar */}
        <div className="flex items-center justify-between px-8 py-5">
          <Link
            to="/"
            className="text-lg font-bold tracking-widest no-underline"
            style={{
              fontFamily: 'Georgia, "Noto Serif SC", "SimSun", serif',
              color: '#8B7355',
            }}
          >
            指尖陶艺
          </Link>
          <span className="text-sm tracking-wide" style={{ color: '#5A4A3A' }}>
            入窑烧制
          </span>
        </div>

        {/* Center: kiln door + countdown */}
        <div className="flex-1 flex flex-col items-center justify-center">
          {/* Kiln door shape */}
          <div ref={doorRef} className="relative flex flex-col items-center">
            {/* Outer arch frame */}
            <div
              className="w-72 h-80 rounded-[120px_120px_24px_24px] relative flex items-center justify-center"
              style={{
                background: 'linear-gradient(180deg, #2A1A0A 0%, #1A0E04 100%)',
                border: '3px solid #3A2510',
                boxShadow: `
                  inset 0 0 80px rgba(255, 100, 0, 0.08),
                  0 0 60px rgba(255, 80, 0, 0.06),
                  0 0 120px rgba(255, 60, 0, 0.03)
                `,
              }}
            >
              {/* Inner glow rectangle */}
              <div
                className="w-44 h-52 rounded-[80px_80px_12px_12px] flex flex-col items-center justify-center gap-4"
                style={{
                  background: 'linear-gradient(180deg, #0A0500 0%, #150A02 100%)',
                  border: '2px solid #4A2A0A',
                  boxShadow: `
                    inset 0 0 40px rgba(255, 80, 0, 0.15),
                    0 0 30px rgba(255, 60, 0, 0.1)
                  `,
                }}
              >
                {/* Bowl silhouette */}
                <svg
                  viewBox="0 0 40 40"
                  className="w-16 h-16"
                  fill="none"
                  stroke={isDone ? '#C4A77D' : '#6B4A2A'}
                  strokeWidth="1"
                  opacity={0.6}
                >
                  <path d="M10 14 Q10 28 20 28 Q30 28 30 14" />
                  <path d="M14 14 L14 12 Q14 10 20 10 Q26 10 26 12 L26 14" />
                </svg>

                {/* Countdown */}
                <div
                  className="text-[clamp(2.5rem,5vw,3.5rem)] font-light tracking-[0.06em]"
                  style={{
                    fontFamily: 'Georgia, "Courier New", monospace',
                    color: isDone ? '#E07B3C' : '#ff8844',
                    textShadow: isDone
                      ? '0 0 30px rgba(224, 123, 60, 0.4)'
                      : '0 0 40px rgba(255, 100, 0, 0.3)',
                  }}
                >
                  {timeStr}
                </div>
              </div>
            </div>

            {/* Fire glow at bottom */}
            <div
              className="w-36 h-2 rounded-full -mt-1 relative"
              style={{
                background: `linear-gradient(90deg, transparent, ${isDone ? '#ff8844' : '#ff5500'}, transparent)`,
                boxShadow: `0 0 20px ${isDone ? 'rgba(255,136,68,0.3)' : 'rgba(255,85,0,0.4)'}`,
                opacity: isDone ? 0.5 : 0.8,
              }}
            />
          </div>

          {/* Status text */}
          <p
            className="mt-10 text-sm tracking-[0.2em]"
            style={{
              color: isDone ? '#C4A77D' : '#8B7355',
              fontFamily: '"PingFang SC", "Microsoft YaHei", sans-serif',
            }}
          >
            {isDone ? '烧制完成' : '窑火正旺，请耐心等待...'}
          </p>

          {/* English subtitle */}
          <p
            className="mt-2 text-xs tracking-wide text-center px-4 max-w-xs leading-relaxed"
            style={{
              color: '#5A4A3A',
              fontFamily: 'Georgia, "Times New Roman", serif',
              fontStyle: 'italic',
            }}
          >
            Your artwork is transforming in the kiln, just like your emotions
          </p>

          {/* Skip button */}
          {!isDone && (
            <button
              onClick={() => navigate('/finished')}
              className="mt-8 px-6 py-2 rounded-full text-xs tracking-wider
                         transition-all duration-300 cursor-pointer
                         hover:bg-white/5 active:scale-95"
              style={{
                backgroundColor: 'transparent',
                border: '1px solid rgba(255,255,255,0.1)',
                color: '#5A4A3A',
                fontFamily: '"PingFang SC", "Microsoft YaHei", sans-serif',
              }}
            >
              直接完成
            </button>
          )}

          {/* Progress bar */}
          <div className="mt-6 w-56 flex flex-col items-center gap-2">
            <div
              className="w-full h-1 rounded-full overflow-hidden"
              style={{ backgroundColor: 'rgba(255,255,255,0.06)' }}
            >
              <div
                className="h-full rounded-full transition-all duration-1000"
                style={{
                  width: `${progress}%`,
                  backgroundColor: isDone ? '#E07B3C' : '#ff6600',
                  boxShadow: `0 0 8px ${isDone ? 'rgba(224,123,60,0.4)' : 'rgba(255,100,0,0.3)'}`,
                }}
              />
            </div>
          </div>

          {/* Done button */}
          {isDone && (
            <p
              className="mt-10 text-sm tracking-wider animate-pulse"
              style={{
                color: '#C4A77D',
                fontFamily: '"PingFang SC", "Microsoft YaHei", sans-serif',
              }}
            >
              即将跳转至成品页面...
            </p>
          )}
        </div>

        {/* Bottom hint */}
        <div className="text-center pb-6">
          <p className="text-xs tracking-wider" style={{ color: '#3A2A1A' }}>
            {isDone ? '作品已烧制完成，可以取出欣赏' : '高温烧制中，陶土正在蜕变'}
          </p>
        </div>
      </div>
      <MusicPlayer />
    </div>
  );
}