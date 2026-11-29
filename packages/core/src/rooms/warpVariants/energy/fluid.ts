/** Small fixed-step incompressible flow, independent of view count and shader resolution.
 * Semi-Lagrangian advection, Jacobi pressure projection and two dissipating charge dyes.
 * Inspired by the velocity/pressure passes in garden-portfolio's liquid title.
 */
export const FLOW_SIZE = 64;
export const FLOW_SPAN = 32;
export const FLOW_STEP = 1 / 30;
const N = FLOW_SIZE, COUNT = N * N;
const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));

export class EnergyFluid {
  readonly rgba = new Uint8Array(COUNT * 4);
  private u = new Float32Array(COUNT);
  private v = new Float32Array(COUNT);
  private nextU = new Float32Array(COUNT);
  private nextV = new Float32Array(COUNT);
  private charge = new Float32Array(COUNT);
  private blue = new Float32Array(COUNT);
  private nextCharge = new Float32Array(COUNT);
  private nextBlue = new Float32Array(COUNT);
  private pressure = new Float32Array(COUNT);
  private nextPressure = new Float32Array(COUNT);
  private divergence = new Float32Array(COUNT);
  private seconds = 0;

  constructor() { this.encode(); }
  private sample(field: Float32Array, x: number, y: number): number {
    x = clamp(x, 0, N - 1.001); y = clamp(y, 0, N - 1.001);
    const ix = Math.floor(x), iy = Math.floor(y), a = x - ix, b = y - iy, i = iy * N + ix;
    return (field[i] * (1 - a) + field[i + 1] * a) * (1 - b)
      + (field[i + N] * (1 - a) + field[i + N + 1] * a) * b;
  }

  step(playerX: number, playerZ: number, velocityX = 0, velocityZ = 0): void {
    const dt = FLOW_STEP;
    this.seconds += dt;
    const t = this.seconds;
    velocityX = clamp(velocityX, -8, 8); velocityZ = clamp(velocityZ, -8, 8);
    // Advect existing momentum and gently stir it: movement nudges a circulating
    // field rather than painting dye onto the exact path of the player's feet.
    for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) {
      const i = y * N + x, wx = (x / (N - 1) - .5) * FLOW_SPAN, wz = (y / (N - 1) - .5) * FLOW_SPAN;
      const dx = wx - playerX, dz = wz - playerZ;
      const envelope = Math.exp(-(dx * dx + dz * dz) / 28);
      const backX = x - this.u[i] * dt, backY = y - this.v[i] * dt;
      const swirl = 1.3 / Math.sqrt(dx * dx + dz * dz + 2);
      const targetU = Math.sin(wz * .61 + t * .21) * .8 - dz * swirl;
      const targetV = Math.cos(wx * .53 - t * .17) * .8 + dx * swirl;
      this.nextU[i] = this.sample(this.u, backX, backY) * .989
        + dt * envelope * (targetU * .65 + velocityX * .11);
      this.nextV[i] = this.sample(this.v, backX, backY) * .989
        + dt * envelope * (targetV * .65 + velocityZ * .11);
    }
    [this.u, this.nextU] = [this.nextU, this.u];
    [this.v, this.nextV] = [this.nextV, this.v];
    this.pressure.fill(0); this.nextPressure.fill(0);
    for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) {
      const i = y * N + x;
      this.divergence[i] = -.5 * (this.u[i + 1] - this.u[i - 1] + this.v[i + N] - this.v[i - N]);
    }
    for (let iteration = 0; iteration < 8; iteration++) {
      for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) {
        const i = y * N + x;
        this.nextPressure[i] = (this.divergence[i] + this.pressure[i - 1] + this.pressure[i + 1]
          + this.pressure[i - N] + this.pressure[i + N]) * .25;
      }
      [this.pressure, this.nextPressure] = [this.nextPressure, this.pressure];
    }
    for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) {
      const i = y * N + x;
      this.u[i] -= .5 * (this.pressure[i + 1] - this.pressure[i - 1]);
      this.v[i] -= .5 * (this.pressure[i + N] - this.pressure[i - N]);
    }
    // Broad sources wander *around* the player, keeping the charge alive while idle.
    const ax = playerX + Math.cos(t * .28) * 2.3, az = playerZ + Math.sin(t * .23) * 2;
    const bx = playerX + Math.cos(t * .19 + 2.8) * 2.6, bz = playerZ + Math.sin(t * .25 + 2.8) * 2.3;
    for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) {
      const i = y * N + x, wx = (x / (N - 1) - .5) * FLOW_SPAN, wz = (y / (N - 1) - .5) * FLOW_SPAN;
      const backX = x - this.u[i] * dt, backY = y - this.v[i] * dt;
      const sourceA = Math.exp(-((wx - ax) ** 2 + (wz - az) ** 2) / 3.2);
      const sourceB = Math.exp(-((wx - bx) ** 2 + (wz - bz) ** 2) / 3.8);
      this.nextCharge[i] = clamp(this.sample(this.charge, backX, backY) * .984 + sourceA * dt * .8, 0, 1);
      this.nextBlue[i] = clamp(this.sample(this.blue, backX, backY) * .982 + sourceB * dt * .8, 0, 1);
    }
    [this.charge, this.nextCharge] = [this.nextCharge, this.charge];
    [this.blue, this.nextBlue] = [this.nextBlue, this.blue];
    this.encode();
  }

  private encode(): void {
    for (let i = 0; i < COUNT; i++) {
      this.rgba[i * 4] = Math.round(clamp(this.u[i] / 8 + .5, 0, 1) * 255);
      this.rgba[i * 4 + 1] = Math.round(clamp(this.v[i] / 8 + .5, 0, 1) * 255);
      this.rgba[i * 4 + 2] = Math.round(this.charge[i] * 255);
      this.rgba[i * 4 + 3] = Math.round(this.blue[i] * 255);
    }
  }
}
