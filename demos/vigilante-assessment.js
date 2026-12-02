const QUESTIONS = [
  {
    prompt: 'When starting a complex project, you would rather…',
    options: [
      { label: 'Map the system and dependencies first', trait: 'systems', strength: 1.15 },
      { label: 'Build a rough version and learn by testing', trait: 'prototype', strength: 1.15 },
    ],
  },
  {
    prompt: 'When a team is stuck, you tend to…',
    options: [
      { label: 'Break the problem into clear steps', trait: 'systems', strength: 0.9 },
      { label: 'Bring people together to explore options', trait: 'collaboration', strength: 1.1 },
    ],
  },
  {
    prompt: 'When learning a new tool, you prefer to…',
    options: [
      { label: 'Understand the model behind it', trait: 'systems', strength: 1 },
      { label: 'Try different approaches hands-on', trait: 'prototype', strength: 1 },
    ],
  },
  {
    prompt: 'For a first release, you value…',
    options: [
      { label: 'A dependable plan with known trade-offs', trait: 'systems', strength: 0.8 },
      { label: 'Fast feedback from a working prototype', trait: 'prototype', strength: 1.1 },
    ],
  },
];

const TRAITS = [
  { key: 'systems', label: 'Systems thinking', initial: 42 },
  { key: 'prototype', label: 'Experimentation', initial: 42 },
  { key: 'collaboration', label: 'Collaboration', initial: 42 },
];

export function mount(container) {
  container.innerHTML = `
    <div class="grid gap-5 lg:grid-cols-[1fr_.8fr]">
      <section>
        <div class="flex items-center justify-between"><span class="font-mono text-[10px] uppercase tracking-wide text-muted">Forced-choice sample</span><span data-progress class="font-mono text-[10px] text-muted">Question 1 of 4</span></div>
        <div class="mt-3 h-1.5 overflow-hidden rounded-full bg-[#EEEEEE]"><div data-progress-bar class="h-full w-0 bg-ink transition-all duration-500"></div></div>
        <div data-question-card class="mt-4 rounded-xl border border-hairline bg-white p-4 sm:p-5">
          <h4 data-question class="text-[15px] font-medium leading-relaxed text-ink"></h4>
          <div data-options class="mt-4 grid gap-2"></div>
        </div>
        <div data-result class="hidden mt-4 rounded-xl border border-ink bg-white p-4 sm:p-5" aria-live="polite">
          <div class="font-mono text-[10px] uppercase tracking-wide text-muted">Your sample archetype</div>
          <h4 data-archetype class="mt-2 text-[18px] font-medium tracking-tight text-ink"></h4>
          <p data-summary class="mt-2 text-[13px] leading-relaxed text-secondary"></p>
          <button type="button" data-retake class="mt-4 rounded-full bg-ink px-4 py-2 font-mono text-[10px] text-white hover:opacity-80">Retake assessment</button>
        </div>
      </section>
      <section class="rounded-xl border border-hairline bg-white p-4">
        <div class="flex items-center justify-between"><span class="font-mono text-[10px] uppercase tracking-wide text-muted">Live trait estimates</span><span class="font-mono text-[9px] text-muted">SIMULATED IRT</span></div>
        <p class="mt-2 text-[11px] leading-relaxed text-secondary">Illustrative probabilities shift with each choice; this short demo is not a validated personality assessment.</p>
        <div data-traits class="mt-5 space-y-4"></div>
        <div class="mt-5 border-t border-hairline pt-3 font-mono text-[9px] leading-relaxed text-muted">Answers stay in this page and reset when the demo closes.</div>
      </section>
    </div>`;

  const scores = Object.fromEntries(TRAITS.map((trait) => [trait.key, 0]));
  let step = 0;
  const questionElement = container.querySelector('[data-question]');
  const optionsElement = container.querySelector('[data-options]');
  const progress = container.querySelector('[data-progress]');
  const progressBar = container.querySelector('[data-progress-bar]');
  const traitsElement = container.querySelector('[data-traits]');

  traitsElement.innerHTML = TRAITS.map((trait) => `
    <div>
      <div class="mb-1.5 flex justify-between text-[11px]"><span class="text-secondary">${trait.label}</span><span data-trait-value="${trait.key}" class="font-mono text-ink">${trait.initial}%</span></div>
      <div class="h-2 overflow-hidden rounded-full bg-[#EEEEEE]"><div data-trait-bar="${trait.key}" class="h-full rounded-full bg-[#111111] transition-[width] duration-500 ease-out" style="width:${trait.initial}%"></div></div>
    </div>`).join('');

  function renderTraits() {
    const total = Object.values(scores).reduce((sum, score) => sum + score, 0);
    TRAITS.forEach((trait) => {
      const probability = Math.round(((scores[trait.key] + 1.4) / (total + 4.2)) * 100);
      container.querySelector(`[data-trait-value="${trait.key}"]`).textContent = `${probability}%`;
      container.querySelector(`[data-trait-bar="${trait.key}"]`).style.width = `${probability}%`;
    });
  }

  function renderQuestion() {
    progress.textContent = `Question ${step + 1} of ${QUESTIONS.length}`;
    progressBar.style.width = `${(step / QUESTIONS.length) * 100}%`;
    questionElement.textContent = QUESTIONS[step].prompt;
    optionsElement.replaceChildren();
    QUESTIONS[step].options.forEach((option) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'w-full rounded-lg border border-hairline bg-paper p-3.5 text-left text-[12px] leading-relaxed text-ink transition hover:border-ink hover:bg-white focus:outline-none focus:ring-2 focus:ring-ink';
      button.textContent = option.label;
      button.addEventListener('click', () => choose(option));
      optionsElement.appendChild(button);
    });
  }

  function finish() {
    progress.textContent = 'Sample complete';
    progressBar.style.width = '100%';
    container.querySelector('[data-question-card]').classList.add('hidden');
    const result = container.querySelector('[data-result]');
    result.classList.remove('hidden');
    const systemScore = scores.systems;
    const prototypeScore = scores.prototype;
    const collaborationScore = scores.collaboration;
    const [archetype, summary] = systemScore >= prototypeScore && systemScore >= collaborationScore
      ? ['Systems Mapper', 'You leaned toward structure, dependencies, and understanding the model before acting.']
      : prototypeScore >= collaborationScore
        ? ['Rapid Prototyper', 'You leaned toward experimentation, learning through tests, and iterating from feedback.']
        : ['Collaborative Explorer', 'You leaned toward bringing people together and opening up options as a team.'];
    container.querySelector('[data-archetype]').textContent = archetype;
    container.querySelector('[data-summary]').textContent = summary;
  }

  function choose(option) {
    scores[option.trait] += option.strength;
    step += 1;
    renderTraits();
    if (step < QUESTIONS.length) renderQuestion();
    else finish();
  }

  function reset() {
    step = 0;
    Object.keys(scores).forEach((key) => { scores[key] = 0; });
    container.querySelector('[data-question-card]').classList.remove('hidden');
    container.querySelector('[data-result]').classList.add('hidden');
    renderTraits();
    renderQuestion();
  }

  container.querySelector('[data-retake]').addEventListener('click', reset);
  renderTraits();
  renderQuestion();
  return () => container.replaceChildren();
}
