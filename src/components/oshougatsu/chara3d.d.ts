export type Katachi = Record<string, number | number[]>;
export type Chara = { draw(p: Katachi, cam: { y: number; h: number; kado?: number }): void; size(w: number, h: number): void; lost(): boolean; dispose(): void };
export function createChara(cv: HTMLCanvasElement, moji?: string): Chara | null;
export const TATSU: Katachi;
export const HAIRU: number;
export function hairu(t: number): Katachi;
export function matsu(t: number): Katachi;
export function hanasu(t: number, oto: number): Katachi;
export function aida(a: Katachi, b: Katachi, k: number): Katachi;
