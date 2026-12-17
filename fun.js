(() => {
const SANCE = 1 / 25; // všechny hardware karty
const HLASKY = [
  'Dokončím to zítra. Slimáčí zítra.',
  'Nový projekt? Ano, prosím.',
  'To není bug, to je slizká stopa.',
  'Kompiluju… svým tempem.',
  'Ještě jedna hra a jdu programovat.'
];
const $ = (s, p = document) => p.querySelector(s);
const el = (tag, cls, html = '') => Object.assign(document.createElement(tag), { className: cls, innerHTML: html });
const nahodne = a => a[Math.random() * a.length | 0];

document.head.append(el('style', '', `
dialog.okno{margin:auto;background:#0a162a;color:var(--text);border:1px solid var(--blue);border-radius:18px;padding:18px;width:min(560px,94vw);text-align:center}
dialog.okno::backdrop{background:rgba(0,0,0,.7)}
.fbtn{font:inherit;padding:10px 18px;margin:6px;border-radius:10px;border:1px solid var(--blue);background:#10233f;color:var(--text);cursor:pointer;touch-action:manipulation}
.fun{padding:24px;text-align:center}
.draha{position:relative;height:50px;border-bottom:2px dashed var(--blue);border-right:4px solid var(--pink)}
.snek{position:absolute;bottom:0;left:0;font-size:2rem;transform:scaleX(-1)}
.prelez{position:fixed;bottom:4vh;left:-100px;font-size:5rem;z-index:50;pointer-events:none}
.card[role=button]{cursor:pointer;user-select:none}
.spaleny{filter:sepia(1) brightness(.35);border-color:#ff6a00!important}
.zlom{display:grid}
.zlom>div{grid-area:1/1;transition:transform .3s}
.zlom>.l{clip-path:polygon(0 0,55% 0,42% 35%,56% 65%,45% 100%,0 100%);transform:translate(-9px,4px) rotate(-6deg)}
.zlom>.r{clip-path:polygon(55% 0,100% 0,100% 100%,45% 100%,56% 65%,42% 35%);transform:translate(9px,8px) rotate(7deg)}
canvas.malba{width:100%;background:#fff;border-radius:10px;touch-action:none;cursor:crosshair}
.pad{width:100%;touch-action:none}
.pad,.pad *{user-select:none;-webkit-user-select:none;-webkit-user-drag:none}
.pad .tecka{fill:#fff;stroke:var(--blue);stroke-width:3;pointer-events:none;display:none}
.pad .t{fill:#0b0f18;stroke:#3cc8ff;stroke-width:2;cursor:pointer}
.pad .t.on{fill:var(--pink)}
.pad text{fill:var(--text);font-size:13px;text-anchor:middle;pointer-events:none}
.tma{position:fixed;inset:0;z-index:999;background:#000;color:#fff;display:grid;place-items:center;font:1.5rem monospace}
html.rozbito main>*{animation:rozpad 2s infinite alternate;font-family:'Comic Sans MS',cursive}
html.rozbito main>*:nth-child(odd){transform:rotate(-3deg) skewX(8deg);filter:hue-rotate(140deg)}
html.rozbito main>*:nth-child(even){transform:rotate(2deg) translateX(30px);filter:invert(1)}
html.rozbito .glass{border-radius:0 40px;border:4px dotted lime}
html.rozbito .circuit{transform:scale(1.5) rotate(180deg)}
@keyframes rozpad{50%{translate:-12px 6px}100%{translate:10px -4px;scale:1.03 .96}}
`));

// --- dialog ---
const dlg = el('dialog', 'okno');
document.body.append(dlg);
let uklid = () => {};
dlg.addEventListener('close', () => { uklid(); uklid = () => {}; dlg.innerHTML = ''; });
function okno(html) {
  dlg.innerHTML = html + '<form method="dialog"><button class="fbtn">Zavřít</button></form>';
  dlg.showModal();
}

// --- hláška a závod ---
const sekce = el('section', '', `
<div class="glass fun"><p id="hlaska">Slimák přemýšlí…</p><button class="fbtn" id="dalsi">Náhodná hláška</button></div>
<div class="glass fun" style="margin-top:16px"><h2>Šnečí závod</h2><div class="draha"><span class="snek">🐌</span></div>
<button class="fbtn" id="krok">Popožeň!</button><p id="vysledek"></p></div>`);
$('footer').before(sekce);
$('#dalsi').onclick = () => $('#hlaska').textContent = nahodne(HLASKY);

let kroky = 0, start = 0, nej = null;
try { nej = Number(localStorage.getItem('snek')) || null; } catch {}
const rekord = () => nej ? `Rekord: ${nej.toFixed(2)} s` : '';
$('#vysledek').textContent = rekord();
$('#krok').onclick = () => {
  if (kroky >= 30) kroky = 0;
  if (!kroky) start = performance.now();
  kroky++;
  $('.snek', sekce).style.left = `calc(${kroky / 30 * 100}% - ${kroky / 30 * 40}px)`;
  if (kroky < 30) return $('#vysledek').textContent = rekord();
  const cas = (performance.now() - start) / 1000;
  if (!nej || cas < nej) { nej = cas; try { localStorage.setItem('snek', cas); } catch {} }
  $('#vysledek').textContent = `Cíl za ${cas.toFixed(2)} s. ${rekord()} (další klik = nový závod)`;
};

// --- psaní slov ---
let psano = '';
addEventListener('keydown', e => {
  if (e.key.length !== 1 || e.ctrlKey || e.metaKey) return;
  psano = (psano + e.key.toLowerCase()).slice(-10);
  if (psano.endsWith('glitch')) { document.documentElement.classList.toggle('rozbito'); psano = ''; }
  if (psano.endsWith('slimak')) {
    const s = el('div', 'prelez', '<div style="transform:scaleX(-1)">🐌</div>');
    document.body.append(s);
    s.animate({ translate: ['0', 'calc(100vw + 200px)'] }, 9000).onfinish = () => s.remove();
    psano = '';
  }
});

// --- hardware ---
function spal(k) {
  k.classList.add('spaleny');
  const r = k.getBoundingClientRect();
  for (let i = 0; i < 8; i++) {
    const f = el('span', '', i % 2 ? '🔥' : '💨');
    f.style.cssText = `position:fixed;left:${r.left + Math.random() * r.width}px;top:${r.top + r.height / 2}px;font-size:2rem;pointer-events:none;z-index:40`;
    document.body.append(f);
    f.animate({ translate: ['0 0', '0 -120px'], opacity: [1, 0] }, { duration: 900 + i * 150, fill: 'forwards' }).onfinish = () => f.remove();
  }
  setTimeout(() => k.classList.remove('spaleny'), 3000);
}
function zlom(k) {
  if ($('.zlom', k)) return;
  const h = k.innerHTML;
  k.innerHTML = `<div class="zlom"><div class="l">${h}</div><div class="r" aria-hidden="true">${h}</div></div>`;
  setTimeout(() => k.innerHTML = h, 3000);
}
function klavesy(k) {
  const r = k.getBoundingClientRect();
  for (const p of 'QWERTYASDFGH') {
    const t = el('span', 'fbtn', p);
    t.style.cssText = `position:fixed;left:${r.left + Math.random() * (r.width - 40)}px;top:${r.top + 20}px;margin:0;pointer-events:none;z-index:40`;
    document.body.append(t);
    t.animate({ translate: ['0 0', `${Math.random() * 120 - 60}px ${innerHeight}px`], rotate: ['0deg', `${Math.random() * 720 - 360}deg`] },
      { duration: 900 + Math.random() * 900, easing: 'ease-in', fill: 'forwards' }).onfinish = () => t.remove();
  }
}
function cps() {
  okno('<h3>CPS test (5 s)</h3><button class="fbtn" id="klik" style="width:100%;height:160px">Klikej sem</button><p id="skore"></p>');
  let n = 0, t;
  $('#klik').onclick = () => {
    n++;
    $('#skore').textContent = `Kliků: ${n}`;
    t ||= setTimeout(() => { $('#klik').disabled = true; $('#skore').textContent = `${(n / 5).toFixed(1)} CPS`; }, 5000);
  };
  uklid = () => clearTimeout(t);
}
let ctx;
function nechMe(k) {
  // vlastní "slimáčí brblání" ze dvou klesajících tónů
  try {
    ctx ||= new AudioContext();
    ctx.resume();
    [[260, 0], [190, .25]].forEach(([f, za]) => {
      const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + za;
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(f, t);
      o.frequency.exponentialRampToValueAtTime(f * .7, t + .22);
      g.gain.setValueAtTime(.12, t);
      g.gain.exponentialRampToValueAtTime(.001, t + .23);
      o.connect(g).connect(ctx.destination);
      o.start(t); o.stop(t + .24);
    });
  } catch {}
  const s = $('span', k), puvodni = s.dataset.puvodni ||= s.textContent;
  s.textContent = '„Nech mě!“';
  setTimeout(() => s.textContent = puvodni, 1500);
}
function malovani() {
  okno('<h3>Malování</h3><canvas class="malba" width="800" height="500"></canvas><input type="color" id="barva" value="#1a6bff" aria-label="Barva"> <button type="button" class="fbtn" id="smaz">Smazat</button>');
  const c = $('.malba'), x = c.getContext('2d');
  let p = null;
  const bod = e => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) * c.width / r.width, (e.clientY - r.top) * c.height / r.height]; };
  c.onpointerdown = e => { c.setPointerCapture(e.pointerId); p = bod(e); };
  c.onpointermove = e => {
    if (!p) return;
    const q = bod(e);
    x.strokeStyle = $('#barva').value;
    x.lineWidth = e.pointerType === 'pen' ? 1 + e.pressure * 14 : 6;
    x.lineCap = 'round';
    x.beginPath(); x.moveTo(...p); x.lineTo(...q); x.stroke();
    p = q;
  };
  c.onpointerup = c.onpointercancel = () => p = null;
  $('#smaz').onclick = () => x.clearRect(0, 0, c.width, c.height);
}
function gamepad() {
  const kruh = (n, x, y, z = n) => `<circle class="t" data-n="${n}" cx="${x}" cy="${y}" r="14"/><text x="${x}" y="${y + 5}">${z}</text>`;
  const obd = (n, x, y, w, h, z = '') => `<rect class="t" data-n="${n}" x="${x}" y="${y}" width="${w}" height="${h}" rx="6"/><text x="${x + w / 2}" y="${y + h / 2 + 5}">${z}</text>`;
  const paka = (n, x) => `<circle cx="${x}" cy="180" r="34" fill="none" stroke="#1a6bff"/><circle class="t paka" data-n="${n}" cx="${x}" cy="180" r="22"/>`;
  okno(`<h3>Gamepad</h3><svg class="pad" viewBox="0 0 440 290">
  <defs><linearGradient id="telo" x1="0" y1="0" x2="0" y2="1"><stop offset=".15" stop-color="#05070c"/><stop offset=".65" stop-color="#14aee8"/></linearGradient></defs>
  <path fill="url(#telo)" stroke="#00d4ff" d="M110 45H330C400 45 440 270 385 275C350 278 330 220 300 220H140C110 220 90 278 55 275C0 270 40 45 110 45Z"/>
  ${obd('L2', 75, 2, 70, 18, 'L2')}${obd('R2', 295, 2, 70, 18, 'R2')}${obd('L1', 75, 24, 70, 16, 'L1')}${obd('R1', 295, 24, 70, 16, 'R1')}
  ${obd('Touchpad', 160, 52, 120, 60)}${obd('Create', 135, 58, 12, 24)}${obd('Options', 293, 58, 12, 24)}
  ${obd('Nahoru', 98, 80, 24, 26, '↑')}${obd('Dolů', 98, 134, 24, 26, '↓')}${obd('Vlevo', 70, 108, 26, 24, '←')}${obd('Vpravo', 124, 108, 26, 24, '→')}
  ${kruh('Trojúhelník', 330, 88, '△')}${kruh('Kolečko', 362, 120, '○')}${kruh('Křížek', 330, 152, '✕')}${kruh('Čtverec', 298, 120, '□')}
  ${paka('L3', 160)}${paka('R3', 280)}${kruh('PS', 220, 185, '●')}
  <circle class="tecka" r="6"/>
  </svg><p id="stav">Mačkej a tahej páčky</p>`);
  const pad = $('.pad');
  pad.onpointerdown = e => { e.preventDefault(); getSelection().removeAllRanges(); };
  pad.ondragstart = pad.onselectstart = () => false;
  for (const t of dlg.querySelectorAll('.t')) {
    let od = null;
    t.onpointerdown = e => { t.setPointerCapture(e.pointerId); t.classList.add('on'); od = [e.clientX, e.clientY]; $('#stav').textContent = t.dataset.n; };
    t.onpointermove = e => {
      if (!od || !t.classList.contains('paka')) return;
      const m = 440 / $('.pad').getBoundingClientRect().width;
      let dx = (e.clientX - od[0]) * m, dy = (e.clientY - od[1]) * m;
      const k = Math.min(1, 24 / (Math.hypot(dx, dy) || 1));
      dx *= k; dy *= k;
      t.style.translate = `${dx}px ${dy}px`;
      $('#stav').textContent = `${t.dataset.n}: X ${(dx / 24).toFixed(2)}, Y ${(dy / 24).toFixed(2)}`;
    };
    t.onpointerup = t.onpointercancel = () => { od = null; t.classList.remove('on'); t.style.translate = ''; };
  }

  // ukazatel na touchpadu (při stisku se schová)
  const tp = $('[data-n="Touchpad"]'), tecka = $('.tecka');
  const skryj = () => tecka.style.display = 'none';
  const ukaz = e => {
    const r = tp.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    if (x < 0 || x > 1 || y < 0 || y > 1) return skryj();
    tecka.setAttribute('cx', 160 + x * 120);
    tecka.setAttribute('cy', 52 + y * 60);
    tecka.style.display = 'inline';
    $('#stav').textContent = `Touchpad: ${Math.round(x * 100)} %, ${Math.round(y * 100)} %`;
  };
  tp.addEventListener('pointermove', e => { if (!e.buttons) ukaz(e); });
  tp.addEventListener('pointerdown', skryj);
  tp.addEventListener('pointerup', e => e.pointerType === 'mouse' && ukaz(e));
  tp.addEventListener('pointerleave', skryj);
}
function kamera() {
  document.body.append(el('div', 'tma', 'camera disconnected'));
}
function zkus(akce, k) {
  if (Math.random() < SANCE) return akce(k);
  k.animate({ rotate: ['0deg', '-4deg', '4deg', '0deg'] }, 250);
}

const AKCE = {
  'Procesor': spal, 'Grafika': spal, 'RAM': zlom, 'Klávesnice': klavesy, 'Myš': cps,
  'Sluchátka + mic': nechMe, 'Grafický tablet': malovani, 'Gamepad': gamepad, 'Kamera': kamera
};
for (const k of document.querySelectorAll('.card')) {
  const akce = AKCE[$('strong', k)?.textContent];
  if (!akce) continue;
  k.tabIndex = 0;
  k.setAttribute('role', 'button');
  k.onclick = () => zkus(akce, k);
  k.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); zkus(akce, k); } };
}
})();
