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
  psano = bezDiakritiky(psano + e.key.toLowerCase()).slice(-10);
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

// ===== režimy, had, zázrak, barel =====
const bezDiakritiky = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
document.head.append(
  Object.assign(document.createElement('link'), { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Cinzel:wght@500;700&display=swap' }),
  el('style', '', `
.zpet{position:fixed;right:14px;bottom:calc(14px + env(safe-area-inset-bottom,0px));z-index:60}
html.discord{--bg:#313338;--text:#dbdee1;--muted:#949ba4;--blue:#8b95f7;--pink:#5865f2;--glass:#2b2d31;--glass-b:#1e1f22}
html.discord body,html.discord body *{font-family:Consolas,monospace!important;text-shadow:none!important}
html.discord .glass{border-radius:8px;border-left:4px solid #5865f2}
html.discord .circuit,html.discord body::after,html.athena .circuit,html.athena body::after{display:none}
html.athena{--bg:#e9e0cc;--text:#3b2f14;--muted:#6d5c34;--blue:#8a6500;--blue2:#b8901f;--pink:#a8781a;--glass:rgba(255,252,242,.88);--glass-b:#c9a85a}
html.athena body{background:linear-gradient(#a9cdea,#f4ecd8 45%,#e3d6b8) fixed}
html.athena body,html.athena body *{font-family:Cinzel,serif!important;text-shadow:none!important}
html.athena .glitch{color:#8a6500}
html.athena .glitch::before,html.athena .glitch::after{display:none}
html.athena .glass{border-radius:2px;border-top:9px double #c9a85a;box-shadow:0 8px 24px rgba(90,70,20,.25)}
.sloup{position:fixed;top:0;bottom:0;width:clamp(16px,7vw,90px);z-index:-1;border-top:34px solid #cbbd97;border-bottom:34px solid #cbbd97;
  background:repeating-linear-gradient(90deg,#fffaf0 0 8px,#cfc2a0 8px 13px)}
.zare{position:fixed;inset:-50vmax;z-index:70;pointer-events:none;
  background:radial-gradient(circle,#fff 0 8%,transparent 40%),repeating-conic-gradient(rgba(255,215,90,.7) 0 6deg,transparent 6deg 15deg)}
.barel{position:fixed;z-index:55;background:none;border:0;font-size:3.5rem;cursor:pointer}
`));

// --- přepínání režimů ---
const zpet = el('button', 'fbtn zpet', 'Vrátit zpět');
zpet.hidden = true;
document.body.append(zpet);
let obnovy = [];
function reset() {
  obnovy.forEach(f => f());
  obnovy = [];
  document.documentElement.classList.remove('discord', 'athena');
  document.querySelectorAll('.sloup').forEach(x => x.remove());
  zpet.hidden = true;
}
zpet.onclick = reset;

const SLOVNIK = { // česky: [anglicky, japonsky]
  'SLIMÁK ONLINE': ['SNAIL ONLINE', 'カタツムリ、オンライン'],
  'O mně': ['About me', '自己紹介'], 'Záliby': ['Hobbies', '趣味'],
  'Streamování na Twitchi': ['Streaming on Twitch', 'Twitchで配信'],
  'Příležitostně YouTube': ['Occasional YouTube', 'たまにYouTube'],
  'Editování videí': ['Video editing', '動画編集'], 'Indie programování': ['Indie programming', '個人開発'], 'Hudba': ['Music', '音楽'],
  'Současné životní moto': ['Current life motto', '今の座右の銘'],
  'Proč dokončit jeden projekt, když můžu začít tři další?': ['Why finish one project when I can start three more?', '一つ終わらせるより、三つ始めよう！'],
  'Stream': ['Stream', '配信'], 'Najdeš mě tady': ['Find me here', 'リンク'], 'Herní profily': ['Game profiles', 'ゲームアカウント'],
  'Videa a občasné experimenty': ['Videos and random experiments', '動画と実験'], 'Záznamy ze streamů': ['Stream recordings', '配信アーカイブ'],
  'Streamy a pokec': ['Streams and chat', '配信と雑談'], 'Komunita a novinky': ['Community and news', 'コミュニティとお知らせ'],
  'Můj herní profil': ['My gaming profile', 'ゲームプロフィール'], 'Můj profil': ['My profile', 'プロフィール'],
  'Projekty': ['Projects', 'プロジェクト'], 'Soukromý': ['Private', '非公開'],
  'Můj vlastní bot, který běží jen u mě. Všechno k němu najdeš v dokumentaci.': ['My own bot, running only on my machine. See the docs.', '自分用のボットです。詳しくはドキュメントへ。'],
  'Otevřít dokumentaci': ['Open docs', 'ドキュメントを開く'], 'Procvičování japonštiny pro české mluvčí.': ['Japanese practice for Czech speakers.', 'チェコ語話者向けの日本語練習。'],
  'Procvič si hovorovou mluvu.': ['Practise casual speech.', '口語を練習しよう。'], 'Otevřít': ['Open', '開く'],
  'Slimáčí výbava': ['Snail gear', '使用機材'], 'Procesor': ['Processor', 'CPU'], 'Grafika': ['Graphics card', 'グラフィックボード'], 'RAM': ['RAM', 'メモリ'],
  'Klávesnice': ['Keyboard', 'キーボード'], 'Myš': ['Mouse', 'マウス'], 'Sluchátka + mic': ['Headset + mic', 'ヘッドセット'],
  'Grafický tablet': ['Drawing tablet', 'ペンタブ'], 'Gamepad': ['Gamepad', 'コントローラー'], 'Kamera': ['Camera', 'カメラ'],
  'Náhodná hláška': ['Random quote', 'ランダムな一言'], 'Šnečí závod': ['Snail race', 'カタツムリレース'], 'Popožeň!': ['Push it!', '急げ！']
};
function texty(preved) {
  const w = document.createTreeWalker($('main'), NodeFilter.SHOW_TEXT);
  for (let n; (n = w.nextNode());) {
    const puv = n.nodeValue, t = puv.trim(), uzel = n;
    if (!t || n.parentElement.closest('.about,.glitch')) continue;
    const novy = preved(t);
    if (!novy) continue;
    uzel.nodeValue = novy;
    obnovy.push(() => uzel.nodeValue = puv);
  }
}
function oMne(text) {
  const p = $('.about p'); if (!p) return;
  const html = p.innerHTML;
  p.textContent = text;
  obnovy.push(() => p.innerHTML = html);
}
function jazyk(i) {
  reset();
  oMne(["I'm a snail who keeps starting new projects and works on them at my own snail pace. If I ever finish one, it's a miracle.",
        '新しいプロジェクトを次々に始めて、カタツムリのペースで作っています。完成したら奇跡です。'][i]);
  texty(t => SLOVNIK[t]?.[i]);
  zpet.hidden = false;
}
const prikaz = t => '/' + bezDiakritiky(t).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
function discord() {
  reset();
  document.documentElement.classList.add('discord');
  oMne('/o-mne uzivatel:slimak projekty:hodne tempo:slimaci dokonceno:zazrak');
  texty(t => { const c = prikaz(t); return c.length > 1 ? c : null; });
  zpet.hidden = false;
}
const PROJEKTY = { 'Nihongo Dojo': () => jazyk(1), 'English practise': () => jazyk(0), 'Discord/Twitch bot': discord };
for (const k of document.querySelectorAll('.proj')) {
  const nazev = $('h3', k)?.textContent ?? '';
  const klic = Object.keys(PROJEKTY).find(x => nazev.startsWith(x));
  if (klic) k.addEventListener('click', e => { if (!e.target.closest('a')) PROJEKTY[klic](); });
}

// --- zázrak ---
function zazrak() {
  reset();
  const z = el('div', 'zare');
  document.body.append(z);
  z.animate({ opacity: [0, 1, 0], rotate: ['0deg', '60deg'] }, 3000).onfinish = () => z.remove();
  setTimeout(() => {
    document.documentElement.classList.add('athena');
    for (const strana of ['left', 'right']) {
      const s = el('div', 'sloup'); s.style[strana] = '0'; document.body.append(s);
    }
    zpet.hidden = false;
  }, 1400);
}
let slovo = '';
addEventListener('keydown', e => {
  if (e.key.length !== 1 || e.ctrlKey || e.metaKey) return;
  slovo = bezDiakritiky(slovo + e.key.toLowerCase()).slice(-6);
  if (slovo === 'zazrak') { slovo = ''; zazrak(); }
});

// --- hladový had ---
let sezrano = false, hadBezi = false;
function zasah(x, y) {
  return [...document.querySelectorAll('.pulse')].find(p => {
    const m = p.getScreenCTM();
    if (!m) return false;
    const delka = p.getTotalLength(), zacatek = 100 - parseFloat(getComputedStyle(p).strokeDashoffset || 0);
    for (let i = 0; i <= 6; i += .5) {
      const b = p.getPointAtLength((zacatek + i) % 100 / 100 * delka).matrixTransform(m);
      if (Math.hypot(b.x - x, b.y - y) < 28) return true;
    }
    return false;
  });
}
document.addEventListener('click', e => {
  if (hadBezi || document.documentElement.matches('.discord,.athena') || e.target.closest('a,button,dialog,.glass,iframe,.tma')) return;
  const had = zasah(e.clientX, e.clientY);
  if (!had) return;
  hadBezi = true;
  const main = $('main'), r = main.getBoundingClientRect();
  had.animate([{ strokeWidth: '2.2px' }, { strokeWidth: '50px' }, { strokeWidth: '2.2px' }], 900);
  const vraci = sezrano, H = innerHeight, D = Math.min(innerWidth, H) * .7;
  const cerv = el('div', 'cerv', '<i></i>'.repeat(6) + '<b>👀<br>👄</b>');
  cerv.style.cssText = `--d:${D}px`;
  if (vraci) cerv.classList.add('dolu');
  document.body.append(cerv);
  const cas = { duration: 3500, delay: 700, fill: 'both', easing: 'linear' };
  // hrana ořezu jede se středem hlavy
  const od = vraci ? -D : H + D, kam = vraci ? H + D : -D;
  cerv.animate({ translate: [`0 ${od - D / 2}px`, `0 ${kam - D / 2}px`] }, cas);
  const orez = y => ({ clipPath: `inset(0 0 ${r.bottom - y}px 0)` });
  main.style.visibility = '';
  const a = main.animate([orez(od), orez(kam)], cas);
  a.onfinish = () => {
    sezrano = !sezrano;
    main.style.visibility = sezrano ? 'hidden' : '';
    a.cancel(); cerv.remove(); hadBezi = false;
  };
});

// --- barel ---
function barel() {
  const b = el('button', 'barel', '🛢️');
  b.setAttribute('aria-label', 'Barel');
  b.style.left = `${10 + Math.random() * 60}vw`;
  b.style.top = `${15 + Math.random() * 65}vh`;
  document.body.append(b);
  let pryc = setTimeout(konec, 10000);
  function konec() { b.remove(); $('.roll')?.remove(); setTimeout(barel, 30000 + Math.random() * 60000); }
  b.onclick = () => {
    clearTimeout(pryc);
    pryc = setTimeout(konec, 8000);
    b.animate({ rotate: ['0deg', '360deg'] }, 800);
    if ($('.roll')) return;
    const t = el('button', 'fbtn roll', 'do a barrel roll?');
    t.style.cssText = `position:fixed;z-index:56;left:${b.style.left};top:calc(${b.style.top} + 70px)`;
    document.body.append(t);
    t.onclick = () => {
      clearTimeout(pryc);
      document.body.style.transformOrigin = `50% ${scrollY + innerHeight / 2}px`;
      konec();
      document.body.animate({ rotate: ['0deg', '360deg'] }, { duration: 1800, easing: 'ease-in-out' });
    };
  };
}
setTimeout(barel, 20000 + Math.random() * 30000);

// ===== výpadek internetu =====
document.head.append(el('style', '', `
.cerv{position:fixed;top:0;left:calc(50% - var(--d)/2);width:var(--d);height:var(--d);z-index:45;pointer-events:none}
.cerv b,.cerv i{position:absolute;inset:0;border-radius:50%;background:radial-gradient(circle at 35% 30%,#9ff,#1a6bff 55%,#ff2bd6);box-shadow:0 0 40px var(--blue)}
.cerv b{display:grid;place-content:center;text-align:center;font-size:calc(var(--d)/5);line-height:1.2}
.cerv i{top:calc((6 - var(--n))*45%);scale:calc(1 - var(--n)*.08)}
.cerv i:nth-child(1){--n:6}.cerv i:nth-child(2){--n:5}.cerv i:nth-child(3){--n:4}.cerv i:nth-child(4){--n:3}.cerv i:nth-child(5){--n:2}.cerv i:nth-child(6){--n:1}
.cerv i{translate:0 0;top:calc(var(--n)*28%)}.cerv.dolu i{top:calc(var(--n)*-28%)}
.net{position:fixed;inset:0;z-index:900;overflow:auto;display:grid;place-content:center;gap:12px;padding:24px;text-align:center;color:#fff;
  background:repeating-conic-gradient(from 0deg,#12002b 0 10deg,#32005c 10deg 20deg)}
.net h2{justify-content:center;font-size:2rem;animation:trip 3s linear infinite}
.net .tajne{background:none;border:0;color:inherit;font:inherit;padding:0;cursor:default}
.toc{width:60px;height:60px;border:8px dotted var(--pink);border-radius:50%;margin:auto;animation:otoc 1s linear infinite}
@keyframes otoc{to{rotate:360deg}}
@keyframes trip{to{filter:hue-rotate(360deg)}}
dialog.cap{z-index:999}
`));
let offline;
function obrazovka(nadpis, html, akce = {}) {
  offline.innerHTML = `<h2>${nadpis}</h2>${html}<small>(Esc = vzdát se)</small>`;
  for (const [id, f] of Object.entries(akce)) $('#' + id, offline).onclick = f;
}
const tl = (id, text) => `<button class="fbtn" id="${id}">${text}</button>`;
function internetZpet() {
  offline?.remove(); offline = null;
  document.body.style.pointerEvents = '';
  $('main').inert = false;
}
addEventListener('keydown', e => { if (e.key === 'Escape' && offline) internetZpet(); });
function chyba() {
  document.body.style.pointerEvents = '';
  offline = el('div', 'net');
  document.body.append(offline);
  obrazovka('🐌 This site can’t be reached', `<p>misak750 se odplazil.</p><p>ERR_SLIMAK_DISCONNECTE<button class="tajne" id="d">D</button></p>${tl('r', 'Refresh')}`, { r: nacitani, d: router });
}
function nacitani() {
  obrazovka('Načítám…', '<div class="toc"></div>');
  const tahle = offline;
  setTimeout(() => offline === tahle && offline && obrazovka('💥 Spadlo to', `<p>Zkus něco chytřejšího.</p>${tl('a', 'Restartovat router')}${tl('b', 'Profouknout kabel')}${tl('c', 'Zavolat podporu')}`, {
    a: router,
    b: () => $('p', offline).textContent = 'Fůůů. Vylétl slimák, ale internet nic.',
    c: () => $('p', offline).textContent = 'Podpora radí: kabel nefoukat, restartovat router.'
  }), 2000);
}
function router() {
  let krok = 0;
  obrazovka('Router', `<p>Zapni diody v pořadí: slizká tráva, obloha, západ slunce.</p><div>${tl('m', '🔵')}${tl('z', '🟢')}${tl('o', '🟠')}</div><p id="st">0/3</p>`,
    Object.fromEntries(['z', 'm', 'o'].map((id, i) => [id, () => {
      krok = i === krok ? krok + 1 : 0;
      if (krok === 3) return heslo();
      $('#st', offline).textContent = `${krok}/3`;
    }])));
}
function heslo() {
  obrazovka('Heslo k Wi-Fi', `<p>Nápověda: jak se jmenuje majitel webu? (malými, bez čísel)</p><input id="h" class="fbtn" autocomplete="off">${tl('ok', 'Připojit')}<p id="st"></p>`, {
    ok: () => $('#h', offline).value.trim().toLowerCase() === 'misak' ? chytani() : $('#st', offline).textContent = 'Špatně.'
  });
}
function chytani() {
  let n = 0;
  obrazovka('Chyť signál', `<p>Klikni 5× na utíkající anténu.</p>${tl('s', '📶')}`, {
    s: () => {
      if (++n === 5) return obrazovka('✅ Internet je zpět', tl('k', 'Pokračovat'), { k: internetZpet });
      $('#s', offline).style.translate = `${Math.random() * 200 - 100}px ${Math.random() * 120 - 60}px`;
    }
  });
}
$('#dalsi').onclick = () => {
  if (Math.random() >= 1 / 100) return $('#hlaska').textContent = nahodne(HLASKY);
  $('#hlaska').textContent = 'Těžký pracovat, když ti nefachá internet.';
  document.body.style.pointerEvents = 'none';
  $('main').inert = true;
  setTimeout(chyba, 3000);
};

// ===== capcha =====
const cap = el('dialog', 'okno cap'), vypnout = el('button', 'fbtn zpet', 'Vypnout capcha easter egg');
vypnout.style.right = 'auto'; vypnout.style.left = '14px'; vypnout.hidden = true;
document.body.append(cap, vypnout);
let capcha = false, pustit = false, buf = '';
const vypni = () => { capcha = false; vypnout.hidden = true; cap.close(); };
vypnout.onclick = vypni;
addEventListener('keydown', e => {
  if (e.key.length !== 1 || e.ctrlKey || e.metaKey) return;
  buf = (buf + e.key.toLowerCase()).slice(-7);
  if (buf.endsWith('capcha') || buf === 'captcha') { buf = ''; capcha = true; vypnout.hidden = false; }
});
function over(ok) {
  const typ = Math.random() * 3 | 0, a = 2 + Math.random() * 8 | 0, b = 2 + Math.random() * 8 | 0;
  const moznosti = ['🐌', '🐢', '🐛'].sort(() => Math.random() - .5);
  cap.innerHTML = [
    `<p>Kolik je ${a} + ${b}?</p>${[a + b - 1, a + b, a + b + 2].map(v => `<button class="fbtn" data-ok="${v === a + b}">${v}</button>`).join('')}`,
    `<p>Vyber slimáka</p>${moznosti.map(v => `<button class="fbtn" data-ok="${v === '🐌'}">${v}</button>`).join('')}`,
    `<p>Dotáhni slimáka do cíle 🏁</p><input type="range" value="0" aria-label="Posuvník">`
  ][typ] + '<p><button class="fbtn" data-konec>Vypnout capcha easter egg</button></p>';
  const hotovo = () => { cap.close(); ok(); };
  cap.onclick = e => {
    if (e.target.dataset.ok === 'true') hotovo();
    else if (e.target.dataset.ok) over(ok);
    else if ('konec' in e.target.dataset) vypni();
  };
  const r = $('input', cap);
  if (r) r.onchange = () => r.value === '100' && hotovo();
  if (!cap.open) cap.showModal();
}
addEventListener('click', e => {
  if (!capcha || pustit || e.target.closest('.cap,.net') || e.target === vypnout) return;
  const t = e.target.closest('a,button,.card,.proj,.chip');
  if (!t) return;
  e.preventDefault(); e.stopImmediatePropagation();
  over(() => { pustit = true; t.click(); pustit = false; });
}, true);

// ===== záliby =====
function prsi(znaky) {
  for (let i = 0; i < 30; i++) {
    const x = el('span', '', nahodne(znaky));
    x.style.cssText = `position:fixed;top:-40px;left:${Math.random() * 95}vw;font-size:1.8rem;pointer-events:none;z-index:40;color:#3f6`;
    document.body.append(x);
    x.animate({ translate: ['0 0', `0 ${innerHeight + 60}px`] }, { duration: 1500 + Math.random() * 2000, fill: 'forwards' }).onfinish = () => x.remove();
  }
}
const ZALIBY = {
  'Twitch': () => prsi(['KEKW', 'GG', 'Pog', '🐌', 'první!']),
  'YouTube': () => prsi(['👍', '🔔', '▶️']),
  'Editování': () => $('main').animate([{ filter: 'grayscale(1)' }, { filter: 'sepia(1)' }, { filter: 'invert(1)' }, { filter: 'hue-rotate(360deg)' }], { duration: 3000, easing: 'steps(8)' }),
  'programování': () => prsi(['0', '1', '{', '}', ';', '🐛']),
  'Hudba': () => {
    prsi(['🎵', '🎶']);
    ctx ||= new AudioContext(); ctx.resume();
    [262, 330, 392, 523, 392, 523].forEach((f, i) => {
      const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + i * .2;
      o.frequency.value = f; g.gain.setValueAtTime(.1, t); g.gain.exponentialRampToValueAtTime(.001, t + .19);
      o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + .2);
    });
  }
};
for (const c of document.querySelectorAll('.chip')) {
  const k = Object.keys(ZALIBY).find(x => c.textContent.includes(x));
  if (k) { c.style.cursor = 'pointer'; c.addEventListener('click', ZALIBY[k]); }
}
})();
