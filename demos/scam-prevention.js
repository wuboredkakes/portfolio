const MESSAGES = [
  {
    sender: 'Northstar Bank · text',
    body: [
      { text: 'URGENT: your account will be locked today. ' },
      { text: 'Reply with your PIN and password', flagged: true },
      { text: ' to stop the transfer.' },
    ],
    verdict: 'Likely Scam',
    explanation: 'A real bank should not ask for your PIN or password by text. Contact your bank using the number on your card.',
  },
  {
    sender: 'Rewards Desk · text',
    body: [
      { text: 'You won a $5,000 prize! ' },
      { text: 'Pay a processing fee at rewards-prize.example', flagged: true },
      { text: ' to claim it.' },
    ],
    verdict: 'Likely Scam',
    explanation: 'Unexpected prizes that ask for an upfront fee are a common warning sign. Do not visit the link or send money.',
  },
  {
    sender: 'Maya · text',
    body: [{ text: 'Hi! Are we still on for lunch at 12? Love, Maya.' }],
    verdict: 'Safe',
    explanation: 'This sample has no obvious warning signs. If anything feels unusual, confirm with Maya through a number you already know.',
  },
];

export function mount(container) {
  container.innerHTML = `
    <div class="mx-auto max-w-[560px] overflow-hidden rounded-[24px] border border-[#D6D6D6] bg-white shadow-sm">
      <header class="flex items-center justify-between bg-[#111111] px-4 py-3 text-white sm:px-5">
        <div><div class="text-[13px] font-semibold">Message Check</div><div class="text-[11px] text-white/70">A calm second opinion</div></div>
        <div class="rounded-full bg-white/15 px-3 py-1 font-mono text-[10px]">DEMO PHONE</div>
      </header>
      <div class="p-4 sm:p-5">
        <p class="text-[13px] leading-relaxed text-secondary">Choose a sample message. Ask the assistant to explain what it notices.</p>
        <div class="mt-4 grid gap-2 sm:grid-cols-3" role="group" aria-label="Sample messages">
          ${MESSAGES.map((message, index) => `<button type="button" data-message="${index}" aria-pressed="${index === 0}" class="rounded-xl border-2 border-ink bg-[#F7F7F7] px-3 py-3 text-left text-[13px] font-semibold text-ink transition hover:bg-[#EEEEEE] focus:outline-none focus:ring-2 focus:ring-ink">${index === 0 ? 'Bank alert' : index === 1 ? 'Prize message' : 'Family text'}<span class="mt-1 block text-[11px] font-normal text-secondary">${index === 2 ? 'Maya' : 'Fictional example'}</span></button>`).join('')}
        </div>
        <section class="mt-4 rounded-2xl border border-[#D8D8D8] bg-[#F7F7F7] p-4 sm:p-5" aria-label="Selected message">
          <div class="flex items-center gap-3">
            <div class="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#E4E4E4] text-[16px] font-semibold text-ink" data-avatar>NB</div>
            <div><div data-sender class="text-[14px] font-semibold text-ink"></div><div class="text-[11px] text-secondary">Incoming message</div></div>
          </div>
          <div data-message-body class="mt-4 rounded-xl border border-[#E0E0E0] bg-white p-4 text-[16px] leading-[1.65] text-ink sm:text-[17px]" aria-live="polite"></div>
          <div data-voice class="hidden mt-4 rounded-xl border border-[#D9D9D9] bg-white p-4" role="status" aria-live="polite">
            <div class="flex items-center gap-3"><span class="font-mono text-[10px] font-semibold uppercase text-secondary">Assistant listening</span><div class="flex h-6 items-center gap-1" aria-hidden="true">${[0, 1, 2, 3, 4, 5, 6].map((n) => `<span class="h-2 w-1.5 rounded-full bg-[#111111]" data-wave="${n}"></span>`).join('')}</div></div>
            <p data-verdict class="mt-2 text-[18px] font-bold text-ink"></p>
            <p data-explanation class="mt-1 text-[14px] leading-relaxed text-secondary"></p>
          </div>
          <div class="mt-4 grid gap-2 sm:grid-cols-[1fr_auto]">
            <button type="button" data-check class="min-h-12 rounded-xl bg-[#111111] px-4 py-3 text-[15px] font-semibold text-white transition hover:bg-[#333333] focus:outline-none focus:ring-2 focus:ring-[#111111] focus:ring-offset-2">Check with Assistant</button>
            <button type="button" data-block class="hidden min-h-12 rounded-xl border-2 border-[#B42318] px-4 py-3 text-[15px] font-semibold text-[#B42318] hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-[#B42318]">Block sender</button>
          </div>
          <p data-action-status class="mt-3 min-h-5 text-[12px] font-medium text-secondary" aria-live="polite">Sample only · no messages are sent or blocked.</p>
        </section>
      </div>
    </div>
    <p class="mx-auto mt-3 max-w-[560px] text-[10px] leading-relaxed text-muted">The examples and assistant verdicts are simulated. A “Safe” result is not a guarantee—verify unexpected requests using a trusted contact method.</p>`;

  let selectedIndex = 0;
  let scanTimer;
  const body = container.querySelector('[data-message-body]');
  const voice = container.querySelector('[data-voice]');
  const status = container.querySelector('[data-action-status]');
  const checkButton = container.querySelector('[data-check]');
  const blockButton = container.querySelector('[data-block]');
  const eventController = new AbortController();

  function renderMessage() {
    const message = MESSAGES[selectedIndex];
    container.querySelector('[data-sender]').textContent = message.sender;
    container.querySelector('[data-avatar]').textContent = message.sender.slice(0, 2).toUpperCase();
    body.replaceChildren(...message.body.map((part) => {
      const span = document.createElement('span');
      span.textContent = part.text;
      if (part.flagged && voice.dataset.checked === 'true') {
        span.className = 'rounded bg-red-100 px-0.5 font-semibold text-[#9B1C1C] ring-1 ring-red-200';
      }
      return span;
    }));
    container.querySelectorAll('[data-message]').forEach((button) => {
      const active = Number(button.dataset.message) === selectedIndex;
      button.setAttribute('aria-pressed', String(active));
      button.className = `rounded-xl border-2 px-3 py-3 text-left text-[13px] font-semibold text-ink transition focus:outline-none focus:ring-2 focus:ring-ink ${active ? 'border-ink bg-[#EEEEEE]' : 'border-[#D6D6D6] bg-white hover:bg-[#F7F7F7]'}`;
    });
  }

  function clearScan() {
    window.clearTimeout(scanTimer);
    checkButton.disabled = false;
    checkButton.textContent = 'Check with Assistant';
    voice.classList.add('hidden');
    voice.dataset.checked = 'false';
    blockButton.classList.add('hidden');
    blockButton.disabled = false;
    blockButton.textContent = 'Block sender';
    container.querySelectorAll('[data-wave]').forEach((bar) => bar.classList.remove('animate-pulse'));
  }

  container.addEventListener('click', (event) => {
    const messageButton = event.target.closest('[data-message]');
    if (messageButton) {
      selectedIndex = Number(messageButton.dataset.message);
      clearScan();
      status.textContent = 'Sample only · no messages are sent or blocked.';
      renderMessage();
    }

    if (event.target.closest('[data-check]')) {
      clearScan();
      const message = MESSAGES[selectedIndex];
      checkButton.disabled = true;
      checkButton.textContent = 'Listening…';
      status.textContent = 'Assistant is checking this sample message…';
      voice.classList.remove('hidden');
      container.querySelectorAll('[data-wave]').forEach((bar, index) => {
        bar.classList.add('animate-pulse');
        bar.style.animationDelay = `${index * 80}ms`;
      });
      container.querySelector('[data-verdict]').textContent = 'Listening…';
      container.querySelector('[data-explanation]').textContent = '';
      scanTimer = window.setTimeout(() => {
        container.querySelectorAll('[data-wave]').forEach((bar) => bar.classList.remove('animate-pulse'));
        voice.dataset.checked = 'true';
        renderMessage();
        container.querySelector('[data-verdict]').textContent = message.verdict;
        container.querySelector('[data-explanation]').textContent = message.explanation;
        container.querySelector('[data-verdict]').className = `mt-2 text-[18px] font-bold ${message.verdict === 'Likely Scam' ? 'text-[#B42318]' : 'text-[#166534]'}`;
        checkButton.disabled = false;
        checkButton.textContent = 'Check again';
        if (message.verdict === 'Likely Scam') blockButton.classList.remove('hidden');
        status.textContent = 'Assistant finished · review the explanation before choosing an action.';
      }, 900);
    }

    if (event.target.closest('[data-block]')) {
      blockButton.disabled = true;
      blockButton.textContent = 'Sender blocked';
      status.textContent = 'Sender blocked in this local demo only.';
    }
  }, { signal: eventController.signal });

  renderMessage();
  return () => {
    window.clearTimeout(scanTimer);
    eventController.abort();
    container.replaceChildren();
  };
}
