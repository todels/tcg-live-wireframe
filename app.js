// Wireframe logic. Placeholder data only.
const $ = (s, r = document) => r.querySelector(s);
const money = v => '$' + v.toFixed(2);
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = a => a[Math.floor(Math.random() * a.length)];

/* notes toggle */
const notesBtn = $('#notesBtn');
function setNotes(on) { document.body.classList.toggle('nonotes', !on); notesBtn.textContent = on ? 'Notes on' : 'Notes off'; }
notesBtn.onclick = () => setNotes(document.body.classList.contains('nonotes'));

/* ---------- 01 lobby ---------- */
const MODES = [
  { n: '30th Celebration Spin', s: 'Bid → wheel → rip', o: ['1% UPC', '2% ETB', '50% pack'], live: 1204 },
  { n: 'Delta Rain Set Stream', s: 'Set-themed, all night', o: ['Delta Rain packs', 'top-tier chase'], live: 860 },
  { n: 'Pack Battles', s: '4 seats, best pull takes all', o: ['$40 seat'], next: '20:30' },
  { n: 'Chase Box', s: 'Mystery box, one slab inside', o: ['1 in 50 chase'], next: '22:00', sug: 1 },
  { n: 'Slab Drop', s: 'Graded singles, fast lots', o: ['PSA / CGC'], live: 312, sug: 1 },
  { n: 'Bulk Blitz', s: '60s lots, $1 floor', o: ['no reserve'], live: 540, sug: 1 },
];
$('#modes').innerHTML = MODES.map(m => `
  <a href="#room" class="mode${m.sug ? ' sug' : ''}">
    <div class="thumb ph-hatch">${m.live ? `<div class="live">● ${m.live.toLocaleString()}</div>` : `<div class="next">NEXT ${m.next}</div>`}</div>
    <div class="mi"><b>${m.n}</b><span>${m.s}</span><div class="o">${m.o.map(x => `<em>${x}</em>`).join('')}</div></div>
  </a>`).join('');

const LIVE = [['@rip.ben', '30th Celebration Spin', 1204], ['@delta.rips', 'Delta Rain set stream', 860], ['@slabqueen', 'Slab Drop', 312], ['@bulkbro', 'Bulk Blitz', 540]];
$('#liveRow').innerHTML = LIVE.map(([h, t, v]) => `
  <div class="lv"><div class="thumb ph-hatch"><div class="live">● ${v.toLocaleString()}</div></div>
  <div class="host"><i></i><div><b>${t}</b><span>${h}</span></div></div></div>`).join('');

const HITS = [['@mira', 'Special illus. rare', '30th Spin', 412], ['@kai', 'Illustration rare', 'Delta Rain', 88], ['@jo_tcg', 'ETB (sealed)', '30th Spin', 65], ['@lena', 'Double rare', 'Bulk Blitz', 14.5], ['@sam', 'Illustration rare', 'Digital', 41]];
$('#hits').innerHTML = HITS.map(([u, c, s, v]) => `<div class="hit"><i class="cardmini"></i><div><div>${c}</div><span>${u} · ${s}</span></div><b>${money(v)}</b></div>`).join('');

const PACKS = [['30th Celebration', 7.5], ['Delta Rain', 5.5], ['CN pack', 3], ['Mystery', 12]];
$('#dpacks').innerHTML = PACKS.map(([n, p]) => `<div class="dpack"><div class="pk ph-hatch"></div><b>${n}</b><span>${money(p)}</span></div>`).join('');

/* ---------- cards ---------- */
function rollPack() {
  const out = [];
  const add = (r, lo, hi) => out.push({ r, v: +rnd(lo, hi).toFixed(2), no: String(Math.floor(rnd(1, 191))).padStart(3, '0') });
  for (let i = 0; i < 4; i++) add('Common', .05, .25);
  for (let i = 0; i < 3; i++) add('Uncommon', .1, .4);
  add('Reverse holo', .4, 2.5);
  add('Reverse holo', .4, 3);
  const x = Math.random();
  if (x < .05) add('Special illus. rare', 120, 420);
  else if (x < .2) add('Illustration rare', 18, 90);
  else if (x < .45) add('Double rare', 5, 16);
  else add('Rare', .8, 4);
  out.forEach(c => (c.hit = c.v >= 5));
  return out;
}
const SELLBACK = 0.9; // open question: rate TBD

/* ---------- 02 stream room ---------- */
const ODDS = [
  { k: 'UPC', p: 1, c: '#111', type: 'sealed', v: 180 },
  { k: 'ETB', p: 2, c: '#666', type: 'sealed', v: 65 },
  { k: '30th pack', p: 50, c: '#cfcfca', type: 'pack' },
  { k: 'CN pack', p: 40, c: '#a9a9a4', type: 'pack' },
  { k: 'Other 7% (TBD)', p: 7, c: '#e8e8e4', type: 'pack' },
];
const STEPS = [['bid', 'Bid'], ['won', 'Won'], ['wheel', 'Wheel'], ['open', 'Opened live'], ['reveal', 'Reveal + decide'], ['settle', 'Settle']];
const BOTS = ['@kai', '@mira', '@jo_tcg', '@lena', '@sam', '@nox', '@pika_dad'];
const CHAT = ['lets gooo', 'centering on that last one 👀', 'spin it', 'ETB pls', 'bulk again lol', 'that set is cooked', 'gg', 'who pulled the SIR earlier', 'next lot?', 'w host'];

const S = { step: 'bid', lot: 14, bid: 42, leader: '@kai', t: 12, cap: 55, result: null, cards: [], keep: {}, balance: 248.4, rot: 0, spun: false, flipped: 0 };
let timer = null, flipTimer = null;

const chatEl = $('#chat');
function chat(who, msg, cls = '') {
  const d = document.createElement('div');
  if (cls) d.className = cls;
  d.innerHTML = who ? `<b>${who}</b>${msg}` : msg;
  chatEl.appendChild(d);
  while (chatEl.children.length > 14) chatEl.firstChild.remove();
}
for (let i = 0; i < 8; i++) chat(pick(BOTS), pick(CHAT));
setInterval(() => chat(pick(BOTS), pick(CHAT)), 2600);

function oddsBar() {
  return `<div class="oddsbar">${ODDS.map(o => `<i style="width:${o.p}%;background:${o.c}"></i>`).join('')}</div>
    <div class="oddslab">${ODDS.map(o => `<em style="--c:${o.c}">${o.p}% ${o.k}</em>`).join('')}</div>`;
}
function lotbar() {
  const right = S.step === 'bid'
    ? `<div class="lb"><span>Entry floor</span><b>$25</b></div>`
    : `<div class="lb"><span>Balance</span><b>${money(S.balance)}</b></div>`;
  $('#lotbar').innerHTML = `<div class="lb"><span>Lot</span><b>${S.lot}</b></div>
    <div class="lb grow"><span>Wheel odds · shown on stream + set TVs</span>${oddsBar()}</div>${right}`;
}

function go(step) {
  S.step = step;
  clearInterval(timer); clearInterval(flipTimer);
  render();
}

function renderSteps() {
  const sealed = S.result && S.result.type === 'sealed';
  $('#steps').innerHTML = STEPS.map(([k, l], i) => {
    const skip = sealed && (k === 'open' || k === 'reveal');
    return `<button data-s="${k}" class="${S.step === k ? 'on' : ''}${skip ? ' skip' : ''}"><i>0${i + 1}</i>${l}</button>`;
  }).join('');
  $('#steps').querySelectorAll('button').forEach(b => (b.onclick = () => jump(b.dataset.s)));
}

// tab jumps fill in whatever the earlier steps would have produced
function jump(k) {
  if (k !== 'bid' && k !== 'won' && k !== 'wheel' && !S.result) S.result = ODDS[2];
  if ((k === 'open' || k === 'reveal') && S.result.type === 'sealed') S.result = ODDS[2];
  if ((k === 'reveal' || k === 'settle') && S.result.type === 'pack' && !S.cards.length) newCards();
  if (k === 'wheel') S.spun = false;
  go(k);
}
function newCards() { S.cards = rollPack(); S.keep = {}; S.cards.forEach((c, i) => (S.keep[i] = c.hit)); S.flipped = 0; }

function render() {
  renderSteps(); lotbar();
  const ov = $('#overlay'), side = $('#side');
  ov.innerHTML = ''; side.innerHTML = '';

  if (S.step === 'bid') {
    const me = S.leader === 'you';
    side.innerHTML = `<div class="sd-k">Lot ${S.lot} · 30th Celebration Spin</div>
      <div class="sd-h">Win = one spin on the wheel</div>
      <div class="bidbox"><div class="ring" id="ring" style="--p:${(S.t / 12) * 100}"><b id="tleft">${S.t}</b></div>
        <div class="hb"><span>High bid</span><b id="hbid">${money(S.bid)}</b><br><em class="${me ? 'me' : ''}" id="hlead">${me ? 'you lead' : S.leader}</em></div></div>
      <div class="quick"><button data-a="1">+$1</button><button data-a="5">+$5</button><button data-a="10">+$10</button></div>
      <button class="btn big" id="bidBtn">Bid ${money(S.bid + 1)}</button>
      <p class="fine">Bid in the last 3s adds 3s. Paid from balance only if you win. Odds fixed per show.</p>`;
    side.querySelectorAll('.quick button').forEach(b => (b.onclick = () => placeBid(+b.dataset.a)));
    $('#bidBtn').onclick = () => placeBid(1);
    timer = setInterval(tick, 1000);
  }

  if (S.step === 'won') {
    ov.innerHTML = `<div class="ov-card"><div class="k">Lot ${S.lot}</div><div class="h">You won · ${money(S.bid)}</div>
      <p>Host spins the wheel on stream. Odds 1 / 2 / 50 / 40 / 7.</p><button class="btn big" id="spinBtn">Spin</button></div>`;
    side.innerHTML = `<div class="sd-k">Lot ${S.lot}</div><div class="sd-h">Won</div>
      <div class="result-card"><div class="kv"><span>Paid</span><b>${money(S.bid)}</b></div><div class="kv"><span>Balance</span><b>${money(S.balance)}</b></div></div>
      <p class="fine">Chat sees "@you won lot ${S.lot}". Your name goes on the set TVs during the spin.</p>`;
    $('#spinBtn').onclick = () => { S.spun = false; go('wheel'); };
  }

  if (S.step === 'wheel') {
    let a = 0;
    const labels = ODDS.map(o => { const mid = a + (o.p * 3.6) / 2; a += o.p * 3.6; return `<span class="wl" style="transform:rotate(${mid - 90}deg) translate(${o.p < 5 ? 112 : 70}px,-50%)">${o.k}</span>`; }).join('');
    let g = 0;
    const grad = ODDS.map(o => `${o.c} ${g}deg ${(g += o.p * 3.6)}deg`).join(',');
    ov.innerHTML = `<div class="wheel-wrap"><div class="pointer"></div><div class="wheel" id="wheel" style="background:conic-gradient(${grad});transform:rotate(${S.rot}deg)">${labels}</div><div class="hub">SPIN</div></div>`;
    side.innerHTML = `<div class="sd-k">Lot ${S.lot}</div><div class="sd-h" id="wh">Spinning…</div><div id="wres"></div>
      <p class="fine">Demo: force <a href="#" data-f="0">UPC</a> · <a href="#" data-f="1">ETB</a> · <a href="#" data-f="2">30th pack</a></p>`;
    side.querySelectorAll('[data-f]').forEach(l => (l.onclick = e => { e.preventDefault(); spin(ODDS[+l.dataset.f]); }));
    spin();
  }

  if (S.step === 'open') {
    ov.innerHTML = `<div class="pack-ph">${S.result.k}</div>
      <div class="pip"><div class="ph-hatch"></div><div class="guide"></div><span>CENTERING CAM</span></div>`;
    side.innerHTML = `<div class="sd-k">Lot ${S.lot}</div><div class="sd-h">Host is opening your pack</div>
      <div class="result-card"><div class="kv"><span>Pack shown sealed</span><b>✓</b></div><div class="kv"><span>Opening on cam 1</span><b>…</b></div><div class="kv"><span>Centering cam on</span><b>✓</b></div></div>
      <button class="btn big" id="revBtn">Reveal cards</button>`;
    $('#revBtn').onclick = () => { newCards(); go('reveal'); };
  }

  if (S.step === 'reveal') {
    if (!S.cards.length) newCards();
    ov.innerHTML = `<div class="total"><span>Pull value</span><b id="pv">$0.00</b></div>
      <div class="pip" style="bottom:136px"><div class="ph-hatch"></div><div class="guide"></div><span>CENTERING CAM</span></div>
      <div class="reveal">${S.cards.map((c, i) => `<div class="rc${c.hit ? ' hit' : ''}" id="rc${i}"><div class="in"><div class="b"></div><div class="f"><i></i><b>${money(c.v)}</b><span>${c.r}<br>#${c.no}</span></div></div></div>`).join('')}</div>`;
    side.innerHTML = `<div class="sd-k">Lot ${S.lot} · ${S.result.k}</div><div class="sd-h">Keep or sell back</div>
      <div class="cardlist" id="clist"></div>
      <div class="kv" style="margin-top:8px"><span>Sell back now (${SELLBACK * 100}%, TBD)</span><b id="sbv">$0.00</b></div>
      <button class="btn big" id="doneBtn" disabled>Confirm</button>`;
    $('#doneBtn').onclick = () => go('settle');
    S.flipped = 0;
    flipTimer = setInterval(() => {
      if (S.flipped >= S.cards.length) { clearInterval(flipTimer); $('#doneBtn').disabled = false; return; }
      const i = S.flipped++;
      $('#rc' + i).classList.add('flip');
      if (S.cards[i].hit) chat('', `🔥 ${S.cards[i].r} pulled · ${money(S.cards[i].v)}`, 'sys');
      drawList();
    }, 420);
    drawList();
  }

  if (S.step === 'settle') {
    let sold = 0, kept = [];
    if (S.result.type === 'sealed') {
      if (S.keep.sealed === false) sold = S.result.v * SELLBACK; else kept.push(S.result.k);
    } else {
      S.cards.forEach((c, i) => (S.keep[i] ? kept.push(c.r) : (sold += c.v * SELLBACK)));
    }
    if (S.settled !== S.lot) { S.balance += sold; S.settled = S.lot; }
    ov.innerHTML = `<div class="ov-card"><div class="k">Lot ${S.lot} settled</div><div class="h">+${money(sold)}</div>
      <p>${kept.length ? `${kept.length} to vault: ${kept.join(', ')}` : 'Nothing kept'} · rest sold back to balance</p>
      <button class="btn big" id="nextBtn">Next lot</button></div>`;
    side.innerHTML = `<div class="sd-k">Summary</div><div class="sd-h">Lot ${S.lot}</div>
      <div class="result-card"><div class="kv"><span>Paid</span><b>${money(S.bid)}</b></div><div class="kv"><span>Sold back</span><b>+${money(sold)}</b></div>
      <div class="kv"><span>To vault</span><b>${kept.length}</b></div><div class="kv"><span>Balance</span><b>${money(S.balance)}</b></div></div>
      <a href="#vault" class="btn sec big">Open vault</a>
      <p class="fine">A share card with the pull clip is offered here for hits.</p>`;
    lotbar();
    $('#nextBtn').onclick = nextLot;
  }
}

function drawList() {
  const el = $('#clist'); if (!el) return;
  let pv = 0, sb = 0;
  el.innerHTML = S.cards.slice(0, S.flipped).map((c, i) => {
    pv += c.v; if (!S.keep[i]) sb += c.v * SELLBACK;
    const ctl = c.hit
      ? `<div class="tog"><button data-i="${i}" data-k="1" class="${S.keep[i] ? 'on' : ''}">Keep</button><button data-i="${i}" data-k="0" class="${S.keep[i] ? '' : 'on'}">Sell</button></div>`
      : `<div class="tog"><button data-i="${i}" data-k="${S.keep[i] ? 0 : 1}" class="${S.keep[i] ? 'on' : ''}">${S.keep[i] ? 'Keep' : '→ bal'}</button></div>`;
    return `<div class="cl${c.hit ? ' hit' : ''}"><i class="cm"></i><span>${c.r}</span><b>${money(c.v)}</b>${ctl}</div>`;
  }).join('');
  el.querySelectorAll('button').forEach(b => (b.onclick = () => { S.keep[b.dataset.i] = b.dataset.k === '1'; drawList(); }));
  el.scrollTop = el.scrollHeight;
  $('#pv').textContent = money(pv);
  $('#sbv').textContent = money(sb);
}

function spin(forced) {
  if (S.spun && !forced) return;
  S.spun = true;
  let res = forced;
  if (!res) { let x = Math.random() * 100; res = ODDS.find(o => (x -= o.p) < 0) || ODDS[2]; }
  let a = 0; for (const o of ODDS) { if (o === res) break; a += o.p * 3.6; }
  const mid = a + res.p * 3.6 * (0.3 + Math.random() * 0.4);
  const target = S.rot + 360 * 5 + ((360 - mid - (S.rot % 360)) % 360 + 360) % 360;
  S.rot = target;
  S.result = res;
  const w = $('#wheel');
  $('#wh').textContent = 'Spinning…'; $('#wres').innerHTML = '';
  requestAnimationFrame(() => (w.style.transform = `rotate(${target}deg)`));
  clearTimeout(spin.t);
  spin.t = setTimeout(() => {
    if (S.step !== 'wheel') return;
    renderSteps();
    $('#wh').textContent = res.k;
    chat('', `🎡 @you hit ${res.k}`, 'sys');
    if (res.type === 'pack') {
      $('#wres').innerHTML = `<div class="result-card">Pack goes to the host's table and gets opened live, on your lot.</div><button class="btn big" id="openBtn">Open it live</button>`;
      $('#openBtn').onclick = () => go('open');
    } else {
      $('#wres').innerHTML = `<div class="result-card"><b>Sealed ${res.k}</b><div class="kv"><span>Value</span><b>${money(res.v)}</b></div></div>
        <div class="quick" style="grid-template-columns:1fr 1fr"><button id="kS">To vault</button><button id="sS">Sell ${money(res.v * SELLBACK)}</button></div>`;
      $('#kS').onclick = () => { S.keep = { sealed: true }; go('settle'); };
      $('#sS').onclick = () => { S.keep = { sealed: false }; go('settle'); };
    }
  }, 4300);
}

function placeBid(add) {
  S.bid += add; S.leader = 'you';
  if (S.t <= 3) S.t += 3;
  chat('you', `bid ${money(S.bid)}`, 'me');
  updBid();
}
function updBid() {
  const me = S.leader === 'you';
  $('#hbid').textContent = money(S.bid);
  const l = $('#hlead'); l.textContent = me ? 'you lead' : S.leader; l.className = me ? 'me' : '';
  $('#bidBtn').textContent = 'Bid ' + money(S.bid + 1);
  $('#tleft').textContent = S.t;
  $('#ring').style.setProperty('--p', Math.min(100, (S.t / 12) * 100));
}
function tick() {
  S.t--;
  if (S.t > 1 && S.bid < S.cap && Math.random() < (S.leader === 'you' ? .35 : .18)) {
    S.bid += pick([1, 1, 2, 5]); S.leader = pick(BOTS.filter(b => b !== S.leader));
    if (S.t <= 3) S.t += 3;
  }
  if (S.t <= 0) {
    clearInterval(timer);
    if (S.leader === 'you') { S.balance -= S.bid; S.result = null; S.cards = []; chat('', `Lot ${S.lot} won by @you for ${money(S.bid)}`, 'sys'); go('won'); }
    else { chat('', `Lot ${S.lot} sold to ${S.leader} for ${money(S.bid)}`, 'sys'); S.lot++; resetLot(); go('bid'); }
    return;
  }
  updBid();
}
function resetLot() { S.bid = 25 + Math.floor(rnd(0, 8)); S.leader = pick(BOTS); S.t = 12; S.cap = 40 + Math.floor(rnd(0, 25)); }
function nextLot() { S.lot++; S.result = null; S.cards = []; S.keep = {}; resetLot(); go('bid'); }

document.addEventListener('keydown', e => {
  if (e.target.closest('input,textarea')) return;
  if (e.key === 'n' || e.key === 'N') setNotes(document.body.classList.contains('nonotes'));
  const r = $('#room').getBoundingClientRect();
  if (r.top > innerHeight * .6 || r.bottom < innerHeight * .3) return;
  const i = STEPS.findIndex(s => s[0] === S.step);
  if (e.key === 'ArrowRight' && i < STEPS.length - 1) jump(STEPS[i + 1][0]);
  if (e.key === 'ArrowLeft' && i > 0) jump(STEPS[i - 1][0]);
});
render();

/* ---------- 04 digital V1 ---------- */
$('#shop').innerHTML = PACKS.concat([['Delta Rain x3', 15], ['30th x3', 21]]).map(([n, p]) => `<div class="sp"><div class="pk ph-hatch"></div><b>${n}</b><span>${money(p)}</span></div>`).join('');
const D = { bal: 248.4, state: 'pack', cards: [], sold: {}, hist: [['Deposit', 100], ['Lot 13 sold back', 12.4], ['Delta Rain pack', -5.5], ['Bulk → balance', 1.82]] };
const PACK_PRICE = 7.5;
function drawHist() {
  $('#balBig').textContent = money(D.bal);
  $('#hist').innerHTML = D.hist.slice().reverse().slice(0, 9).map(([l, v]) => `<div class="hi"><span>${l}</span><b class="${v >= 0 ? 'plus' : 'minus'}">${v >= 0 ? '+' : '−'}${money(Math.abs(v))}</b></div>`).join('');
}
function drawRip() {
  const el = $('#rip');
  const head = `<div class="ap-top" style="padding:0 0 8px"><div class="logo-ph xs">[Name]</div><div class="bal sm"><b>${money(D.bal)}</b></div></div>`;
  if (D.state === 'pack') {
    el.innerHTML = `<div class="rip-in">${head}<div class="rip-stage"><div class="rip-pack" id="rp">30th Celebration<br>${money(PACK_PRICE)}</div></div><div class="rip-hint">Tap to rip</div></div>`;
    $('#rp').onclick = () => {
      $('#rp').classList.add('torn');
      D.bal -= PACK_PRICE; D.hist.push(['30th Celebration pack', -PACK_PRICE]);
      D.cards = rollPack(); D.sold = {};
      setTimeout(() => { D.state = 'cards'; drawRip(); drawHist(); }, 420);
    };
  } else {
    const bulk = D.cards.filter(c => !c.hit).reduce((s, c) => s + c.v * SELLBACK, 0);
    el.innerHTML = `<div class="rip-in">${head}<div class="stack">${D.cards.map((c, i) => `
      <div class="sc${c.hit ? ' hit' : ''}" style="animation-delay:${i * 70}ms"><i class="cm"></i><span>${c.r}<br><small>#${c.no}</small></span><b>${money(c.v)}</b>
      ${c.hit ? `<button data-i="${i}" class="${D.sold[i] ? 'done' : ''}">${D.sold[i] ? 'Sold' : 'Sell'}</button>` : `<button class="done">→ bal</button>`}</div>`).join('')}</div>
      <div class="rip-foot"><span class="btn ghost" id="toV">Bulk ${money(bulk)} → bal</span><span class="btn" id="again">Rip again</span></div></div>`;
    el.querySelectorAll('button[data-i]').forEach(b => (b.onclick = () => {
      const i = +b.dataset.i; if (D.sold[i]) return;
      D.sold[i] = 1; const v = D.cards[i].v * SELLBACK; D.bal += v; D.hist.push([D.cards[i].r + ' sold back', v]);
      drawRip(); drawHist();
    }));
    $('#again').onclick = () => { D.state = 'pack'; drawRip(); };
  }
}
// bulk auto-credits when the reveal shows
const _drawRip = drawRip;
drawRip = function () {
  if (D.state === 'cards' && !D.bulkDone) {
    const bulk = D.cards.filter(c => !c.hit).reduce((s, c) => s + c.v * SELLBACK, 0);
    D.bal += bulk; D.hist.push(['Bulk → balance', bulk]); D.bulkDone = true;
  }
  if (D.state === 'pack') D.bulkDone = false;
  _drawRip();
};
drawRip(); drawHist();

/* ---------- 05 vault ---------- */
const VAULT = [
  ['Special illus. rare', '30th Spin · lot 9', 412, 436, true],
  ['Illustration rare', 'Delta Rain', 88, 81, true],
  ['Illustration rare', 'Digital', 41, 44, false],
  ['Double rare', 'Bulk Blitz', 14.5, 13.2, false],
  ['Double rare', '30th Spin · lot 11', 9.8, 10.4, false],
  ['Double rare', 'Delta Rain', 7.2, 6.9, false],
];
function drawVault() {
  $('#vgrid').innerHTML = VAULT.map((v, i) => `
    <div class="vc${v[4] ? ' sel' : ''}" data-i="${i}"><i class="chk"></i>
      <div class="img"><div class="c ph-hatch"></div><div class="cent ph-hatch"></div></div>
      <b>${v[0]}</b><div class="row"><span>${v[1]}</span></div>
      <div class="row"><span>Pulled ${money(v[2])}</span><strong>Now ${money(v[3])}</strong></div>
      <div class="acts"><span>Clip</span><span>Sell ${money(v[3] * SELLBACK)}</span></div></div>`).join('');
  $('#vgrid').querySelectorAll('.vc').forEach(c => (c.onclick = () => { VAULT[c.dataset.i][4] = !VAULT[c.dataset.i][4]; drawVault(); }));
  const sel = VAULT.filter(v => v[4]);
  $('#shipN').textContent = sel.length + (sel.length === 1 ? ' item' : ' items');
  $('#shipList').innerHTML = sel.length ? sel.map(v => `<div><span>${v[0]}</span><b>${money(v[3])}</b></div>`).join('') : '<div><span>Pick hits to ship</span></div>';
}
drawVault();
