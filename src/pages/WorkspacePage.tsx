import { useRef, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import gsap from 'gsap';
import BowlCanvas from '../components/BowlCanvas';
import MusicPlayer from '../components/MusicPlayer';
import { shapes, tools, type ToolType } from '../data/shapes';
import { usePottery } from '../context/PotteryContext';
import { useMusic } from '../context/MusicContext';

const colors = [
  { value: '#C4A77D', label: '陶土原色' },
  { value: '#8BA89A', label: '青瓷' },
  { value: '#E8DDD0', label: '白瓷' },
  { value: '#C47A5A', label: '赤陶' },
  { value: '#5A4A3A', label: '黑釉' },
  { value: '#7B8DBF', label: '蓝釉' },
];

export default function WorkspacePage() {
  const navigate = useNavigate();
  const { shape, setShape, profile, setProfile, color, setColor } = usePottery();
  const { setPage } = useMusic();
  const [activeTool, setActiveTool] = useState<ToolType>('knead');

  useEffect(() => { setPage('workspace'); }, [setPage]);
  const leftRef = useRef<HTMLDivElement>(null);
  const rightRef = useRef<HTMLDivElement>(null);
  const topBarRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

    tl.fromTo(
      topBarRef.current,
      { y: -20, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.5 }
    )
      .fromTo(
        leftRef.current,
        { opacity: 0, scale: 0.98 },
        { opacity: 1, scale: 1, duration: 0.6 },
        '-=0.2'
      )
      .fromTo(
        rightRef.current,
        { x: 30, opacity: 0 },
        { x: 0, opacity: 1, duration: 0.5 },
        '-=0.3'
      );
  }, []);

  return (
    <div
      className="w-full h-screen flex flex-col"
      style={{ backgroundColor: '#F5F0E8' }}
    >
      {/* 顶部栏 */}
      <div
        ref={topBarRef}
        className="flex items-center justify-between px-8 py-4 border-b"
        style={{ borderColor: '#E0D5C5' }}
      >
        <Link
          to="/"
          className="text-lg font-bold tracking-widest no-underline"
          style={{
            fontFamily: 'Georgia, "Noto Serif SC", "SimSun", serif',
            color: '#5D4E37',
          }}
        >
          指尖陶艺
        </Link>
        <span
          className="text-sm tracking-wide"
          style={{ color: '#8B7D6B' }}
        >
          工作台
        </span>
        <button
          onClick={() => navigate('/')}
          className="text-sm tracking-wide px-4 py-1.5 rounded-lg
                     transition-all duration-300 cursor-pointer
                     hover:bg-black/5"
          style={{
            backgroundColor: 'transparent',
            border: '1px solid #D0C8BB',
            color: '#8B7D6B',
            fontFamily: '"PingFang SC", "Microsoft YaHei", sans-serif',
          }}
        >
          退出
        </button>
      </div>

      {/* 主体区域 */}
      <div className="flex flex-1 overflow-hidden">
        {/* 左侧 3D 画布区域 */}
        <div
          ref={leftRef}
          className="flex-1 m-4 rounded-2xl relative overflow-hidden"
          style={{
            backgroundColor: '#EDE4D8',
            border: '1px solid #E0D5C5',
          }}
        >
          <BowlCanvas shape={shape} tool={activeTool} color={color} profile={profile} onProfileChange={setProfile} />
        </div>

        {/* 右侧工具面板 */}
        <div
          ref={rightRef}
          className="w-72 m-4 ml-0 rounded-2xl p-6 flex flex-col gap-6 overflow-y-auto"
          style={{
            backgroundColor: '#FFFFFF',
            border: '1px solid #E0D5C5',
          }}
        >
          {/* 第一块：形状 */}
          <div>
            <h3
              className="text-sm font-semibold tracking-wider mb-4"
              style={{
                fontFamily: '"PingFang SC", "Microsoft YaHei", sans-serif',
                color: '#5D4E37',
              }}
            >
              形状
            </h3>
            <div className="grid grid-cols-4 gap-3">
              {shapes.map((s) => {
                const isActive = shape === s.id;
                return (
                  <button
                    key={s.id}
                    onClick={() => setShape(s.id)}
                    className="flex flex-col items-center gap-2 p-2.5 rounded-xl
                               transition-all duration-300 cursor-pointer"
                    style={{
                      backgroundColor: isActive ? 'rgba(224, 123, 60, 0.08)' : '#F8F5F0',
                      border: isActive
                        ? '1px solid rgba(224, 123, 60, 0.3)'
                        : '1px solid #E8E0D5',
                    }}
                  >
                    {/* Shape icon */}
                    <svg
                      viewBox="0 0 40 40"
                      className="w-8 h-8"
                      fill="none"
                      stroke={isActive ? '#E07B3C' : '#8B7D6B'}
                      strokeWidth="1.5"
                      strokeLinecap="round"
                    >
                      {s.id === 'bowl' && (
                        <>
                          <path d="M10 14 Q10 28 20 28 Q30 28 30 14" />
                          <path d="M14 14 L14 12 Q14 10 20 10 Q26 10 26 12 L26 14" />
                          <line x1="12" y1="18" x2="28" y2="18" strokeWidth="1" opacity="0.4" />
                        </>
                      )}
                      {s.id === 'plate' && (
                        <>
                          <ellipse cx="20" cy="22" rx="14" ry="4" />
                          <path d="M6 22 Q4 18 12 14 Q20 12 28 14 Q36 18 34 22" />
                          <line x1="8" y1="20" x2="32" y2="20" strokeWidth="1" opacity="0.4" />
                        </>
                      )}
                      {s.id === 'cup' && (
                        <>
                          <path d="M12 10 L12 24 Q12 28 20 28 Q28 28 28 24 L28 10" />
                          <line x1="12" y1="14" x2="28" y2="14" strokeWidth="1" opacity="0.4" />
                          <path d="M22 8 Q24 6 28 6 Q30 6 30 8 L30 10" />
                        </>
                      )}
                      {s.id === 'bottle' && (
                        <>
                          <path d="M16 10 L16 8 Q16 6 20 6 Q24 6 24 8 L24 10" />
                          <path d="M16 10 Q14 12 14 16 Q14 24 18 26 Q20 27 20 28" />
                          <path d="M24 10 Q26 12 26 16 Q26 24 22 26 Q20 27 20 28" />
                          <line x1="14" y1="20" x2="26" y2="20" strokeWidth="1" opacity="0.4" />
                        </>
                      )}
                    </svg>
                    <span
                      className="text-xs tracking-wide"
                      style={{
                        color: isActive ? '#E07B3C' : '#8B7D6B',
                        fontFamily: '"PingFang SC", "Microsoft YaHei", sans-serif',
                      }}
                    >
                      {s.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 分割线 */}
          <div style={{ borderTop: '1px solid #E8E0D5' }} />

          {/* 第二块：工具 */}
          <div>
            <h3
              className="text-sm font-semibold tracking-wider mb-4"
              style={{
                fontFamily: '"PingFang SC", "Microsoft YaHei", sans-serif',
                color: '#5D4E37',
              }}
            >
              工具
            </h3>
            <div className="grid grid-cols-4 gap-3">
              {tools.map((t) => {
                const isActive = activeTool === t.id;
                const isPlaceholder = t.id !== 'knead';
                return (
                  <button
                    key={t.id}
                    onClick={() => setActiveTool(t.id)}
                    disabled={isPlaceholder}
                    className="flex flex-col items-center gap-2 p-2.5 rounded-xl
                               transition-all duration-300 relative"
                    style={{
                      backgroundColor: isActive ? 'rgba(224, 123, 60, 0.08)' : '#F8F5F0',
                      border: isActive
                        ? '1px solid rgba(224, 123, 60, 0.3)'
                        : '1px solid #E8E0D5',
                      cursor: isPlaceholder ? 'not-allowed' : 'pointer',
                      opacity: isPlaceholder ? 0.5 : 1,
                    }}
                    title={isPlaceholder ? '即将上线' : t.label}
                  >
                    <span className="text-xl">
                      {t.id === 'press' && '↓'}
                      {t.id === 'knead' && '✋'}
                      {t.id === 'pat' && '👏'}
                      {t.id === 'spin' && '🔄'}
                    </span>
                    <span
                      className="text-xs tracking-wide"
                      style={{
                        color: isActive ? '#E07B3C' : '#8B7D6B',
                        fontFamily: '"PingFang SC", "Microsoft YaHei", sans-serif',
                      }}
                    >
                      {t.label}
                    </span>
                    {isPlaceholder && (
                      <span
                        className="absolute -top-1 -right-1 text-[9px] px-1 py-0.5 rounded-full"
                        style={{
                          backgroundColor: '#E8E0D5',
                          color: '#8B7D6B',
                        }}
                      >
                        soon
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 分割线 */}
          <div style={{ borderTop: '1px solid #E8E0D5' }} />

          {/* 第三块：颜色 */}
          <div>
            <h3
              className="text-sm font-semibold tracking-wider mb-4"
              style={{
                fontFamily: '"PingFang SC", "Microsoft YaHei", sans-serif',
                color: '#5D4E37',
              }}
            >
              颜色
            </h3>
            <div className="flex gap-3 flex-wrap">
              {colors.map((c) => {
                const isActive = color === c.value;
                return (
                  <button
                    key={c.value}
                    onClick={() => setColor(c.value)}
                    className="flex flex-col items-center gap-1.5 group"
                    title={c.label}
                  >
                    <span
                      className="w-7 h-7 rounded-full block transition-all duration-300"
                      style={{
                        backgroundColor: c.value,
                        boxShadow: isActive
                          ? `0 0 0 2px #F5F0E8, 0 0 0 4px #E07B3C`
                          : `0 0 0 2px #F5F0E8, 0 0 0 3px #E0D5C5`,
                        transform: isActive ? 'scale(1.15)' : 'scale(1)',
                      }}
                    />
                    <span
                      className="text-[10px] tracking-wide opacity-0 group-hover:opacity-100 transition-opacity"
                      style={{
                        color: isActive ? '#E07B3C' : '#8B7D6B',
                        fontFamily: '"PingFang SC", "Microsoft YaHei", sans-serif',
                      }}
                    >
                      {c.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 分割线 */}
          <div style={{ borderTop: '1px solid #E8E0D5' }} />

          {/* 转盘转速 */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs tracking-wide" style={{ color: '#8B7D6B' }}>
                转盘转速
              </span>
              <span className="text-xs font-mono" style={{ color: '#E07B3C' }}>
                1.5x
              </span>
            </div>
            <div
              className="w-full h-1.5 rounded-full"
              style={{ backgroundColor: '#EDE4D8' }}
            >
              <div
                className="h-full rounded-full"
                style={{ width: '50%', backgroundColor: '#E07B3C' }}
              />
            </div>
          </div>

          {/* 力度 */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs tracking-wide" style={{ color: '#8B7D6B' }}>
                力度
              </span>
              <span className="text-xs font-mono" style={{ color: '#E07B3C' }}>
                0.5
              </span>
            </div>
            <div
              className="w-full h-1.5 rounded-full"
              style={{ backgroundColor: '#EDE4D8' }}
            >
              <div
                className="h-full rounded-full"
                style={{ width: '33%', backgroundColor: '#E07B3C' }}
              />
            </div>
          </div>

          {/* 入窑烧制按钮 */}
          <button
            onClick={() => navigate('/firing')}
            className="mt-2 w-full py-3 px-4 rounded-full text-white text-sm font-medium tracking-wider
                       transition-all duration-500 cursor-pointer
                       hover:shadow-2xl hover:shadow-orange-300/20 hover:-translate-y-0.5
                       active:scale-95"
            style={{
              backgroundColor: '#E07B3C',
              border: 'none',
              fontFamily: '"PingFang SC", "Microsoft YaHei", sans-serif',
            }}
          >
            🔥 入窑烧制
          </button>
        </div>
      </div>

      {/* 底部进度条 */}
      <div
        className="px-6 py-3 border-t"
        style={{
          backgroundColor: '#FFFFFF',
          borderColor: '#E0D5C5',
        }}
      >
        <div className="flex items-center gap-4 max-w-2xl mx-auto">
          <span
            className="text-xs tracking-wider whitespace-nowrap"
            style={{
              color: '#8B7D6B',
              fontFamily: '"PingFang SC", "Microsoft YaHei", sans-serif',
            }}
          >
            塑形进度
          </span>
          <div
            className="flex-1 h-2 rounded-full relative overflow-hidden"
            style={{ backgroundColor: '#EDE4D8' }}
          >
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{
                width: '50%',
                backgroundColor: '#E07B3C',
              }}
            />
          </div>
          <span
            className="text-xs font-mono tracking-wider whitespace-nowrap"
            style={{ color: '#E07B3C' }}
          >
            50%
          </span>
        </div>
      </div>
      <MusicPlayer />
    </div>
  );
}