import type { Tool } from '../hooks/usePotteryState';
import gsap from 'gsap';
import { useRef, useEffect } from 'react';

interface ToolbarProps {
  currentTool: Tool;
  onToolChange: (tool: Tool) => void;
}

const tools: { id: Tool; label: string; icon: string; description: string }[] = [
  { id: 'push', label: '按压', icon: '⊖', description: '向内按压粘土' },
  { id: 'pull', label: '拉伸', icon: '⊕', description: '向外拉伸粘土' },
  { id: 'smooth', label: '平滑', icon: '≋', description: '平滑表面' },
  { id: 'carve', label: '雕刻', icon: '⊘', description: '精细雕刻凹槽' },
];

export default function Toolbar({ currentTool, onToolChange }: ToolbarProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (containerRef.current) {
      gsap.fromTo(
        containerRef.current.children,
        { y: 20, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.4, stagger: 0.08, ease: 'back.out(1.4)' }
      );
    }
  }, []);

  return (
    <div
      ref={containerRef}
      className="absolute top-4 left-1/2 -translate-x-1/2 flex gap-2 z-10"
    >
      {tools.map((tool) => (
        <button
          key={tool.id}
          onClick={() => onToolChange(tool.id)}
          className={`
            group relative flex flex-col items-center gap-1 px-5 py-3 rounded-xl
            backdrop-blur-md border transition-all duration-300
            ${
              currentTool === tool.id
                ? 'bg-purple-500/80 border-purple-400 text-white shadow-lg shadow-purple-300/40 scale-105'
                : 'bg-white/70 border-gray-200 text-gray-500 hover:bg-white/90 hover:border-gray-300 hover:text-gray-700'
            }
          `}
          title={tool.description}
        >
          <span className="text-2xl">{tool.icon}</span>
          <span className="text-xs font-medium tracking-wide">{tool.label}</span>
          {/* Tooltip */}
          <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
            <span className="text-[10px] text-gray-500 whitespace-nowrap bg-white/90 px-2 py-1 rounded shadow-sm">
              {tool.description}
            </span>
          </div>
        </button>
      ))}
    </div>
  );
}