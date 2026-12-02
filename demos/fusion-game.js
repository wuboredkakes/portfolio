const TILE = 32;
const COLUMNS = 18;
const ROWS = 14;
const WIDTH = TILE * COLUMNS;
const HEIGHT = TILE * ROWS;
const SPEED = 128;
const BUILDINGS = [
  { x: 1, y: 1, width: 6, height: 4, color: '#D5A36C', label: 'ART STUDIO' },
  { x: 11, y: 1, width: 6, height: 4, color: '#7194A3', label: 'GAME LAB' },
];
const POND = { x: 40, y: 304, width: 120, height: 54 };
const TREES = [
  { x: 48, y: 272 },
  { x: 528, y: 320 },
  { x: 176, y: 400 },
  { x: 432, y: 400 },
];
const NPCS = [
  {
    id: 'maya',
    name: 'Maya · Artist',
    x: 144,
    y: 240,
    shirt: '#D65A47',
    hair: '#49312A',
    lines: ['I’m sketching a new game world!', 'The best levels give players room to explore.'],
  },
  {
    id: 'niko',
    name: 'Niko · Coder',
    x: 432,
    y: 272,
    shirt: '#6A71BF',
    hair: '#342C35',
    lines: ['My character keeps bumping into the pond.', 'A little collision check fixed it!'],
  },
  {
    id: 'sam',
    name: 'Sam · Mentor',
    x: 304,
    y: 400,
    shirt: '#3D8C72',
    hair: '#5A4636',
    lines: ['Try a tiny prototype before building everything.', 'Then share it with your team and make it better.'],
  },
];

function isPath(column, row) {
  return row === 7 || row === 8 || (column === 9 && row >= 5) || (row >= 10 && column >= 7 && column <= 11);
}

function blocked(x, y) {
  const radius = 8;
  for (const building of BUILDINGS) {
    const left = building.x * TILE;
    const top = building.y * TILE;
    const right = left + building.width * TILE;
    const bottom = top + building.height * TILE;
    if (x + radius > left && x - radius < right && y + radius > top && y - radius < bottom) return true;
  }
  if (x + radius > POND.x && x - radius < POND.x + POND.width && y + radius > POND.y && y - radius < POND.y + POND.height) return true;
  return TREES.some((tree) => Math.hypot(x - tree.x, y - tree.y) < 20);
}

function drawTree(context, tree) {
  context.fillStyle = '#65452F';
  context.fillRect(tree.x - 4, tree.y + 3, 8, 14);
  context.fillStyle = '#3C774D';
  context.fillRect(tree.x - 14, tree.y - 12, 28, 19);
  context.fillStyle = '#5B965F';
  context.fillRect(tree.x - 9, tree.y - 17, 18, 8);
  context.fillStyle = '#75A86B';
  context.fillRect(tree.x - 7, tree.y - 12, 6, 5);
}

function drawBuilding(context, building) {
  const x = building.x * TILE;
  const y = building.y * TILE;
  const width = building.width * TILE;
  const height = building.height * TILE;
  context.fillStyle = '#50453B';
  context.fillRect(x - 4, y - 4, width + 8, height + 8);
  context.fillStyle = building.color;
  context.fillRect(x, y, width, height);
  context.fillStyle = 'rgba(255,255,255,0.22)';
  context.fillRect(x + 5, y + 6, width - 10, 7);
  context.fillStyle = '#F0D8A5';
  context.fillRect(x + 12, y + 29, 34, 24);
  context.fillRect(x + width - 46, y + 29, 34, 24);
  context.fillStyle = '#4F6370';
  context.fillRect(x + 15, y + 32, 28, 18);
  context.fillRect(x + width - 43, y + 32, 28, 18);
  context.fillStyle = '#594234';
  context.fillRect(x + width / 2 - 12, y + height - 31, 24, 31);
  context.fillStyle = '#F4E9D1';
  context.fillRect(x + width / 2 - 7, y + 12, 14, 11);
  context.fillStyle = '#5A4A3D';
  context.font = 'bold 7px monospace';
  context.textAlign = 'center';
  context.fillText(building.label, x + width / 2, y + 20);
}

function drawCharacter(context, x, y, shirt, hair, walkingOffset = 0, player = false) {
  const px = Math.round(x);
  const py = Math.round(y + walkingOffset);
  context.fillStyle = 'rgba(31,35,32,0.18)';
  context.fillRect(px - 10, py + 11, 20, 5);
  context.fillStyle = hair;
  context.fillRect(px - 7, py - 14, 14, 8);
  context.fillStyle = '#EFC39D';
  context.fillRect(px - 6, py - 9, 12, 10);
  context.fillStyle = '#292522';
  context.fillRect(px - 4, py - 5, 2, 2);
  context.fillRect(px + 2, py - 5, 2, 2);
  context.fillStyle = shirt;
  context.fillRect(px - 8, py + 1, 16, 11);
  context.fillStyle = player ? '#243443' : '#3C3633';
  context.fillRect(px - 7, py + 12, 5, 5);
  context.fillRect(px + 2, py + 12, 5, 5);
  if (player) {
    context.fillStyle = '#FFFFFF';
    context.fillRect(px - 3, py + 3, 6, 2);
  }
}

function drawWorld(context, game, timestamp) {
  context.clearRect(0, 0, WIDTH, HEIGHT);
  context.fillStyle = '#87A96D';
  context.fillRect(0, 0, WIDTH, HEIGHT);

  for (let row = 0; row < ROWS; row += 1) {
    for (let column = 0; column < COLUMNS; column += 1) {
      const x = column * TILE;
      const y = row * TILE;
      if (isPath(column, row)) {
        context.fillStyle = (column + row) % 2 ? '#D8C69A' : '#E5D3A9';
      } else {
        context.fillStyle = (column * 7 + row * 11) % 5 === 0 ? '#80A568' : '#87A96D';
      }
      context.fillRect(x, y, TILE, TILE);
      if (isPath(column, row)) {
        context.fillStyle = 'rgba(117,89,51,0.12)';
        context.fillRect(x + 4, y + 5, 3, 2);
        context.fillRect(x + 22, y + 23, 4, 2);
      }
    }
  }

  context.fillStyle = '#6B9EBD';
  context.fillRect(POND.x, POND.y, POND.width, POND.height);
  context.fillStyle = '#8DC0D2';
  context.fillRect(POND.x + 7, POND.y + 7, POND.width - 14, 5);
  context.fillRect(POND.x + 23, POND.y + 29, 36, 3);
  context.fillStyle = '#F5E9C9';
  context.font = 'bold 8px monospace';
  context.textAlign = 'center';
  context.fillText('POND', POND.x + POND.width / 2, POND.y + 24);

  BUILDINGS.forEach((building) => drawBuilding(context, building));

  context.fillStyle = '#875D41';
  context.fillRect(260, 239, 42, 8);
  context.fillRect(267, 247, 5, 8);
  context.fillRect(290, 247, 5, 8);
  context.fillStyle = '#D7BC8E';
  context.fillRect(265, 233, 32, 7);
  TREES.forEach((tree) => drawTree(context, tree));

  const interactionRange = 56;
  let nearby = null;
  NPCS.forEach((npc, index) => {
    const bob = Math.sin(timestamp / 300 + index * 2) > 0.6 ? -1 : 0;
    drawCharacter(context, npc.x, npc.y, npc.shirt, npc.hair, bob);
    if (!nearby && Math.hypot(game.x - npc.x, game.y - npc.y) < interactionRange) nearby = npc;
  });
  drawCharacter(context, game.x, game.y, '#436D9A', '#2C3036', game.moving ? Math.sin(timestamp / 70) * 1.5 : 0, true);

  context.fillStyle = 'rgba(33,39,34,0.58)';
  context.fillRect(8, 8, 116, 17);
  context.fillStyle = '#F7F1DE';
  context.font = '8px monospace';
  context.textAlign = 'left';
  context.fillText('FUSION JEUNESSE · LEVEL 01', 14, 19);
  return nearby;
}

export function mount(container) {
  container.innerHTML = `
    <div class="overflow-hidden rounded-xl border border-hairline bg-white">
      <div class="grid gap-4 p-4 sm:grid-cols-[1fr_auto] sm:items-center sm:px-5">
        <div>
          <div class="font-mono text-[10px] uppercase tracking-wide text-muted">Fusion Jeunesse · pixel adventure</div>
          <p class="mt-1 text-[12px] leading-relaxed text-secondary">Explore the studio courtyard, meet the team, and hear what they’re building.</p>
        </div>
        <button type="button" data-try-fusion class="rounded-full bg-ink px-5 py-3 font-mono text-[10px] text-white transition-opacity hover:opacity-80">Try Demo</button>
      </div>
    </div>`;

  const controller = new AbortController();
  const { signal } = controller;
  const keys = new Set();
  let overlay = null;
  let canvas = null;
  let context = null;
  let game = null;
  let frameId = 0;
  let nearbyNpc = null;
  let dialogue = null;
  let disposed = false;

  function updatePrompts() {
    if (!overlay) return;
    const prompt = overlay.querySelector('[data-talk-prompt]');
    const dialogueBox = overlay.querySelector('[data-dialogue]');
    const talkButton = overlay.querySelector('[data-talk-button]');
    prompt.classList.toggle('hidden', !nearbyNpc || Boolean(dialogue));
    if (nearbyNpc && !dialogue) {
      prompt.textContent = `E / SPACE · TALK TO ${nearbyNpc.name.toUpperCase()}`;
    }
    talkButton.classList.toggle('hidden', !nearbyNpc && !dialogue);
    talkButton.textContent = dialogue ? 'Continue · E / Space' : 'Talk · E / Space';
    dialogueBox.classList.toggle('hidden', !dialogue);
    if (dialogue) {
      overlay.querySelector('[data-dialogue-name]').textContent = dialogue.npc.name;
      overlay.querySelector('[data-dialogue-line]').textContent = dialogue.npc.lines[dialogue.index];
      overlay.querySelector('[data-dialogue-hint]').textContent = dialogue.index < dialogue.npc.lines.length - 1
        ? 'E / SPACE · NEXT LINE'
        : 'E / SPACE · CLOSE';
    }
  }

  function interact() {
    if (!game || !game.active) return;
    if (dialogue) {
      if (dialogue.index < dialogue.npc.lines.length - 1) dialogue.index += 1;
      else dialogue = null;
    } else if (nearbyNpc) {
      game[`met-${nearbyNpc.id}`] = true;
      dialogue = { npc: nearbyNpc, index: 0 };
    }
    updatePrompts();
  }

  function closeGame() {
    if (!overlay) return;
    if (game) game.active = false;
    window.cancelAnimationFrame(frameId);
    keys.clear();
    overlay.remove();
    overlay = null;
    canvas = null;
    context = null;
    game = null;
    nearbyNpc = null;
    dialogue = null;
  }

  function moveByStep(direction) {
    if (!game || !game.active || dialogue) return;
    const steps = { up: [0, -TILE], down: [0, TILE], left: [-TILE, 0], right: [TILE, 0] };
    const [dx, dy] = steps[direction];
    const nextX = game.x + dx;
    const nextY = game.y + dy;
    if (!blocked(nextX, nextY)) {
      game.x = Math.max(12, Math.min(WIDTH - 12, nextX));
      game.y = Math.max(12, Math.min(HEIGHT - 12, nextY));
    }
    nearbyNpc = NPCS.find((npc) => Math.hypot(game.x - npc.x, game.y - npc.y) < 56) ?? null;
    updatePrompts();
    drawWorld(context, game, performance.now());
  }

  function startGame() {
    if (!overlay || disposed) return;
    window.cancelAnimationFrame(frameId);
    keys.clear();
    nearbyNpc = null;
    dialogue = null;
    game = { active: true, x: 304, y: 336, moving: false, lastFrame: null };
    overlay.querySelector('[data-dialogue]').classList.add('hidden');

    function tick(timestamp) {
      if (!game || !game.active || disposed) return;
      const dt = game.lastFrame === null ? 0 : Math.min((timestamp - game.lastFrame) / 1000, 0.05);
      game.lastFrame = timestamp;
      let dx = Number(keys.has('d') || keys.has('arrowright')) - Number(keys.has('a') || keys.has('arrowleft'));
      let dy = Number(keys.has('s') || keys.has('arrowdown')) - Number(keys.has('w') || keys.has('arrowup'));
      const length = Math.hypot(dx, dy) || 1;
      dx = (dx / length) * SPEED * dt;
      dy = (dy / length) * SPEED * dt;
      game.moving = dx !== 0 || dy !== 0;
      if (!dialogue) {
        if (!blocked(game.x + dx, game.y)) game.x += dx;
        if (!blocked(game.x, game.y + dy)) game.y += dy;
        game.x = Math.max(12, Math.min(WIDTH - 12, game.x));
        game.y = Math.max(12, Math.min(HEIGHT - 12, game.y));
      }
      nearbyNpc = NPCS.find((npc) => Math.hypot(game.x - npc.x, game.y - npc.y) < 56) ?? null;
      const discovered = NPCS.filter((npc) => game[`met-${npc.id}`]).length;
      overlay.querySelector('[data-fusion-status]').textContent = dialogue
        ? 'Chat in progress · press E or Space to continue.'
        : nearbyNpc
          ? `You’re near ${nearbyNpc.name}. Say hello!`
          : `Explore the courtyard · ${discovered}/3 conversations started.`;
      updatePrompts();
      drawWorld(context, game, timestamp);
      frameId = window.requestAnimationFrame(tick);
    }

    frameId = window.requestAnimationFrame(tick);
  }

  function openGame() {
    if (overlay || disposed) return;
    overlay = document.createElement('div');
    overlay.className = 'fixed inset-0 z-[60] flex items-center justify-center bg-black/70 p-3 backdrop-blur-sm sm:p-6';
    overlay.innerHTML = `
      <section class="relative w-full max-w-4xl overflow-hidden rounded-2xl border border-white/15 bg-[#F7F7F5] shadow-2xl" role="dialog" aria-modal="true" aria-label="Fusion Jeunesse pixel adventure">
        <div class="flex items-center justify-between gap-3 border-b border-hairline px-4 py-3 sm:px-5">
          <div><div class="font-mono text-[10px] uppercase tracking-wide text-muted">Fusion Jeunesse · level 01</div><div class="mt-0.5 text-[14px] font-medium text-ink">Studio courtyard</div></div>
          <button type="button" data-exit-fusion class="rounded-full border border-hairline px-3 py-2 font-mono text-[9px] text-secondary hover:bg-white">Exit · ESC</button>
        </div>
        <div class="grid gap-4 p-3 sm:p-5 lg:grid-cols-[minmax(0,1fr)_150px]">
          <div class="relative overflow-hidden rounded-xl border-2 border-[#433A33] bg-[#87A96D]">
            <canvas data-fusion-canvas class="block h-auto w-full" style="image-rendering: pixelated" role="img" aria-label="Pixel-art game courtyard with buildings, paths, trees, a pond, and three characters"></canvas>
            <div data-talk-prompt class="hidden absolute bottom-3 left-1/2 -translate-x-1/2 whitespace-nowrap border-2 border-[#433A33] bg-[#FFF4D9] px-3 py-2 font-mono text-[9px] text-[#352D27] shadow-md"></div>
            <div data-dialogue class="hidden absolute inset-x-2 bottom-2 border-2 border-[#3C3530] bg-[#FFF4D9] p-3 shadow-lg sm:inset-x-4 sm:bottom-4 sm:p-4">
              <div class="flex items-center justify-between gap-3"><span data-dialogue-name class="font-mono text-[10px] font-bold uppercase text-[#694C35]"></span><span data-dialogue-hint class="font-mono text-[8px] text-[#786E5D]"></span></div>
              <p data-dialogue-line class="mt-2 text-[12px] leading-relaxed text-[#352D27]"></p>
            </div>
          </div>
          <aside class="flex flex-col justify-between gap-3">
            <div>
              <div class="font-mono text-[9px] uppercase tracking-wide text-muted">Explore</div>
              <p data-fusion-status class="mt-2 min-h-10 text-[11px] leading-relaxed text-secondary" aria-live="polite">Find the team around the courtyard.</p>
              <div class="mt-3 grid grid-cols-3 gap-1.5" aria-label="Touch movement controls">
                <span></span><button type="button" data-step="up" class="rounded-md border border-hairline bg-white py-2 text-[12px]" aria-label="Move up">↑</button><span></span>
                <button type="button" data-step="left" class="rounded-md border border-hairline bg-white py-2 text-[12px]" aria-label="Move left">←</button><button type="button" data-step="down" class="rounded-md border border-hairline bg-white py-2 text-[12px]" aria-label="Move down">↓</button><button type="button" data-step="right" class="rounded-md border border-hairline bg-white py-2 text-[12px]" aria-label="Move right">→</button>
              </div>
              <button type="button" data-talk-button class="mt-2 hidden w-full rounded-md border border-hairline bg-white py-2 font-mono text-[8px] text-secondary">Talk · E / Space</button>
            </div>
            <p class="text-[9px] leading-relaxed text-muted">WASD / arrows to move · E / Space to talk · ESC to exit</p>
          </aside>
        </div>
      </section>`;
    document.body.appendChild(overlay);
    canvas = overlay.querySelector('[data-fusion-canvas]');
    context = canvas.getContext('2d');
    if (!context) throw new Error('Canvas 2D context is unavailable for the Fusion Jeunesse demo.');
    canvas.width = WIDTH;
    canvas.height = HEIGHT;
    overlay.addEventListener('click', (event) => {
      if (event.target.closest('[data-exit-fusion]')) closeGame();
      else if (event.target.closest('[data-step]')) moveByStep(event.target.closest('[data-step]').dataset.step);
      else if (event.target.closest('[data-talk-button]')) interact();
    }, { signal });
    startGame();
  }

  container.addEventListener('click', (event) => {
    if (event.target.closest('[data-try-fusion]')) openGame();
  }, { signal });
  document.addEventListener('keydown', (event) => {
    if (!overlay) return;
    const key = event.key.toLowerCase();
    if (key === 'escape') {
      event.preventDefault();
      closeGame();
      return;
    }
    if (key === 'e' || event.code === 'Space') {
      event.preventDefault();
      if (!event.repeat) interact();
      return;
    }
    if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(key)) {
      event.preventDefault();
      keys.add(key);
    }
  }, { signal });
  document.addEventListener('keyup', (event) => keys.delete(event.key.toLowerCase()), { signal });
  window.addEventListener('blur', () => keys.clear(), { signal });

  return () => {
    disposed = true;
    closeGame();
    controller.abort();
    container.replaceChildren();
  };
}
