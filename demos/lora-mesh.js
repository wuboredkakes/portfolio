const ROUTES = {
  'Field Rover': { 'Base Camp': ['Field Rover', 'Ridge Relay', 'Base Camp'], 'Ridge Relay': ['Field Rover', 'Ridge Relay'] },
  'Ridge Relay': { 'Base Camp': ['Ridge Relay', 'Base Camp'], 'Field Rover': ['Ridge Relay', 'Field Rover'] },
  'Base Camp': { 'Ridge Relay': ['Base Camp', 'Ridge Relay'], 'Field Rover': ['Base Camp', 'Ridge Relay', 'Field Rover'] },
};

export function mount(container) {
  container.innerHTML = `
    <div class="grid gap-5 md:grid-cols-[1fr_.85fr]">
      <section>
        <p class="text-[13px] leading-relaxed text-secondary">Send a sample packet through a three-node mesh and inspect its simulated route.</p>
        <div class="mt-4 rounded-xl border border-hairline bg-white p-4">
          <div class="flex items-center justify-between font-mono text-[9px] uppercase text-muted"><span>Sample mesh · ESP32 / LoRa</span><span data-network-state class="text-emerald-700">READY</span></div>
          <div class="mt-5 grid grid-cols-3 items-center gap-1">
            ${['Field Rover', 'Ridge Relay', 'Base Camp'].map((node, index) => `<div data-node="${node}" class="text-center"><div class="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-hairline bg-paper text-[15px] text-ink">${index === 0 ? 'R' : index === 1 ? '↗' : '⌂'}</div><div class="mt-2 text-[10px] font-medium text-secondary">${node}</div></div>`).join('')}
          </div>
          <div class="mt-3 flex justify-center gap-1" aria-hidden="true"><span data-link="0" class="h-1 w-12 rounded bg-[#D9D9D9]"></span><span data-link="1" class="h-1 w-12 rounded bg-[#D9D9D9]"></span></div>
          <p data-route class="mt-3 min-h-5 text-center font-mono text-[10px] text-secondary">No packets sent yet.</p>
        </div>
      </section>
      <section class="rounded-xl border border-hairline bg-white p-4">
        <label for="lora-from" class="block font-mono text-[10px] uppercase text-muted">From / To</label>
        <div class="mt-2 grid grid-cols-2 gap-2">
          <select id="lora-from" class="rounded-lg border border-hairline bg-white px-2.5 py-2 text-[11px]">${Object.keys(ROUTES).map((node) => `<option>${node}</option>`).join('')}</select>
          <select id="lora-to" class="rounded-lg border border-hairline bg-white px-2.5 py-2 text-[11px]"><option>Base Camp</option><option>Ridge Relay</option><option>Field Rover</option></select>
        </div>
        <label for="lora-text" class="mt-4 block font-mono text-[10px] uppercase text-muted">Sample payload</label>
        <textarea id="lora-text" rows="2" maxlength="80" class="mt-2 w-full resize-none rounded-lg border border-hairline bg-white px-3 py-2 text-[12px] text-ink">Rover team: checkpoint reached</textarea>
        <button type="button" data-send class="mt-3 w-full rounded-full bg-ink px-3 py-2.5 font-mono text-[10px] text-white">Send local packet</button>
        <p data-packet-status class="mt-3 min-h-8 break-words text-[11px] leading-relaxed text-secondary" aria-live="polite">Local-only simulation · no radio transmission.</p>
      </section>
    </div>
    <p class="mt-4 border-t border-hairline pt-3 text-[10px] leading-relaxed text-muted">This demo does not connect to a radio or send data. Real mesh routing depends on region, firmware, antenna, and link conditions.</p>`;

  let packetCount = 0;
  const from = container.querySelector('#lora-from');
  const to = container.querySelector('#lora-to');
  const routeText = container.querySelector('[data-route]');

  function updateDestinations() {
    const destinations = Object.keys(ROUTES[from.value]);
    to.replaceChildren(...destinations.map((destination) => {
      const option = document.createElement('option');
      option.textContent = destination;
      return option;
    }));
    routeText.textContent = 'Choose a destination and send a packet.';
  }
  from.addEventListener('change', updateDestinations);
  updateDestinations();
  container.querySelector('[data-send]').addEventListener('click', () => {
    const message = container.querySelector('#lora-text').value.trim();
    if (!message) {
      container.querySelector('[data-packet-status]').textContent = 'Enter a short payload before sending.';
      return;
    }
    const path = ROUTES[from.value][to.value];
    if (!path) {
      container.querySelector('[data-packet-status]').textContent = 'No sample route is available for that node pair.';
      return;
    }
    packetCount += 1;
    container.querySelector('[data-network-state]').textContent = 'PACKET RECEIVED';
    container.querySelectorAll('[data-link]').forEach((link, index) => {
      link.classList.toggle('bg-emerald-500', path.length > index + 1);
      link.classList.toggle('bg-[#D9D9D9]', path.length <= index + 1);
    });
    routeText.textContent = `Packet ${packetCount}: ${path.join(' → ')} · ${path.length - 1} hop${path.length > 2 ? 's' : ''}`;
    container.querySelector('[data-packet-status]').textContent = `Delivered locally to ${to.value}: “${message}”`;
  });
  return () => container.replaceChildren();
}
