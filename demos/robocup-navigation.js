const WIDTH = 720;
const HEIGHT = 460;
const RUN_SECONDS = 12;
const RESET_PAUSE = 1.8;
const WAYPOINTS = [
  { x: 74, y: 370 },
  { x: 205, y: 370 },
  { x: 248, y: 330 },
  { x: 248, y: 205 },
  { x: 360, y: 205 },
  { x: 422, y: 250 },
  { x: 548, y: 250 },
  { x: 635, y: 165 },
];
const OBSTACLES = [
  { x: 300, y: 330, r: 28 },
  { x: 320, y: 230, r: 25 },
  { x: 475, y: 305, r: 34 },
  { x: 536, y: 170, r: 27 },
];

function poseAt(progress) {
  const scaled = Math.min(progress, 0.9999) * (WAYPOINTS.length - 1);
  const index = Math.floor(scaled);
  const fraction = scaled - index;
  const from = WAYPOINTS[index];
  const to = WAYPOINTS[index + 1];
  return {
    x: from.x + (to.x - from.x) * fraction,
    y: from.y + (to.y - from.y) * fraction,
    angle: Math.atan2(to.y - from.y, to.x - from.x),
  };
}

function drawRobot(context, pose) {
  context.save();
  context.translate(pose.x, pose.y);
  context.rotate(pose.angle);

  context.fillStyle = 'rgba(16, 185, 129, 0.12)';
  context.beginPath();
  context.moveTo(16, 0);
  context.arc(0, 0, 108, -0.5, 0.5);
  context.closePath();
  context.fill();

  context.strokeStyle = 'rgba(16, 185, 129, 0.62)';
  context.lineWidth = 2;
  for (const side of [-1, 1]) {
    context.beginPath();
    context.moveTo(10, side * 8);
    context.lineTo(96, side * 35);
    context.stroke();
  }

  context.fillStyle = '#111111';
  context.fillRect(-21, -19, 42, 38);
  context.fillStyle = '#555555';
  context.fillRect(-17, -24, 11, 6);
  context.fillRect(6, -24, 11, 6);
  context.fillRect(-17, 18, 11, 6);
  context.fillRect(6, 18, 11, 6);
  context.fillStyle = '#34D399';
  context.fillRect(10, -5, 10, 10);
  context.fillStyle = '#FFFFFF';
  context.font = 'bold 11px sans-serif';
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.fillText('R', -5, 0);
  context.restore();
}

function drawCourse(context, pose, progress) {
  context.clearRect(0, 0, WIDTH, HEIGHT);
  context.fillStyle = '#F4F4F1';
  context.fillRect(0, 0, WIDTH, HEIGHT);
  context.strokeStyle = '#E5E5E0';
  context.lineWidth = 1;
  for (let x = 25; x < WIDTH; x += 32) {
    context.beginPath();
    context.moveTo(x, 20);
    context.lineTo(x, HEIGHT - 20);
    context.stroke();
  }
  for (let y = 20; y < HEIGHT; y += 32) {
    context.beginPath();
    context.moveTo(20, y);
    context.lineTo(WIDTH - 20, y);
    context.stroke();
  }

  context.strokeStyle = '#B8B8B0';
  context.lineWidth = 4;
  context.strokeRect(20, 20, WIDTH - 40, HEIGHT - 40);
  context.setLineDash([6, 8]);
  context.strokeStyle = '#A8C7B4';
  context.lineWidth = 3;
  context.beginPath();
  context.moveTo(WAYPOINTS[0].x, WAYPOINTS[0].y);
  WAYPOINTS.slice(1).forEach((point) => context.lineTo(point.x, point.y));
  context.stroke();
  context.setLineDash([]);

  OBSTACLES.forEach((obstacle, index) => {
    context.fillStyle = '#D8D5CC';
    context.strokeStyle = '#A8A49B';
    context.lineWidth = 2;
    context.beginPath();
    context.arc(obstacle.x, obstacle.y, obstacle.r, 0, Math.PI * 2);
    context.fill();
    context.stroke();
    context.fillStyle = '#7E7A72';
    context.font = '10px monospace';
    context.textAlign = 'center';
    context.fillText(`OBSTACLE ${index + 1}`, obstacle.x, obstacle.y + obstacle.r + 15);
  });

  const finish = WAYPOINTS[WAYPOINTS.length - 1];
  context.fillStyle = '#111111';
  context.fillRect(finish.x - 3, finish.y - 48, 4, 48);
  context.fillStyle = '#FFFFFF';
  context.fillRect(finish.x + 1, finish.y - 47, 24, 16);
  context.fillStyle = '#111111';
  context.font = '10px monospace';
  context.textAlign = 'left';
  context.fillText('FINISH', finish.x - 12, finish.y + 17);

  const travelled = Math.max(0, Math.min(1, progress));
  const segmentCount = travelled * (WAYPOINTS.length - 1);
  const wholeSegments = Math.floor(segmentCount);
  const remainder = segmentCount - wholeSegments;
  context.strokeStyle = '#059669';
  context.lineWidth = 4;
  context.lineCap = 'round';
  context.lineJoin = 'round';
  context.beginPath();
  context.moveTo(WAYPOINTS[0].x, WAYPOINTS[0].y);
  for (let index = 1; index <= wholeSegments; index += 1) {
    context.lineTo(WAYPOINTS[index].x, WAYPOINTS[index].y);
  }
  if (wholeSegments < WAYPOINTS.length - 1) {
    const from = WAYPOINTS[wholeSegments];
    const to = WAYPOINTS[wholeSegments + 1];
    context.lineTo(from.x + (to.x - from.x) * remainder, from.y + (to.y - from.y) * remainder);
  }
  context.stroke();
  drawRobot(context, pose);

  context.fillStyle = '#6B6B6B';
  context.font = '11px monospace';
  context.textAlign = 'left';
  context.fillText('AUTONOMOUS COURSE · SENSOR-LED ROUTE', 32, HEIGHT - 7);
}

export function mount(container) {
  container.innerHTML = `
    <div class="grid gap-4 lg:grid-cols-[1fr_180px]">
      <div class="overflow-hidden rounded-xl border border-hairline bg-white">
        <canvas data-robocup-canvas class="block h-auto w-full" role="img" aria-label="Autonomous robot driving around obstacles to the finish"></canvas>
      </div>
      <aside class="flex flex-col gap-3">
        <div class="rounded-xl border border-hairline bg-white p-3.5">
          <div class="flex items-center justify-between"><span class="font-mono text-[9px] uppercase tracking-wide text-muted">Autonomous run</span><span class="flex items-center gap-1.5 font-mono text-[9px] text-emerald-700"><span class="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500"></span>LIVE</span></div>
          <div data-run-clock class="mt-2 text-[23px] font-medium tracking-tight text-ink">00.0s</div>
          <p data-run-status class="mt-2 min-h-12 text-[11px] leading-relaxed text-secondary" aria-live="polite">Starting from the launch tile.</p>
        </div>
        <div class="rounded-xl border border-hairline bg-white p-3.5">
          <div class="font-mono text-[9px] uppercase tracking-wide text-muted">Sensor state</div>
          <div data-sensor-state class="mt-2 text-[12px] font-medium text-ink">SCANNING</div>
          <div class="mt-3 flex items-center gap-2 text-[10px] text-secondary"><span class="h-2.5 w-2.5 rounded-full bg-[#D8D5CC]"></span>Obstacle</div>
          <div class="mt-2 flex items-center gap-2 text-[10px] text-secondary"><span class="h-2.5 w-2.5 rounded-full bg-emerald-500"></span>Planned route</div>
          <div class="mt-2 flex items-center gap-2 text-[10px] text-secondary"><span class="h-2.5 w-2.5 rounded-full bg-ink"></span>Robot + sensor cone</div>
        </div>
        <p class="px-1 text-[10px] leading-relaxed text-muted">Auto-playing sensor and route simulation · no robot is connected.</p>
      </aside>
    </div>`;

  const canvas = container.querySelector('[data-robocup-canvas]');
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Canvas 2D context is unavailable for the RoboCup demo.');
  const pixelRatio = window.devicePixelRatio || 1;
  canvas.width = WIDTH * pixelRatio;
  canvas.height = HEIGHT * pixelRatio;
  context.scale(pixelRatio, pixelRatio);

  const clock = container.querySelector('[data-run-clock]');
  const status = container.querySelector('[data-run-status]');
  const sensor = container.querySelector('[data-sensor-state]');
  let startTime = null;
  let frameId = 0;
  let disposed = false;

  function animate(timestamp) {
    if (disposed) return;
    if (startTime === null) startTime = timestamp;
    const elapsed = (timestamp - startTime) / 1000;
    const cycleLength = RUN_SECONDS + RESET_PAUSE;
    const cycleTime = elapsed % cycleLength;
    const runTime = Math.min(cycleTime, RUN_SECONDS);
    const progress = runTime / RUN_SECONDS;
    const pose = poseAt(progress);
    const nearestObstacle = Math.min(...OBSTACLES.map((obstacle) => Math.hypot(pose.x - obstacle.x, pose.y - obstacle.y)));
    const detecting = nearestObstacle < 112 && progress < 1;

    drawCourse(context, pose, progress);
    clock.textContent = `${runTime.toFixed(1).padStart(4, '0')}s`;
    sensor.textContent = detecting ? 'OBSTACLE · DETOUR' : progress >= 1 ? 'FINISH REACHED' : 'SCANNING';
    status.textContent = progress >= 1
      ? 'Course complete · resetting to the launch tile.'
      : detecting
        ? 'Proximity sensor sees an obstacle. Controller follows the clear bypass route.'
        : progress < 0.08
          ? 'Starting from the launch tile.'
          : 'Following the planned path and checking the next waypoint.';
    frameId = window.requestAnimationFrame(animate);
  }

  frameId = window.requestAnimationFrame(animate);
  return () => {
    disposed = true;
    window.cancelAnimationFrame(frameId);
    container.replaceChildren();
  };
}
