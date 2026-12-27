import type { createStage as C, restAt as R, stateAt as S, DURATION as D } from "@/components/intro/stage3d";
export const DURATION: typeof D;
export const createStage: (canvas: HTMLCanvasElement) => ReturnType<typeof C>;
export const stateAt: typeof S;
export const restAt: typeof R;
