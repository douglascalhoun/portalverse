import type { ArcadeGameId } from './midnightLayout';

export interface ArcadeModalController {
  open: (gameId: ArcadeGameId, title: string, accent: string) => void;
  close: () => void;
  isOpen: () => boolean;
  dispose: () => void;
}

/**
 * Zero-overhead Playable Retro CRT Arcade Cabinet Overlay:
 * Only runs a tiny 2D Canvas `requestAnimationFrame` loop while a cabinet is actively open!
 * Includes 3 full classic playable games with scanlines, high scores, keyboard + touch controls:
 *   1. `snake`    — NEON SNAKE '84
 *   2. `breakout` — STATIC BREAKOUT
 *   3. `pong`     — MIDNIGHT PONG
 */
export function createArcadeModal(onBleep?: (freq: number) => void): ArcadeModalController {
  if (typeof document === 'undefined') {
    return { open() {}, close() {}, isOpen: () => false, dispose() {} };
  }

  let openFlag = false;
  let activeGame: ArcadeGameId = 'snake';
  let rafId = 0;
  let lastTs = 0;
  const highScores: Record<ArcadeGameId, number> = { snake: 0, breakout: 0, pong: 0 };

  const backdrop = document.createElement('div');
  Object.assign(backdrop.style, {
    position: 'fixed',
    inset: '0',
    background: 'rgba(4, 6, 12, 0.82)',
    backdropFilter: 'blur(8px)',
    display: 'none',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: '120',
    fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
  });

  const bezel = document.createElement('div');
  Object.assign(bezel.style, {
    width: 'min(440px, 94vw)',
    background: '#0b0e16',
    border: '2px solid #22d3ee',
    borderRadius: '14px',
    padding: '14px',
    boxShadow: '0 0 36px rgba(34, 211, 238, 0.28), inset 0 0 20px rgba(0, 0, 0, 0.85)',
    color: '#e2e8f0',
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
  });

  const header = document.createElement('div');
  Object.assign(header.style, {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    fontSize: '13px',
    letterSpacing: '0.08em',
  });
  const titleEl = document.createElement('span');
  titleEl.style.fontWeight = '700';
  const scoreEl = document.createElement('span');
  scoreEl.style.color = '#fde68a';
  const closeBtn = document.createElement('button');
  closeBtn.textContent = 'ESC ✕';
  Object.assign(closeBtn.style, {
    background: '#1e293b',
    color: '#f8fafc',
    border: '1px solid rgba(148, 163, 184, 0.4)',
    borderRadius: '6px',
    padding: '3px 8px',
    cursor: 'pointer',
    fontFamily: 'inherit',
    fontSize: '11px',
  });
  header.append(titleEl, scoreEl, closeBtn);

  const canvas = document.createElement('canvas');
  canvas.width = 360;
  canvas.height = 270;
  Object.assign(canvas.style, {
    width: '100%',
    height: 'auto',
    borderRadius: '8px',
    background: '#05080f',
    border: '1px solid rgba(255,255,255,0.12)',
    imageRendering: 'pixelated',
  });
  const ctx = canvas.getContext('2d');

  const controlsHint = document.createElement('div');
  Object.assign(controlsHint.style, {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    fontSize: '11px',
    color: '#94a3b8',
    gap: '6px',
    flexWrap: 'wrap',
  });
  const hintText = document.createElement('span');
  const touchRow = document.createElement('div');
  Object.assign(touchRow.style, { display: 'flex', gap: '4px' });

  const keys = new Set<string>();
  const makeDirBtn = (label: string, keyCode: string) => {
    const b = document.createElement('button');
    b.textContent = label;
    Object.assign(b.style, {
      background: '#161e2e',
      color: '#e2e8f0',
      border: '1px solid rgba(148,163,184,0.35)',
      borderRadius: '6px',
      padding: '5px 9px',
      cursor: 'pointer',
      fontFamily: 'inherit',
      fontSize: '12px',
    });
    const down = (e: Event) => {
      e.preventDefault();
      keys.add(keyCode);
      handleDiscreteKey(keyCode);
    };
    const up = () => keys.delete(keyCode);
    b.addEventListener('pointerdown', down);
    b.addEventListener('pointerup', up);
    b.addEventListener('pointerleave', up);
    return b;
  };
  touchRow.append(
    makeDirBtn('◀', 'ArrowLeft'),
    makeDirBtn('▲', 'ArrowUp'),
    makeDirBtn('▼', 'ArrowDown'),
    makeDirBtn('▶', 'ArrowRight'),
  );
  controlsHint.append(hintText, touchRow);
  bezel.append(header, canvas, controlsHint);
  backdrop.appendChild(bezel);
  document.body.appendChild(backdrop);

  // --- Game states ---
  let score = 0;
  let accentColor = '#22d3ee';

  // 1. Snake
  const GRID_W = 24;
  const GRID_H = 18;
  let snake: Array<{ x: number; y: number }> = [];
  let snakeDir = { x: 1, y: 0 };
  let nextDir = { x: 1, y: 0 };
  let food = { x: 15, y: 9 };
  let snakeAccum = 0;

  // 2. Breakout
  let padX = 180;
  let ballX = 180;
  let ballY = 210;
  let ballVx = 140;
  let ballVy = -150;
  let bricks: Array<{ x: number; y: number; w: number; h: number; alive: boolean; col: string }> = [];

  // 3. Pong
  let pongPlayerY = 135;
  let pongCpuY = 135;
  let pongBx = 180;
  let pongBy = 135;
  let pongVx = -165;
  let pongVy = 95;

  const updateScoreLabel = () => {
    if (score > highScores[activeGame]) highScores[activeGame] = score;
    scoreEl.textContent = `SCORE ${score} • HI ${highScores[activeGame]}`;
  };

  const resetGame = (gameId: ArcadeGameId) => {
    activeGame = gameId;
    score = 0;
    if (gameId === 'snake') {
      snake = [{ x: 10, y: 9 }, { x: 9, y: 9 }, { x: 8, y: 9 }];
      snakeDir = { x: 1, y: 0 };
      nextDir = { x: 1, y: 0 };
      food = { x: 16, y: 9 };
      snakeAccum = 0;
      hintText.textContent = 'ARROWS / WASD to steer • Eat neon bites';
    } else if (gameId === 'breakout') {
      padX = 180;
      ballX = 180;
      ballY = 210;
      ballVx = 135;
      ballVy = -155;
      bricks = [];
      const rowCols = ['#f43f5e', '#f59e0b', '#22d3ee', '#34d399'];
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 8; c++) {
          bricks.push({
            x: 16 + c * 42,
            y: 28 + r * 20,
            w: 36,
            h: 13,
            alive: true,
            col: rowCols[r],
          });
        }
      }
      hintText.textContent = 'LEFT / RIGHT (A / D) to move paddle';
    } else {
      pongPlayerY = 135;
      pongCpuY = 135;
      pongBx = 180;
      pongBy = 135;
      pongVx = -165;
      pongVy = 85;
      hintText.textContent = 'UP / DOWN (W / S) to rally midnight pong';
    }
    updateScoreLabel();
  };

  const handleDiscreteKey = (k: string) => {
    if (activeGame !== 'snake') return;
    if ((k === 'ArrowUp' || k === 'w') && snakeDir.y !== 1) nextDir = { x: 0, y: -1 };
    else if ((k === 'ArrowDown' || k === 's') && snakeDir.y !== -1) nextDir = { x: 0, y: 1 };
    else if ((k === 'ArrowLeft' || k === 'a') && snakeDir.x !== 1) nextDir = { x: -1, y: 0 };
    else if ((k === 'ArrowRight' || k === 'd') && snakeDir.x !== -1) nextDir = { x: 1, y: 0 };
  };

  const drawScanlines = (c: CanvasRenderingContext2D) => {
    c.fillStyle = 'rgba(0, 0, 0, 0.24)';
    for (let y = 0; y < canvas.height; y += 3) {
      c.fillRect(0, y, canvas.width, 1);
    }
  };

  const tick = (ts: number) => {
    if (!openFlag || !ctx) return;
    const dt = lastTs ? Math.min((ts - lastTs) / 1000, 0.05) : 0.016;
    lastTs = ts;

    ctx.fillStyle = '#05080f';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    if (activeGame === 'snake') {
      snakeAccum += dt;
      if (snakeAccum >= 0.105) {
        snakeAccum = 0;
        snakeDir = nextDir;
        const head = {
          x: (snake[0].x + snakeDir.x + GRID_W) % GRID_W,
          y: (snake[0].y + snakeDir.y + GRID_H) % GRID_H,
        };
        if (snake.some(s => s.x === head.x && s.y === head.y)) {
          onBleep?.(180);
          resetGame('snake');
        } else {
          snake.unshift(head);
          if (head.x === food.x && head.y === food.y) {
            score += 10;
            onBleep?.(660);
            updateScoreLabel();
            food = { x: Math.floor(Math.random() * GRID_W), y: Math.floor(Math.random() * GRID_H) };
          } else {
            snake.pop();
          }
        }
      }
      const cell = 15;
      ctx.fillStyle = '#f43f5e';
      ctx.fillRect(food.x * cell + 2, food.y * cell + 2, cell - 4, cell - 4);
      snake.forEach((s, idx) => {
        ctx.fillStyle = idx === 0 ? '#fde68a' : accentColor;
        ctx.fillRect(s.x * cell + 1, s.y * cell + 1, cell - 2, cell - 2);
      });
    } else if (activeGame === 'breakout') {
      const move = (keys.has('ArrowRight') || keys.has('d') ? 1 : 0) - (keys.has('ArrowLeft') || keys.has('a') ? 1 : 0);
      padX = Math.max(38, Math.min(322, padX + move * 260 * dt));
      ballX += ballVx * dt;
      ballY += ballVy * dt;
      if (ballX < 6 || ballX > 354) {
        ballVx *= -1;
        ballX = Math.max(6, Math.min(354, ballX));
        onBleep?.(320);
      }
      if (ballY < 6) {
        ballVy *= -1;
        ballY = 6;
        onBleep?.(360);
      }
      // Paddle bounce
      if (ballY >= 242 && ballY <= 252 && Math.abs(ballX - padX) < 40 && ballVy > 0) {
        ballVy = -Math.abs(ballVy);
        ballVx = (ballX - padX) * 5.2;
        onBleep?.(480);
      }
      if (ballY > 274) {
        onBleep?.(160);
        resetGame('breakout');
      }
      let remaining = 0;
      for (const br of bricks) {
        if (!br.alive) continue;
        remaining++;
        if (ballX > br.x && ballX < br.x + br.w && ballY > br.y && ballY < br.y + br.h) {
          br.alive = false;
          ballVy *= -1;
          score += 15;
          onBleep?.(720);
          updateScoreLabel();
          continue;
        }
        ctx.fillStyle = br.col;
        ctx.fillRect(br.x, br.y, br.w, br.h);
      }
      if (remaining === 0) resetGame('breakout');
      ctx.fillStyle = accentColor;
      ctx.fillRect(padX - 36, 246, 72, 8);
      ctx.fillStyle = '#fde68a';
      ctx.beginPath();
      ctx.arc(ballX, ballY, 5, 0, Math.PI * 2);
      ctx.fill();
    } else {
      const move = (keys.has('ArrowDown') || keys.has('s') ? 1 : 0) - (keys.has('ArrowUp') || keys.has('w') ? 1 : 0);
      pongPlayerY = Math.max(30, Math.min(240, pongPlayerY + move * 240 * dt));
      pongCpuY += Math.sign(pongBy - pongCpuY) * Math.min(Math.abs(pongBy - pongCpuY), 155 * dt);
      pongBx += pongVx * dt;
      pongBy += pongVy * dt;
      if (pongBy < 6 || pongBy > 264) {
        pongVy *= -1;
        pongBy = Math.max(6, Math.min(264, pongBy));
        onBleep?.(300);
      }
      if (pongBx < 26 && pongBx > 12 && Math.abs(pongBy - pongPlayerY) < 34 && pongVx < 0) {
        pongVx = Math.min(290, Math.abs(pongVx) * 1.05);
        pongVy = (pongBy - pongPlayerY) * 4.5;
        score += 10;
        onBleep?.(560);
        updateScoreLabel();
      }
      if (pongBx > 334 && pongBx < 348 && Math.abs(pongBy - pongCpuY) < 34 && pongVx > 0) {
        pongVx = -Math.abs(pongVx);
        onBleep?.(420);
      }
      if (pongBx < 0 || pongBx > 360) {
        if (pongBx > 360) {
          score += 50;
          onBleep?.(840);
          updateScoreLabel();
        } else {
          onBleep?.(180);
          score = Math.max(0, score - 10);
          updateScoreLabel();
        }
        pongBx = 180;
        pongBy = 135;
        pongVx = -165;
        pongVy = (Math.random() - 0.5) * 160;
      }
      // Dashed center court line
      ctx.fillStyle = 'rgba(148, 163, 184, 0.25)';
      for (let y = 8; y < 264; y += 18) ctx.fillRect(179, y, 2, 10);
      ctx.fillStyle = accentColor;
      ctx.fillRect(14, pongPlayerY - 28, 8, 56);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(338, pongCpuY - 28, 8, 56);
      ctx.fillStyle = '#fde68a';
      ctx.fillRect(pongBx - 4, pongBy - 4, 8, 8);
    }

    drawScanlines(ctx);
    rafId = requestAnimationFrame(tick);
  };

  const close = () => {
    if (!openFlag) return;
    openFlag = false;
    cancelAnimationFrame(rafId);
    keys.clear();
    backdrop.style.display = 'none';
  };

  const open = (gameId: ArcadeGameId, title: string, accent: string) => {
    accentColor = accent;
    titleEl.textContent = `🕹️ ${title}`;
    bezel.style.borderColor = accent;
    resetGame(gameId);
    openFlag = true;
    lastTs = 0;
    backdrop.style.display = 'flex';
    // Release pointer lock cleanly if active so user can also click buttons / ESC easily
    if (document.pointerLockElement && document.exitPointerLock) {
      try { document.exitPointerLock(); } catch { /* ignore */ }
    }
    rafId = requestAnimationFrame(tick);
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (!openFlag) return;
    if (e.key === 'Escape' || e.key.toLowerCase() === 'q') {
      e.preventDefault();
      e.stopPropagation();
      close();
      return;
    }
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'w', 'a', 's', 'd'].includes(k)) {
      e.preventDefault();
      e.stopPropagation();
      keys.add(k);
      handleDiscreteKey(k);
    }
  };
  const onKeyUp = (e: KeyboardEvent) => {
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    keys.delete(k);
  };

  closeBtn.addEventListener('click', close);
  backdrop.addEventListener('click', e => {
    if (e.target === backdrop) close();
  });
  window.addEventListener('keydown', onKeyDown, true);
  window.addEventListener('keyup', onKeyUp, true);

  return {
    open,
    close,
    isOpen: () => openFlag,
    dispose() {
      close();
      window.removeEventListener('keydown', onKeyDown, true);
      window.removeEventListener('keyup', onKeyUp, true);
      backdrop.remove();
    },
  };
}
