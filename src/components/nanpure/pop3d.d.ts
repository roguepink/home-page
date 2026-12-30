export type PopBox = { x: number; y: number; w: number; h: number; r: number };
export type PopStage = {
  start(): void;
  still(): void;
  again(): boolean;
  tilt(x: number, y: number): void;
  show(v: boolean): void;
  resize(): void;
  at(t: number, again?: boolean): void;
  readonly end: number;
  readonly busy: boolean;
  dispose(): void;
};
/** fonts = 字の書体の名前(next/font の style.fontFamily) */
export function createPop(canvas: HTMLCanvasElement, box: () => PopBox, fonts?: { pop?: string; maru?: string }): PopStage | null;
