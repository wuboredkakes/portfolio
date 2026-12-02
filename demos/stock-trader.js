const STOCKS = {
  AAPL: { name: 'Apple', prices: [208, 211, 210, 214, 212, 216, 218, 215, 220, 223], note: 'Higher highs with price holding above the sample demand zone.' },
  NVDA: { name: 'NVIDIA', prices: [124, 122, 128, 131, 127, 134, 139, 137, 143, 148], note: 'Strong sample momentum; wait for a pullback toward the marked zone.' },
  TSLA: { name: 'Tesla', prices: [342, 348, 340, 335, 339, 326, 319, 324, 311, 304], note: 'Lower highs and downside momentum in this illustrative series.' },
  MSFT: { name: 'Microsoft', prices: [451, 454, 452, 455, 457, 456, 454, 458, 459, 460], note: 'Mostly range-bound sample movement with a slight positive drift.' },
};

const TIMEFRAMES = { '1D': 5, '1W': 8, '1M': 10 };

function signalFor(prices) {
  const change = ((prices.at(-1) - prices[0]) / prices[0]) * 100;
  return { change, label: change > 2 ? 'BUY' : change < -2 ? 'SELL' : 'HOLD' };
}

function chartMarkup(prices, signal) {
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  const range = max - min || 1;
  const points = prices.map((price, index) => {
    const x = 12 + index * (276 / Math.max(prices.length - 1, 1));
    const y = 94 - ((price - min) / range) * 70;
    return `${x},${y}`;
  }).join(' ');
  const lineColor = signal.label === 'SELL' ? '#DC2626' : signal.label === 'BUY' ? '#059669' : '#6B7280';
  return `<svg viewBox="0 0 300 110" class="mt-2 h-36 w-full" role="img" aria-label="Synthetic ${signal.label.toLowerCase()} sample price chart">
    <line x1="0" y1="30" x2="300" y2="30" stroke="#E6E6E6" stroke-dasharray="3 4"/>
    <line x1="0" y1="62" x2="300" y2="62" stroke="#E6E6E6" stroke-dasharray="3 4"/>
    <line x1="0" y1="94" x2="300" y2="94" stroke="#E6E6E6"/>
    <rect x="164" y="67" width="124" height="19" rx="3" fill="#DCFCE7" opacity=".8"/>
    <text x="169" y="80" fill="#166534" font-size="7" font-family="monospace">SAMPLE DEMAND ZONE</text>
    <polyline points="${points}" fill="none" stroke="${lineColor}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="${12 + (prices.length - 1) * (276 / Math.max(prices.length - 1, 1))}" cy="${94 - ((prices.at(-1) - min) / range) * 70}" r="3.5" fill="${lineColor}"/>
  </svg>`;
}

export function mount(container) {
  container.innerHTML = `
    <div class="grid gap-5 lg:grid-cols-[1.25fr_.75fr]">
      <section>
        <div class="flex flex-wrap items-center justify-between gap-3">
          <label for="stock-symbol" class="font-mono text-[10px] uppercase tracking-wide text-muted">Curated ticker</label>
          <select id="stock-symbol" class="rounded-lg border border-hairline bg-white px-3 py-2 text-[12px] text-ink">
            ${Object.entries(STOCKS).map(([ticker, stock]) => `<option value="${ticker}">${ticker} · ${stock.name}</option>`).join('')}
          </select>
        </div>
        <div class="mt-4 flex flex-wrap gap-1.5" role="group" aria-label="Sample chart timeframe">
          ${Object.keys(TIMEFRAMES).map((period, index) => `<button type="button" data-timeframe="${period}" aria-pressed="${index === 1}" class="rounded-full border px-3 py-1.5 font-mono text-[10px] ${index === 1 ? 'border-ink bg-ink text-white' : 'border-hairline bg-white text-secondary'}">${period}</button>`).join('')}
        </div>
        <div class="mt-3 rounded-xl border border-hairline bg-white p-3 sm:p-4">
          <div class="flex items-start justify-between gap-2"><div><div id="stock-name" class="text-[14px] font-medium text-ink">Apple · AAPL</div><div class="font-mono text-[10px] text-muted">SYNTHETIC SAMPLE DATA</div></div><div class="text-right"><div id="stock-price" class="text-[17px] font-medium text-ink">$0.00</div><div id="stock-change" class="font-mono text-[10px]"></div></div></div>
          <div id="stock-chart"></div>
          <div class="flex items-center justify-between font-mono text-[9px] text-muted"><span>SMART MONEY CONCEPTS · ILLUSTRATIVE</span><span id="stock-timeframe-label">1W</span></div>
        </div>
      </section>
      <section class="space-y-3">
        <div class="rounded-xl border border-hairline bg-white p-4">
          <div class="font-mono text-[10px] uppercase tracking-wide text-muted">Sample signal</div>
          <div class="mt-2 flex items-center gap-2"><span id="stock-signal" class="rounded-full bg-emerald-50 px-2.5 py-1 font-mono text-[11px] font-medium text-emerald-800">BUY</span><span id="stock-signal-change" class="font-mono text-[11px] text-secondary"></span></div>
          <p id="stock-signal-note" class="mt-2 text-[12px] leading-relaxed text-secondary"></p>
        </div>
        <div class="rounded-xl border border-hairline bg-white p-4">
          <div class="font-mono text-[10px] uppercase tracking-wide text-muted">Paper limit order</div>
          <div class="mt-3 grid grid-cols-2 gap-2">
            <label class="font-mono text-[10px] text-muted">SIDE<select id="order-side" class="mt-1 block w-full rounded-lg border border-hairline bg-white px-2.5 py-2 text-[12px] text-ink"><option>Buy</option><option>Sell</option></select></label>
            <label class="font-mono text-[10px] text-muted">LIMIT PRICE<input id="order-price" type="number" min="0.01" step="0.01" class="mt-1 block w-full rounded-lg border border-hairline bg-white px-2.5 py-2 text-[12px] text-ink"></label>
          </div>
          <button type="button" data-place-order class="mt-3 w-full rounded-full bg-ink px-3 py-2.5 font-mono text-[10px] text-white hover:opacity-80">Simulate limit order</button>
          <p id="order-status" class="mt-2 min-h-8 text-[11px] leading-relaxed text-secondary" aria-live="polite">Paper simulation only. No account or order connection.</p>
        </div>
      </section>
    </div>
    <p class="mt-4 border-t border-hairline pt-3 text-[10px] leading-relaxed text-muted">Illustrative historical-style values only—not live quotes, investment advice, or a recommendation to trade.</p>`;

  let timeframe = '1W';
  const symbolSelect = container.querySelector('#stock-symbol');
  const eventController = new AbortController();

  function render() {
    const ticker = symbolSelect.value;
    const stock = STOCKS[ticker];
    const prices = stock.prices.slice(-TIMEFRAMES[timeframe]);
    const signal = signalFor(prices);
    const last = prices.at(-1);
    const signalEl = container.querySelector('#stock-signal');

    container.querySelector('#stock-name').textContent = `${stock.name} · ${ticker}`;
    container.querySelector('#stock-price').textContent = `$${last.toFixed(2)}`;
    container.querySelector('#stock-change').textContent = `${signal.change >= 0 ? '+' : ''}${signal.change.toFixed(2)}%`;
    container.querySelector('#stock-change').className = `font-mono text-[10px] ${signal.change >= 0 ? 'text-emerald-700' : 'text-red-700'}`;
    container.querySelector('#stock-chart').innerHTML = chartMarkup(prices, signal);
    container.querySelector('#stock-timeframe-label').textContent = timeframe;
    signalEl.textContent = signal.label;
    signalEl.className = `rounded-full px-2.5 py-1 font-mono text-[11px] font-medium ${signal.label === 'BUY' ? 'bg-emerald-50 text-emerald-800' : signal.label === 'SELL' ? 'bg-red-50 text-red-800' : 'bg-[#F2F2F2] text-secondary'}`;
    container.querySelector('#stock-signal-change').textContent = `sample momentum ${signal.change >= 0 ? '+' : ''}${signal.change.toFixed(1)}%`;
    container.querySelector('#stock-signal-note').textContent = stock.note;
    container.querySelector('#order-price').value = last.toFixed(2);
    container.querySelectorAll('[data-timeframe]').forEach((button) => {
      const active = button.dataset.timeframe === timeframe;
      button.setAttribute('aria-pressed', String(active));
      button.className = `rounded-full border px-3 py-1.5 font-mono text-[10px] ${active ? 'border-ink bg-ink text-white' : 'border-hairline bg-white text-secondary'}`;
    });
  }

  symbolSelect.addEventListener('change', render);
  container.addEventListener('click', (event) => {
    const timeframeButton = event.target.closest('[data-timeframe]');
    if (timeframeButton) {
      timeframe = timeframeButton.dataset.timeframe;
      render();
      container.querySelector('#order-status').textContent = 'Paper simulation only. No account or order connection.';
    }
    if (event.target.closest('[data-place-order]')) {
      const price = Number(container.querySelector('#order-price').value);
      if (!Number.isFinite(price) || price <= 0) {
        container.querySelector('#order-status').textContent = 'Enter a limit price above zero.';
        return;
      }
      const side = container.querySelector('#order-side').value;
      container.querySelector('#order-status').textContent = `Simulated ${side.toLowerCase()} limit order for ${symbolSelect.value} at $${price.toFixed(2)}. Not sent or executed.`;
    }
  }, { signal: eventController.signal });
  render();
  return () => {
    eventController.abort();
    container.replaceChildren();
  };
}
