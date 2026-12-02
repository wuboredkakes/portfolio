const COLORS = {
  red: { label: 'Red', rgb: '219 / 56 / 44', confidence: 98, chute: 1, hex: '#EF4444' },
  orange: { label: 'Orange', rgb: '238 / 128 / 32', confidence: 96, chute: 2, hex: '#F97316' },
  yellow: { label: 'Yellow', rgb: '242 / 205 / 38', confidence: 97, chute: 3, hex: '#EAB308' },
  green: { label: 'Green', rgb: '48 / 164 / 82', confidence: 95, chute: 4, hex: '#22C55E' },
};

export function mount(container) {
  container.innerHTML = `
    <div class="grid gap-5 lg:grid-cols-[1fr_1.15fr]">
      <section>
        <p class="text-[13px] leading-relaxed text-secondary">Choose a candy, then drop it into the sorter. You can also drag a Skittle into the sensor tray.</p>
        <div class="mt-4 flex flex-wrap gap-2" aria-label="Skittles to sort">
          ${Object.entries(COLORS).map(([key, color]) => `
            <button type="button" draggable="true" data-candy="${key}" aria-label="Select ${color.label} Skittle" class="demo-candy flex items-center gap-2 rounded-full border border-hairline bg-white px-3 py-2 text-[12px] transition hover:-translate-y-0.5 hover:border-ink">
              <span class="h-4 w-4 rounded-full shadow-inner" style="background:${color.hex}"></span>${color.label}
            </button>`).join('')}
        </div>
        <button type="button" data-drop class="mt-4 w-full rounded-xl border-2 border-dashed border-[#CFCFCF] bg-white px-4 py-5 text-left transition hover:border-ink focus:outline-none focus:ring-2 focus:ring-ink" aria-label="Drop selected Skittle into sensor tray">
          <span class="block font-mono text-[10px] uppercase tracking-wide text-muted">Sensor tray · drop zone</span>
          <span data-selected-label class="mt-1 block text-[13px] text-secondary">Select a color above, or drag one here.</span>
        </button>
      </section>
      <section class="rounded-xl border border-hairline bg-white p-4">
        <div class="flex items-center justify-between">
          <span class="font-mono text-[10px] uppercase tracking-wide text-muted">Sorter sequence</span>
          <span data-machine-state class="font-mono text-[10px] text-emerald-700">READY</span>
        </div>
        <div data-machine class="relative mt-3 overflow-hidden rounded-lg border border-hairline bg-[#F7F5F1] p-4">
          <div class="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
            <div class="rounded-lg border border-hairline bg-white p-3 text-center">
              <div class="font-mono text-[9px] text-muted">FEED</div><div data-feed-candy class="mx-auto mt-2 h-5 w-5 rounded-full bg-[#D9D9D9] shadow-inner transition-colors"></div>
            </div>
            <div class="text-muted" aria-hidden="true">→</div>
            <div class="relative rounded-lg border border-hairline bg-white p-3 text-center">
              <div class="font-mono text-[9px] text-muted">TCS3200 SENSOR</div>
              <div data-sensor-dot class="mx-auto mt-2 h-5 w-5 rounded-full bg-[#D9D9D9] transition-colors"></div>
              <span class="demo-sensor-beam pointer-events-none absolute inset-x-2 top-1/2 h-0.5 bg-sky-400 opacity-0"></span>
            </div>
          </div>
          <div class="my-3 flex justify-center text-muted" aria-hidden="true">↓</div>
          <div class="grid grid-cols-4 gap-1.5">
            ${Object.entries(COLORS).map(([key, color]) => `<div data-chute="${key}" class="rounded-lg border border-hairline bg-white p-2 text-center transition"><div class="mx-auto h-3 w-3 rounded-full" style="background:${color.hex}"></div><div class="mt-1 font-mono text-[9px] text-muted">CHUTE ${color.chute}</div></div>`).join('')}
          </div>
        </div>
        <div class="mt-3 grid grid-cols-2 gap-2 text-[11px] sm:grid-cols-3">
          <div class="rounded-lg bg-paper p-2.5"><div class="font-mono text-[9px] text-muted">DETECTED</div><div data-result-color class="mt-1 font-medium text-ink">—</div></div>
          <div class="rounded-lg bg-paper p-2.5"><div class="font-mono text-[9px] text-muted">RGB · CONFIDENCE</div><div data-result-rgb class="mt-1 font-mono text-ink">—</div></div>
          <div class="rounded-lg bg-paper p-2.5"><div class="font-mono text-[9px] text-muted">SERVO</div><div data-result-servo class="mt-1 font-mono text-ink">—</div></div>
        </div>
        <p data-sort-status class="mt-3 min-h-5 text-[12px] text-secondary" aria-live="polite">Ready for a sample Skittle.</p>
      </section>
    </div>
    <section class="mt-5 border-t border-hairline pt-4">
      <div class="flex items-center justify-between"><span class="font-mono text-[10px] uppercase tracking-wide text-muted">Sorted bins</span><button type="button" data-reset class="font-mono text-[10px] text-muted underline underline-offset-2">Reset</button></div>
      <div class="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
        ${Object.entries(COLORS).map(([key, color]) => `<div class="flex items-center gap-2 rounded-lg border border-hairline bg-white px-3 py-2"><span class="h-3 w-3 rounded-full" style="background:${color.hex}"></span><span class="flex-1 text-[11px] text-secondary">${color.label}</span><span data-bin="${key}" class="font-mono text-[12px] font-medium text-ink">0</span></div>`).join('')}
      </div>
    </section>`;

  let selected = null;
  let timer;
  const counts = Object.fromEntries(Object.keys(COLORS).map((key) => [key, 0]));
  const machine = container.querySelector('[data-machine]');
  const dropZone = container.querySelector('[data-drop]');
  const status = container.querySelector('[data-sort-status]');
  const eventController = new AbortController();

  function selectColor(key) {
    selected = key;
    container.querySelector('[data-feed-candy]').style.backgroundColor = COLORS[key].hex;
    container.querySelectorAll('[data-candy]').forEach((button) => {
      button.classList.toggle('ring-2', button.dataset.candy === key);
      button.classList.toggle('ring-ink', button.dataset.candy === key);
    });
    container.querySelector('[data-selected-label]').textContent = `${COLORS[key].label} selected · press to drop into the sorter.`;
  }

  function sort(key) {
    if (!COLORS[key]) return;
    window.clearTimeout(timer);
    selected = key;
    const color = COLORS[key];
    container.querySelector('[data-machine-state]').textContent = 'SCANNING';
    container.querySelector('[data-feed-candy]').style.backgroundColor = color.hex;
    container.querySelector('[data-sensor-dot]').style.backgroundColor = color.hex;
    container.querySelectorAll('[data-chute]').forEach((chute) => {
      chute.classList.toggle('demo-chute-moving', chute.dataset.chute === key);
    });
    machine.classList.remove('demo-sorting');
    void machine.offsetWidth;
    machine.classList.add('demo-sorting');
    dropZone.disabled = true;
    status.textContent = 'Scanning sample RGB values…';

    timer = window.setTimeout(() => {
      container.querySelector('[data-machine-state]').textContent = 'SORTED';
      container.querySelector('[data-result-color]').textContent = `${color.label} · chute ${color.chute}`;
      container.querySelector('[data-result-rgb]').textContent = `${color.rgb} · ${color.confidence}%`;
      container.querySelector('[data-result-servo]').textContent = `${color.chute * 45}° redirect`;
      container.querySelectorAll('[data-chute]').forEach((chute) => {
        chute.classList.toggle('ring-2', chute.dataset.chute === key);
        chute.classList.toggle('ring-ink', chute.dataset.chute === key);
        chute.classList.remove('demo-chute-moving');
      });
      counts[key] += 1;
      container.querySelector(`[data-bin="${key}"]`).textContent = counts[key];
      status.textContent = `${color.label} Skittle sorted into bin ${color.chute}.`;
      dropZone.disabled = false;
      container.querySelector('[data-selected-label]').textContent = 'Choose another color or drag one here.';
      machine.classList.remove('demo-sorting');
    }, 750);
  }

  container.addEventListener('click', (event) => {
    const candy = event.target.closest('[data-candy]');
    if (candy) selectColor(candy.dataset.candy);
    if (event.target.closest('[data-drop]') && selected) sort(selected);
    if (event.target.closest('[data-reset]')) {
      Object.keys(counts).forEach((key) => {
        counts[key] = 0;
        container.querySelector(`[data-bin="${key}"]`).textContent = '0';
      });
      status.textContent = 'Bin counts reset.';
    }
  }, { signal: eventController.signal });
  container.addEventListener('dragstart', (event) => {
    const candy = event.target.closest('[data-candy]');
    if (!candy) return;
    event.dataTransfer.setData('text/plain', candy.dataset.candy);
    selectColor(candy.dataset.candy);
  }, { signal: eventController.signal });
  dropZone.addEventListener('dragover', (event) => event.preventDefault());
  dropZone.addEventListener('drop', (event) => {
    event.preventDefault();
    sort(event.dataTransfer.getData('text/plain'));
  });

  return () => {
    window.clearTimeout(timer);
    eventController.abort();
    container.replaceChildren();
  };
}
