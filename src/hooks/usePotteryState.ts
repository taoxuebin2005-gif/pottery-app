import { useState, useCallback } from 'react';

export type Tool = 'push' | 'pull' | 'smooth' | 'carve';

export interface PotteryState {
  wheelSpeed: number;
  tool: Tool;
  toolSize: number;
  clayHeight: number;
  clayRadius: number;
  isSpinning: boolean;
  deformation: number[];
}

const initialState: PotteryState = {
  wheelSpeed: 1.5,
  tool: 'push',
  toolSize: 0.5,
  clayHeight: 3.0,
  clayRadius: 1.2,
  isSpinning: true,
  deformation: [],
};

export function usePotteryState() {
  const [state, setState] = useState<PotteryState>(initialState);

  const setWheelSpeed = useCallback((speed: number) => {
    setState((s) => ({ ...s, wheelSpeed: speed }));
  }, []);

  const setTool = useCallback((tool: Tool) => {
    setState((s) => ({ ...s, tool }));
  }, []);

  const setToolSize = useCallback((size: number) => {
    setState((s) => ({ ...s, toolSize: size }));
  }, []);

  const toggleSpin = useCallback(() => {
    setState((s) => ({ ...s, isSpinning: !s.isSpinning }));
  }, []);

  const resetClay = useCallback(() => {
    setState((s) => ({
      ...s,
      clayHeight: initialState.clayHeight,
      clayRadius: initialState.clayRadius,
      deformation: [],
    }));
  }, []);

  return {
    state,
    setWheelSpeed,
    setTool,
    setToolSize,
    toggleSpin,
    resetClay,
  };
}