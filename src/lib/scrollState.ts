export interface ScrollState {
  /** Normalized overall page scroll progress from 0 to 1 */
  progress: number;
  /** Target scroll progress written by GSAP ScrollTrigger */
  targetProgress: number;
  /** Pointer X normalized to [-1, 1] */
  mouseX: number;
  /** Pointer Y normalized to [-1, 1] */
  mouseY: number;
  /** Active section index (0..4) */
  activeSection: number;
  /** Explicit user toggle for exploded inspection */
  inspectExplode: boolean;
  /** Subtle ambient lighting preset shift (0..1) */
  accentShift: number;
  /** Interactive studio lighting preset for Section 4 */
  lightingPreset: "studio" | "cyan" | "violet" | "obsidian";
  /** Whether the 3D scene has rendered its first frame */
  sceneReady: boolean;
  /** Whether user prefers reduced motion */
  reducedMotion: boolean;
}

export const scrollState: ScrollState = {
  progress: 0,
  targetProgress: 0,
  mouseX: 0,
  mouseY: 0,
  activeSection: 0,
  inspectExplode: false,
  accentShift: 0,
  lightingPreset: "cyan",
  sceneReady: false,
  reducedMotion: false,
};

export function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

export function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}
