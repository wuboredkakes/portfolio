const ROCKS = [[1, 1], [1, 3], [2, 3], [3, 1]];
const DIRECTIONS = { up: [-1, 0], down: [1, 0], left: [0, -1], right: [0, 1] };

export function mount(container) {
  container.innerHTML = `
    <div class="grid gap-4 sm:grid-cols-[1fr_auto]">
      <section>
        <p class="text-[13px] leading-relaxed text-secondary">Pilot the sample rover across a crater field. Rocks block movement; each successful move uses simulated battery charge.</p>
        <div data-rover-grid class="mt-4 grid max-w-[330px] grid-cols-5 gap-1.5" role="img" aria-label="Lunar rover course"></div>
      </section>
      <section class="min-w-[155px] rounded-xl border border-hairline bg-white p-3.5">
        <div class="font-mono text-[10px] uppercase text-muted">Rover telemetry</div>
        <div class="mt-3 flex justify-between text-[11px]"><span class="text-secondary">Battery</span><span data-battery class="font-mono text-ink">100%</span></div>
        <div class="mt-1 h-1.5 rounded-full bg-[#EEEEEE]"><div data-battery-bar class="h-full w-full rounded-full bg-emerald-600 transition-all"></div></div>
        <div class="mt-3 flex justify-between text-[11px]"><span class="text-secondary">Position</span><span data-position class="font-mono text-ink">A1</span></div>
        <p data-rover-status class="mt-4 min-h-10 text-[11px] leading-relaxed text-secondary" aria-live="polite">Ready at the landing zone.</p>
        <div class="mx-auto mt-3 grid w-32 grid-cols-3 gap-1.5" aria-label="Rover controls">
          <span></span><button type="button" data-move="up" class="rounded border border-hairline bg-paper py-2 text-sm" aria-label="Move rover up">↑</button><span></span>
          <button type="button" data-move="left" class="rounded border border-hairline bg-paper py-2 text-sm" aria-label="Move rover left">←</button><button type="button" data-move="down" class="rounded border border-hairline bg-paper py-2 text-sm" aria-label="Move rover down">↓</button><button type="button" data-move="right" class="rounded border border-hairline bg-paper py-2 text-sm" aria-label="Move rover right">→</button>
        </div>
        <button type="button" data-reset class="mt-3 w-full rounded-full border border-hairline py-2 font-mono text-[10px] text-secondary">Reset course</button>
      </section>
    </div>`;

  let position = [0, 0];
  let battery = 100;
  const grid = container.querySelector('[data-rover-grid]');
  const eventController = new AbortController();

  function render() {
    grid.replaceChildren();
    for (let row = 0; row < 5; row += 1) {
      for (let column = 0; column < 5; column += 1) {
        const cell = document.createElement('div');
        const rover = position[0] === row && position[1] === column;
        const rock = ROCKS.some(([r, c]) => r === row && c === column);
        const target = row === 0 && column === 4;
        cell.className = `flex aspect-square items-center justify-center rounded-lg border text-[12px] ${rover ? 'border-ink bg-ink text-white' : rock ? 'border-[#D9D4CA] bg-[#E9E4DA] text-secondary' : target ? 'border-emerald-300 bg-emerald-50 text-emerald-800' : 'border-hairline bg-white text-muted'}`;
        cell.textContent = rover ? 'R' : rock ? '◆' : target ? '◎' : '';
        grid.appendChild(cell);
      }
    }
    const labels = 'ABCDE';
    container.querySelector('[data-position]').textContent = `${labels[position[1]]}${5 - position[0]}`;
    container.querySelector('[data-battery]').textContent = `${battery}%`;
    container.querySelector('[data-battery-bar]').style.width = `${battery}%`;
  }

  container.addEventListener('click', (event) => {
    const button = event.target.closest('[data-move], [data-reset]');
    if (!button) return;
    if (button.hasAttribute('data-reset')) {
      position = [0, 0];
      battery = 100;
      container.querySelector('[data-rover-status]').textContent = 'Course reset. Ready at the landing zone.';
      render();
      return;
    }
    if (battery === 0) {
      container.querySelector('[data-rover-status]').textContent = 'Battery depleted. Reset to run the course again.';
      return;
    }
    const [dr, dc] = DIRECTIONS[button.dataset.move];
    const next = [position[0] + dr, position[1] + dc];
    const blocked = next[0] < 0 || next[0] > 4 || next[1] < 0 || next[1] > 4 || ROCKS.some(([r, c]) => r === next[0] && c === next[1]);
    if (blocked) {
      container.querySelector('[data-rover-status]').textContent = 'Proximity sensor: obstacle or course edge. Pick another heading.';
      return;
    }
    position = next;
    battery = Math.max(0, battery - 4);
    container.querySelector('[data-rover-status]').textContent = position[0] === 0 && position[1] === 4 ? 'Waypoint reached. Course complete!' : 'Drive command acknowledged. Position updated.';
    render();
  }, { signal: eventController.signal });
  render();
  return () => {
    eventController.abort();
    container.replaceChildren();
  };
}
