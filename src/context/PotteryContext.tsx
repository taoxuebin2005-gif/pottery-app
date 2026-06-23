import { createContext, useContext, useState, useCallback, type ReactNode } from 'react';
import type { ShapeType } from '../data/shapes';
import { getShapeProfile } from '../data/shapes';

interface PotteryContextType {
  shape: ShapeType;
  setShape: (shape: ShapeType) => void;
  profile: number[];
  setProfile: (profile: number[]) => void;
  color: string;
  setColor: (color: string) => void;
}

const PotteryContext = createContext<PotteryContextType | null>(null);

export function PotteryProvider({ children }: { children: ReactNode }) {
  const [shape, setShape] = useState<ShapeType>('bowl');
  const [profile, setProfile] = useState<number[]>(() => getShapeProfile('bowl'));
  const [color, setColor] = useState('#C4A77D');

  const handleSetShape = useCallback((newShape: ShapeType) => {
    setShape(newShape);
    setProfile(getShapeProfile(newShape));
  }, []);

  return (
    <PotteryContext.Provider
      value={{
        shape,
        setShape: handleSetShape,
        profile,
        setProfile,
        color,
        setColor,
      }}
    >
      {children}
    </PotteryContext.Provider>
  );
}

export function usePottery() {
  const ctx = useContext(PotteryContext);
  if (!ctx) throw new Error('usePottery must be used within PotteryProvider');
  return ctx;
}