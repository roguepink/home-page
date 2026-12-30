export type YuuBox = { x: number; y: number; w: number; h: number; r: number };
export type YuuStage = {
  start(): void;
  still(): void;
  again(): boolean;
  tilt(x: number, y: number): void;
  show(v: boolean): void;
  resize(): void;
  at(t: number, x?: number, y?: number): void;
  readonly end: number;
  readonly busy: boolean;
  dispose(): void;
};
/** sora = 空の絵 / onKawaru(true) = むかしのドット絵の場面、false = 3D の場面 */
export function createYuu(canvas: HTMLCanvasElement, box: () => YuuBox, sora: HTMLImageElement, onKawaru: (mukashi: boolean) => void): YuuStage | null;
