// stage3d.js の型(中身は stage3d.js。ふつうの JavaScript で書いてある)
export type StageLayout = { logo: { cx: number; cy: number; h: number }; word: { x: number; y: number; h: number } };
export type StageState = { bloom: number; asa?: number; e: number };
export type Skin = { band: string; line: string; bg: string; word: string; comp: string };
export type Stage = { draw(st: StageState): void; size(w: number, h: number): void; dispose(): void; lost(): boolean; readonly w: number; readonly h: number };
export const LOGO_W: number;
export const LOGO_H: number;
export const WORD_RATIO: number;
export const DURATION: { long: number; short: number };
export const TEXT_AT: { long: number; short: number };
export function createStage(canvas: HTMLCanvasElement, skin?: Skin | null): Stage | null;
export function stateAt(t: number, short: boolean, lay: StageLayout, W: number, H: number): StageState;
export function restAt(lay: StageLayout, W: number, H: number): StageState;
export function svgPath(which: "outer" | "inner"): string;
