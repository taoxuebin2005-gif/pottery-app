// Shape profile definitions for LatheGeometry
// Each profile traces a full loop: center bottom → outer wall → rim → inner wall → center bottom
// The rim is a SINGLE point (the peak). Inner wall starts slightly below rim to avoid flat ring artifacts.

export type ShapeType = 'bowl' | 'plate' | 'cup' | 'bottle';
export type ToolType = 'press' | 'knead' | 'pat' | 'spin';

export interface ToolInfo {
  id: ToolType;
  label: string;
}

export interface ShapeInfo {
  id: ShapeType;
  label: string;
  profile: [number, number][];
  outerCount: number; // Number of points from center bottom to rim (inclusive)
}

export const shapes: ShapeInfo[] = [
  {
    id: 'bowl',
    label: '碗',
    outerCount: 10,
    profile: [
      // Outer wall: center → foot → body curve → rim
      [0, 0],         // 0: center bottom
      [0.10, 0.01],   // 1: foot base
      [0.08, 0.05],   // 2: foot neck
      [0.20, 0.08],   // 3: bowl bottom
      [0.45, 0.15],   // 4: bowl lower
      [0.68, 0.28],   // 5: bowl mid-low
      [0.82, 0.44],   // 6: bowl mid (widest point)
      [0.80, 0.58],   // 7: bowl upper (starts curving in)
      [0.76, 0.68],   // 8: approaching rim
      [0.72, 0.72],   // 9: RIM (narrower than body)
      // Inner wall: rim → smoothly down to center
      [0.68, 0.69],   // 10: just inside rim
      [0.70, 0.62],   // 11: inner upper
      [0.62, 0.44],   // 12: inner mid (below widest outer)
      [0.48, 0.26],   // 13: inner lower
      [0.30, 0.13],   // 14: inner bottom
      [0.12, 0.07],   // 15: inner foot
      [0.05, 0.04],   // 16: inner foot neck
      [0.02, 0.01],   // 17: inner foot base
      [0, 0],         // 18: close at center
    ],
  },
  {
    id: 'plate',
    label: '盘',
    outerCount: 10,
    profile: [
      [0, 0],
      [0.12, 0.01],
      [0.10, 0.03],
      [0.35, 0.05],
      [0.70, 0.08],
      [0.95, 0.12],
      [1.10, 0.16],
      [1.15, 0.20],
      [1.12, 0.22],
      [1.05, 0.24],   // RIM
      [0.98, 0.22],
      [1.02, 0.18],
      [0.95, 0.14],
      [0.78, 0.10],
      [0.55, 0.07],
      [0.28, 0.05],
      [0.08, 0.03],
      [0.04, 0.01],
      [0, 0],
    ],
  },
  {
    id: 'cup',
    label: '杯',
    outerCount: 10,
    profile: [
      [0, 0],
      [0.08, 0.01],
      [0.06, 0.04],
      [0.18, 0.07],
      [0.40, 0.12],
      [0.52, 0.28],
      [0.58, 0.48],
      [0.60, 0.68],
      [0.58, 0.82],
      [0.55, 0.88],   // RIM
      [0.50, 0.86],
      [0.52, 0.78],
      [0.54, 0.62],
      [0.50, 0.42],
      [0.44, 0.24],
      [0.32, 0.12],
      [0.14, 0.07],
      [0.04, 0.04],
      [0.02, 0.01],
      [0, 0],
    ],
  },
  {
    id: 'bottle',
    label: '瓶',
    outerCount: 12,
    profile: [
      [0, 0],
      [0.08, 0.01],
      [0.06, 0.04],
      [0.20, 0.07],
      [0.50, 0.14],
      [0.72, 0.24],
      [0.85, 0.38],
      [0.82, 0.52],
      [0.60, 0.60],
      [0.30, 0.70],
      [0.22, 0.88],
      [0.18, 0.95],   // RIM
      [0.15, 0.93],
      [0.16, 0.86],
      [0.18, 0.68],
      [0.28, 0.58],
      [0.56, 0.50],
      [0.74, 0.38],
      [0.77, 0.22],
      [0.62, 0.13],
      [0.42, 0.07],
      [0.16, 0.04],
      [0.04, 0.01],
      [0, 0],
    ],
  },
];

export function getShapeProfile(shape: ShapeType): number[] {
  const info = shapes.find((s) => s.id === shape);
  return info ? info.profile.map((p) => p[0]) : shapes[0].profile.map((p) => p[0]);
}

export function getShapeData(shape: ShapeType): ShapeInfo {
  return shapes.find((s) => s.id === shape) ?? shapes[0];
}

export const tools: ToolInfo[] = [
  { id: 'press', label: '压' },
  { id: 'knead', label: '揉' },
  { id: 'pat', label: '拍' },
  { id: 'spin', label: '转' },
];