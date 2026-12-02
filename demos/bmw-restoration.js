const PATHS = {
  oil: {
    label: 'Oil visible under engine',
    steps: ['Clean and dry the area', 'Recheck after a short idle', 'Trace the highest wet point before replacing a seal'],
    caution: 'Do not diagnose from a puddle alone; fluid can travel from its source.',
  },
  brake: {
    label: 'Soft brake pedal',
    steps: ['Do not drive the vehicle', 'Check the reservoir and look for visible leaks', 'Have the hydraulic system inspected by a qualified mechanic'],
    caution: 'Brake faults are safety-critical. Arrange a tow if the pedal feels abnormal.',
  },
  abs: {
    label: 'ABS / wheel-speed warning',
    steps: ['Read stored ABS fault codes', 'Inspect the indicated sensor wiring and connector', 'Check the tone ring before replacing parts'],
    caution: 'A warning light may affect ABS operation; drive cautiously and get a proper diagnosis.',
  },
};

export function mount(container) {
  container.innerHTML = `
    <div class="grid gap-5 md:grid-cols-[.8fr_1.2fr]">
      <section>
        <p class="text-[13px] leading-relaxed text-secondary">Choose a symptom to reveal a sample fault-isolation path from the E46 restoration.</p>
        <label for="bmw-symptom" class="mt-4 block font-mono text-[10px] uppercase tracking-wide text-muted">Reported symptom</label>
        <select id="bmw-symptom" class="mt-2 w-full rounded-lg border border-hairline bg-white px-3 py-3 text-[13px] text-ink">
          ${Object.entries(PATHS).map(([key, path]) => `<option value="${key}">${path.label}</option>`).join('')}
        </select>
        <div class="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3.5"><div class="font-mono text-[10px] font-medium uppercase text-amber-900">Safety note</div><p data-caution class="mt-1.5 text-[12px] leading-relaxed text-amber-950"></p></div>
      </section>
      <section class="rounded-xl border border-hairline bg-white p-4">
        <div class="font-mono text-[10px] uppercase tracking-wide text-muted">Diagnostic checklist</div>
        <ol data-steps class="mt-3 space-y-2"></ol>
        <p data-check-status class="mt-3 min-h-5 text-[12px] text-secondary" aria-live="polite">Use the checklist as a thinking aid—not a diagnosis.</p>
      </section>
    </div>
    <p class="mt-4 border-t border-hairline pt-3 text-[10px] leading-relaxed text-muted">Educational sample only. Always follow the service manual and use qualified help for safety-critical repairs.</p>`;

  const select = container.querySelector('#bmw-symptom');
  const steps = container.querySelector('[data-steps]');

  function renderPath() {
    const path = PATHS[select.value];
    steps.replaceChildren(...path.steps.map((text, index) => {
      const item = document.createElement('li');
      item.className = 'flex items-start gap-3 rounded-lg bg-paper p-3';
      item.innerHTML = `<span class="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white font-mono text-[10px] text-secondary">${index + 1}</span><label class="flex items-start gap-2 text-[12px] leading-relaxed text-ink"><input type="checkbox" class="mt-0.5 accent-[#111111]"><span></span></label>`;
      item.querySelector('label span').textContent = text;
      return item;
    }));
    container.querySelector('[data-caution]').textContent = path.caution;
    container.querySelector('[data-check-status]').textContent = 'Use the checklist as a thinking aid—not a diagnosis.';
  }

  select.addEventListener('change', renderPath);
  steps.addEventListener('change', () => {
    const completed = steps.querySelectorAll('input:checked').length;
    container.querySelector('[data-check-status]').textContent = `${completed} of ${PATHS[select.value].steps.length} sample checks marked complete.`;
  });
  renderPath();
  return () => container.replaceChildren();
}
