/** Speed is relative to the first very slow galaxy pass. */
export const DEFAULT_GALAXY_SPEED = 6;
export const MAX_GALAXY_SPEED = 100;
export interface GalaxyMotion { seconds: number; speed: number }
export function advanceGalaxyMotion(state: GalaxyMotion, dt: number): number {
  if (Number.isFinite(dt) && dt > 0) state.seconds += dt * state.speed;
  return state.seconds;
}
