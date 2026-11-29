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

  constructor() {
    // The pool already exists. Walking displaces it; it does not emit new dye.
    for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) {
      const wx = (x / (N - 1) - .5) * FLOW_SPAN;
      const wz = (y / (N - 1) - .5) * FLOW_SPAN;
      const i = y * N + x;
      this.charge[i] = this.pool(wx, wz);
      this.blue[i] = this.pool(wz + 7, wx - 3);
    }
    this.encode();
  }
  private pool(x: number, z: number): number {
    return .45 + .21 * Math.sin(x * 1.7 + Math.sin(z * .8)) * Math.cos(z * 1.3 - x * .35)
      + .09 * Math.sin(x * .7 + z * 1.1);
  }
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
    // A viscous pool: smooth neighbouring momentum, damp it, then push only near
    // the moving body. Pressure projection lets that local push flow around it.
    for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) {
      const i = y * N + x, wx = (x / (N - 1) - .5) * FLOW_SPAN, wz = (y / (N - 1) - .5) * FLOW_SPAN;
      const dx = wx - playerX, dz = wz - playerZ;
      const push = Math.exp(-(dx * dx + dz * dz) / 1.7);
      const backX = x - this.u[i] * dt, backY = y - this.v[i] * dt;
      const meanU = (this.u[i - 1] + this.u[i + 1] + this.u[i - N] + this.u[i + N]) * .25;
      const meanV = (this.v[i - 1] + this.v[i + 1] + this.v[i - N] + this.v[i + N]) * .25;
      this.nextU[i] = (this.sample(this.u, backX, backY) * .82 + meanU * .18) * .965
        + dt * (push * velocityX * 2.8 + Math.sin(wz * .4 + t * .025) * .006);
      this.nextV[i] = (this.sample(this.v, backX, backY) * .82 + meanV * .18) * .965
        + dt * (push * velocityZ * 2.8 + Math.cos(wx * .4 - t * .025) * .006);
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
    // Advect existing plasma, with a very slow return to its resting distribution.
    // No orbiting sources, footsteps, pulses or additional brightness from movement.
    for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) {
      const i = y * N + x, wx = (x / (N - 1) - .5) * FLOW_SPAN, wz = (y / (N - 1) - .5) * FLOW_SPAN;
      const backX = x - this.u[i] * dt, backY = y - this.v[i] * dt;
      this.nextCharge[i] = this.sample(this.charge, backX, backY) * .999 + this.pool(wx, wz) * .001;
      this.nextBlue[i] = this.sample(this.blue, backX, backY) * .999 + this.pool(wz + 7, wx - 3) * .001;
    }
    [this.charge, this.nextCharge] = [this.nextCharge, this.charge];
    [this.blue, this.nextBlue] = [this.nextBlue, this.blue];
    this.encode();
  }

  private encode(): void {
    for (let i = 0; i < COUNT; i++) {
      this.rgba[i * 4] = clamp(Math.round(this.u[i] / 8 * 255 + 128), 0, 255);
      this.rgba[i * 4 + 1] = clamp(Math.round(this.v[i] / 8 * 255 + 128), 0, 255);
      this.rgba[i * 4 + 2] = Math.round(this.charge[i] * 255);
      this.rgba[i * 4 + 3] = Math.round(this.blue[i] * 255);
    }
  }
}
