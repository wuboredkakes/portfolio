const WIDTH = 720;
const HEIGHT = 460;
const RACE_SECONDS = 20;
const TRACK = {
  centerX: WIDTH / 2,
  centerY: HEIGHT / 2,
  outerX: 310,
  outerY: 190,
  innerX: 158,
  innerY: 72,
  laneX: 234,
  laneY: 131,
};
const MAX_SPEED = 205;

function trackProgress(x, y) {
  const angle = Math.atan2((y - TRACK.centerY) / TRACK.laneY, (x - TRACK.centerX) / TRACK.laneX);
  const start = Math.PI / 2;
  return ((start - angle + Math.PI * 2) % (Math.PI * 2)) / (Math.PI * 2);
}

function drawKart(context, race) {
  context.save();
  context.translate(race.x, race.y);
  context.rotate(race.angle);
  context.fillStyle = 'rgba(0,0,0,0.22)';
  context.fillRect(-18, -9, 40, 22);
  context.fillStyle = '#171717';
  context.fillRect(-13, -17, 10, 7);
  context.fillRect(8, -17, 10, 7);
  context.fillRect(-13, 10, 10, 7);
  context.fillRect(8, 10, 10, 7);
  context.fillStyle = '#D94A3A';
  context.fillRect(-16, -12, 32, 24);
  context.fillStyle = '#A92C24';
  context.fillRect(2, -8, 12, 16);
  context.fillStyle = '#F2D2A0';
  context.fillRect(-8, -7, 9, 14);
  context.fillStyle = '#FFF1D8';
  context.fillRect(10, -3, 5, 6);
  context.restore();
}

function drawTrack(context, race) {
  context.clearRect(0, 0, WIDTH, HEIGHT);
  context.fillStyle = '#577C50';
  context.fillRect(0, 0, WIDTH, HEIGHT);

  for (let y = 0; y < HEIGHT; y += 32) {
    for (let x = (y / 32) % 2 ? 0 : 16; x < WIDTH; x += 32) {
      context.fillStyle = 'rgba(255,255,255,0.035)';
      context.fillRect(x, y, 16, 16);
    }
  }

  context.beginPath();
  context.ellipse(TRACK.centerX, TRACK.centerY, TRACK.outerX, TRACK.outerY, 0, 0, Math.PI * 2);
  context.ellipse(TRACK.centerX, TRACK.centerY, TRACK.innerX, TRACK.innerY, 0, 0, Math.PI * 2);
  context.fillStyle = '#34383A';
  context.fill('evenodd');
  context.strokeStyle = '#E5E2D9';
  context.lineWidth = 4;
  context.beginPath();
  context.ellipse(TRACK.centerX, TRACK.centerY, TRACK.outerX, TRACK.outerY, 0, 0, Math.PI * 2);
  context.stroke();
  context.beginPath();
  context.ellipse(TRACK.centerX, TRACK.centerY, TRACK.innerX, TRACK.innerY, 0, 0, Math.PI * 2);
  context.stroke();

  context.strokeStyle = 'rgba(255,255,255,0.62)';
  context.lineWidth = 2;
  context.setLineDash([12, 12]);
  context.beginPath();
  context.ellipse(TRACK.centerX, TRACK.centerY, TRACK.laneX, TRACK.laneY, 0, 0, Math.PI * 2);
  context.stroke();
  context.setLineDash([]);

  context.fillStyle = '#67895E';
  context.beginPath();
  context.ellipse(TRACK.centerX, TRACK.centerY, TRACK.innerX - 10, TRACK.innerY - 8, 0, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = 'rgba(255,255,255,0.4)';
  context.font = 'bold 13px monospace';
  context.textAlign = 'center';
  context.fillText('PIT LANE', TRACK.centerX, TRACK.centerY + 5);

  const startX = TRACK.centerX;
  const startY = TRACK.centerY + TRACK.laneY;
  for (let row = 0; row < 2; row += 1) {
    for (let column = 0; column < 8; column += 1) {
      context.fillStyle = (row + column) % 2 ? '#FFFFFF' : '#191919';
      context.fillRect(startX - 32 + column * 8, startY - 8 + row * 8, 8, 8);
    }
  }
  context.fillStyle = '#FFFFFF';
  context.font = '10px monospace';
  context.textAlign = 'center';
  context.fillText('START / FINISH', startX, startY + 26);

  const offTrack = !isOnRoad(race.x, race.y);
  drawKart(context, race);

  context.fillStyle = 'rgba(255,255,255,0.82)';
  context.font = '10px monospace';
  context.textAlign = 'left';
  context.fillText(offTrack ? 'OFF TRACK · SLOW DOWN' : 'CIRCUIT · 2 LAPS', 20, HEIGHT - 18);
  return !offTrack;
}

function isOnRoad(x, y) {
  const dx = x - TRACK.centerX;
  const dy = y - TRACK.centerY;
  const laneRadius = Math.sqrt((dx / TRACK.laneX) ** 2 + (dy / TRACK.laneY) ** 2);
  return laneRadius >= 0.79 && laneRadius <= 1.22;
}

export function mount(container) {
  container.innerHTML = `
    <div class="overflow-hidden rounded-xl border border-hairline bg-white">
      <div class="grid gap-4 p-4 sm:grid-cols-[1fr_auto] sm:items-center sm:px-5">
        <div>
          <div class="font-mono text-[10px] uppercase tracking-wide text-muted">Scrap-built go-kart · track demo</div>
          <p class="mt-1 text-[12px] leading-relaxed text-secondary">Take a two-lap sprint around a short circuit. Accelerate, brake, and steer with WASD or the arrow keys.</p>
        </div>
        <button type="button" data-try-kart class="rounded-full bg-ink px-5 py-3 font-mono text-[10px] text-white transition-opacity hover:opacity-80">Try Demo</button>
      </div>
    </div>`;

  const controller = new AbortController();
  const { signal } = controller;
  const keys = new Set();
  let overlay = null;
  let canvas = null;
  let context = null;
  let race = null;
  let frameId = 0;
  let locked = false;
  let disposed = false;

  function releasePointer() {
    if (canvas && document.pointerLockElement === canvas) document.exitPointerLock();
    locked = false;
  }

  function closeGame() {
    if (!overlay) return;
    if (race) race.active = false;
    window.cancelAnimationFrame(frameId);
    keys.clear();
    releasePointer();
    overlay.remove();
    overlay = null;
    canvas = null;
    context = null;
    race = null;
  }

  function finishRace(message) {
    if (!race || !race.active) return;
    race.active = false;
    keys.clear();
    releasePointer();
    overlay.querySelector('[data-finish-message]').textContent = message;
    overlay.querySelector('[data-finish]').classList.remove('hidden');
  }

  function requestLock() {
    if (!canvas || typeof canvas.requestPointerLock !== 'function') {
      overlay.querySelector('[data-lock-status]').textContent = 'Pointer Lock is unavailable here; keyboard controls still work.';
      return;
    }
    try {
      const request = canvas.requestPointerLock();
      if (request && typeof request.catch === 'function') {
        request.catch(() => {
          if (overlay) overlay.querySelector('[data-lock-status]').textContent = 'Click the track to lock the cursor; keyboard controls are ready.';
        });
      }
    } catch {
      overlay.querySelector('[data-lock-status]').textContent = 'Click the track to lock the cursor; keyboard controls are ready.';
    }
  }

  function startRace() {
    if (!overlay || disposed) return;
    window.cancelAnimationFrame(frameId);
    keys.clear();
    locked = false;
    race = {
      active: true,
      x: TRACK.centerX,
      y: TRACK.centerY + TRACK.laneY,
      angle: 0,
      speed: 0,
      lap: 0,
      progress: 0,
      previousProgress: 0,
      startedAt: null,
      lastFrame: null,
    };
    overlay.querySelector('[data-finish]').classList.add('hidden');
    overlay.querySelector('[data-lock-status]').textContent = 'Press ESC to exit · click the track to lock the cursor';
    requestLock();

    function tick(timestamp) {
      if (!race || !race.active || disposed) return;
      if (race.startedAt === null) race.startedAt = timestamp;
      const dt = race.lastFrame === null ? 0 : Math.min((timestamp - race.lastFrame) / 1000, 0.05);
      race.lastFrame = timestamp;
      const elapsed = (timestamp - race.startedAt) / 1000;
      const onRoadBefore = isOnRoad(race.x, race.y);
      const throttle = keys.has('w') || keys.has('arrowup');
      const braking = keys.has('s') || keys.has('arrowdown');

      if (throttle) race.speed = Math.min(MAX_SPEED, race.speed + 100 * dt);
      else race.speed = Math.max(0, race.speed - 18 * dt);
      if (braking) race.speed = Math.max(0, race.speed - 180 * dt);
      if (!onRoadBefore) race.speed *= Math.max(0, 1 - 1.2 * dt);

      const steering = Number(keys.has('d') || keys.has('arrowright')) - Number(keys.has('a') || keys.has('arrowleft'));
      if (race.speed > 2) {
        const steeringPower = 0.35 + Math.min(race.speed / MAX_SPEED, 1) * 0.75;
        race.angle += steering * steeringPower * dt;
      }

      race.x += Math.cos(race.angle) * race.speed * dt;
      race.y += Math.sin(race.angle) * race.speed * dt;
      race.x = Math.max(16, Math.min(WIDTH - 16, race.x));
      race.y = Math.max(16, Math.min(HEIGHT - 16, race.y));
      const currentProgress = trackProgress(race.x, race.y);
      const onRoadNow = isOnRoad(race.x, race.y);
      if (onRoadNow && race.speed > 25 && race.previousProgress > 0.84 && currentProgress < 0.16) {
        race.lap += 1;
      }
      race.previousProgress = currentProgress;

      const remaining = Math.max(0, RACE_SECONDS - elapsed);
      overlay.querySelector('[data-race-time]').textContent = `${remaining.toFixed(1)}s`;
      overlay.querySelector('[data-race-speed]').textContent = `${Math.round(race.speed)} km/h`;
      overlay.querySelector('[data-race-lap]').textContent = `${Math.min(race.lap + 1, 2)} / 2`;
      overlay.querySelector('[data-race-status]').textContent = onRoadNow
        ? throttle ? 'Accelerating · keep the racing line.' : 'Coasting · press W or ↑ to accelerate.'
        : 'Grass slows the kart · steer back onto the track.';
      drawTrack(context, race);

      if (race.lap >= 2) {
        finishRace(`Two laps complete in ${(elapsed).toFixed(1)} seconds.`);
        return;
      }
      if (remaining <= 0) {
        finishRace(`Time is up · you completed ${race.lap} ${race.lap === 1 ? 'lap' : 'laps'}.`);
        return;
      }
      frameId = window.requestAnimationFrame(tick);
    }

    frameId = window.requestAnimationFrame(tick);
  }

  function openGame() {
    if (overlay || disposed) return;
    overlay = document.createElement('div');
    overlay.className = 'fixed inset-0 z-[60] flex items-center justify-center bg-black/70 p-3 backdrop-blur-sm sm:p-6';
    overlay.innerHTML = `
      <section class="relative w-full max-w-4xl overflow-hidden rounded-2xl border border-white/15 bg-[#F7F7F5] shadow-2xl" role="dialog" aria-modal="true" aria-label="Go-kart racing demo">
        <div class="flex items-center justify-between gap-3 border-b border-hairline px-4 py-3 sm:px-5">
          <div><div class="font-mono text-[10px] uppercase tracking-wide text-muted">Scrap-built go-kart</div><div class="mt-0.5 text-[14px] font-medium text-ink">Two-lap time trial</div></div>
          <button type="button" data-exit-kart class="rounded-full border border-hairline px-3 py-2 font-mono text-[9px] text-secondary hover:bg-white">Exit · ESC</button>
        </div>
        <div class="grid gap-3 p-3 sm:p-5">
          <div class="grid grid-cols-3 gap-2">
            <div class="rounded-lg border border-hairline bg-white px-3 py-2"><div class="font-mono text-[8px] uppercase text-muted">Time left</div><div data-race-time class="mt-1 text-[16px] font-medium text-ink">20.0s</div></div>
            <div class="rounded-lg border border-hairline bg-white px-3 py-2"><div class="font-mono text-[8px] uppercase text-muted">Speed</div><div data-race-speed class="mt-1 text-[16px] font-medium text-ink">0 km/h</div></div>
            <div class="rounded-lg border border-hairline bg-white px-3 py-2"><div class="font-mono text-[8px] uppercase text-muted">Lap</div><div data-race-lap class="mt-1 text-[16px] font-medium text-ink">1 / 2</div></div>
          </div>
          <div class="relative overflow-hidden rounded-xl border border-[#303331] bg-[#577C50]">
            <canvas data-kart-canvas class="block h-auto w-full" role="img" aria-label="Top-down kart racing circuit"></canvas>
            <div data-finish class="hidden absolute inset-0 flex items-center justify-center bg-black/65 p-4">
              <div class="w-full max-w-xs rounded-xl border border-white/20 bg-white p-5 text-center shadow-xl">
                <div class="font-mono text-[9px] uppercase tracking-wide text-muted">Race complete</div>
                <p data-finish-message class="mt-2 text-[14px] font-medium leading-relaxed text-ink"></p>
                <div class="mt-4 flex gap-2"><button type="button" data-replay-kart class="flex-1 rounded-full bg-ink px-3 py-2.5 font-mono text-[9px] text-white">Play Again</button><button type="button" data-exit-kart class="flex-1 rounded-full border border-hairline px-3 py-2.5 font-mono text-[9px] text-secondary">Exit</button></div>
              </div>
            </div>
          </div>
          <div class="flex flex-col justify-between gap-1 text-[10px] text-secondary sm:flex-row sm:items-center">
            <span data-race-status aria-live="polite">WASD / arrows to drive · pointer locked</span>
            <span data-lock-status class="font-mono text-[9px] text-muted">Press ESC to exit · click the track to lock the cursor</span>
          </div>
        </div>
      </section>`;
    document.body.appendChild(overlay);
    canvas = overlay.querySelector('[data-kart-canvas]');
    context = canvas.getContext('2d');
    if (!context) throw new Error('Canvas 2D context is unavailable for the go-kart demo.');
    const pixelRatio = window.devicePixelRatio || 1;
    canvas.width = WIDTH * pixelRatio;
    canvas.height = HEIGHT * pixelRatio;
    context.scale(pixelRatio, pixelRatio);
    overlay.addEventListener('click', (event) => {
      if (event.target.closest('[data-exit-kart]')) closeGame();
      else if (event.target.closest('[data-replay-kart]')) startRace();
      else if (event.target === canvas && !locked) requestLock();
    }, { signal });
    startRace();
  }

  container.addEventListener('click', (event) => {
    if (event.target.closest('[data-try-kart]')) openGame();
  }, { signal });
  document.addEventListener('keydown', (event) => {
    if (!overlay) return;
    const key = event.key.toLowerCase();
    if (key === 'escape') {
      event.preventDefault();
      closeGame();
      return;
    }
    if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(key)) {
      event.preventDefault();
      keys.add(key);
    }
  }, { signal });
  document.addEventListener('keyup', (event) => {
    keys.delete(event.key.toLowerCase());
  }, { signal });
  document.addEventListener('pointerlockchange', () => {
    if (document.pointerLockElement === canvas) {
      locked = true;
      if (overlay) overlay.querySelector('[data-lock-status]').textContent = 'Pointer locked · press ESC to exit';
    } else if (locked && overlay && race?.active) {
      closeGame();
    }
  }, { signal });
  window.addEventListener('blur', () => keys.clear(), { signal });

  return () => {
    disposed = true;
    closeGame();
    controller.abort();
    container.replaceChildren();
  };
}
