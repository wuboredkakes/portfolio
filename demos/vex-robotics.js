const FIELD_SIZE = 560;
const MATCH_SECONDS = 45;
const PLAYBACK_RATE = 2;
const RESET_SECONDS = 2;
const MATCH_DURATION = MATCH_SECONDS / PLAYBACK_RATE;
const CYCLE_DURATION = MATCH_DURATION + RESET_SECONDS;

const ROUTE = [
  { time: 0, x: 420, y: 460 },
  { time: 3, x: 465, y: 420 },
  { time: 6, x: 480, y: 365 },
  { time: 9, x: 455, y: 310 },
  { time: 12, x: 405, y: 270 },
  { time: 16, x: 350, y: 290 },
  { time: 20, x: 300, y: 340 },
  { time: 24, x: 245, y: 310 },
  { time: 28, x: 205, y: 255 },
  { time: 32, x: 225, y: 200 },
  { time: 36, x: 290, y: 165 },
  { time: 40, x: 365, y: 190 },
  { time: 45, x: 420, y: 460 },
];

const DISCS = [
  { x: 465, y: 420, intake: 2, shot: 5 },
  { x: 480, y: 365, intake: 5, shot: 8 },
  { x: 455, y: 310, intake: 8, shot: 11 },
  { x: 405, y: 270, intake: 11, shot: 14 },
  { x: 350, y: 290, intake: 16, shot: 19 },
  { x: 300, y: 340, intake: 20, shot: 23 },
  { x: 245, y: 310, intake: 24, shot: 27 },
  { x: 205, y: 255, intake: 28, shot: 31 },
  { x: 225, y: 200, intake: 32, shot: 35 },
  { x: 290, y: 165, intake: 36, shot: 39 },
];

const ROLLERS = [
  { x: 48, y: 48, activate: 3 },
  { x: 512, y: 48, activate: 10 },
  { x: 48, y: 512, activate: 25 },
  { x: 512, y: 512, activate: 33 },
];

function robotAt(time) {
  let index = 0;
  while (index < ROUTE.length - 2 && ROUTE[index + 1].time < time) index += 1;
  const start = ROUTE[index];
  const end = ROUTE[index + 1];
  const progress = Math.max(0, Math.min(1, (time - start.time) / (end.time - start.time)));
  const x = start.x + (end.x - start.x) * progress;
  const y = start.y + (end.y - start.y) * progress;
  return { x, y, angle: Math.atan2(end.y - start.y, end.x - start.x) };
}

function drawRoller(context, roller, time) {
  const active = time >= roller.activate;
  const rotation = active ? time * 5 : 0;
  context.save();
  context.translate(roller.x, roller.y);
  context.fillStyle = '#77766F';
  context.beginPath();
  context.arc(0, 0, 17, 0, Math.PI * 2);
  context.fill();
  context.strokeStyle = active ? '#F6C445' : '#B4B1A8';
  context.lineWidth = 3;
  context.beginPath();
  context.arc(0, 0, 13, rotation, rotation + Math.PI * 1.55);
  context.stroke();
  context.strokeStyle = '#F8F7F1';
  context.lineWidth = 2;
  context.beginPath();
  context.moveTo(-7, 0);
  context.lineTo(7, 0);
  context.moveTo(0, -7);
  context.lineTo(0, 7);
  context.stroke();
  context.restore();
}

function drawDisc(context, x, y, radius = 8) {
  context.fillStyle = '#F5C542';
  context.strokeStyle = '#C79A24';
  context.lineWidth = 1.4;
  context.beginPath();
  context.arc(x, y, radius, 0, Math.PI * 2);
  context.fill();
  context.stroke();
  context.fillStyle = 'rgba(255,255,255,0.65)';
  context.beginPath();
  context.arc(x - radius * 0.25, y - radius * 0.28, radius * 0.24, 0, Math.PI * 2);
  context.fill();
}

function drawGoal(context, x, y, label, flipped = false) {
  context.save();
  context.translate(x, y);
  if (flipped) context.rotate(Math.PI);
  context.fillStyle = '#454545';
  context.fillRect(-28, -8, 56, 16);
  context.strokeStyle = '#101010';
  context.lineWidth = 3;
  context.strokeRect(-25, -5, 50, 10);
  context.strokeStyle = '#F5C542';
  context.lineWidth = 2;
  context.beginPath();
  context.ellipse(0, 0, 17, 9, 0, 0, Math.PI * 2);
  context.stroke();
  context.fillStyle = '#333333';
  context.font = 'bold 8px monospace';
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.fillText(label, 0, -21);
  context.restore();
}

function drawRobot(context, robot, carried, isLaunching) {
  context.save();
  context.translate(robot.x, robot.y);
  context.rotate(robot.angle);

  context.fillStyle = 'rgba(8, 145, 178, 0.22)';
  context.fillRect(17, -19, 10, 38);
  context.fillStyle = '#262B30';
  context.fillRect(-22, -24, 44, 48);
  context.fillStyle = '#646A70';
  context.fillRect(-17, -29, 11, 6);
  context.fillRect(6, -29, 11, 6);
  context.fillRect(-17, 23, 11, 6);
  context.fillRect(6, 23, 11, 6);
  context.fillStyle = '#0891B2';
  context.fillRect(-8, -15, 19, 30);
  context.fillStyle = '#E5F8FC';
  context.font = 'bold 10px sans-serif';
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.fillText('VEX', 1, 0);
  context.fillStyle = '#FFFFFF';
  context.beginPath();
  context.moveTo(23, 0);
  context.lineTo(15, -5);
  context.lineTo(15, 5);
  context.closePath();
  context.fill();
  if (carried > 0) {
    drawDisc(context, 29, 0, 6);
    if (carried > 1) drawDisc(context, 34, 0, 5);
  }
  if (isLaunching) {
    context.strokeStyle = 'rgba(245, 197, 66, 0.85)';
    context.lineWidth = 2;
    context.beginPath();
    context.arc(0, 0, 36, -0.75, 0.75);
    context.stroke();
  }
  context.restore();
}

function drawMatch(context, time) {
  context.clearRect(0, 0, FIELD_SIZE, FIELD_SIZE);
  context.fillStyle = '#FAFAF8';
  context.fillRect(0, 0, FIELD_SIZE, FIELD_SIZE);
  context.fillStyle = '#F7E9E7';
  context.fillRect(28, 28, 252, 504);
  context.fillStyle = '#E5F2F5';
  context.fillRect(280, 28, 252, 504);

  context.strokeStyle = '#B9B8B1';
  context.lineWidth = 3;
  context.strokeRect(28, 28, 504, 504);
  context.strokeStyle = 'rgba(50,50,50,0.18)';
  context.lineWidth = 2;
  context.setLineDash([6, 7]);
  context.beginPath();
  context.moveTo(280, 30);
  context.lineTo(280, 530);
  context.stroke();
  context.setLineDash([]);

  context.fillStyle = 'rgba(255,255,255,0.68)';
  context.fillRect(36, 36, 80, 18);
  context.fillRect(444, 36, 80, 18);
  context.fillStyle = '#B3433C';
  context.font = 'bold 9px monospace';
  context.textAlign = 'center';
  context.fillText('RED ALLIANCE', 76, 48);
  context.fillStyle = '#147C9A';
  context.fillText('BLUE ALLIANCE', 484, 48);

  context.fillStyle = 'rgba(255,255,255,0.45)';
  context.beginPath();
  context.arc(280, 280, 52, 0, Math.PI * 2);
  context.fill();
  context.strokeStyle = 'rgba(45,45,45,0.15)';
  context.lineWidth = 2;
  context.beginPath();
  context.arc(280, 280, 52, 0, Math.PI * 2);
  context.stroke();

  drawGoal(context, 280, 45, 'HIGH GOAL');
  drawGoal(context, 280, 515, 'HIGH GOAL', true);
  ROLLERS.forEach((roller) => drawRoller(context, roller, time));

  const collected = DISCS.filter((disc) => time >= disc.intake);
  DISCS.forEach((disc) => {
    if (time < disc.intake) drawDisc(context, disc.x, disc.y);
  });

  const shots = DISCS.filter((disc) => time >= disc.shot);
  const robot = robotAt(time);
  const carried = Math.max(0, collected.length - shots.length);

  for (const disc of DISCS) {
    const sinceShot = time - disc.shot;
    if (sinceShot >= 0 && sinceShot < 1.5) {
      const progress = sinceShot / 1.5;
      const destination = disc.x < 280 ? { x: 280, y: 45 } : { x: 280, y: 45 };
      const x = disc.x + (destination.x - disc.x) * progress;
      const y = disc.y + (destination.y - disc.y) * progress - Math.sin(progress * Math.PI) * 62;
      context.strokeStyle = 'rgba(245,197,66,0.55)';
      context.lineWidth = 1.5;
      context.beginPath();
      context.moveTo(disc.x, disc.y);
      context.quadraticCurveTo((disc.x + destination.x) / 2, Math.min(disc.y, destination.y) - 72, x, y);
      context.stroke();
      drawDisc(context, x, y, Math.max(4, 8 - progress * 2));
    }
  }

  const launchNow = DISCS.some((disc) => Math.abs(time - disc.shot) < 1.2);
  drawRobot(context, robot, carried, launchNow);

  context.fillStyle = '#77766F';
  context.font = '9px monospace';
  context.textAlign = 'left';
  context.fillText('SPIN UP · SIMULATED MATCH FIELD', 36, FIELD_SIZE - 11);

  return {
    score: shots.length * 5 + ROLLERS.filter((roller) => time >= roller.activate).length * 10,
    discs: shots.length,
    rollers: ROLLERS.filter((roller) => time >= roller.activate).length,
    collected: collected.length,
    launchNow,
  };
}

export function mount(container) {
  container.innerHTML = `
    <div class="grid gap-4 lg:grid-cols-[minmax(0,1fr)_180px]">
      <div class="overflow-hidden rounded-xl border border-hairline bg-white">
        <canvas data-vex-canvas class="block h-auto w-full" role="img" aria-label="Autonomous VEX robot intakes discs, launches them into the high goal, and spins field rollers"></canvas>
      </div>
      <aside class="flex flex-col gap-3">
        <div class="rounded-xl border border-hairline bg-white p-3.5">
          <div class="flex items-center justify-between"><span class="font-mono text-[9px] uppercase tracking-wide text-muted">Match clock</span><span class="flex items-center gap-1.5 font-mono text-[9px] text-cyan-700"><span class="h-1.5 w-1.5 animate-pulse rounded-full bg-cyan-500"></span>AUTON</span></div>
          <div data-match-clock class="mt-2 text-[23px] font-medium tracking-tight text-ink">00:45</div>
          <p data-match-status class="mt-2 min-h-12 text-[11px] leading-relaxed text-secondary" aria-live="polite">Autonomous period starting.</p>
        </div>
        <div class="rounded-xl border border-hairline bg-white p-3.5">
          <div class="font-mono text-[9px] uppercase tracking-wide text-muted">Sim score</div>
          <div data-match-score class="mt-1 text-[32px] font-medium tracking-tight text-ink">00</div>
          <div class="mt-2 flex justify-between text-[10px] text-secondary"><span>Discs scored</span><span data-disc-count>0</span></div>
          <div class="mt-1 flex justify-between text-[10px] text-secondary"><span>Rollers spun</span><span data-roller-count>0/4</span></div>
          <p class="mt-2 text-[9px] leading-relaxed text-muted">Demo scoring: 5 pts/disc, 10 pts/roller.</p>
        </div>
        <p class="px-1 text-[10px] leading-relaxed text-muted">Auto-playing 45-second match · resets on each open.</p>
      </aside>
    </div>`;

  const canvas = container.querySelector('[data-vex-canvas]');
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Canvas 2D context is unavailable for the VEX Spin Up demo.');
  const pixelRatio = window.devicePixelRatio || 1;
  canvas.width = FIELD_SIZE * pixelRatio;
  canvas.height = FIELD_SIZE * pixelRatio;
  context.scale(pixelRatio, pixelRatio);

  const clock = container.querySelector('[data-match-clock]');
  const status = container.querySelector('[data-match-status]');
  const scoreElement = container.querySelector('[data-match-score]');
  const discCount = container.querySelector('[data-disc-count]');
  const rollerCount = container.querySelector('[data-roller-count]');
  let startTime = null;
  let frameId = 0;
  let disposed = false;

  function animate(timestamp) {
    if (disposed) return;
    if (startTime === null) startTime = timestamp;
    const elapsed = (timestamp - startTime) / 1000;
    const cycleTime = elapsed % CYCLE_DURATION;
    const resetting = cycleTime >= MATCH_DURATION;
    const matchTime = resetting ? MATCH_SECONDS : cycleTime * PLAYBACK_RATE;
    const stats = drawMatch(context, matchTime);
    const secondsRemaining = Math.max(0, MATCH_SECONDS - Math.floor(matchTime));

    clock.textContent = `00:${String(secondsRemaining).padStart(2, '0')}`;
    scoreElement.textContent = String(stats.score).padStart(2, '0');
    discCount.textContent = String(stats.discs);
    rollerCount.textContent = `${stats.rollers}/4`;
    status.textContent = resetting
      ? 'Match complete · field resetting for the next run.'
      : stats.launchNow
        ? 'Disc launched toward the high goal!'
        : stats.rollers > 0 && stats.collected > 0
          ? 'Intaking discs, scoring high goals, and spinning rollers.'
          : stats.collected > 0
            ? 'Disc intake active · lining up the high goal.'
            : 'Autonomous route active · approaching the first disc.';

    frameId = window.requestAnimationFrame(animate);
  }

  frameId = window.requestAnimationFrame(animate);
  return () => {
    disposed = true;
    window.cancelAnimationFrame(frameId);
    container.replaceChildren();
  };
}
