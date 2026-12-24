/* ═══ Grundgerüst: Ring, Karten, Overlay, Adressen, Info, Impressum ═══
   Projektdaten: projects.js · Projektseiten: cases.js · Einsturz: collapse.js (lädt erst bei Bedarf) */

const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const SAVE = !!(navigator.connection && navigator.connection.saveData);
const EASE = 'cubic-bezier(0.2,1,0.3,1)';
const $ = id => document.getElementById(id);

const cur = $('cur'), scene = $('scene'), camera = $('camera'), ring = $('ring');
const ovEl = $('overlay'), closeBtn = $('close-btn'), navProject = $('nav-project');
const nav = document.querySelector('nav'), footer = document.querySelector('footer'), clock = $('clock'), cap = $('cap');
const HOME_TITLE = document.querySelector('h1').textContent;

const name1 = proj => proj.title.replace('\n', ' ');
const isPhone = () => innerWidth <= 600;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function el(tag, cls, html) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (html != null) e.innerHTML = html;
  return e;
}
const scripts = {};
function loadScript(src) {
  return scripts[src] || (scripts[src] = new Promise((ok, no) => {
    const s = document.createElement('script');
    s.src = src; s.onload = ok; s.onerror = no;
    document.head.appendChild(s);
  }));
}
function play(v) { const p = v.play(); if (p) p.catch(() => {}); }

/* ── Karteninhalt: Video, Bildpaare, Bildfolge oder Standbild ──────
   Wird im Ring und als Titelbild der Projektseite benutzt. */
function faceMedia(proj, start) {
  const m = { el: el('div', 'face-media'), index: start || 0, step() {}, video: null };
  const pic = src => { const i = new Image(); i.decoding = 'async'; i.draggable = false; i.src = src; i.alt = ''; return i; };

  if (proj.face === 'video') {
    m.el.style.backgroundImage = 'url(' + proj.still + ')';
    const v = m.video = document.createElement('video');
    v.muted = v.loop = v.playsInline = true;
    v.setAttribute('muted', ''); v.setAttribute('playsinline', '');
    v.preload = 'none';
    m.el.appendChild(v);
    m.run = on => {
      if (on) { if (!v.getAttribute('src') && !SAVE) v.src = proj.preview; if (v.src && v.paused) play(v); }
      else if (!v.paused) v.pause();
    };
    return m;
  }
  if (proj.face === 'still') { m.el.appendChild(pic(proj.still)); return m; }

  // Bildfolge: nur aktuelles + nächstes Bild sind geladen, nicht alle auf einmal
  const imgs = proj.media.map(x => x.t), groups = [];
  if (proj.face === 'pairs') for (let i = 0; i < imgs.length; i += 2) groups.push([imgs[i], imgs[i + 1] || imgs[0]]);
  else imgs.forEach(s => groups.push([s]));
  const make = i => { const s = el('div', 'face-slide' + (groups[i].length > 1 ? ' duo' : '')); groups[i].forEach(g => s.appendChild(pic(g))); return s; };
  let now = make(m.index), next = null;
  m.el.appendChild(now);
  const queue = () => { next = make((m.index + 1) % groups.length); next.style.transform = 'translateX(100%)'; m.el.appendChild(next); };
  m.step = () => {
    if (!next) { queue(); return; }
    if (![...next.children].every(i => i.complete && i.naturalWidth)) return; // noch nicht geladen: stehen bleiben statt leer sliden
    const old = now;
    next.getBoundingClientRect();
    old.style.transform = 'translateX(-100%)'; next.style.transform = 'none';
    now = next; m.index = (m.index + 1) % groups.length;
    setTimeout(() => { old.remove(); queue(); }, 650);
  };
  setTimeout(queue, 1200);
  return m;
}

/* ── Ring ─────────────────────────────────────────────────────── */
const N = PROJECTS.length, STEP = 360 / N;
let RADIUS = 0, spinAngle = 0, targetSpin = 0;
let isDragging = false, wasDrag = false, startX = 0, startY = 0, startSpin = 0, velX = 0, lastX = 0, lastT = 0, rafId = 0, snapT = 0;
let isOpen = false, openProj = null;
let faces = [];

function build() {
  faces = PROJECTS.map((proj, i) => {
    const slot = el('div', 'slot'), face = el('div', 'face'), media = faceMedia(proj);
    face.style.background = proj.bg;
    face.appendChild(media.el);
    face.tabIndex = 0;
    face.setAttribute('role', 'button');
    face.setAttribute('aria-label', name1(proj) + ' — ' + proj.sub);
    const f = { proj, slot, el: face, media, near: null };
    face.addEventListener('click', e => { e.stopPropagation(); if (!wasDrag) activate(f); });
    face.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); activate(f); } });
    face.addEventListener('focus', () => { if (face.matches(':focus-visible')) spinTo(i); });
    slot.appendChild(face); ring.appendChild(slot);
    return f;
  });
  layout();
}

// Nur Maße neu setzen. Früher wurde bei jeder Größenänderung alles neu gebaut (Videos luden neu, Timer sammelten sich an)
const slotBase = i => 'rotateY(' + i * STEP + 'deg) translateZ(' + RADIUS + 'px)';
function layout() {
  const vw = innerWidth, phone = isPhone(), portrait = vw < innerHeight;
  const cW = Math.round(vw * (phone ? 0.56 : portrait ? 0.38 : 0.26));
  const cH = Math.round(cW * (phone ? 0.75 : 0.5625));
  RADIUS = Math.max(Math.round((cW + 20) / (2 * Math.sin(Math.PI / N))), Math.round(vw * 0.20));
  scene.style.perspective = Math.round(RADIUS * 4.5) + 'px';
  scene.style.setProperty('--cap-y', Math.round(cH * 0.643 + (phone ? 34 : 46)) + 'px'); // Kartenunterkante in der Perspektive + Luft
  faces.forEach((f, i) => {
    f.slot.style.transform = slotBase(i);
    Object.assign(f.el.style, { width: cW + 'px', height: cH + 'px', marginLeft: -cW / 2 + 'px', marginTop: -cH / 2 + 'px' });
  });
  applySpin();
}

function applySpin() {
  ring.style.transform = 'rotateY(' + spinAngle + 'deg)';
  const reach = isPhone() ? 50 : 100;
  let front = 0, best = 999;
  faces.forEach((f, i) => {
    const wa = ((i * STEP + spinAngle) % 360 + 360) % 360, dist = Math.min(wa, 360 - wa);
    f.slot.style.zIndex = Math.round(1000 - dist * 3);
    f.slot.style.opacity = (0.3 + (1 - dist / 180) * 0.7).toFixed(2);
    if (dist < best) { best = dist; front = i; }
    // Videos laufen nur vorne; was hinten ist, lädt erst beim Hindrehen
    const near = dist < reach && !isOpen;
    if (f.media.run && f.near !== near) { f.near = near; f.media.run(near); }
  });
  setCaption(front);
}
const frontIndex = () => ((Math.round(-targetSpin / STEP) % N) + N) % N;

function ease() {
  cancelAnimationFrame(rafId);
  (function step() {
    const diff = targetSpin - spinAngle;
    if (Math.abs(diff) < 0.02) { spinAngle = targetSpin; applySpin(); return; }
    spinAngle += diff * 0.12; applySpin();
    rafId = requestAnimationFrame(step);
  })();
}
function snap() { targetSpin = Math.round(targetSpin / STEP) * STEP; ease(); }
function spinTo(i) { // kürzester Weg zur Karte i
  const goal = -i * STEP;
  targetSpin = goal + Math.round((spinAngle - goal) / 360) * 360;
  ease();
}

/* Bildunterschrift: sagt, welches Projekt vorne steht */
let capIndex = -1, capT = 0;
function setCaption(i) {
  if (i === capIndex) return;
  const first = capIndex < 0; capIndex = i;
  const write = () => {
    const p = PROJECTS[capIndex];
    cap.href = '/' + p.slug + '/';
    cap.querySelector('.cap-n').textContent = String(capIndex + 1).padStart(2, '0') + ' / ' + String(N).padStart(2, '0');
    cap.querySelector('.cap-t').textContent = name1(p);
    cap.querySelector('.cap-s').textContent = p.sub;
    cap.classList.remove('swap');
  };
  clearTimeout(capT);
  if (first) { write(); return; }
  cap.classList.add('swap');
  capT = setTimeout(write, 180);
}
cap.addEventListener('click', e => { e.preventDefault(); if (!wasDrag) activate(faces[capIndex]); });

/* Ziehen, Wischen, Scrollrad, Pfeiltasten */
const degPerPx = () => isPhone() ? 57.3 / (RADIUS * 1.286) * 1.25 : 252 / innerWidth;
function grab(x, y) {
  isDragging = true; wasDrag = false;
  cancelAnimationFrame(rafId); clearTimeout(snapT);
  targetSpin = startSpin = spinAngle;
  startX = x; startY = y; velX = 0; lastX = 0; lastT = performance.now();
}
function drag(d) {
  if (Math.abs(d) > 4) wasDrag = true;
  const now = performance.now();
  velX = (d - lastX) / Math.max(now - lastT, 1); lastX = d; lastT = now;
  spinAngle = targetSpin = startSpin + d * degPerPx();
  applySpin();
}
function release() {
  if (!isDragging) return;
  isDragging = false; cur.classList.remove('drag');
  if (performance.now() - lastT > 90) velX = 0; // kurz gehalten = kein Schwung
  if (wasDrag) targetSpin += velX * 30;
  snap();
}
scene.addEventListener('mousedown', e => {
  if (isOpen || e.button) return;
  grab(e.clientX, e.clientY); cur.classList.add('drag'); e.preventDefault();
});
addEventListener('mousemove', e => { if (isDragging) drag(e.clientX - startX); });
addEventListener('mouseup', release);
scene.addEventListener('touchstart', e => { if (!isOpen) grab(e.touches[0].clientX, e.touches[0].clientY); }, { passive: true });
addEventListener('touchmove', e => {
  if (!isDragging) return;
  const t = e.touches[0], dx = t.clientX - startX, dy = t.clientY - startY;
  drag(Math.abs(dx) >= Math.abs(dy) ? dx : dy * 0.7); // Wischen in jede Richtung: die stärkere Achse dreht
  if (e.cancelable) e.preventDefault(); // Safari: kein Gummiband/Neuladen, solange der Ring dreht
}, { passive: false });
addEventListener('touchend', release);
addEventListener('touchcancel', release);
let wheelFrom = null;
scene.addEventListener('wheel', e => {
  if (isOpen) return;
  e.preventDefault();
  const d = (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) * (e.deltaMode ? 16 : 1);
  if (wheelFrom === null) wheelFrom = Math.round(targetSpin / STEP) * STEP;
  targetSpin -= Math.max(-120, Math.min(120, d)) * 0.12;
  ease(); clearTimeout(snapT);
  snapT = setTimeout(() => {
    const moved = targetSpin - wheelFrom;
    if (Math.abs(moved) > 3 && Math.abs(moved) < STEP / 2) targetSpin = wheelFrom + Math.sign(moved) * STEP; // eine Raste am Rad = eine Karte
    wheelFrom = null; snap();
  }, 170);
}, { passive: false });
addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey || $('cl-layer')) return;
  if (e.key === 'Escape') closeProject();
  const dir = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
  if (dir && !isOpen) spinTo((frontIndex() + dir + N) % N);
  else if (dir && openProj) showProject(PROJECTS[(PROJECTS.indexOf(openProj) + dir + N) % N]);
  else if (e.key === 'Enter' && !isOpen && document.activeElement === document.body) activate(faces[frontIndex()]);
});

/* Cursor-Punkt und leichte Kamerabewegung mit der Maus */
let mNX = 0, mNY = 0, camX = 0, camY = 0;
if (matchMedia('(hover: hover)').matches) {
  addEventListener('mousemove', e => {
    cur.style.transform = 'translate(' + e.clientX + 'px,' + e.clientY + 'px) translate(-50%,-50%)';
    document.documentElement.classList.add('dot');
    if (!isDragging) { mNX = (e.clientX / innerWidth - 0.5) * 2; mNY = (e.clientY / innerHeight - 0.5) * 2; }
  });
  addEventListener('mouseover', e => cur.classList.toggle('link', !!(e.target.closest && e.target.closest('a,button'))));
  if (!RM) (function sway() {
    requestAnimationFrame(sway);
    const dy = mNX * 7 - camY, dx = -mNY * 5 - camX;
    if (isOpen || Math.abs(dx) + Math.abs(dy) < 0.01) return;
    camY += dy * 0.05; camX += dx * 0.05;
    camera.style.transform = 'rotateX(' + camX.toFixed(2) + 'deg) rotateY(' + camY.toFixed(2) + 'deg)';
  })();
}

/* Ein Takt für alle Bildfolgen; pausiert, wenn niemand hinschaut */
let coverMedia = null;
setInterval(() => {
  if (document.hidden) return;
  if (isOpen) { if (coverMedia && ovEl.scrollTop < innerHeight) coverMedia.step(); return; }
  if (!isDragging) faces.forEach(f => f.media.step());
}, 3000);

/* ── Auftritt: Name groß, dann fliegen die Karten ein (einmal pro Sitzung) ── */
function titleHTML(title) {
  return '<h2 class="ov-title">' + title.split('\n').map(l => '<span class="ln"><span>' + esc(l) + '</span></span>').join('') + '</h2>';
}
function startIntro(then) {
  let seen = false;
  try { seen = sessionStorage.getItem('oeh-intro') === '1'; sessionStorage.setItem('oeh-intro', '1'); } catch (e) {}
  if (RM || seen) { then(); return; }
  const i = el('div', '', titleHTML('Oussama El Hamli') + '<div class="meta"><span>Communication Design</span><span>Berlin</span></div>');
  i.id = 'intro'; document.body.appendChild(i);
  requestAnimationFrame(() => requestAnimationFrame(() => i.querySelector('.ov-title').classList.add('in')));
  setTimeout(() => i.classList.add('out'), 950);
  setTimeout(() => { i.classList.add('gone'); then(); }, 1250);
  setTimeout(() => i.remove(), 1800);
}
function runIntro() {
  if (RM || isOpen) return;
  faces.forEach((f, i) => f.slot.animate(
    [{ opacity: 0, transform: slotBase(i) + ' translateY(120px)' }, { opacity: f.slot.style.opacity, transform: slotBase(i) }],
    { duration: 900, delay: 200 + i * 80, easing: EASE, fill: 'backwards' }));
  cap.animate([{ opacity: 0 }, { opacity: 0, offset: 0.6 }, { opacity: 1 }], { duration: 1500 });
}

/* ── Overlay: öffnen, füllen, schließen ───────────────────────── */
let ovScrollFns = [], cleanup = null, closingT = 0, flownFace = null;

function activate(f) {
  if (f.proj.id === 'little-game' && !RM) {
    loadScript('assets/js/matter.min.js').then(() => loadScript('assets/js/collapse.js'))
      .then(() => { if (!isOpen) collapsePortfolio(f.el); }, () => openProject(f.proj));
    return;
  }
  openProject(f.proj, f);
}

function setAddress(slug) {
  if (history.state && history.state.ov) history.replaceState({ ov: 1 }, '', '/' + slug + '/');
  else history.pushState({ ov: 1 }, '', '/' + slug + '/');
}
// Gemeinsamer Rahmen für Projekt, Info und Impressum
function fill(slug, label, builder) {
  if (closingT) finishClose();
  if (cleanup) { cleanup(); cleanup = null; }
  setAddress(slug);
  document.title = label + ' — Oussama El Hamli';
  navProject.textContent = ' / ' + label;
  navProject.classList.add('visible');
  clock.classList.add('hidden');
  loadObs.disconnect(); viewObs.disconnect();
  ovScrollFns = []; openProj = null; coverMedia = null;
  ovEl.innerHTML = '';
  builder();
  ovEl.scrollTop = 0; nav.classList.remove('solid');
  if (!isOpen) { isOpen = true; applySpin(); }
  ovEl.classList.add('open'); closeBtn.classList.add('on');
  scene.inert = footer.inert = true;
  ovEl.focus({ preventScroll: true });
  ovEl.querySelectorAll('.lz').forEach(x => loadObs.observe(x));
  ovEl.querySelectorAll('.ov-grid-item').forEach(x => viewObs.observe(x));
  runScroll();
  requestAnimationFrame(() => requestAnimationFrame(() => ovEl.querySelectorAll('.ov-content,.ov-grid,.ov-info-layout,.ov-title')
    .forEach(x => x.classList.add(x.classList.contains('ov-title') ? 'in' : 'visible'))));
}

function openProject(proj, face) {
  if (!isOpen) faces.forEach(f => { if (!face || f !== face) { f.el.style.transition = 'opacity .3s ease'; f.el.style.opacity = '0'; } });
  showProject(proj, face);
}
function showProject(proj, face) {
  fill(proj.slug, name1(proj), () => {
    buildProject(proj, face);
    ovEl.appendChild(finaleEl(proj));
    ovEl.querySelectorAll('img:not([alt]),img[alt=""]').forEach((im, i) => { im.alt = name1(proj) + ' (' + proj.sub + '), Oussama El Hamli — ' + (i + 1); });
  });
  openProj = proj; document.title = pageTitle(proj);
  ovEl.querySelectorAll('.ov-content [data-n]').forEach(x => countUp(x, +x.dataset.n));
  if (face) flyIn(face);
}

/* Die angeklickte Karte fliegt aus dem Ring an ihren Platz neben den Titel */
function flyIn(face) {
  const cover = ovEl.querySelector('.ov-cover');
  if (RM || !cover || !cover.offsetWidth) return;
  const from = face.el.getBoundingClientRect();
  cover.closest('.ov-content').classList.add('flight');
  const to = cover.getBoundingClientRect();
  face.el.style.visibility = 'hidden'; flownFace = face;
  cover.animate([{ transform: between(from, to) }, { transform: 'none' }], { duration: 1100, easing: EASE });
}
const between = (a, b) => 'translate(' + (a.left - b.left) + 'px,' + (a.top - b.top) + 'px) scale(' + a.width / b.width + ',' + a.height / b.height + ')';

function closeProject(fromPop) {
  if (!isOpen) return;
  if (fromPop !== true && history.state && history.state.ov) { history.back(); return; }
  const proj = openProj, cover = ovEl.querySelector('.ov-cover');
  isOpen = false; openProj = null; coverMedia = null;
  if (cleanup) { cleanup(); cleanup = null; }
  document.title = HOME_TITLE;
  clock.classList.remove('hidden'); closeBtn.classList.remove('on'); nav.classList.remove('solid');
  navProject.classList.remove('visible');
  scene.inert = footer.inert = false;
  if (flownFace) { flownFace.el.style.visibility = ''; flownFace = null; }
  faces.forEach(f => { f.el.style.transition = 'opacity .4s ease'; f.el.style.opacity = ''; });
  cancelAnimationFrame(rafId);
  if (proj) spinAngle = targetSpin = -PROJECTS.indexOf(proj) * STEP; // Ring steht auf dem Projekt, das man gerade gesehen hat
  applySpin();
  let wait = 380;
  const home = proj && faces[PROJECTS.indexOf(proj)];
  if (home && cover && cover.offsetWidth && !RM && ovEl.scrollTop < innerHeight * 0.3) {
    wait = 680; home.el.style.visibility = 'hidden'; flownFace = home;
    cover.animate([{ transform: 'none' }, { transform: between(home.el.getBoundingClientRect(), cover.getBoundingClientRect()) }], { duration: wait, easing: EASE, fill: 'forwards' });
    ovEl.classList.add('closing');
  } else ovEl.classList.add('closing', 'plain');
  closingT = setTimeout(finishClose, wait);
}
function finishClose() {
  clearTimeout(closingT); closingT = 0;
  loadObs.disconnect(); viewObs.disconnect(); ovScrollFns = [];
  if (flownFace) { flownFace.el.style.visibility = ''; flownFace = null; }
  ovEl.classList.remove('open', 'closing', 'plain');
  ovEl.innerHTML = '';
  if (!isOpen) navProject.textContent = '';
}

/* Adressen: /georgia/, /info/ … sind echte Seiten (tools/pages.mjs); alte Links mit # gehen weiter */
const slugNow = () => location.hash.slice(1) || location.pathname.split('/')[1];
function openSlug(slug) {
  const p = PROJECTS.find(x => x.slug === slug);
  if (p) { if (isOpen) showProject(p); else openProject(p); return true; }
  if (slug === 'info') { openInfo(); return true; }
  if (slug === 'imprint') { openImprint(); return true; }
  return false;
}
addEventListener('popstate', () => { if (!openSlug(slugNow()) && isOpen) closeProject(true); });

closeBtn.addEventListener('click', () => closeProject());
ovEl.addEventListener('click', e => { const a = e.target.closest('.info-link'); if (a && openSlug(a.pathname.split('/')[1])) e.preventDefault(); });
$('nameLink').addEventListener('click', e => { e.preventDefault(); closeProject(); });
$('infoLink').addEventListener('click', e => { e.preventDefault(); openInfo(); });
$('impressumLink').addEventListener('click', e => { e.preventDefault(); openImprint(); });

/* Scrollen im Overlay */
let ovTick = false;
const runScroll = () => ovScrollFns.forEach(f => f());
ovEl.addEventListener('scroll', () => {
  if (ovTick) return; ovTick = true;
  requestAnimationFrame(() => { ovTick = false; nav.classList.toggle('solid', isOpen && ovEl.scrollTop > 40); runScroll(); });
}, { passive: true });
function progressOf(stage) { // 0 → Bühne oben angekommen, 1 → durchgescrollt
  const range = stage.offsetHeight - ovEl.clientHeight;
  return Math.min(1, Math.max(0, -stage.getBoundingClientRect().top / Math.max(range, 1)));
}

/* Alles mit Klasse „lz“ lädt Bilder/Videos (data-src) erst eine Bildschirmhöhe vorher; Videos außerhalb pausieren */
const loadObs = new IntersectionObserver(es => es.forEach(e => {
  const t = e.target, media = t.matches('[data-src]') ? [t] : [...t.querySelectorAll('[data-src],video')];
  if (e.isIntersecting) media.forEach(m => {
    if (m.dataset.src) { m.src = m.dataset.src; delete m.dataset.src; m.addEventListener(m.tagName === 'VIDEO' ? 'loadedmetadata' : 'load', runScroll, { once: true }); }
    if (m.tagName === 'VIDEO') play(m);
  });
  else media.forEach(m => { if (m.tagName === 'VIDEO') m.pause(); });
}), { root: ovEl, rootMargin: '100% 0px' });
const viewObs = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('in-view'); viewObs.unobserve(e.target); }
}), { root: ovEl, threshold: 0.1 });

/* ── Bausteine der Projektseiten ──────────────────────────────── */
const col = (l, v) => '<div><span class="ov-col-label">' + l + '</span><span class="ov-col-val">' + esc(v) + '</span></div>';
function contentEl(proj, face, extra) {
  const c = el('div', 'ov-content' + (proj.stats ? ' has-stats' : ''));
  if (proj.face !== 'still' && proj.id !== 'little-game') {
    const cover = el('div', 'ov-cover'), m = coverMedia = faceMedia(proj, face ? face.media.index : 0);
    cover.style.backgroundColor = proj.bg;
    if (m.video) {
      const src = face && face.media.video;
      if (src && src.readyState > 1) { // letztes Bild der Karte übernehmen, damit nichts blitzt
        const cv = document.createElement('canvas'); cv.width = src.videoWidth; cv.height = src.videoHeight;
        cv.getContext('2d').drawImage(src, 0, 0); m.el.prepend(cv);
        const at = src.currentTime; m.video.addEventListener('loadedmetadata', () => { m.video.currentTime = at; }, { once: true });
      }
      m.run(true);
    }
    cover.appendChild(m.el); c.appendChild(cover);
  }
  c.insertAdjacentHTML('beforeend', titleHTML(proj.title) + (proj.stats ? statsHTML(proj.stats) : '')
    + (proj.body ? '<p class="ov-desc">' + proj.body + '</p>' : '') + (extra || '')
    + '<div class="ov-cols">' + col('Client', proj.client) + col('Year', proj.year) + '</div>');
  return c;
}
const num = (x, big) => '<div><div class="' + (big ? 'tt-big' : 'tt-num') + '" data-n="' + x[0] + '">0</div><span class="ov-lbl">' + x[1] + '</span></div>';
const statsHTML = s => '<div class="tt-corner">' + num(s[0], true) + '<div class="tt-row">' + s.slice(1).map(x => num(x)).join('') + '</div></div>';
function countUp(node, n) {
  const fmt = x => Math.round(x).toLocaleString('en-US');
  if (RM) { node.textContent = fmt(n); return; }
  const t0 = performance.now();
  (function step(now) {
    const k = Math.max(0, Math.min(1, (now - t0) / 1800));
    node.textContent = fmt(k < 1 ? n * (1 - Math.pow(2, -10 * k)) : n);
    if (k < 1) requestAnimationFrame(step);
  })(t0);
}

const ICON_MUTED = '<svg viewBox="0 0 24 24"><path d="M16.5 12A4.5 4.5 0 0 0 14 7.97v8.05c1.48-.73 2.5-2.25 2.5-4.02zM3 9v6h4l5 5V4L7 9H3z"/><path d="M23 9l-6 6M17 9l6 6" stroke="#fff" stroke-width="2"/></svg>';
const ICON_SOUND = '<svg viewBox="0 0 24 24"><path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3A4.5 4.5 0 0 0 14 7.97v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z"/></svg>';
function muteBtn(v) {
  const b = el('button', 'mute-btn', ICON_MUTED);
  b.setAttribute('aria-label', 'Sound on');
  b.addEventListener('click', () => {
    if (v.muted) ovEl.querySelectorAll('video').forEach(o => { if (o !== v) o.muted = true; }); // immer nur ein Ton
    v.muted = !v.muted;
  });
  v.addEventListener('volumechange', () => { b.innerHTML = v.muted ? ICON_MUTED : ICON_SOUND; b.setAttribute('aria-label', v.muted ? 'Sound on' : 'Sound off'); });
  return b;
}

const AVAILABLE = '<p class="ov-desc tight">Art Direction, Social Content &amp; Print</p><p class="ov-desc soft">For venues, culture and brands — ongoing or per project</p>';
function finaleEl(proj) {
  const next = PROJECTS[(PROJECTS.indexOf(proj) + 1) % N];
  const f = el('section', 'ov-finale', '<span class="ov-lbl">Next Project</span>'
    + '<a href="/' + next.slug + '/" class="ov-next">' + esc(name1(next)) + ' &rarr;</a>'
    + '<div class="ov-cta"><div><span class="ov-lbl">Available For</span>' + AVAILABLE + '</div>'
    + '<div><span class="ov-lbl">Contact</span><a class="ov-mail" href="mailto:elhamli@outlook.de">elhamli@outlook.de</a></div></div>');
  f.querySelector('.ov-next').addEventListener('click', e => { e.preventDefault(); showProject(next); });
  return f;
}

/* ── Info ─────────────────────────────────────────────────────── */
const entry = (what, where) => '<p class="ov-desc tight">' + what + '</p><p class="ov-desc soft">' + where + '</p>';
const block = (label, html) => '<section class="info-block"><span class="ov-lbl">' + label + '</span>' + html + '</section>';
function openInfo() {
  fill('info', 'Info', () => {
    ovEl.appendChild(el('div', 'ov-info-layout', '<div class="ov-info-left">'
      + '<p class="ov-desc info-lead">I am a communication designer and art director in Berlin, working on new forms of spatial and media design. I develop visual concepts and interactive experiences that combine design and technology, driven by an interest in future topics, digital processes and immersive narratives.</p>'
      + block('Experience', entry('Art Director', 'DANGEROUS — 2026–') + entry('Graphic &amp; Content Creation', 'Scholz &amp; Friends — 2022–2025') + entry('Content Creation', 'Freelancer — 2023–2025'))
      + block('Awards', entry('<a class="info-link" href="/graphic/">BIAH International Poster Competition</a>', 'Selected &amp; Exhibited — 2026') + entry('Anfachen Award', '2025') + entry('DSW Competition', '2022'))
      + block('Available For', AVAILABLE)
      + block('Contact', '<a class="ov-mail" href="mailto:elhamli@outlook.de">elhamli@outlook.de</a>')
      + '</div><div class="ov-info-right"><canvas id="portrait-canvas" role="img" aria-label="Portrait of Oussama El Hamli"></canvas></div>'));
  });
  loadScript('assets/js/three.min.js').then(() => loadScript('assets/js/portrait.js')).then(() => {
    const cv = $('portrait-canvas');
    if (cv && !cleanup) cleanup = initPortraitEffect(cv);
  });
}

/* ── Impressum & Datenschutz ──────────────────────────────────── */
const IMPRINT = [
  ['Provider (according to § 5 DDG)', '<span class="ink">Oussama El Hamli<br>Friesickestraße 24<br>13086 Berlin, Germany<br><a href="mailto:elhamli@outlook.de">elhamli@outlook.de</a><br>Freelance Communication Designer</span>'],
  ['Liability for Content and Links', 'Contents of these pages are created with great care, but no guarantee for accuracy or completeness is given. As a service provider, I am responsible for my own content under general laws. I am not liable for external links; the respective providers are solely responsible for their content. Unlawful links will be removed immediately upon knowledge.'],
  ['Copyright', 'All works, designs, and content on this site are protected by German copyright law. Any duplication, processing, distribution, or commercial use beyond private purposes requires my prior written consent.'],
  ['Privacy Policy (GDPR)', 'The use of this website is generally possible without providing personal data. The hosting server automatically collects and stores standard log files (e.g., browser type, operating system, IP address, time of request) to ensure a technically error-free presentation and optimization based on legitimate interest (Art. 6 (1) f GDPR). These data are not merged with other sources.'],
  ['Contacting Me', 'If you contact me via email, your provided details will be stored for processing the request and possible follow-up questions. This data will not be shared without your explicit consent.'],
  ['External Services and Fonts', 'This website does not load any external services, trackers or cookies. All fonts and scripts are hosted on this server; no data is transmitted to third parties such as Google.'],
  ['Your Rights', 'You have the right to request free information about the origin, recipient, and purpose of your stored personal data at any time. You also have the right to request the correction, blocking, or deletion of this data.'],
  ['Advertising Ban', 'The use of published contact details for sending unsolicited advertising and information materials is strictly prohibited.']
];
function openImprint() {
  fill('imprint', 'Imprint', () => ovEl.appendChild(el('div', 'ov-content imprint', '<p class="imprint-t">Imprint &amp; Privacy Policy</p>'
    + IMPRINT.map(x => '<h3 class="ov-col-label">' + x[0] + '</h3><p class="ov-desc">' + x[1] + '</p>').join(''))));
}

/* ── Uhr ──────────────────────────────────────────────────────── */
const tick = () => { clock.textContent = new Date().toLocaleTimeString('de-DE', { timeZone: 'Europe/Berlin' }); };
tick(); setInterval(tick, 1000);

/* ── Start ────────────────────────────────────────────────────── */
let lastW = innerWidth, lastH = innerHeight;
addEventListener('resize', () => {
  if (innerWidth === lastW && Math.abs(innerHeight - lastH) < 120) return; // Handy: Adressleiste klappt ein/aus
  lastW = innerWidth; lastH = innerHeight; layout(); if (isOpen) runScroll();
});
document.addEventListener('DOMContentLoaded', () => { // läuft, sobald auch cases.js geladen ist
  build();
  const slug = slugNow();
  if (slug && !(history.state && history.state.ov)) history.replaceState(null, '', '/'); // damit „Zurück“ zum Ring führt
  if (!slug || !openSlug(slug)) startIntro(runIntro);
});
