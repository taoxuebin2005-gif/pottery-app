import Navbar from '../components/Navbar';
import HeroSection from '../components/HeroSection';
import MusicPlayer from '../components/MusicPlayer';
import { useMusic } from '../context/MusicContext';
import { useEffect } from 'react';

export default function HomePage() {
  const { setPage } = useMusic();
  useEffect(() => { setPage('home'); }, [setPage]);

  return (
    <div
      className="relative w-full min-h-screen flex flex-col"
      style={{ backgroundColor: '#F5F0E8' }}
    >
      <Navbar />
      <HeroSection />
      <MusicPlayer />
    </div>
  );
}