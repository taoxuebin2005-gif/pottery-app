import { useRef, useEffect } from 'react';
import gsap from 'gsap';

interface ControlPanelProps {
  wheelSpeed: number;
  toolSize: number;
  isSpinning: boolean;
  onSpeedChange: (speed: number) => void;
  onToolSizeChange: (size: number) => void;
  onToggleSpin: () => void;
  onReset: () => void;
}

export default function ControlPanel({
  wheelSpeed,
  toolSize,
  isSpinning,
  onSpeedChange,
  onToolSizeChange,
  onToggleSpin,
  onReset,
}: ControlPanelProps) {
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (panelRef.current) {
      gsap.fromTo(
        panelRef.current,
        { x: 40, opacity: 0 },
        { x: 0, opacity: 1, duration: 0.6, delay: 0.3, ease: 'power3.out' }
      );
    }
  }, []);

  return (
    <div
      ref={panelRef}
      className="absolute right-4 top-4 bottom-4 w-64 flex flex-col gap-4 z-10"
    >
      {/* Control Card */}
      <div className="flex-1 bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-5 flex flex-col gap-5">
        <h3 className="text-sm font-semibold text-purple-300 tracking-wider uppercase">
          控制面板
        </h3>

        {/* Spin Toggle */}
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-300">转盘</span>
          <button
            onClick={onToggleSpin}
            className={`
              relative w-14 h-7 rounded-full transition-all duration-300
              ${isSpinning ? 'bg-purple-500' : 'bg-gray-600'}
            `}
          >
            <span
              className={`
                absolute top-0.5 left-0.5 w-6 h-6 rounded-full bg-white
                transition-transform duration-300 shadow-md
                ${isSpinning ? 'translate-x-7' : 'translate-x-0'}
              `}
            />
          </button>
        </div>

        {/* Wheel Speed */}
        <div className="flex flex-col gap-2">
          <div className="flex justify-between">
            <span className="text-sm text-gray-300">转速</span>
            <span className="text-xs text-purple-400 font-mono">
              {wheelSpeed.toFixed(1)}x
            </span>
          </div>
          <input
            type="range"
            min="0.2"
            max="3"
            step="0.1"
            value={wheelSpeed}
            onChange={(e) => onSpeedChange(parseFloat(e.target.value))}
            className="w-full h-2 rounded-full appearance-none cursor-pointer
              bg-white/10 accent-purple-500
              [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4
              [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:rounded-full
              [&::-webkit-slider-thumb]:bg-purple-400 [&::-webkit-slider-thumb]:shadow-lg
              [&::-webkit-slider-thumb]:cursor-pointer"
          />
        </div>

        {/* Tool Size */}
        <div className="flex flex-col gap-2">
          <div className="flex justify-between">
            <span className="text-sm text-gray-300">力度</span>
            <span className="text-xs text-purple-400 font-mono">
              {toolSize.toFixed(1)}
            </span>
          </div>
          <input
            type="range"
            min="0.2"
            max="1.5"
            step="0.1"
            value={toolSize}
            onChange={(e) => onToolSizeChange(parseFloat(e.target.value))}
            className="w-full h-2 rounded-full appearance-none cursor-pointer
              bg-white/10 accent-purple-500
              [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4
              [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:rounded-full
              [&::-webkit-slider-thumb]:bg-purple-400 [&::-webkit-slider-thumb]:shadow-lg
              [&::-webkit-slider-thumb]:cursor-pointer"
          />
        </div>

        {/* Reset Button */}
        <button
          onClick={onReset}
          className="mt-auto w-full py-2.5 px-4 rounded-xl
            bg-red-500/10 border border-red-500/30 text-red-300
            hover:bg-red-500/20 hover:border-red-500/50 hover:text-red-200
            transition-all duration-300 text-sm font-medium"
        >
          重置粘土
        </button>
      </div>

      {/* Tips */}
      <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-4">
        <p className="text-xs text-gray-500 leading-relaxed">
          💡 <span className="text-gray-400">提示：</span>
          在粘土上拖拽鼠标来塑造形状。尝试不同工具和力度组合。
        </p>
      </div>
    </div>
  );
}