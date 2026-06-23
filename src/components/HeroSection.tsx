import { useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import gsap from 'gsap';

export default function HeroSection() {
  const navigate = useNavigate();
  const titleRef = useRef<HTMLHeadingElement>(null);
  const subtitleRef = useRef<HTMLParagraphElement>(null);
  const descRef = useRef<HTMLParagraphElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

    tl.fromTo(
      titleRef.current,
      { y: 40, opacity: 0 },
      { y: 0, opacity: 1, duration: 1.0, delay: 0.3 }
    )
      .fromTo(
        subtitleRef.current,
        { y: 30, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.8 },
        '-=0.5'
      )
      .fromTo(
        descRef.current,
        { y: 20, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.8 },
        '-=0.4'
      )
      .fromTo(
        btnRef.current,
        { y: 20, opacity: 0, scale: 0.95 },
        { y: 0, opacity: 1, scale: 1, duration: 0.7, ease: 'back.out(1.6)' },
        '-=0.3'
      );
  }, []);

  return (
    <div className="flex flex-col items-center justify-center flex-1 px-6 text-center">
      {/* 大标题 */}
      <h1
        ref={titleRef}
        className="text-[clamp(3rem,8vw,5.5rem)] font-normal leading-tight tracking-[0.08em] mb-6"
        style={{
          fontFamily: 'Georgia, "Noto Serif SC", "STSong", "SimSun", serif',
          color: '#4A3728',
        }}
      >
        于指尖求宁静
      </h1>

      {/* 副标题 */}
      <p
        ref={subtitleRef}
        className="text-[clamp(1.2rem,2.5vw,1.6rem)] tracking-[0.3em] mb-4"
        style={{
          fontFamily: '"PingFang SC", "Microsoft YaHei", "Hiragino Sans GB", sans-serif',
          color: '#8B7D6B',
          fontWeight: 300,
        }}
      >
        塑形&nbsp;&nbsp;呼吸&nbsp;&nbsp;疗愈
      </p>

      {/* 小字 */}
      <p
        ref={descRef}
        className="text-[clamp(0.85rem,1.5vw,1rem)] tracking-[0.12em] mb-14"
        style={{
          fontFamily: '"PingFang SC", "Microsoft YaHei", "Hiragino Sans GB", sans-serif',
          color: '#B0A090',
          fontWeight: 300,
        }}
      >
        在每一次温柔的触碰中寻得平静
      </p>

      {/* 按钮 */}
      <button
        ref={btnRef}
        onClick={() => navigate('/workspace')}
        className="group relative flex items-center gap-3 px-10 py-4 rounded-full
                   text-white text-lg font-medium tracking-wider
                   transition-all duration-500 cursor-pointer
                   hover:shadow-2xl hover:shadow-orange-300/30 hover:-translate-y-0.5
                   active:scale-95"
        style={{
          backgroundColor: '#E07B3C',
          border: 'none',
          fontFamily: '"PingFang SC", "Microsoft YaHei", sans-serif',
        }}
      >
        {/* 叶子图标 */}
        <svg
          className="w-5 h-5 transition-transform duration-500 group-hover:rotate-12"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M12 2C8 6 3 10 3 14a9 9 0 0 0 18 0c0-4-5-8-9-12z" />
          <path d="M12 2v10" />
          <path d="M9 7c1.5 1.5 3 3 3 5" />
        </svg>
        点击开始体验
      </button>
    </div>
  );
}