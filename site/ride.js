/* The scroll goes in on the red crown of a carp until red is all there is; it is the ground of Mars. The planet draws away and shrinks to a drop,
   the drop prints a day in the life of RAWRK, his roar floods the page, fifteen streams run through the dark until one is left, that one becomes the drop
   that writes a prescription, and the last line of it ends in the pool. */
{
const $ = i => document.getElementById(i), all = q => [...document.querySelectorAll(q)], root = document.documentElement;
const flight = $('flight'), sheet = $('waydaz'), reel = $('reel'), clinic = $('clinic'), more = $('more'), end = $('end'), stage = s => s.querySelector('.stage');
const title = flight.querySelector('h2'), notes = [sheet, reel, clinic].map(e => e.querySelector('.note')), lanes = all('#lanes li'), rx = all('#rx li'), rxB = all('#rx b'), rxN = all('#rx span'), also = all('#also h3'), alsoP = all('#also div'), stopsEl = all('#stops li'), about = $('tale'), bio = $('about'), fix = $('fix'), digit = fix.querySelector('i'), meNote = $('why'), lede = $('lede'), hold = $('hold'), foot = document.querySelector('.foot'), fnav = flight.querySelector('nav'), talk = end.querySelector('h2'), rest2 = all('#end .stage > :not(h2)');
let cv = $('paper'), dry = false, tries = 0, stamp = 0;
const plain = () => { dry = true; window.__rest = false; window.__dive = 0; hold.style.cssText = foot.style.cssText = ''; root.classList.remove('inked'); root.classList.add('flat'); for (const e of [title, talk, about, meNote, lede, fnav, ...notes, ...lanes, ...rxN, ...alsoP, ...stopsEl, ...rest2]) e.style.cssText = ''; };
const mix = (a, b, t) => a + (b - a) * t, ease = (a, b, x) => smooth(a, b, x);
/* the machines worth stopping at; the flight still passes over the others */
const KEY = [0, 1, 3, 5, 8, 9];
/* how much scroll each part of the flight is given: share of the scroll, share of the story */
const PACE = [[-9, -9], [0, 0], [.10, .07], [.22, .19], [.80, .81], [.82, .825], [.92, .90], [1, 1], [9, 9]];
const warp = (x, i, o) => { let k = 0; while (k < PACE.length - 2 && x > PACE[k + 1][i]) k++; const a = PACE[k], b = PACE[k + 1]; return a[o] + (x - a[i]) / (b[i] - a[i]) * (b[o] - a[o]); }, story = x => warp(x, 0, 1), when = p => warp(p, 1, 0);
/* the day of RAWRK, in minutes */
const DAY = [540, 647, 855, 1079, 1260], CA = .86, KAI = '"Ma Shan Zheng","KaiTi","STKaiti","Kaiti SC",serif', HERBS = '当归 甘草 茯苓 黄芪 桂枝 薄荷 党参 陈皮 川芎 菊花 柴胡 连翘 熟地 白芍 山药 麦冬 黄连 桔梗 枸杞 白术 半夏 红花 杏仁 栀子 丹参 麻黄 桃仁 牛膝 黄芩 黄柏'.split(' ');
const digits = () => { const c = document.createElement('canvas'), h = 420, w = Math.round(h * CA); c.width = w * 11; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }), adv = []; x.fillStyle = '#000'; x.fillRect(0, 0, c.width, h); x.fillStyle = '#fff'; x.font = '800 100px "Bodoni Moda","Bodoni MT",Didot,serif'; const cap = x.measureText('0').actualBoundingBoxAscent, size = 100 * h * .92 / cap; x.font = `800 ${size}px "Bodoni Moda","Bodoni MT",Didot,serif`; for (let i = 0; i < 11; i++) { const g = i < 10 ? '' + i : ':', m = x.measureText(g).width; adv.push(m / w); x.fillText(g, i * w + (w - m) / 2, h * .96); } return { c, adv }; };
const labels = () => { const c = document.createElement('canvas'), w = 150, h = 214; c.width = w * 6; c.height = h * 5; const x = c.getContext('2d', { willReadFrequently: true }); x.fillStyle = '#000'; x.fillRect(0, 0, c.width, c.height); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '104px ' + KAI; HERBS.forEach((t, i) => [...t].forEach((g, k) => x.fillText(g, (i % 6 + .5) * w, Math.floor(i / 6) * h + h * (.27 + .47 * k)))); return c; };
/* the same words, in the same places, as wet ink the water can bend */
const letters = (box, els, w, h, vh, heavy) => {
  const c = document.createElement('canvas'), k = h / vh; c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }), o = box.getBoundingClientRect(); x.fillStyle = '#000'; x.fillRect(0, 0, w, h); x.fillStyle = x.strokeStyle = '#fff'; x.lineJoin = 'round';
  for (const e of els) {
    const s = getComputedStyle(e), size = parseFloat(s.fontSize) * k; x.font = `${s.fontWeight} ${size}px ${s.fontFamily}`; if ('letterSpacing' in x) x.letterSpacing = (parseFloat(s.letterSpacing) || 0) * k + 'px'; x.lineWidth = size * (e === fix ? .003 : heavy); const m = x.measureText('H'), up = m.fontBoundingBoxAscent, all = up + m.fontBoundingBoxDescent;
    const walk = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); for (let n; n = walk.nextNode();) for (const g of n.data.matchAll(/\S+/g)) { const r = document.createRange(); r.setStart(n, g.index); r.setEnd(n, g.index + g[0].length); const b = r.getBoundingClientRect(), X = (b.left - o.left) * k, Y = (b.top - o.top) * k + b.height * k * up / all; x.fillStyle = x.strokeStyle = n.parentNode === digit && digit.textContent === '8' ? '#f00' : '#fff'; x.fillText(g[0], X, Y); if (heavy) x.strokeText(g[0], X, Y); }
  }
  return c;
};
async function start() {
  const me = ++stamp, off = () => dry || me !== stamp, until = f => new Promise(r => { const t = setInterval(() => { if (off() || f()) { clearInterval(t); r(); } }, 40); }), rest = () => new Promise(r => requestAnimationFrame(() => setTimeout(r, 0)));
  /* nothing here may get in the way of the opening: the second picture is only begun once the name can be read, or as soon as someone scrolls */
  let moved = scrollY > 8, late = 0; const feel = () => moved = scrollY > 8; addEventListener('scroll', feel, { passive: true });
  const watch = () => { if (off() || root.classList.contains('inked')) return; if (moved && ++late > 900) plain(); else requestAnimationFrame(watch); }; watch();
  await until(() => !window.__ink || moved || calm && window.__boot || window.__ink.film > 3.5); if (off()) return;
  for (const e of all('.scene')) { e.classList.add('up'); if (!moved) await rest(); } if (off()) return;
  /* the size comes before the picture, so its memory is laid out once */
  const most = () => { const I = window.__ink, d = I ? I.gl.canvas.width / innerWidth : 9; return Math.min(devicePixelRatio || 1, 1.5, d < Math.min(devicePixelRatio || 1, 1.5) * .95 ? Math.max(.75, d) : 9); };
  { const d = Math.min(most(), Math.sqrt(2.2e6 / (innerWidth * cv.clientHeight))); cv.width = Math.round(innerWidth * d); cv.height = Math.round(cv.clientHeight * d); }
  const gl = cv.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' }); if (!gl || !gl.getExtension('EXT_color_buffer_float')) return plain(); gl.getExtension('OES_texture_float_linear');
  /* if the graphics card drops the picture, show the page without it and try once or twice to get it back */
  cv.addEventListener('webglcontextlost', () => { if (me !== stamp) return; const y0 = scrollY; plain(); const y1 = scrollY; if (tries++ < 2) setTimeout(function again() { if (document.hidden) return setTimeout(again, 1000); const n = cv.cloneNode(); cv.replaceWith(n); cv = n; dry = false; const stay = Math.abs(scrollY - y1) < 6; root.classList.remove('flat'); if (stay) scrollTo(0, y0); start().catch(fail); }, 1500); }, { once: true });
  const E = makeDeep(gl);
  for (const k of ['C', 'R']) { const s = atob(MAPS[k].split(',')[1]), d = new Uint8Array(s.length); for (let i = 0; i < d.length; i++) d[i] = s.charCodeAt(i); await rest(); const b = await createImageBitmap(new Blob([d], { type: 'image/webp' }), { imageOrientation: 'flipY' }); for (let i = 0; i <= 16; i++) { await rest(); if (off()) return; E.map(k, b, i, 16); } b.close(); }
  for (let i = 0; i < RAWRK.length; i++) { const u = atob(RAWRK[i].d.split(',')[1]), d = new Uint8Array(u.length); for (let k = 0; k < d.length; k++) d[k] = u.charCodeAt(k); const b = await createImageBitmap(new Blob([d], { type: 'image/webp' }), { imageOrientation: 'flipY', premultiplyAlpha: 'premultiply' }); await rest(); if (off()) return; E.art(i, b); b.close(); await rest(); }
  for (let k = 0; k < E.steps; k++) { if (off()) return; E.begin(k); if (scrollY <= 8) { await until(() => E.made(k) || scrollY > 8); await rest(); } } await until(E.ready); await Promise.race([document.fonts.load('100px "Ma Shan Zheng"', HERBS.join('')), new Promise(r => setTimeout(r, 2500))]).catch(() => { }); await document.fonts.ready; if (off()) return; let ADV; { const d = digits(); ADV = d.adv; E.word('digits', d.c); } await rest(); E.word('herbs', labels());

  let W, H, vw, vh, asp, tall, T = {}, rows = [], cap = most(), sy = scrollY, lastY = scrollY, last = performance.now(), tm = 0, frames = [], slow = 0, quiet = 0, hits = [], hue = 0, burst = null, drip = 2, px, py, spin = 0, tilt = 0, vs = 0, first = true, dress = 0, flown = 0, flew = 0;
  const hand = { x: 0, y: 0, on: false, down: false }, fell = Array(4).fill(-1), soak = Array(4).fill(0), open = Array(4).fill(0);
  /* the green sheet: which picture is on it, which one it covers, how far the ink has run; the streams: how long each has been dead */
  let P = {}, G = {}, C = {}, now5 = -1, old5 = -1, want5 = -1, run5 = 0, drop5 = -1, minute = DAY[0], pace = 0, held = null; const dead = Array(15).fill(0), wide15 = Array(15).fill(1), CUT = [.34, .52, .42, .58, .30, .47, .62, .5, .38, .55, .33, .60, .44, .28, .50], ORDER = [0, 14, 3, 11, 5, 1, 9, 13, 6, 2, 12, 4, 10, 8]; let fill = 0, form = 0, peek = [0, 0, 0, 0];
  const top = e => e.getBoundingClientRect().top + scrollY;
  /* every word that lies in the water, one picture at a time */
  const words = () => { const page = (n, put) => { const now = digit.textContent; digit.textContent = n; const c = letters(stage(bio), [bio.querySelector('h2'), fix], W, H, vh, .007); digit.textContent = now; put(n === '8' ? 'about' : 'mended', c); };
    return [put => put('title', letters(stage(flight), [title], W, H, vh, .004)), put => put('reel', letters(stage(reel), [reel.querySelector('h2')], W, H, vh, .004)), put => put('rx', letters(stage(clinic), rxB, W, H, vh, .010)), put => put('more', letters(stage(more), also, W, H, vh, .004)), put => put('talk', letters(stage(end), [talk], W, H, vh, .004)), put => page('8', put), put => page('5', put)]; };
  const fit = later => {
    vw = innerWidth; vh = cv.clientHeight; const d = Math.min(cap, Math.sqrt(2.2e6 / (vw * vh))); W = Math.round(vw * d); H = Math.round(vh * d); asp = W / H; tall = asp < 1.15; if (cv.width !== W) cv.width = W; if (cv.height !== H) cv.height = H; E.size(W, H); px = undefined; quiet = 0;
    const len = e => e.offsetHeight - stage(e).offsetHeight; T = { f0: top(flight), f: len(flight), w0: top(sheet), w: len(sheet), n0: top(reel), n: len(reel), c0: top(clinic), c: len(clinic), m0: top(more), m: len(more), b0: top(bio), b: len(bio), e0: top(end), e: len(end) };
    if (!later) words().forEach(f => f(E.word));
    const at = (box, e) => { const r = document.createRange(), o = stage(box).getBoundingClientRect(); r.selectNodeContents(e); const b = r.getBoundingClientRect(); return { x0: (b.left - o.left) / vh, x1: (b.right - o.left) / vh, y: 1 - (b.top - o.top + b.height / 2) / vh, h: b.height / vh }; };
    rows = rxB.map((e, i) => { const q = at(clinic, e), w = q.x1 - q.x0; return { y: q.y, h: q.h * .60, x: q.x0 + w * [.30, .66, .22, .52][i], w, size: q.h }; });
    /* the poster */
    const gut = parseFloat(getComputedStyle(document.body.firstElementChild.nextElementSibling.nextElementSibling).paddingLeft) / vh || .05, dh = tall ? Math.min(.205, (asp - gut * 2) / 1.62) : Math.min(.46, (asp - gut * 2) / (4 * Math.max(...ADV.slice(0, 10)) * CA + ADV[10] * CA));
    P = { gut, dh, cw: dh * CA, x: tall ? asp * .5 : asp * .715, boxes: RAWRK.map(({ a }, i) => { const h = Math.min(tall ? .50 : [.86, .74, .74, .66, .88][i], (tall ? asp * .92 : asp * .48) / a); return [tall ? asp * .5 : Math.max(asp * (i === 4 ? .70 : .73), Math.min(asp * .80, asp - gut * .7 - a * h / 2)), .03 + h / 2, a * h, h]; }) }; P.max = P.boxes.map(b => Math.hypot(b[2], b[3]) / 2 + .42);
    /* the streams, one from each name, to the frame */
    const L15 = lanes.map(e => at(reel, e)), xs = Math.max(...L15.map(q => q.x1)) + .025, hh = tall ? .125 : .33, gx = tall ? asp * .5 : asp * .815, gy = tall ? .155 : .49; G = { y: L15.map(q => q.y), xs, goal: [gx, gy, hh * .5625, hh], from: [xs, tall ? .10 : (gx - xs) * .34, 0, tall ? hh : 0], turn: tall ? [asp * .92, gy + hh + .16, .05, 0] : [xs + (gx - xs) * .52, gy, .20, hh * .5625] };
    C = tall ? { cab: [gut, .452], cell: [.128, .137, 6, 5] } : { cab: [Math.max(asp * .46, .44 + gut * 2), .905], cell: [.200, .214, 6, 5] };
  };
  await rest(); if (off()) return; fit(true);
  /* each picture of words is drawn in one pause and handed over in six more */
  for (const f of words()) { await rest(); if (off()) return; let k, c; f((a, b) => { k = a; c = b; }); for (let i = 0; i <= 6; i++) { await rest(); if (off()) return; if (c.width !== W || c.height !== H) break; E.word(k, c, i, 6); } } const refit = () => { if (!off() && (innerWidth !== vw || Math.abs(cv.clientHeight - vh) > 90)) fit(); }; addEventListener('resize', refit); document.fonts.addEventListener?.('loadingdone', () => { if (!off()) fit(); });
  const PICK = [[0, 0, 0], [2, 1, 1], [1, 2, 2], [0, 2, 3]], HOLD5 = [.03, .22, .41, .60, .79], HOLD4 = [.05, .26, .47, .68];
  const seen = e => { if (hand.down && e.pointerType === 'mouse') { spin += (e.clientX - hand.x) / vh * 2.2; tilt = Math.max(-.6, Math.min(.6, tilt + (e.clientY - hand.y) / vh * 1.4)); } hand.x = e.clientX; hand.y = e.clientY; hand.on = true; };
  /* a finger that scrolls leaves the water alone; a tap still lets a drop fall */
  let finger = matchMedia('(hover: none)').matches, lift = 0; const drop = e => { px = undefined; if (scrollY > vh) { const x = e.clientX / vh, y = 1 - e.clientY / vh; hits.push([x, y, .035, .5]); burst = [x, y, .022, 1.0, Math.floor(++hue) % 3]; } };
  addEventListener('pointermove', e => { if (e.pointerType !== 'touch') seen(e); }, { passive: true }); addEventListener('pointerdown', e => { finger = e.pointerType === 'touch'; if (finger) { hand.on = hand.down = false; return; } seen(e); hand.down = true; drop(e); }, { passive: true }); addEventListener('pointerup', e => { hand.down = false; if (e.pointerType === 'pen') hand.on = false; });
  addEventListener('click', e => { if (!finger || !e.detail) return; seen(e); drop(e); clearTimeout(lift); lift = setTimeout(() => hand.on = false, 1200); }); addEventListener('pointercancel', () => hand.on = hand.down = false); document.addEventListener('pointerleave', () => hand.on = false);
  /* one tap mends the number: the ring that leaves the finger carries the right one with it */
  let mend = null, nag = 1.2; const eight = () => { const r = digit.getBoundingClientRect(); return [(r.left + r.width / 2) / vh, 1 - (r.top + r.height * .52) / vh]; };
  fix.addEventListener('click', e => { if (mend || off()) return; const s = stage(bio).getBoundingClientRect().top / vh, q = e.detail ? [e.clientX / vh, 1 - e.clientY / vh] : eight(); mend = [q[0], q[1] + s, calm ? 9 : .001, 0]; digit.textContent = '5'; fix.classList.add('ok'); hits.push([q[0], q[1], .05, 1]); });
  /* a word in the bar floods the page from where it was pressed, and the place it names comes up out of the ink */
  let leap = null, rise = 1, lastZ = 0;
  for (const a of all('#bar a')) a.addEventListener('click', e => { const id = a.hash.slice(1); if (off() || calm || id === 'top' || e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); if (leap) return; const b = a.getBoundingClientRect(); leap = { id, y: Math.round(top($(id))), k: lastZ > 1.3 ? 1 : 0, at: [(b.left + b.width / 2) / vh, 1 - (b.top + b.height / 2) / vh] }; });
  const was = new Map(), show = (e, v) => { v = Math.round(v * 50) / 50; if (was.get(e) === v) return; was.set(e, v); e.style.opacity = v; e.style.pointerEvents = v < .3 ? 'none' : ''; };
  const HUES = [[1, .22, .04], [.18, 1, .10], [.10, .18, 1]], NONE = [0, 0, 1, 0];

  let under = 0;
  const frame = now => {
    if (off()) return; requestAnimationFrame(frame); if (document.hidden) { last = now; return; }
    const ready = root.classList.contains('done'), hop = leap; if (leap && leap.k >= 1) { rise = 0; location.hash = leap.id; leap = null; }
    const y = leap ? leap.y : scrollY; window.__rest = scrollY > innerHeight * .98; if (hop) lastY = y;
    if (y < 3 && quiet > 20 && !ready) { lastY = sy = y; last = now; return; } quiet = y < 3 ? quiet + 1 : 0; if (y < 3 && ready && now - last < 25) return;
    const ms = now - last; last = now; const dt = Math.max(.004, Math.min(ms / 1000, .034)); tm += dt;
    if (ms < 250 && y > 3) { frames.push(ms); if (frames.length > 90) frames.shift(); } if (frames.length === 90 && tm > 3) { const m = frames.slice().sort((a, b) => a - b)[60]; if (m > 21 && ++slow > 40 && cap > .7) { slow = 0; frames = []; cap *= .82; fit(true); } }
    if (first || calm || hop || Math.abs(y - sy) > vh * 2.2) sy = y; else sy += (y - sy) * (1 - Math.exp(-dt * 9)); const pinned = [[T.f0, T.f], [T.w0, T.w], [T.n0, T.n], [T.c0, T.c], [T.m0, T.m], [T.b0, T.b], [T.e0, T.e]].some(([a, l]) => y >= a - 1 && y <= a + l + 1 && lastY >= a - 1 && lastY <= a + l + 1), shift = pinned ? 0 : -Math.max(-.3, Math.min(.3, (y - lastY) / vh)); lastY = y;
    const fp = story((sy - T.f0) / T.f), wp = (sy - T.w0) / T.w, np = (sy - T.n0) / T.n, cp = (sy - T.c0) / T.c, off5 = e => -stage(e).getBoundingClientRect().top / vh, wy = off5(sheet), ny = off5(reel), cy = off5(clinic), small = tall ? .0125 : .0165, X0 = P.boxes[0][0], Y0 = tall ? .60 : .86, X1 = tall ? rows[0].x : C.cab[0] - .045, Y1 = tall ? rows[0].y + .040 : .52;
    const beads = [], leads = [];

    /* where the front of the ink is, and round what it moves */
    const d0 = T.f0 + when(.945) * T.f, d1 = T.f0 + T.f + .42 * vh, g0 = T.w0 + .95 * T.w, g1 = T.w0 + T.w + .60 * vh, h0 = T.n0 + .95 * T.n, h1 = T.n0 + T.n + .42 * vh, k0 = T.c0 + .93 * T.c, k1 = T.c0 + T.c + .55 * vh, near = sy / vh, veil = smooth(.90, .99, near); let z, front, u;
    /* the dark draws back into a drop, or runs out from where it lands */
    const back = (a, b) => (u = clamp01((sy - a) / (b - a))) < 1 ? mix(1.75, -.03, Math.pow(u, .62)) : -.7, flood = (a, b, wet) => (u = clamp01((sy - a) / (b - a))) > 0 && wet ? mix(-.03, 1.75, Math.pow(u, 1.25)) : -.7;
    window.__dive = calm ? 0 : near; hold.style.opacity = 1 - smooth(.92, .995, near); hold.style.visibility = near > 1 ? 'hidden' : ''; foot.style.opacity = near > .01 ? root.classList.contains('done') ? 1 - smooth(.01, .16, near) : 0 : '';
    const box5 = P.boxes[4], mouth = [box5[0] + box5[2] * (.655 - .5), box5[1] + box5[3] * (.5 - .245) + Math.max(0, Math.min(.55, wy))], tail = rows[3];
    if (sy < d0) { z = mix(-.7, 1.75, veil); front = [asp / 2, .40]; }
    else if (sy < g0) { z = back(d0, d1); front = [0, 0]; }
    else if (sy < h0) { z = flood(g0, g1, now5 === 4 && run5 > .12); front = mouth; }
    else if (sy < k0) { z = back(h0, h1); front = [0, 0]; }
    else { z = flood(k0, k1, fell[3] >= 0 && soak[3] > 0); front = [tail.x, tail.y + Math.max(0, Math.min(1, cy))]; }
    const onReel = sy >= g0 && sy < k0;
    const pool = sy >= k0; if (leap) { leap.k += dt / .58; z = mix(-.03, 1.75, Math.pow(clamp01(leap.k), 1.35)); front = leap.at; } lastZ = z; rise = leap ? 0 : Math.min(1, rise + dt / .8);

    /* Mars */
    const a = ease(.085, .20, fp), bs = T.f0 + when(.90) * T.f, b = clamp01((sy - bs) / (d1 - bs)), b2 = ease(.0, .92, b), P0 = tall ? [asp / 2, mix(-.42, -.04, ease(-.35, .05, fp)), .50] : [asp / 2, mix(-1.02, -.66, ease(-.35, .05, fp)), 1.10], P1 = tall ? [asp / 2, .655, Math.min(.285, asp * .41)] : [asp * .695, .5, Math.min(.425, asp * .25)], P2 = [X0, Y0, small * 1.7];
    const lerp3 = (p, q, t) => [mix(p[0], q[0], t), mix(p[1], q[1], t), p[2] * Math.pow(q[2] / p[2], t)], up = clamp01((near - .95) / (T.f0 / vh - .95)), HERE = [asp / 2, -1.4, 1.05 * Math.hypot(asp / 2, 2.4)], ball = b > 0 ? lerp3(P1, P2, b2) : up < 1 ? lerp3(HERE, P0, 1 - Math.pow(1 - up, 2.2)) : lerp3(P0, P1, a); if (sy >= d0 && sy < g0) front = [ball[0], ball[1]];

    /* a day of RAWRK: a drop falls, its ink runs, and out of the ink comes the next hour */
    { let w = -1; HOLD5.forEach((q, i) => { if (wp > q) w = i; }); const jump = first || calm || Math.abs(y - sy) > vh * 2.2 || wp > 1.6 || wp < -.9;
      if (jump) { want5 = now5 = w; drop5 = -1; run5 = w < 0 ? 0 : P.max[w]; minute = DAY[Math.max(0, w)]; pace = 0; }
      else if (w !== want5) { want5 = w; if (w < 0) { old5 = now5; now5 = -1; run5 = .001; drop5 = -1; } else drop5 = 0; }
      if (drop5 >= 0) { drop5 += dt; const q = P.boxes[want5], Y = q[1] + q[3] * .06, k = drop5 / .46; if (k < 1) { beads.push([q[0], 1.04 - (1.04 - Y) * k * k + wy, small * 1.35, .30 + .62 * k]); leads.push([0, -1, 0, 0]); } else { drop5 = -1; old5 = now5; now5 = want5; run5 = .001; hits.push([q[0], Y + wy, .040, .7]); } }
      const m = P.max[Math.max(0, now5)]; if (run5 > 0) run5 = Math.min(m, run5 + (m * 1.15 - run5) * (1 - Math.exp(-dt * 2.3))); const goal = DAY[Math.max(0, want5)]; pace += ((goal - minute) * 42 - pace * 12) * dt; minute += pace * dt; if (Math.abs(goal - minute) < .5 && Math.abs(pace) < 8) { minute = goal; pace = 0; } }
    const clock = new Float32Array(20); { const m = Math.max(0, Math.round(minute)), hr = (Math.floor(m / 60) + 11) % 12 + 1, mm = m % 60, H2 = hr > 9 ? [1, hr - 10] : [hr], M2 = [Math.floor(mm / 10), mm % 10], hd = P.dh, put = (i, x, y0, g) => clock.set([x - (P.cw - ADV[g] * P.cw) / 2, y0, g, 0], i * 4); for (let i = 0; i < 5; i++) clock[i * 4 + 2] = -1; let i = 0;
      const line = (gs, x, y0) => { for (const g of gs) { put(i++, x, y0, g); x += ADV[g] * P.cw * .985; } }; if (tall) { line(H2, P.gut, .625 - hd); line(M2, P.gut, .625 - hd * 2.06); } else line([...H2, 10, ...M2], P.gut, .945 - hd); }
    const swing = calm || !hand.on ? 0 : (hand.x / vw - .5) * .012; frame.sw = mix(frame.sw || 0, swing, 1 - Math.exp(-dt * 4)); const box = i => i < 0 ? [0, 0, 1, 0] : P.boxes[i].map((v, k) => k ? v : v + frame.sw);
    let light = { poster: sy >= d0 && sy < h0 && { y: wy, a: old5, b: now5, boxA: box(old5), boxB: box(now5), glyph: clock, size: [P.cw, P.dh, 0, P.max[Math.max(0, now5)]], wash: [now5 < 0 ? X0 : P.boxes[now5][0], now5 < 0 ? .5 : P.boxes[now5][1] + P.boxes[now5][3] * .06, run5, now5 * 7.3 + 9] } };

    /* fifteen ways to film it: the scroll rules them out one by one, and their light goes over to the one that stays */
    const gone = clamp01((np - .05) / .66) * 14, lane = new Float32Array(60), snap = first || calm; { let n = 0; ORDER.forEach((i, k) => { const out = gone > k + .5; if (out) n++; dead[i] = out ? snap ? 5 : Math.min(5, dead[i] + dt) : snap ? 0 : Math.max(0, dead[i] - dt * (dead[i] > 1.6 ? 9 : 3)); show(lanes[i], out ? .22 : 1); }); for (let i = 0; i < 15; i++) { wide15[i] += ((i === 7 ? 1 + n / 14 * (tall ? .8 : 1.7) : 1) - wide15[i]) * (snap ? 1 : 1 - Math.exp(-dt * 2)); lane.set([G.y[i], dead[i], CUT[i], wide15[i]], i * 4); } fill += ((np < -.4 ? 0 : .06 + n / 14 * .97) - fill) * (snap ? 1 : 1 - Math.exp(-dt * 1.6)); form += ((np > .77 ? 1 : 0) - form) * (snap ? 1 : 1 - Math.exp(-dt * 2.4)); }
    const e0 = T.n0 + .92 * T.n, eb = clamp01((sy - e0) / (h1 - e0)), e2 = ease(0, .92, eb), goal = [mix(G.goal[0], X1, e2), mix(G.goal[1] + ny, Y1, e2) - ny, G.goal[2], G.goal[3]]; if (sy >= h0 && sy < k0) front = [goal[0], goal[1] + ny];
    const film = onReel && { y: ny, on: 0, goal, from: G.from, turn: tall ? G.turn : [G.xs + (goal[0] - G.xs) * .52, goal[1], .20 * (1 - e2), G.goal[2] * (1 - e2)], mood: [1, fill, Math.max(.0001, 1 - e2), form], power: smooth(8, 14, gone) * (snap ? 1 : 1), lane, hand: [hand.x / vh, 1 - hand.y / vh, .13, hand.on && !calm ? 1 : 0], bead: e2 > .93 };

    const s = clamp01((fp - .19) / .62) * 5, leg = Math.min(4, Math.floor(s)), aim = s >= 5 ? 9 : mix(KEY[leg], KEY[leg + 1], ease(0, .2, s - leg));
    /* the scroll says where to fly, the flight takes its own time to get there, so wherever the hand stops there is something to read */
    if (first || calm || a <= 0 || Math.abs(y - sy) > vh * 2.2 || fp > .97) flown = aim, flew = 0; else { const most = 4 + Math.max(0, Math.abs(aim - flown) - 2) * 3; flew += ((aim - flown) * 60 - flew * 15.5) * dt; flew = Math.max(-most, Math.min(most, flew)); flown = Math.max(0, Math.min(9, flown + flew * dt)); } const t = flown; if (!hand.down) { spin += vs * dt; vs *= Math.exp(-dt * 2.5); if (a > .5) { spin *= Math.exp(-dt * .8); tilt *= Math.exp(-dt * .8); } }
    const lookx = hand.on && !calm ? (hand.x / vw - .5) * .22 : 0, looky = hand.on && !calm ? (hand.y / innerHeight - .5) * .16 : 0; frame.lx = mix(frame.lx || 0, lookx, 1 - Math.exp(-dt * 3)); frame.ly = mix(frame.ly || 0, looky, 1 - Math.exp(-dt * 3));
    const idle = calm ? 0 : tm * .035, rot = E.pose(t, (tall ? 0 : .16) * a + (1 - a) * (-.9 + idle) + ease(.82, .93, fp) * .8 + b2 * 1.4 + spin + frame.lx, (1 - a) * .75 + -.10 * a + tilt + frame.ly), sun = (v => { const l = Math.hypot(...v); return v.map(q => q / l); })([mix(-.58, -.55, a), mix(.80, .40, a), mix(-.06, .58, a)]);
    const route = ease(.11, .20, fp) * (1 - ease(.90, .95, fp)), stop = new Float32Array(36), here = aim > 0 && Number.isInteger(aim) && KEY.includes(aim) && Math.abs(t - aim) < 1.25 ? aim : 0; E.stops.slice(0, 9).forEach((d, i) => { const v = E.see(rot, d, .003); stop.set([ball[0] + ball[2] * v[0], ball[1] + ball[2] * v[1], v[2] > 0 ? route * smooth(0, .15, v[2]) : 0, (i === here % 9 && here) ? 1 : 0], i * 4); });
    const at = E.place(t), sp = E.see(rot, at.d, at.h), sx = ball[0] + ball[2] * sp[0], sY = ball[1] + ball[2] * sp[1], hid = sp[2] < 0 && Math.hypot(sp[0], sp[1]) < 1, spark = [sx, sY, 0, hid ? 0 : route];

    /* the prescription: a drop writes a line, the drawer opens, the stock goes down */
    const ay = cy, L = new Float32Array(16), O = new Float32Array(20); let queue = 0;
    rows.forEach((r, i) => {
      const want = cp > HOLD4[i]; if (want && fell[i] < 0) { const skip = first || calm || cp > HOLD4[i] + .55; fell[i] = skip ? 9 : 1e-4 - .16 * queue++; r.hit = skip ? 1 : 0; r.live = 1; } else if (!want && cp < HOLD4[i] - .04 && r.live) { r.live = 0; fell[i] = -1; }
      const Y = r.y + ay, ys = i ? 1.06 : Y1, D = Math.max(.02, ys - Y), dur = .30 + Math.sqrt(D) * .42;
      if (r.live) { fell[i] += dt; const k = fell[i] / dur; if (k > 0 && k < 1) { const v = k * k, sx = i ? r.x : X1, qx = (r.x - sx) * 1.6 * Math.pow(k, .6), qy = -2 * D * k, ql = Math.hypot(qx, qy) || 1; beads.push([mix(sx, r.x, Math.pow(k, 1.6)), ys - D * v, small * (i === 3 ? 1.2 : 1), .30 + .62 * k]); leads.push([qx / ql, qy / ql, 0, 0]); } if (k >= 1 && !r.hit) { r.hit = 1; hits.push([r.x, Y, .026, .34]); burst = [r.x, Y - .006, .013, .8, i % 3]; } if (k >= 1) soak[i] += ((r.w * 1.25 + .25) - soak[i]) * (1 - Math.exp(-dt * 2.1)); if (fell[i] >= 9) soak[i] = r.w * 1.25 + .25; }
      else soak[i] = Math.max(0, soak[i] - dt * 3.2 * r.w); L.set([r.y, r.h, r.x, soak[i]], i * 4);
      const full = r.live && soak[i] > r.w * .55 ? 1 : 0; open[i] += (full * (i === 3 || !(soak[i + 1] > .1) ? 1 : .62) - open[i]) * (fell[i] >= 9 ? 1 : 1 - Math.exp(-dt * 5)); O.set([PICK[i][0], PICK[i][1], open[i], PICK[i][2]], i * 4);
      const [, g, n] = PROJECTS.clinic.takes[i], left = `${Math.round(n - g * smooth(.15, .95, open[i] / .62))} g`; if (r.left !== left) rxN[i].textContent = r.left = left;
    });
    /* any other drawer looks out when the hand comes near */
    { const q = [Math.floor((hand.x / vh - C.cab[0]) / C.cell[0]), Math.floor((C.cab[1] + ay - 1 + hand.y / vh) / C.cell[1])], ok = hand.on && !calm && z < .2 && q[0] >= 0 && q[0] < 6 && q[1] >= 0 && q[1] < 5 && !PICK.some(k => k[0] === q[0] && k[1] === q[1]), same = ok && q[0] === peek[0] && q[1] === peek[1]; peek[2] += ((same ? .55 : 0) - peek[2]) * (1 - Math.exp(-dt * (same ? 7 : 12))); if (ok && !same && peek[2] < .03) peek = [q[0], q[1], .004, (q[0] * 3 + q[1]) % 5]; O.set(peek, 16); }
    if (!light.poster) light = { sheet: { y: sy < d0 ? 9 : ay, L, O, cab: C.cab, cell: C.cell } }; if (!leap) held = light; else if (held) light = held;
    /* the planet, once it is a drop again, waits here; so does the last idea */
    if (b2 > .93 && want5 < 0 && sy < g0) { beads.push([X0, Y0 + (calm ? 0 : .004 * Math.sin(tm * 2.1)), small * mix(1.7, 1.35, smooth(.93, 1, b2)), .30]); leads.push([0, -1, 0, 0]); }
    if (sy >= h0 && e2 > .86 && fell[0] < 0 && sy < k0) { beads.push([goal[0], goal[1] + ny + (calm ? 0 : .004 * Math.sin(tm * 2.1)), small * mix(.2, 1, smooth(.86, 1, e2)), .30]); leads.push([0, -1, 0, 0]); }

    /* the hand, the rain, and what they leave in the water */
    const gx = hand.x / vh, gy = 1 - hand.y / vh; if (px === undefined || !hand.on) { px = gx; py = gy; } let vx = (gx - px) / dt, vy = (gy - py) / dt; const sv = Math.hypot(vx, vy), lim = Math.min(1, 1.5 / (sv + 1e-5)), pen = [px, py, gx, gy]; vx *= lim; vy *= lim; px = gx; py = gy; const alive = hand.on && !calm && y > vh;
    if (pool && z > 1.5 && !calm && !finger) { drip -= dt; if (drip < 0) { drip = .9 + Math.random() * 1.3; hits.push([asp * (.12 + .76 * Math.random()), .12 + .76 * Math.random(), .022, .42]); } }
    if (alive && sv > .02) hue += dt * .35; const col = HUES[Math.floor(hue) % 3], src = new Float32Array(16), hues = new Float32Array(16); src.set([...NONE, ...NONE, ...NONE, ...NONE]);
    if (alive) { src.set([gx, gy, .016, Math.min(1, sv * .9) * dt * (z > .8 ? 5.5 : 2.2)]); hues.set(col); } if (burst) { const g = burst; burst = null; src.set(g.slice(0, 4), 4); hues.set(HUES[g[4]], 4); } if (!onReel && !pool && route > .3 && z > 1.4 && !calm && spark[3] > .5 && t < 8.99) { src.set([sx, sY, .008, dt * 3.2], 8); hues.set([.05, .25, 1], 8); }
    if (mend) mend[2] = Math.min(9, mend[2] + dt * (.25 + mend[2] * 1.6)); else if (z > 1.5 && !calm && Math.abs(y - sy) < 1 && Math.abs(stage(bio).getBoundingClientRect().top) < vh * .3) { nag -= dt; if (nag < 0) { nag = 2.6; hits.push([...eight(), .030, .55]); } }
    const hit = new Float32Array(12); hit.set([...NONE, ...NONE, ...NONE]); hits.splice(0, 3).forEach((h, i) => hit.set(calm ? NONE : h, i * 4)); while (beads.length < 3) { beads.push(NONE.map(() => 0)); leads.push([0, -1, 0, 0]); }

    const wet = smooth(1.05, 1.6, z) * (leap ? 0 : smooth(0, 1, rise)), noteY = -stage(bio).getBoundingClientRect().top / vh, moreY = off5(more), titleOn = pool || onReel ? 0 : wet * (1 - ease(.075, .15, fp)), talkOn = pool ? wet : 0;
    if (film) film.on = wet * (1 - ease(.93, .97, np));
    under = !calm && !leap && near < .86 ? under + 1 : 0; if (under === 1) E.wipe();
    if (under < 3) E.frame({ dt, tm: calm ? 5 : tm, calm, ...light, reel: film, shift, sink: z < .3 ? .30 : 0, keep: z > .8 ? 1.5 : 1.1, pen, penw: alive ? Math.min(.030, sv * .016) : 0, penv: [vx, vy, .045, alive ? Math.min(.85, sv * 1.3) : 0], hit, src, hue: hues, front: [...front, z, !leap && sy < d0 && veil > 0 && veil < 1 ? 1 + veil : 0], pool, rot, ball: [...ball, 0], sun, spark, stop, gloss: ease(.35, .95, b2), route, wide: tall ? .0016 : .0013, t: Math.max(.0001, t), title: titleOn, titleY: -stage(flight).getBoundingClientRect().top / vh, talk: talkOn, page: Math.abs(moreY) < 1 ? 'more' : 'talk', talkY: Math.abs(moreY) < 1 ? moreY : off5(end), noteY, mend: mend || NONE.map(() => 0), bead: new Float32Array(beads.slice(0, 3).flat()), lead: new Float32Array(leads.slice(0, 3).flat()) });
    /* while the name is being read, the scenes further down are rehearsed once out of sight */
    if (y < 3 && dress < 42) { dress++; const part = dress % 6; if (part === 3) E.light({ tm, poster: { y: 0, a: dress % 5, b: (dress + 1) % 5, boxA: P.boxes[dress % 5], boxB: P.boxes[(dress + 1) % 5], glyph: clock, size: [P.cw, P.dh, 0, 1], wash: [X0, .4, .3, 1] } }); else if (part === 4) E.light({ tm, sheet: { y: 0, L, O, cab: C.cab, cell: C.cell } }); else E.scene({ tm, pool: part === 2, reel: part === 5 && { y: 0, on: 1, goal: G.goal, from: G.from, turn: G.turn, mood: [1, .5, 1, .5], power: .5, lane, hand: [0, 0, .1, 0] }, rot: E.pose(dress / 5, .1, 0), ball: part ? P1.concat(0) : P0.concat(0), sun, t: dress / 5, route: part ? 1 : 0, wide: .0014, spark: part ? spark.slice(0, 3).concat(1) : NONE, stop, gloss: 0, title: part ? 0 : 1, titleY: 0, talk: 1, talkY: 0 }); }
    first = false; cv.style.opacity = ready || y > 3 ? 1 : 0;
    const dk = pool || onReel ? 0 : wet, nk = onReel ? wet * (1 - ease(.93, .97, np)) : 0, go0 = 1 - smooth(.15, .7, z); show(lede, dk * (1 - ease(.07, .12, fp))); stopsEl.forEach((e, i) => show(e, here && here === KEY[i + 1] && fp < .815 ? 1 : 0)); show(about, dk * ease(.825, .85, fp) * (1 - ease(.915, .94, fp))); show(fnav, dk * ease(.12, .19, fp) * (1 - ease(.925, .945, fp))); rest2.forEach(e => show(e, talkOn)); show(meNote, talkOn); show(notes[0], sy >= g0 ? go0 : 1); show(notes[1], nk); show(lanes[0].parentNode, nk); show(notes[2], pool ? go0 : 1); show(rx[0].parentNode, pool ? go0 : 1); alsoP.forEach(e => show(e, talkOn));
  };
  cv.style.opacity = 0; for (let k = 0; k < E.steps; k++) { await rest(); if (off()) return; E.warm(k); } E.wipe(); root.classList.add('inked'); last = performance.now(); lastY = sy = scrollY; requestAnimationFrame(frame);
  window.__w = () => { const f = frames.slice(-50); return { fps: Math.round(1000 / (f.reduce((p, q) => p + q, 0) / Math.max(1, f.length))), cap: +cap.toFixed(2), W, H, fp: +((sy - T.f0) / T.f).toFixed(3), wp: +((sy - T.w0) / T.w).toFixed(3), np: +((sy - T.n0) / T.n).toFixed(3), cp: +((sy - T.c0) / T.c).toFixed(3), t: +flown.toFixed(2), T, vh }; };
}
const fail = e => { console.error(e); plain(); };
start().catch(fail);
}
