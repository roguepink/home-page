export type HaneBox = { x: number; y: number; w: number; h: number; r: number };
export type HaneStage = {
  start(): void;
  still(): void;
  rally(): boolean;
  tilt(x: number, y: number): void;
  show(v: boolean): void;
  resize(): void;
  at(t: number, x?: number, y?: number): void;
  readonly end: number;
  readonly busy: boolean;
  dispose(): void;
};
export function createHane(canvas: HTMLCanvasElement, box: () => HaneBox): HaneStage | null;
