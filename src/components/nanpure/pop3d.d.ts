export type PopBox = { x: number; y: number; w: number; h: number; r: number };
export type PopStage = {
  start(): void;
  still(): void;
  again(): boolean;
  tilt(x: number, y: number): void;
  show(v: boolean): void;
  resize(): void;
  at(t: number): void;
  readonly end: number;
  readonly busy: boolean;
  dispose(): void;
};
export function createPop(
  canvas: HTMLCanvasElement,
  box: () => PopBox,
  fonts?: { pop?: string; maru?: string },
  sheet?: HTMLImageElement | null,
  onStep?: ((n: number) => void) | null,
): PopStage | null;
