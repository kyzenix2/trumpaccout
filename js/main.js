/* ── site config ─────────────────────────────────────────────
   Fill in CONTRACT_ADDRESS (and X_URL / TELEGRAM_URL) when ready.
   Everything else below is built from it. While CONTRACT_ADDRESS is
   empty the site shows "Coming soon" / "Launching soon" states.      */
const TOKEN_NAME = 'Trump Accounts';
const TICKER = '$TA';
const CHAIN = 'Ethereum Mainnet';          // chain ID 1, Uniswap V3
const CONTRACT_ADDRESS = '0xb693196446db5f5a95b9a1887e8a4c51a17ea86d';              // <- paste the Ethereum CA here (0x...)
const X_URL = 'https://x.com/trumpAccounteth';                         // e.g. 'https://x.com/yourhandle'  (empty = button hidden)
const TELEGRAM_URL = '';                  // e.g. 'https://t.me/yourgroup'    (empty = button hidden)

const BUY_URL      = CONTRACT_ADDRESS ? 'https://app.uniswap.org/swap?chain=ethereum&inputCurrency=ETH&outputCurrency=' + CONTRACT_ADDRESS : '';
const CHART_URL    = CONTRACT_ADDRESS ? 'https://dexscreener.com/ethereum/' + CONTRACT_ADDRESS : '';
const EXPLORER_URL = CONTRACT_ADDRESS ? 'https://etherscan.io/token/' + CONTRACT_ADDRESS : '';
const STATS_API    = CONTRACT_ADDRESS ? 'https://api.dexscreener.com/tokens/v1/ethereum/' + CONTRACT_ADDRESS : '';

const TAPE_A = ['Open your account', TICKER, 'Every degen gets one', 'Ethereum', 'No paperwork', TICKER, 'Trump Accounts'];
const TAPE_B = ['Meme token \u00b7 not financial advice', 'Verify the CA', TICKER + ' \u00b7 Uniswap V3', 'Form 4547 not required', 'Always DYOR'];

/* ── helpers ─────────────────────────────────────────────── */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const isStatic = new URLSearchParams(location.search).has('static');
if (isStatic) document.documentElement.classList.add('static');
const calm = reduce || isStatic;

/* ── config -> DOM ───────────────────────────────────────── */
function setLink(a, url, soonText) {
  const lbl = $('.lbl', a);
  if (url) {
    a.href = url; a.target = '_blank'; a.rel = 'noopener';
    a.classList.remove('is-soon'); a.removeAttribute('aria-disabled'); a.hidden = false;
  } else if (soonText) {
    a.removeAttribute('href'); a.removeAttribute('target');
    a.classList.add('is-soon'); a.setAttribute('aria-disabled', 'true'); a.hidden = false;
    if (lbl) lbl.textContent = soonText;
  } else a.hidden = true;
}
function applyConfig() {
  const hasCA = !!CONTRACT_ADDRESS;
  $$('[data-token]').forEach((e) => (e.textContent = TOKEN_NAME));
  $$('[data-ticker]').forEach((e) => (e.textContent = TICKER));
  $$('[data-ca]').forEach((e) => (e.textContent = hasCA ? CONTRACT_ADDRESS : 'Coming soon'));
  $$('[data-ca-tag]').forEach((e) => { e.textContent = hasCA ? 'CA' : 'TBA'; e.classList.toggle('ok', hasCA); });
  $$('.ca-box').forEach((b) => b.classList.toggle('is-empty', !hasCA));
  $$('[data-copy]').forEach((b) => (b.disabled = !hasCA));

  $$('[data-buy]').forEach((a) => setLink(a, BUY_URL, a.dataset.soonText || 'Launching soon'));
  $$('[data-chart]').forEach((a) => setLink(a, CHART_URL, a.dataset.soonText || 'Launching soon'));
  $$('[data-explorer]').forEach((a) => setLink(a, EXPLORER_URL, ''));
  $$('[data-x]').forEach((a) => setLink(a, X_URL, ''));
  $$('[data-tg]').forEach((a) => setLink(a, TELEGRAM_URL, ''));
  const se = $('#socEmpty'); if (se) se.hidden = !!(X_URL || TELEGRAM_URL);
  if (X_URL || TELEGRAM_URL) {
    const l = $('[data-social-lead]');
    if (l) l.textContent = 'Follow along for memes, updates and launch news. The contract address at the top of this page is always the only source of truth.';
  }
  $$('.is-soon').forEach((a) => a.addEventListener('click', (e) => e.preventDefault()));
}

/* ── copy CA ─────────────────────────────────────────────── */
let toastTimer;
function toast(msg) {
  const t = $('#toast'); if (!t) return;
  t.textContent = msg; t.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 1900);
}
function copyCA(btn) {
  if (!CONTRACT_ADDRESS) return;
  const done = () => {
    const label = $('.copy-label', btn);
    if (label) label.textContent = 'Copied!';
    toast('Contract address copied');
    setTimeout(() => { if (label) label.textContent = 'Copy'; }, 1800);
  };
  const fallback = () => {
    const t = document.createElement('textarea');
    t.value = CONTRACT_ADDRESS; t.style.cssText = 'position:fixed;opacity:0';
    document.body.appendChild(t); t.select();
    try { document.execCommand('copy'); done(); } catch (e) { /* ignore */ }
    t.remove();
  };
  if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(CONTRACT_ADDRESS).then(done, fallback);
  else fallback();
}

/* ── ticker tapes ────────────────────────────────────────── */
function buildTape(el, items) {
  const html = items.map((t) => `<span class="tape-item">${t}</span><svg class="tape-dot" aria-hidden="true"><use href="#i-star"/></svg>`).join('');
  el.innerHTML = `<div class="tape-track">${html}${html}${html}${html}</div>`;
}

/* ── live stats (Dexscreener; "—" until a CA is set) ─────── */
const fmtUsd = (n) => {
  if (n == null || isNaN(n)) return '\u2014';
  if (n >= 1e9) return '$' + (n / 1e9).toFixed(2) + 'B';
  if (n >= 1e6) return '$' + (n / 1e6).toFixed(2) + 'M';
  if (n >= 1e3) return '$' + (n / 1e3).toFixed(1) + 'K';
  return '$' + n.toFixed(0);
};
const fmtPrice = (n) => {
  n = Number(n);
  if (!n || isNaN(n)) return '\u2014';
  if (n >= 1) return '$' + n.toFixed(2);
  if (n >= 0.01) return '$' + n.toFixed(4);
  const s = n.toExponential(2); // e.g. 2.92e-5
  const [m, e] = s.split('e');
  const zeros = Math.abs(parseInt(e, 10)) - 1;
  return zeros > 3 ? '$0.0(' + zeros + ')' + m.replace('.', '').slice(0, 3) : '$' + n.toFixed(zeros + 4);
};
const STATS_REFRESH_MS = 30000;
let statsBusy = false;
function markUpdated() {
  const el = $('#stUpdated'); if (!el) return;
  el.textContent = 'Updated ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
}
function statsIdle() {
  const hasCA = !!CONTRACT_ADDRESS;
  $('#stState').textContent = hasCA ? 'Connecting\u2026' : 'Live after launch';
  $('#stNote').firstChild.textContent = hasCA
    ? 'Live numbers from Dexscreener, refreshed every 30 seconds. '
    : 'Live numbers appear here after launch. Pulled from Dexscreener, refreshed every 30 seconds. ';
}
async function loadStats() {
  if (!STATS_API || statsBusy) return;
  statsBusy = true;
  try {
    const r = await fetch(STATS_API + '?t=' + Date.now(), { cache: 'no-store' });
    let pairs = await r.json();
    if (!Array.isArray(pairs) || !pairs.length) { $('#stState').textContent = 'Waiting for first pool'; return; }
    const eth = pairs.filter((p) => p.chainId === 'ethereum');
    if (eth.length) pairs = eth;
    const v3 = pairs.filter((p) => p.dexId === 'uniswap' && /v3/i.test((p.labels || []).join(' ')));
    if (v3.length) pairs = v3;
    pairs.sort((a, b) => (b.liquidity?.usd || 0) - (a.liquidity?.usd || 0));
    const p = pairs[0];
    $('#stPrice').textContent = fmtPrice(p.priceUsd);
    $('#stMcap').textContent = fmtUsd(p.marketCap ?? p.fdv);
    $('#stLiq').textContent = fmtUsd(p.liquidity?.usd);
    $('#stVol').textContent = fmtUsd(p.volume?.h24);
    $$('[data-live]').forEach((e) => e.classList.add('live'));
    const s = $('#stState'); s.textContent = 'Live'; s.classList.add('live');
    markUpdated();
  } catch (e) { /* keep last good numbers */ }
  finally { statsBusy = false; }
}
function startStatsRefresh() {
  statsIdle();
  if (!STATS_API) return;
  loadStats();
  setInterval(() => { if (!document.hidden) loadStats(); }, STATS_REFRESH_MS);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) loadStats(); });
}

/* ── account card tilt ───────────────────────────────────── */
function cardTilt() {
  const art = $('#heroArt'), card = $('#acctCard');
  if (!art || !card || calm || !matchMedia('(pointer:fine)').matches) return;
  addEventListener('pointermove', (e) => {
    card.style.setProperty('--px', (e.clientX / innerWidth - 0.5).toFixed(3));
    card.style.setProperty('--py', (e.clientY / innerHeight - 0.5).toFixed(3));
  }, { passive: true });
}

/* ── reveal on scroll ────────────────────────────────────── */
function reveal() {
  const els = $$('.reveal');
  if (calm || !('IntersectionObserver' in window)) { els.forEach((e) => e.classList.add('in')); return; }
  const io = new IntersectionObserver((es) => es.forEach((en) => {
    if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
  }), { threshold: 0.12 });
  els.forEach((e) => io.observe(e));
}

/* ── lightbox ────────────────────────────────────────────── */
function lightbox() {
  const lb = $('#lightbox'), img = $('img', lb), cap = $('.lb-cap', lb);
  $$('.g-item').forEach((a) => a.addEventListener('click', (ev) => {
    ev.preventDefault();
    img.src = a.getAttribute('href'); img.alt = a.dataset.cap || '';
    cap.textContent = a.dataset.cap || ''; lb.classList.add('open'); lb.setAttribute('aria-hidden', 'false');
  }));
  const close = () => { lb.classList.remove('open'); lb.setAttribute('aria-hidden', 'true'); };
  lb.addEventListener('click', close);
  addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
}

/* ── mobile nav ──────────────────────────────────────────── */
function nav() {
  const b = $('#navBtn'), m = $('#navMenu');
  b.addEventListener('click', () => { const o = m.classList.toggle('open'); b.setAttribute('aria-expanded', o); });
  $$('a', m).forEach((a) => a.addEventListener('click', () => { m.classList.remove('open'); b.setAttribute('aria-expanded', false); }));
}

/* ── switch the wallet to Ethereum mainnet ───────────────── */
function walletChain() {
  const b = $('#addChain'), msg = $('#chainMsg');
  if (!b) return;
  const say = (t) => { msg.textContent = t; toast(t); };
  b.addEventListener('click', async () => {
    const eth = window.ethereum;
    if (!eth) { say('No browser wallet found. Install MetaMask or Rabby first.'); return; }
    try {
      await eth.request({ method: 'wallet_switchEthereumChain', params: [{ chainId: '0x1' }] });
      say('Wallet is on Ethereum Mainnet.');
    } catch (e) { say('Request cancelled.'); }
  });
}

document.addEventListener('DOMContentLoaded', () => {
  applyConfig();
  buildTape($('#tapeA'), TAPE_A); buildTape($('#tapeB'), TAPE_B);
  $$('[data-copy]').forEach((b) => b.addEventListener('click', () => copyCA(b)));
  $('#year').textContent = new Date().getFullYear();
  nav(); lightbox(); reveal(); cardTilt(); walletChain(); startStatsRefresh();
});
