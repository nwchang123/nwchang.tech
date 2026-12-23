{
const $ = i => document.getElementById(i), root = document.documentElement; let cv = $('cv'), ink, lives = 2;
const ptr = { x: 0, y: 0, seen: false }; let W = 1, H = 1, last = 0, cap = 1.5, ms = [], lean = false, eased = false, going = false, dry = false, idle = 0, dive = 0, sized = false;
const FACE = s => `800 ${s}px "Bodoni Moda","Bodoni MT",Didot,serif`;
/* the name, as large as the window allows, in one row or two */
function name(asp) {
  const h = asp < 1 ? 1700 : 1200, w = Math.round(h * asp), c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }), rows = asp < 1.25 ? ['WEN', 'CHANG'] : ['WEN CHANG'];
  x.fillStyle = x.strokeStyle = '#fff'; x.lineJoin = 'round'; x.font = FACE(100); if ('letterSpacing' in x) x.letterSpacing = '1px';
  const m = rows.map(t => x.measureText(t)), wide = Math.max(...m.map(q => q.actualBoundingBoxLeft + q.actualBoundingBoxRight)), capH = m[0].actualBoundingBoxAscent, up = asp < 1.25 ? 1.35 : 1.5, k = Math.min(w * .84 / wide, h * .64 / (capH * up * (rows.length + (rows.length - 1) * .2)));
  x.font = FACE(100 * k); if ('letterSpacing' in x) x.letterSpacing = k + 'px'; x.lineWidth = 1.5 * k; const tall = capH * k * up, step = tall * 1.2, y0 = h * .5 + tall / 2 - step * (rows.length - 1) / 2;
  rows.forEach((t, i) => { const X = (w - (m[i].actualBoundingBoxRight - m[i].actualBoundingBoxLeft) * k) / 2; x.setTransform(1, 0, 0, up, 0, y0 + i * step); x.fillText(t, X, 0); x.strokeText(t, X, 0); });
  return c;
}
const room = () => { W = innerWidth; H = cv.clientHeight; const d = Math.min(Math.max(devicePixelRatio || 1, 1), cap, Math.sqrt(2.6e6 / (W * H))); const w = Math.round(W * d), h = Math.round(H * d); return [w, h]; };
function fit() { const [w, h] = room(); if (sized && w === cv.width && h === cv.height) return; sized = true; if (cv.width !== w) cv.width = w; if (cv.height !== h) cv.height = h; ink.size(w, h); }
function play() { root.classList.remove('lit', 'done'); ink.open(calm); ptr.seen = false; last = 0; }
/* no ink, or it went away: the name in plain letters */
const still = () => { dry = true; window.__ink = null; root.classList.add('nogl', 'lit', 'done'); };
function frame(now) {
  if (dry) return; requestAnimationFrame(frame); if (!going) {
    /* only time spent really drawing counts: a page nobody is looking at draws nothing, and is not broken */
    if (!ink.ready()) { if (++idle > 1200) still(); return; } going = true; window.__boot = Math.round(performance.now()); play(); }
  /* a page around this one can put the ink to rest while it is out of sight */
  if (window.__rest) { last = 0; return; }
  if (ink.want < 1 && !eased) { eased = true; cap = cv.width / W * ink.want; fit(); }
  const gap = last ? now - last : 16.7; last = now; if (document.hidden) return; if (gap < 250) { ms.push(gap); if (ms.length > 60) ms.shift(); }
  if (ms.length === 60 && ink.film > 3.2) { const m = ms.slice().sort((a, b) => a - b)[40], d = cv.width / W; if (m > 21) { ms = []; if (!lean) lean = true; else if (d > .71) { cap = Math.max(.7, d * .82); fit(); } } }
  dive += (scrollY / H - dive) * (1 - Math.exp(-Math.min(gap, 40) / 1000 * 9)); ink.frame({ dt: Math.max(.001, gap / 1000), mx: ptr.x, my: ptr.y, seen: ptr.seen, lean, dive: (window.__dive ?? dive) / .93 });
  root.classList.toggle('lit', calm || ink.film > 1.1); root.classList.toggle('done', calm || ink.film > 3.4);
}
const aim = e => { const b = cv.getBoundingClientRect(); ptr.x = (e.clientX - b.left) / b.width * 2 - 1; ptr.y = 1 - (e.clientY - b.top) / b.height * 2; ptr.seen = true; };
/* a finger that scrolls leaves the water alone; only a tap lets a drop fall */
let finger = false; addEventListener('pointermove', e => { if (e.pointerType !== 'touch') aim(e); }, { passive: true });
addEventListener('resize', () => { if (!dry && (innerWidth !== W || Math.abs(cv.clientHeight - H) > 90)) fit(); });
function begin() {
  [cv.width, cv.height] = room(); ink = makeInk(cv); if (!ink) return still(); dry = going = sized = eased = false; idle = last = 0; ms = [];
  const pour = e => { const b = cv.getBoundingClientRect(); if (!dry && ink.film > 2.2) ink.splash((e.clientX - b.left) / b.width, 1 - (e.clientY - b.top) / b.height); };
  cv.addEventListener('pointerdown', e => { finger = e.pointerType === 'touch'; if (!finger) { aim(e); pour(e); } }); cv.addEventListener('click', e => { if (finger) pour(e); });
  /* if the graphics card drops the picture, the name stays in plain letters until a fresh canvas has the ink back */
  cv.addEventListener('webglcontextlost', () => { still(); if (lives-- > 0) setTimeout(function again() { if (document.hidden) return setTimeout(again, 1000); const n = cv.cloneNode(); cv.replaceWith(n); cv = n; root.classList.remove('nogl', 'lit', 'done'); begin(); }, 1200); }, { once: true });
  const mine = ink; fit(); Promise.race([document.fonts.load(FACE(100), 'WEN CHANG'), new Promise(r => setTimeout(r, 2500))]).catch(() => { }).then(() => mine.name(name)); requestAnimationFrame(frame); window.__ink = ink;
}
/* past the name, the page's own small sign takes over */
const down = () => root.classList.toggle('down', scrollY > innerHeight * .6); addEventListener('scroll', down, { passive: true }); down();
window.__play = () => dry || play(); window.__s = () => ({ fps: Math.round(1000 / (ms.reduce((a, b) => a + b, 0) / Math.max(1, ms.length))), film: ink.film, cap, lean, W: cv.width, H: cv.height });
begin();
}
