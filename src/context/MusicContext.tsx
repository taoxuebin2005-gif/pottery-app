import { createContext, useContext, useState, useRef, useEffect, useCallback, type ReactNode } from 'react';
import { musicManifest } from '../data/musicManifest';

export interface Track {
  id: string;
  name: string;
  url: string;
}

type PageId = 'home' | 'workspace' | 'firing';

function buildPlaylist(page: PageId): Track[] {
  const files = musicManifest[page] ?? [];
  return files.map((file, i) => ({
    id: `${page}-${i}`,
    name: file.replace(/\.mp3$/i, ''),
    url: `/music/${page}/${file}`,
  }));
}

interface MusicContextType {
  playlist: Track[];
  currentIndex: number;
  currentTrack: Track;
  isPlaying: boolean;
  volume: number;
  currentTime: number;
  duration: number;
  play: () => void;
  pause: () => void;
  toggle: () => void;
  next: () => void;
  prev: () => void;
  setVolume: (v: number) => void;
  seek: (t: number) => void;
  setPage: (page: PageId) => void;
}

const MusicContext = createContext<MusicContextType | null>(null);

function getStoredVolume(): number {
  try {
    const v = localStorage.getItem('pottery-music-volume');
    return v ? parseFloat(v) : 0.3;
  } catch { return 0.3; }
}

function storeVolume(v: number) {
  try { localStorage.setItem('pottery-music-volume', String(v)); } catch { /* */ }
}

export function MusicProvider({ children }: { children: ReactNode }) {
  const [playlist, setPlaylist] = useState<Track[]>(() => buildPlaylist('home'));
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolumeState] = useState(getStoredVolume);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const pageRef = useRef<PageId>('home');
  const skipRef = useRef(false);

  const currentTrack = playlist[currentIndex] ?? playlist[0];

  // Initialize audio element
  useEffect(() => {
    const audio = new Audio();
    audio.loop = false;
    audio.volume = getStoredVolume();
    audioRef.current = audio;

    const onTimeUpdate = () => setCurrentTime(audio.currentTime);
    const onDuration = () => setDuration(audio.duration);
    const onEnded = () => {
      setCurrentIndex((prev) => (prev + 1) % playlist.length);
    };
    const onPlay = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);

    audio.addEventListener('timeupdate', onTimeUpdate);
    audio.addEventListener('durationchange', onDuration);
    audio.addEventListener('ended', onEnded);
    audio.addEventListener('play', onPlay);
    audio.addEventListener('pause', onPause);

    return () => {
      audio.removeEventListener('timeupdate', onTimeUpdate);
      audio.removeEventListener('durationchange', onDuration);
      audio.removeEventListener('ended', onEnded);
      audio.removeEventListener('play', onPlay);
      audio.removeEventListener('pause', onPause);
      audio.pause();
      audio.src = '';
    };
  }, []);

  // Load track when index changes
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !currentTrack) return;
    if (skipRef.current) {
      skipRef.current = false;
      return;
    }
    const wasPlaying = !audio.paused;
    audio.src = currentTrack.url;
    audio.load();
    setCurrentTime(0);
    setDuration(0);
    if (wasPlaying) {
      audio.play().catch(() => {});
    }
  }, [currentIndex]);

  const play = useCallback(() => {
    audioRef.current?.play().catch(() => {});
  }, []);

  const pause = useCallback(() => {
    audioRef.current?.pause();
  }, []);

  const toggle = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      audio.play().catch(() => {});
    } else {
      audio.pause();
    }
  }, []);

  const next = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % playlist.length);
  }, [playlist.length]);

  const prev = useCallback(() => {
    setCurrentIndex((prev) => (prev - 1 + playlist.length) % playlist.length);
  }, [playlist.length]);

  const setVolume = useCallback((v: number) => {
    setVolumeState(v);
    storeVolume(v);
    if (audioRef.current) audioRef.current.volume = v;
  }, []);

  const seek = useCallback((t: number) => {
    if (audioRef.current) {
      audioRef.current.currentTime = t;
      setCurrentTime(t);
    }
  }, []);

  const setPage = useCallback((page: PageId) => {
    if (pageRef.current === page) return;
    pageRef.current = page;
    const newList = buildPlaylist(page);
    setPlaylist(newList);
    setCurrentIndex(0);
    skipRef.current = true;
    const audio = audioRef.current;
    if (!audio) return;
    const wasPlaying = !audio.paused;
    if (newList.length > 0) {
      audio.src = newList[0].url;
      audio.load();
      setCurrentTime(0);
      setDuration(0);
      if (wasPlaying) {
        audio.play().catch(() => {});
      }
    }
  }, []);

  return (
    <MusicContext.Provider
      value={{
        playlist,
        currentIndex,
        currentTrack: currentTrack ?? { id: '', name: '', url: '' },
        isPlaying,
        volume,
        currentTime,
        duration,
        play,
        pause,
        toggle,
        next,
        prev,
        setVolume,
        seek,
        setPage,
      }}
    >
      {children}
    </MusicContext.Provider>
  );
}

export function useMusic() {
  const ctx = useContext(MusicContext);
  if (!ctx) throw new Error('useMusic must be used within MusicProvider');
  return ctx;
}