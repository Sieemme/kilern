'use strict';
/* KILern – Lern-App Künstliche Intelligenz & Maschinelles Lernen (Begriffe · ML · Phasen · Klassifikation · Fehlermatrix)
   Wiederholung nach dem Leitner-Prinzip: richtige Antworten wandern eine Box weiter (längere Pause),
   falsche zurück auf Box 0 und kommen in derselben Runde noch einmal dran.
   Schwerpunkt: Definitionen im Wortlaut („✍️ Wortlaut“), Fachbegriffe und Abkürzungen („🔤 Fachbegriff“), Abdecken im Spickzettel.
   Rechnen (Formeln auswendig, Häufigkeitsbaum, Fehlermatrix, Kennwerte) steckt im eigenen Reiter → rechnen.js. */

const $ = (s, el = document) => el.querySelector(s);
const DAY = 864e5;
const STORE = 'kilern.v1';
const IV = [0, 1, 2, 4, 8, 16, 35];             // Tage bis zur nächsten Wiederholung je Box
const SIZES = { 5: 8, 10: 15, 15: 22 };          // Minuten → Karten
const DAILY_GOAL = 15;
const TYPE_LABEL = { flash: 'Karteikarte', mc: 'Auswahl', tf: 'Richtig / Falsch', cloze: 'Lückentext', match: 'Zuordnen', cat: 'Einordnen', multi: 'Mehrfachauswahl', say: '✍️ Wortlaut', type: '🔤 Fachbegriff' };
const PRIO = c => (c.z ? 1 : 0);                 // Ergänzungen zuletzt
const CARD = Object.fromEntries(CARDS.map(c => [c.id, c]));
const TOPIC = Object.fromEntries(TOPICS.map(t => [t.id, t]));
const APP_VERSION = '1.0 · Stand 07.12.2026';

// ───────────── Speicher ─────────────
const defaults = () => ({
  cards: {}, xp: 0, streak: { n: 0, last: null, best: 0 }, days: {}, best: { blitz: 0, exam: null }, kw: { n: 0, best: 0 }, badges: {},
  faden: {}, memo: { n: 0, best: 0 }, hidden: {}, saved: {},
  fm: {}, auf: { n: 0, perfect: 0, pts: 0, max: 0 }, sprint: { n: 0, ok: 0, best: 0 }, puz: { n: 0, best: null }, kis: { n: 0, best: 0 }, fix: {},
  settings: { theme: 'auto', vibrate: true, mins: 5, extra: false, cover: false },
});
let S = load();
function load() {
  try {
    const r = JSON.parse(localStorage.getItem(STORE));
    if (r) {
      const d = defaults();
      return { ...d, ...r, streak: { ...d.streak, ...(r.streak || {}) }, settings: { ...d.settings, ...(r.settings || {}) }, best: { ...d.best, ...(r.best || {}) }, fm: { ...(r.fm || {}) }, auf: { ...d.auf, ...(r.auf || {}) }, sprint: { ...d.sprint, ...(r.sprint || {}) }, puz: { ...d.puz, ...(r.puz || {}) }, kis: { ...d.kis, ...(r.kis || {}) }, fix: { ...(r.fix || {}) }, kw: { ...d.kw, ...(r.kw || {}) }, faden: { ...(r.faden || {}) }, hidden: { ...(r.hidden || {}) }, saved: { ...(r.saved || {}) }, memo: { ...d.memo, ...(r.memo || {}) }, badges: { ...(r.badges || {}) } };
    }
  } catch (e) { /* privat/gesperrt */ }
  return defaults();
}
function save() { try { localStorage.setItem(STORE, JSON.stringify(S)); } catch (e) { /* ignorieren */ } }

// ───────────── Hilfen ─────────────
const dayKey = (t = Date.now()) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const startOfDay = (t = Date.now()) => { const d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); };
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = a => a[Math.floor(Math.random() * a.length)];
const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
// [[Fachbegriff|Alternative]] → markiert anzeigen / als Klartext
const plain = s => String(s == null ? '' : s).replace(/\[\[(.+?)\]\]/g, (_, t) => t.split('|')[0]);
const fmt = s => String(s == null ? '' : s).replace(/\[\[(.+?)\]\]/g, (_, t) => `<mark class="kw">${t.split('|')[0]}</mark>`);
const strip = h => plain(h).replace(/<br\s*\/?>/g, ' · ').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
const escH = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// Eingaben vergleichen (Groß/klein, Umlaute, Bindestriche egal; kleine Tippfehler werden toleriert)
const nrm = s => plain(s).replace(/<[^>]+>/g, ' ').toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss');
const n0 = s => nrm(s).replace(/[^a-z0-9]/g, '');
const tok = s => nrm(s).split(/[^a-z0-9]+/).filter(t => t.length >= 2 || /\d/.test(t));
function lev(a, b) {
  if (a === b) return 0;
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = cur;
  }
  return prev[b.length];
}
const near = (t, k) => t === k || (k.length >= 5 && Math.abs(t.length - k.length) <= 2 && lev(t, k) <= (k.length >= 10 ? 2 : 1));
function matchTerm(input, alts) {
  const v = n0(input); if (!v) return { ok: false };
  for (let k = 0; k < alts.length; k++) if (v === n0(alts[k])) return { ok: true, k, typo: false };
  for (let k = 0; k < alts.length; k++) { const a = n0(alts[k]); if (a.length >= 5 && lev(v, a) <= (a.length >= 12 ? 2 : 1)) return { ok: true, k, typo: true }; }
  for (let k = 0; k < alts.length; k++) { const a = n0(alts[k]); if (a.length >= 6 && v.includes(a) && v.length <= a.length + 16) return { ok: true, k, typo: false }; }
  return { ok: false };
}
// Wortlaut prüfen: welche [[Schlüsselwörter]] stecken im eigenen Text?
function kwCheck(answer, typed) {
  const tt = tok(typed), joined = tt.join('');
  const kws = [...String(answer).matchAll(/\[\[(.+?)\]\]/g)].map(m => m[1].split('|'));
  const hit = kws.map(alts => alts.some(alt => { const ks = tok(alt); return ks.length > 0 && ks.every(k => joined.includes(k) || tt.some(t => near(t, k))); }));
  return { kws, hit, n: hit.filter(Boolean).length };
}
const markAns = (a, hit) => { let k = 0; return String(a).replace(/\[\[(.+?)\]\]/g, (_, t) => { const h = hit ? hit[k++] : null; return `<mark class="kw${h === true ? ' hit' : h === false ? ' miss' : ''}">${t.split('|')[0]}</mark>`; }); };

const ICONS = {
  home: '<path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  book: '<path d="M4 5a2 2 0 0 1 2-2h5v17H6a2 2 0 0 0-2 2z"/><path d="M20 5a2 2 0 0 0-2-2h-5v17h5a2 2 0 0 1 2 2z"/>',
  flame: '<path d="M12 22c4 0 7-2.8 7-7 0-4.5-3.5-6.5-4.5-11-2 1.6-3.3 3.8-3.5 6-1-.8-1.8-2-2-3.6C6.4 8.6 5 11.5 5 15c0 4.2 3 7 7 7z"/>',
  bolt: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
  exam: '<rect x="5" y="4" width="14" height="18" rx="2"/><path d="M9 2h6v4H9zM9 13l2 2 4-4"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  back: '<path d="M15 5l-7 7 7 7"/>',
  play: '<path d="M7 4l13 8-13 8z"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
};
const ico = n => `<svg class="ico" viewBox="0 0 24 24">${ICONS[n]}</svg>`;
const artOf = a => !a ? '' : Array.isArray(a) ? Art.svg(a[0], a[1]) : Art.svg(a);
const artBox = a => a ? `<div class="artbox">${artOf(a)}</div>` : '';
const vib = p => { if (S.settings.vibrate && navigator.vibrate && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) try { navigator.vibrate(p); } catch (e) { /* egal */ } };
function toast(msg, ms = 2200, onClick) {
  const t = $('#toast'); t.innerHTML = msg; t.classList.add('show'); t.onclick = onClick || null;
  clearTimeout(toast.h); toast.h = setTimeout(() => t.classList.remove('show'), ms);
}

// ───────────── Kartenstatus / Leitner ─────────────
const st = id => S.cards[id] || { b: 0, d: 0, n: 0, ok: 0, bad: 0 };
const shown = c => !S.hidden[c.id] && (S.settings.extra || !c.z);   // ausgeblendete Karten und (optional) Ergänzungen weglassen
const eligible = () => CARDS.filter(shown);
function toggleSave(id) { if (S.saved[id]) delete S.saved[id]; else S.saved[id] = Date.now(); save(); }
function hideCard(id) { S.hidden[id] = Date.now(); save(); }
const savedCards = () => CARDS.filter(c => S.saved[c.id] && shown(c)).sort((a, b) => S.saved[b.id] - S.saved[a.id]);
const hiddenCards = () => CARDS.filter(c => S.hidden[c.id]).sort((a, b) => S.hidden[b.id] - S.hidden[a.id]);
const isDue = (id, now = Date.now()) => { const s = st(id); return s.n > 0 && s.d <= now; };
const level = id => { const s = st(id); return s.n === 0 ? -1 : s.b <= 0 ? 0 : s.b <= 2 ? 1 : s.b <= 4 ? 2 : 3; };

function rate(id, q) { // q: 0 falsch · 1 schwer · 2 gewusst
  const s = { ...st(id) }, now = Date.now();
  s.n++; s.l = now;
  if (q === 0) { s.b = 0; s.bad++; s.d = now; }
  else if (q === 1) { s.ok++; s.b = Math.max(1, Math.min(s.b, 2)); s.d = startOfDay(now) + DAY; }
  else { s.ok++; s.b = Math.min(6, s.b + 1); s.d = startOfDay(now) + IV[s.b] * DAY; }
  S.cards[id] = s;
  logAnswer(q > 0);
}
function logAnswer(ok) {
  const k = dayKey();
  const d = S.days[k] || (S.days[k] = { n: 0, ok: 0 });
  d.n++; if (ok) d.ok++;
  if (S.streak.last !== k) {
    const y = dayKey(Date.now() - DAY);
    S.streak.n = S.streak.last === y ? S.streak.n + 1 : 1;
    S.streak.last = k;
    S.streak.best = Math.max(S.streak.best || 0, S.streak.n);
  }
  save();
}
function addXP(n) { S.xp += n; save(); }
const lvlOf = xp => { let l = 1, need = 100, rest = xp; while (rest >= need) { rest -= need; l++; need = Math.round(need * 1.25); } return { l, rest, need }; };
function streakAlive() { return S.streak.last === dayKey() || S.streak.last === dayKey(Date.now() - DAY) ? S.streak.n : 0; }
const totals = () => Object.values(S.days).reduce((a, d) => ({ n: a.n + d.n, ok: a.ok + d.ok }), { n: 0, ok: 0 });

function topicStats(cards) {
  const c = [0, 0, 0, 0, 0]; let due = 0; const now = Date.now();
  cards.forEach(x => { c[level(x.id) + 1]++; if (isDue(x.id, now)) due++; });
  return { neu: c[0], l0: c[1], l1: c[2], l2: c[3], l3: c[4], total: cards.length, due, mastery: cards.length ? Math.round(((c[2] * .35 + c[3] * .7 + c[4]) / cards.length) * 100) : 0 };
}
const mbar = s => { const w = n => (s.total ? n / s.total * 100 : 0).toFixed(1) + '%'; return `<div class="mbar"><i class="l1" style="width:${w(s.l0 + s.l1)}"></i><i class="l2" style="width:${w(s.l2)}"></i><i class="l3" style="width:${w(s.l3)}"></i></div>`; };
const legend = `<div class="legend"><span><i style="background:var(--b0)"></i>neu</span><span><i style="background:var(--b1)"></i>am Lernen</span><span><i style="background:var(--b2)"></i>sitzt</span><span><i style="background:var(--b3)"></i>gemeistert</span></div>`;
const ring = (pct, label, size = 96) => {
  const r = 42, c = 2 * Math.PI * r;
  return `<div class="ring" style="width:${size}px;height:${size}px"><svg viewBox="0 0 100 100"><circle class="bgc" cx="50" cy="50" r="${r}" fill="none" stroke-width="10"/><circle class="fgc" cx="50" cy="50" r="${r}" fill="none" stroke-width="10" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - pct / 100)}"/></svg><div class="val"><div>${pct}%<small>${label}</small></div></div></div>`;
};

// ───────────── Abzeichen ─────────────
const BADGES = [
  { id: 'start', e: '🌱', n: 'Erste Schritte', d: '10 Antworten', t: () => totals().n >= 10 },
  { id: 'fleiss', e: '📚', n: 'Fleißig', d: '250 Antworten', t: () => totals().n >= 250 },
  { id: 'serie3', e: '🔥', n: 'Dranbleiber:in', d: '3 Tage in Folge', t: () => (S.streak.best || 0) >= 3 },
  { id: 'serie7', e: '☄️', n: 'Wochenserie', d: '7 Tage in Folge', t: () => (S.streak.best || 0) >= 7 },
  { id: 'faden', e: '🗺️', n: 'Durchblicker:in', d: 'alle Stationen des roten Fadens', t: () => FADEN.every(s => S.faden[s.id]) },
  { id: 'wort', e: '✍️', n: 'Wortgetreu', d: 'jede Wortlaut-Karte 1× gekonnt', t: () => CARDS.filter(c => c.t === 'say' && shown(c)).every(c => st(c.id).ok > 0) },
  { id: 'fach', e: '🔤', n: 'Fachbegriff-Profi', d: 'alle Fachbegriff-Karten sitzen', t: () => { const s = topicStats(CARDS.filter(c => c.t === 'type' && shown(c))); return s.total > 0 && s.l2 + s.l3 >= s.total; } },
  { id: 'formel', e: '📐', n: 'Formel-Fuchs', d: 'alle 5 Formeln sitzen (3 ★)', t: () => fmSitzt() >= 5 },
  { id: 'formel5', e: '🧠', n: 'Formel-Meister:in', d: 'alle 5 Formeln mit 5 ★', t: () => CORE.every(id => fmSt(id).b >= 5) },
  { id: 'puzzle', e: '🧩', n: 'Matrix-Baumeister:in', d: 'Matrix-Puzzle fehlerfrei', t: () => S.puz.best === 0 },
  { id: 'aufgabe', e: '🧮', n: 'Rechenkünstler:in', d: '5 Rechenaufgaben gerechnet', t: () => S.auf.n >= 5 },
  { id: 'perfekt', e: '🎯', n: 'Volltreffer', d: 'Rechenaufgabe fehlerfrei ohne 💡', t: () => S.auf.perfect >= 1 },
  { id: 'unterricht', e: '🏫', n: 'Nachgerechnet', d: 'Südkreuz, Corona und Prüfung gerechnet', t: () => ['suedkreuz', 'corona', 'pruefung'].every(k => S.fix[k] != null) },
  { id: 'sprint', e: '⚡', n: 'Sprinter:in', d: 'Kennwert-Sprint 10 von 10', t: () => S.sprint.best >= 10 },
  { id: 'kispiel', e: '📧', n: 'Bester Spamfilter', d: '„Sei die KI“ mit mind. 90 % ACC', t: () => S.kis.best >= 90 },
  { id: 'memo', e: '🃏', n: 'Begriffe-Ass', d: 'Memory in höchstens 9 Zügen', t: () => S.memo.best > 0 && S.memo.best <= 9 },
  { id: 'alle', e: '🧭', n: 'Entdecker:in', d: `alle ${TOPICS.length} Themen geübt`, t: () => TOPICS.every(tp => CARDS.some(c => c.topic === tp.id && st(c.id).n > 0)) },
  { id: 'wissen', e: '🧠', n: 'Wissensriese', d: 'die Hälfte aller Karten sitzt', t: () => { const s = topicStats(eligible()); return s.l2 + s.l3 >= s.total / 2; } },
  { id: 'kw1', e: '🧩', n: 'Rätselfan', d: '1 Kreuzworträtsel gelöst', t: () => S.kw.n >= 1 },
  { id: 'kw5', e: '👑', n: 'Rätselprofi', d: '5 Kreuzworträtsel gelöst', t: () => S.kw.n >= 5 },
  { id: 'blitz', e: '⚡', n: 'Blitzmerker:in', d: '25 Punkte in der Blitzrunde', t: () => S.best.blitz >= 25 },
  { id: 'exam2', e: '📝', n: 'Prüfungsreif', d: 'Prüfung mit mind. 81 %', t: () => (S.best.exam || 0) >= 81 },
  { id: 'exam1', e: '🏆', n: 'Bestnote', d: 'Prüfung mit mind. 92 %', t: () => (S.best.exam || 0) >= 92 },
  { id: 'lvl5', e: '🌟', n: 'Level 5', d: 'Level 5 erreicht', t: () => lvlOf(S.xp).l >= 5 },
];
function checkBadges() {
  const fresh = BADGES.filter(b => !S.badges[b.id] && b.t());
  if (!fresh.length) return;
  fresh.forEach(b => { S.badges[b.id] = Date.now(); });
  save();
  setTimeout(() => toast(`🏅 Neues Abzeichen: ${fresh[0].e} <b>${fresh[0].n}</b>${fresh.length > 1 ? ` (+${fresh.length - 1})` : ''}`, 3600, () => go('#/me')), 700);
}

// ───────────── Session-Aufbau ─────────────
function buildQueue(n, pool) {
  const now = Date.now();
  const due = pool.filter(c => isDue(c.id, now)).sort((a, b) => st(a.id).b - st(b.id).b || st(a.id).d - st(b.id).d);
  const fresh = shuffle(pool.filter(c => st(c.id).n === 0)).sort((a, b) => PRIO(a) - PRIO(b));
  let q = due.slice(0, n);
  if (q.length < n) q = q.concat(fresh.slice(0, n - q.length));
  if (q.length < n) { // alles gelernt → vorgezogene Wiederholung der wackeligsten Karten
    const rest = pool.filter(c => !q.includes(c)).sort((a, b) => st(a.id).b - st(b.id).b || st(a.id).d - st(b.id).d);
    q = q.concat(rest.slice(0, n - q.length));
  }
  return shuffle(q).map(c => c.id);
}

let sess = null;
function startLearn({ n, topic, ids, title, all, pool: given } = {}) {
  const pool = (given || (topic ? CARDS.filter(c => c.topic === topic) : CARDS)).filter(shown);
  const queue = ids ? shuffle(ids.filter(id => !S.hidden[id])) : all ? shuffle(pool.map(c => c.id)) : buildQueue(n || SIZES[S.settings.mins] || 8, pool);
  if (!queue.length) { toast('Keine Karten gefunden'); return; }
  sess = { kind: 'learn', title: title || (topic ? TOPIC[topic].name : 'Schnelle Runde'), queue, i: 0, total: queue.length, res: [], again: new Set(), xp: 0, start: Date.now() };
  go('#/learn');
}
function startExam({ topics, title } = {}) {
  const byTopic = {};
  CARDS.filter(c => !S.hidden[c.id] && !c.z && !['flash', 'say'].includes(c.t) && (!topics || topics.includes(c.topic))).forEach(c => (byTopic[c.topic] = byTopic[c.topic] || []).push(c.id));
  const lists = Object.values(byTopic).map(l => shuffle(l)), queue = [];
  while (queue.length < 20 && lists.some(l => l.length)) shuffle(lists).forEach(l => { if (l.length && queue.length < 20) queue.push(l.pop()); });
  sess = { kind: 'exam', ka: !!topics, title: title || 'Prüfungssimulation', queue: shuffle(queue), i: 0, total: queue.length, res: [], again: new Set(), xp: 0, start: Date.now() };
  go('#/learn');
}

// ───────────── Router ─────────────
const view = () => $('#view');
function go(h) { if (location.hash === h) route(); else location.hash = h; }
function route() {
  const [name, arg] = location.hash.replace(/^#\/?/, '').split('/');
  const focus = ['learn', 'blitz'].includes(name) || (['kreuz', 'memory', 'formel', 'puzzle', 'aufgabe', 'sprint', 'kispiel'].includes(name) && arg === 'run') || (name === 'faden' && !!arg);
  $('#app').classList.toggle('focus', focus);
  const tab = { topic: 'topics', cards: 'topics', note: 'notes', kreuz: 'spiele', blitz: 'spiele', memory: 'spiele', formel: 'rechnen', puzzle: 'rechnen', aufgabe: 'rechnen', sprint: 'rechnen', kispiel: 'rechnen', faden: 'home', learn: 'home', merk: 'home', hidden: 'me' }[name] || name || 'home';
  document.querySelectorAll('.tabbar a').forEach(a => a.classList.toggle('on', a.dataset.tab === tab));
  clearInterval(blitz.timer);
  if (ks) clearInterval(ks.timer);
  const r = { '': home, home, topics, topic, cards: cardList, notes, note, me, learn: learnView, blitz: blitzView, spiele, kreuz: kwView, faden: fadenView, memory: memView, merk, hidden: hiddenView, rechnen: rechnenView, formel: formelView, puzzle: puzzleView, aufgabe: aufgabeView, sprint: sprintView, kispiel: kispielView }[name || ''] || home;
  r(arg);
  if (!focus) window.scrollTo(0, 0);
}
window.addEventListener('hashchange', route);

// ───────────── Start ─────────────
function home() {
  const pool = eligible(), ts = topicStats(pool), today = S.days[dayKey()] || { n: 0, ok: 0 };
  const h = new Date().getHours(), hi = h < 11 ? 'Guten Morgen' : h < 18 ? 'Hallo' : 'Guten Abend';
  const streak = streakAlive(), n = SIZES[S.settings.mins];
  const weak = pool.filter(c => st(c.id).bad > 0 && st(c.id).b < 3).sort((a, b) => st(b.id).bad - st(a.id).bad).slice(0, 8);
  const got = BADGES.filter(b => S.badges[b.id]);
  let tipI = Math.floor(startOfDay() / DAY) % TIPS.length;
  view().innerHTML = `
  <div class="top"></div>
  <section class="hero">
    <div class="row" style="align-items:flex-start;position:relative;z-index:1">
      <div class="grow"><div class="hello">${hi}! 👋</div><h1>Mein <span>KI-Heft</span></h1><div class="muted" style="font-size:.85rem;margin-top:2px">Künstliche Intelligenz · Maschinelles Lernen · Fehlermatrix</div></div>
      <div class="streak ${streak ? '' : 'off'}">${ico('flame')}${streak}</div>
    </div>
    <div class="ringrow">${ring(ts.mastery, 'Wissen')}
      <div class="kpis"><div class="kpi"><b>${ts.due}</b><span>fällig</span></div><div class="kpi"><b>${ts.neu}</b><span>neu</span></div><div class="kpi"><b>${ts.l3}</b><span>gemeistert</span></div></div>
    </div>
    <button class="btn primary big block" id="quick">${ico('play')} ${ts.due ? `${Math.min(ts.due, n)} fällige Karten lernen` : ts.neu ? 'Schnelle Runde starten' : 'Freie Wiederholung'}</button>
    <div class="seg" id="mins">${[5, 10, 15].map(m => `<button data-m="${m}" class="${S.settings.mins === m ? 'on' : ''}">${m} Min · ${SIZES[m]}</button>`).join('')}</div>
  </section>
  ${fadenCta()}
  ${rechCta()}
  ${prioCards()}
  ${merkCta()}

  <div class="card dyk"><div class="ic">💡</div><div class="grow"><div class="lbl">Wusstest du?</div><p id="tip">${fmt(TIPS[tipI])}</p></div><button class="iconbtn" id="tipn" aria-label="nächster Tipp" style="width:34px;height:34px">›</button></div>

  <div class="sec-title">Üben, spielen, prüfen</div>
  <div class="tiles">
    <button class="tile" data-go="formel"><div class="ti c3"><span class="emo">🧠</span></div><b>Formeln auswendig</b><span>TPR, TNR, PPV, NPV, ACC · ${fmSitzt()}/5 sitzen</span></button>
    <button class="tile" data-go="#/aufgabe"><div class="ti c4"><span class="emo">🧮</span></div><b>Rechenaufgabe</b><span>Baum → Matrix → Kennwerte${S.auf.n ? ` · ${S.auf.n} gerechnet` : ''}</span></button>
    <button class="tile" data-go="exam"><div class="ti c1">${ico('exam')}</div><b>Prüfung simulieren</b><span>20 Fragen, Note am Ende${S.best.exam != null ? ` · Bestwert ${S.best.exam}%` : ''}</span></button>
    <button class="tile" data-go="#/kispiel"><div class="ti c5"><span class="emo">📧</span></div><b>Sei die KI</b><span>Du bist der Spamfilter – und rechnest deine eigene Fehlermatrix</span></button>
    <button class="tile" data-go="#/memory"><div class="ti c6"><span class="emo">🃏</span></div><b>Begriffe-Memory</b><span>TPR, PPV, KNN … finde die Paare${S.memo.n ? ` · Bestwert ${S.memo.best} Züge` : ''}</span></button>
    <button class="tile" data-go="#/kreuz"><div class="ti c2"><span class="emo">🧩</span></div><b>Kreuzworträtsel</b><span>Fachbegriffe richtig schreiben${S.kw.n ? ` · ${S.kw.n} gelöst` : ''}</span></button>
  </div>

  <div class="sec-title">Heute</div>
  <div class="card goal"><div class="grow"><div class="row" style="justify-content:space-between;margin-bottom:8px"><b>Tagesziel</b><span class="muted">${Math.min(today.n, DAILY_GOAL)} / ${DAILY_GOAL} Antworten</span></div>
    <div class="bar"><i style="width:${Math.min(100, today.n / DAILY_GOAL * 100)}%"></i></div></div>
    <div style="font-size:1.8rem">${today.n >= DAILY_GOAL ? '🏆' : '🎯'}</div></div>
  ${weak.length ? `<button class="card row" id="weak" style="width:100%;margin-top:12px;text-align:left"><div style="width:40px;height:40px;border-radius:12px;display:grid;place-items:center;background:var(--bad-bg);color:var(--bad);flex:none">${ico('target')}</div><div class="grow"><b>Schwachstellen üben</b><div class="muted" style="font-size:.82rem">${weak.length} Karten, die dir schwerfallen</div></div></button>` : ''}
  <button class="card row" id="bdg" style="width:100%;margin-top:12px;text-align:left"><div style="font-size:1.7rem;flex:none">🏅</div><div class="grow"><b>Abzeichen ${got.length} / ${BADGES.length}</b><div class="bstrip">${got.length ? got.slice(-8).map(b => b.e).join('') : '<span class="muted" style="font-size:.82rem">Noch keins – leg los!</span>'}</div></div></button>
  <p class="muted" style="text-align:center;font-size:.78rem;margin-top:26px">${pool.length} Karten · ${TOPICS.length} Themen · 5 Formeln · Fortschritt wird nur auf diesem Gerät gespeichert</p>`;

  $('#quick').onclick = () => startLearn({});
  $('#mins').onclick = e => { const m = +e.target.dataset.m; if (m) { S.settings.mins = m; save(); home(); } };
  $('#tipn').onclick = () => { tipI = (tipI + 1) % TIPS.length; $('#tip').innerHTML = fmt(TIPS[tipI]); };
  view().querySelectorAll('[data-go]').forEach(b => b.onclick = () => b.dataset.go === 'exam' ? startExam() : b.dataset.go === 'formel' ? ftStart() : go(b.dataset.go));
  const w = $('#weak'); if (w) w.onclick = () => startLearn({ ids: weak.map(c => c.id), title: 'Schwachstellen' });
  $('#bdg').onclick = () => go('#/me');
  $('#fcta').onclick = () => go('#/faden');
  $('#rcta').onclick = () => go('#/rechnen');
  view().querySelectorAll('[data-prio]').forEach(b => b.onclick = () => { const p = b.dataset.prio; startLearn({ pool: CARDS.filter(c => c.t === p), title: p === 'say' ? 'Definitionen im Wortlaut' : 'Fachbegriffe & Abkürzungen', n: 10 }); });
  checkBadges();
}

// ───────────── Themen ─────────────
function topics() {
  view().innerHTML = `<div class="top"><h2>Themen</h2></div>${legend}<div class="tlist" style="margin-top:12px">${TOPICS.map((t, i) => {
    const s = topicStats(CARDS.filter(c => c.topic === t.id && shown(c)));
    return `<button class="titem" data-t="${t.id}"><div class="thumb">${Art.svg(t.art)}</div><div class="grow"><b>${i + 1}. ${t.name}${s.due ? `<span class="badge due">${s.due} fällig</span>` : ''}</b><div class="meta">${t.desc}</div>${mbar(s)}</div></button>`;
  }).join('')}</div>`;
  view().querySelectorAll('[data-t]').forEach(b => b.onclick = () => go('#/topic/' + b.dataset.t));
}
function topic(id) {
  const t = TOPIC[id]; if (!t) return go('#/topics');
  const cards = CARDS.filter(c => c.topic === id && shown(c)), s = topicStats(cards), nh = CARDS.filter(c => c.topic === id && S.hidden[c.id]).length;
  const calc = { klass: '🧮 Häufigkeitsbaum &amp; Fehlermatrix rechnen', matrix: '🧩 Matrix-Puzzle: Fehlermatrix aus dem Kopf', kenn: '🧠 Formeln auswendig lernen', bsp: '🧮 Die Beispiele selbst nachrechnen' }[id];
  view().innerHTML = `<div class="top"><button class="iconbtn" onclick="history.back()">${ico('back')}</button><h2>${t.name}</h2></div>
  <div class="card topic-hero"><div class="artbox">${Art.svg(t.art)}</div><p>${t.desc}</p>
    <div class="ringrow" style="justify-content:center;margin:14px 0 6px">${ring(s.mastery, 'Wissen', 86)}<div class="kpis" style="max-width:240px"><div class="kpi"><b>${s.total}</b><span>Karten</span></div><div class="kpi"><b>${s.due}</b><span>fällig</span></div><div class="kpi"><b>${s.neu}</b><span>neu</span></div></div></div>
    ${mbar(s)}<div style="margin-top:8px">${legend}</div></div>
  <div class="stack" style="margin-top:14px">
    <button class="btn primary big block" id="tl">${ico('play')} ${s.due || s.neu ? 'Thema lernen' : 'Thema wiederholen'}</button>
    <div class="btngrid"><button class="btn" id="ta">Alle ${s.total} üben</button><button class="btn" id="tn">${ico('book')} Spickzettel</button></div>
    ${calc ? `<button class="btn block" id="trx">${calc}</button>` : ''}
    <button class="btn ghost block" id="tc">Alle Karten ansehen${nh ? ` · 🚫 ${nh} ausgeblendet` : ''}</button>
  </div>`;
  $('#tl').onclick = () => startLearn({ topic: id, n: 12 });
  $('#ta').onclick = () => startLearn({ topic: id, all: true });
  $('#tn').onclick = () => go('#/note/' + TOPIC_NOTE[id]);
  $('#tc').onclick = () => go('#/cards/' + id);
  const trx = $('#trx'); if (trx) trx.onclick = () => id === 'kenn' ? ftStart() : go({ matrix: '#/puzzle', bsp: '#/rechnen' }[id] || '#/aufgabe');
}
function answerText(c) {
  if (c.t === 'flash' || c.t === 'say') return fmt(c.a);
  if (c.t === 'type') return c.ans.map(g => `<b>${g[0]}</b>`).join(' · ');
  if (c.t === 'tf') return `<b>${c.c ? 'Richtig' : 'Falsch'}</b>${c.x ? ' – ' + fmt(c.x) : ''}`;
  if (c.t === 'match') return c.pairs.map(p => `<b>${p[0]}</b> → ${p[1]}`).join('<br>');
  if (c.t === 'multi') return c.items.filter(it => it[1]).map(it => `✓ ${it[0]}`).join('<br>');
  if (c.t === 'cat') return c.cats.map((k, j) => `<b>${k}:</b> ${c.items.filter(it => it[1] === j).map(it => it[0]).join(', ')}`).join('<br>');
  return `<b>${c.o[c.c]}</b>${c.x ? '<br>' + fmt(c.x) : ''}`;
}
// Eine Karte in Listen: Frage, Antwort und die Knöpfe Merken / Ausblenden
function cardItem(c) {
  const cols = ['var(--b0)', 'var(--b0)', 'var(--b1)', 'var(--b2)', 'var(--b3)'], hid = !!S.hidden[c.id], sv = !!S.saved[c.id];
  return `<div class="ci${hid ? ' off' : ''}" data-ci="${c.id}"><div class="cq"><span class="boxdot" style="background:${cols[level(c.id) + 1]}"></span>${c.t === 'say' ? '<span class="chip-s">✍️</span>' : c.t === 'type' ? '<span class="chip-s">🔤</span>' : ''}${c.z ? '<span class="chip-s z">Ergänzung</span>' : ''}${c.t === 'cloze' ? c.q.replace('___', '<span class="blank">…</span>') : fmt(c.q)}</div><div class="ca">${answerText(c)}</div>
    <div class="ctools"><button class="ctool${sv ? ' on' : ''}" data-save="${c.id}">🔖 ${sv ? 'Gemerkt' : 'Merken'}</button><button class="ctool hid${hid ? ' on' : ''}" data-hide="${c.id}">${hid ? '↩️ Wieder einblenden' : '🚫 Nicht mehr zeigen'}</button></div></div>`;
}
function bindCardTools(rerender) {
  view().querySelectorAll('[data-save]').forEach(b => b.onclick = () => { toggleSave(b.dataset.save); vib(6); rerender(); });
  view().querySelectorAll('[data-hide]').forEach(b => b.onclick = () => { const id = b.dataset.hide; if (S.hidden[id]) { delete S.hidden[id]; save(); } else hideCard(id); vib(6); rerender(); });
}
function cardList(id) {
  if (!TOPIC[id]) return go('#/topics');
  const cards = CARDS.filter(c => c.topic === id && (S.settings.extra || !c.z)), y = window.scrollY;
  view().innerHTML = `<div class="top"><button class="iconbtn" onclick="history.back()">${ico('back')}</button><h2>${TOPIC[id].name}</h2></div>
  <p class="muted" style="font-size:.85rem;margin:0 4px 10px">🔖 kommt in deine Merkliste · 🚫 die Karte wird nie mehr abgefragt</p>
  <div class="clist">${cards.map(cardItem).join('')}</div>`;
  bindCardTools(() => { cardList(id); window.scrollTo(0, y); });
}

// ───────────── Merkliste & ausgeblendete Karten ─────────────
function merk() {
  const cs = savedCards(), y = window.scrollY;
  view().innerHTML = `<div class="top"><button class="iconbtn" onclick="location.hash='#/'">${ico('back')}</button><h2>🔖 Merkliste</h2></div>
  ${cs.length ? `<button class="btn primary big block" id="mlearn">${ico('play')} Alle ${cs.length} gemerkten Karten üben</button>` : `<div class="card" style="text-align:center"><div style="font-size:2.4rem">🔖</div><p style="margin:6px 0"><b>Noch nichts gemerkt.</b></p><p class="muted" style="font-size:.88rem;margin:0">Tippe beim Lernen unter einer Frage auf <b>„🔖 Für später merken“</b> – sie landet hier, und du kannst sie gezielt üben.</p></div>`}
  <div class="clist" style="margin-top:14px">${cs.map(cardItem).join('')}</div>`;
  const ml = $('#mlearn'); if (ml) ml.onclick = () => startLearn({ ids: cs.map(c => c.id), title: 'Merkliste' });
  bindCardTools(() => { merk(); window.scrollTo(0, y); });
}
function hiddenView() {
  const cs = hiddenCards(), y = window.scrollY;
  view().innerHTML = `<div class="top"><button class="iconbtn" onclick="location.hash='#/me'">${ico('back')}</button><h2>🚫 Ausgeblendet</h2></div>
  ${cs.length ? `<p class="muted" style="font-size:.88rem;margin:0 4px 10px">Diese Karten werden nicht mehr abgefragt. Mit „↩️ Wieder einblenden“ holst du eine zurück.</p><button class="btn block" id="hall">↩️ Alle ${cs.length} wieder einblenden</button>` : '<div class="card" style="text-align:center"><p style="margin:0">Keine Karten ausgeblendet. 👍</p></div>'}
  <div class="clist" style="margin-top:14px">${cs.map(cardItem).join('')}</div>`;
  const ha = $('#hall'); if (ha) ha.onclick = () => modal('Alle wieder einblenden?', `${cs.length} Karten werden wieder abgefragt.`, [['Abbrechen', 'btn', null], ['Einblenden', 'btn primary', () => { S.hidden = {}; save(); hiddenView(); }]]);
  bindCardTools(() => { hiddenView(); window.scrollTo(0, y); });
}

// ───────────── Spickzettel = Mitschrift (mit Abdeck-Modus) ─────────────
function notes() {
  view().innerHTML = `<div class="top"><h2>Spickzettel</h2></div>
  <p class="muted" style="font-size:.86rem;margin:0 4px 12px">Die Unterlagen sauber aufbereitet – mit Fehlermatrix, Formelblatt und den Lösungen der Rechenübungen. Tipp: Mit <b>🙈 Abdecken</b> verschwinden die Fachbegriffe, und du sagst sie selbst auf.</p>
  <div class="tlist">${NOTES.map(n => `<button class="titem" data-n="${n.id}"><div class="thumb">${Art.svg(n.art)}</div><div class="grow"><b>${n.title}</b></div></button>`).join('')}</div>`;
  view().querySelectorAll('[data-n]').forEach(b => b.onclick = () => go('#/note/' + b.dataset.n));
}
const RX_NOTE = {
  formeln: ['🧠 Formeln jetzt auswendig üben', () => ftStart()],
  matrix: ['🧩 Matrix-Puzzle: aus dem Kopf aufbauen', () => go('#/puzzle')],
  klass: ['🧮 Häufigkeitsbaum &amp; Matrix rechnen', () => go('#/aufgabe')],
  suedkreuz: ['🧮 Südkreuz selbst nachrechnen', () => go('#/aufgabe/suedkreuz')],
  corona: ['🧮 Corona-Aufgabe selbst nachrechnen', () => go('#/aufgabe/corona')],
  pruefung: ['🧮 Prüfungs-Aufgabe selbst nachrechnen', () => go('#/aufgabe/pruefung')],
};
function note(id) {
  const i = NOTES.findIndex(n => n.id === id); if (i < 0) return go('#/notes');
  const n = NOTES[i], prev = NOTES[i - 1], nxt = NOTES[i + 1], cov = S.settings.cover;
  const tid = Object.keys(TOPIC_NOTE).find(k => TOPIC_NOTE[k] === id);
  view().innerHTML = `<div class="top"><button class="iconbtn" onclick="location.hash='#/notes'">${ico('back')}</button><h2>${n.title}</h2></div>
  <div class="coverbar"><button class="btn${cov ? ' primary' : ''}" id="cov">🙈 ${cov ? 'Abdecken: an' : 'Fachbegriffe abdecken'}</button>${cov ? '<button class="btn ghost" id="covall">alle aufdecken</button>' : ''}</div>
  ${cov ? '<p class="muted covhint">Tippe auf ein verdecktes Feld, um es aufzudecken – wie mit der Hand abdecken.</p>' : ''}
  <article class="note${cov ? ' cover' : ''}" id="nt">${fmt(n.html())}</article>
  ${tid ? `<button class="btn primary block" style="margin-top:16px" id="nl">${ico('play')} Dieses Thema abfragen</button>` : ''}
  ${RX_NOTE[id] ? `<button class="btn block" style="margin-top:10px" id="nrx">${RX_NOTE[id][0]}</button>` : ''}
  <div class="btngrid" style="margin-top:10px">${prev ? `<button class="btn" data-n="${prev.id}">← ${prev.title}</button>` : '<span></span>'}${nxt ? `<button class="btn" data-n="${nxt.id}">${nxt.title} →</button>` : ''}</div>`;
  view().querySelectorAll('[data-n]').forEach(b => b.onclick = () => go('#/note/' + b.dataset.n));
  if (tid) $('#nl').onclick = () => startLearn({ topic: tid, n: 12 });
  $('#cov').onclick = () => { S.settings.cover = !S.settings.cover; save(); const y = window.scrollY; note(id); window.scrollTo(0, y); };
  const ca = $('#covall'); if (ca) ca.onclick = () => view().querySelectorAll('#nt mark.kw').forEach(m => m.classList.add('open'));
  $('#nt').onclick = e => { const m = e.target.closest('mark.kw'); if (m && $('#nt').classList.contains('cover')) { m.classList.toggle('open'); vib(5); } };
  if (RX_NOTE[id]) $('#nrx').onclick = RX_NOTE[id][1];
}

// ───────────── Lernen / Prüfung ─────────────
function quitSess() {
  if (!sess || sess.done || sess.i === 0) { sess = null; return go('#/'); }
  modal('Runde beenden?', 'Bisherige Antworten bleiben gespeichert.', [['Weiter lernen', 'btn', null], ['Beenden', 'btn bad', () => { sess.done = true; showResult(); }]]);
}
function learnView() {
  if (!sess) return go('#/');
  if (sess.done) return showResult();
  if (sess.i >= sess.queue.length) { sess.done = true; return showResult(); }
  const c = CARD[sess.queue[sess.i]], exam = sess.kind === 'exam', isNew = st(c.id).n === 0;
  view().innerHTML = `<div class="sbar"><button class="iconbtn" id="qx">${ico('x')}</button><div class="bar"><i style="width:${sess.i / sess.queue.length * 100}%"></i></div><div class="cnt">${Math.min(sess.i + 1, sess.queue.length)}/${sess.queue.length}</div></div>
    <div class="qcard"><div class="qmeta"><span class="chip type${c.t === 'say' || c.t === 'type' ? ' hot' : ''}">${TYPE_LABEL[c.t]}</span><span class="chip">${TOPIC[c.topic].name}</span>${isNew && !exam ? '<span class="chip new">neu</span>' : ''}${c.z ? '<span class="chip z">Ergänzung</span>' : ''}</div>
    <div id="body"></div></div>
    <div class="cardtools"><button class="ctool${S.saved[c.id] ? ' on' : ''}" id="cmark">🔖 ${S.saved[c.id] ? 'Gemerkt' : 'Für später merken'}</button>${exam ? '' : '<button class="ctool hid" id="chide">🚫 Nicht mehr zeigen</button>'}</div>
    <div class="actions" id="act"></div>`;
  $('#qx').onclick = quitSess;
  $('#cmark').onclick = () => {
    toggleSave(c.id); vib(6);
    const on = !!S.saved[c.id];
    $('#cmark').classList.toggle('on', on); $('#cmark').textContent = on ? '🔖 Gemerkt' : '🔖 Für später merken';
    toast(on ? '🔖 In deiner Merkliste (Startseite)' : 'Aus der Merkliste entfernt');
  };
  const hb = $('#chide');
  if (hb) hb.onclick = () => {
    hideCard(c.id); vib(10);
    sess.queue = sess.queue.filter((id, k) => k < sess.i || id !== c.id);
    toast('🚫 Kommt nicht mehr dran · <u>Rückgängig</u>', 4500, () => { delete S.hidden[c.id]; save(); toast('↩️ Karte ist wieder dabei'); });
    learnView(); window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const done = (ok, q) => onAnswer(c, ok, q);
  ({ flash: rFlash, say: rSay, type: rType, mc: rMC, tf: rTF, cloze: rCloze, match: rMatch, cat: rCat, multi: rMulti })[c.t](c, $('#body'), $('#act'), done, exam);
}
function onAnswer(c, ok, q) {
  const exam = sess.kind === 'exam';
  if (q === undefined) q = ok ? 2 : 0;
  if (!exam) {
    rate(c.id, q);
    const gain = ok ? (q === 1 ? 6 : 10) : 2; sess.xp += gain; addXP(gain); flyXP('+' + gain);
    if (!ok && !sess.again.has(c.id)) { sess.again.add(c.id); sess.queue.splice(Math.min(sess.queue.length, sess.i + 4), 0, c.id); }
  } else {
    logAnswer(ok);
    if (!ok) { const s = { ...st(c.id) }; s.b = 0; s.d = Date.now(); s.bad++; s.n = Math.max(1, s.n); S.cards[c.id] = s; save(); }
  }
  if (!sess.res.some(r => r.id === c.id)) sess.res.push({ id: c.id, ok });
  vib(ok ? 12 : [30, 40, 30]);
}
function next() { sess.i++; learnView(); window.scrollTo({ top: 0, behavior: 'smooth' }); }
function feedback(act, c, ok, exam, extra = '') {
  if (exam) { setTimeout(next, 420); return; }
  const x = c.x ? (c.t === 'num' ? `<div class="sol">📝 <b>Lösungsweg:</b> ${fmt(c.x)}</div>` : `<div style="margin-top:4px">${fmt(c.x)}</div>`) : '';
  act.innerHTML = `<div class="fb ${ok ? 'ok' : 'no'}"><b class="h">${ok ? pick(['Richtig! ✅', 'Stark! 💪', 'Genau! 🎯', 'Sitzt! 🔥', 'Top! 🌟']) : 'Leider falsch'}</b>${extra}${x}</div><button class="btn primary big block" id="nx">Weiter</button>`;
  $('#nx').onclick = next;
  setTimeout(() => $('#nx') && $('#nx').scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 60);
}
function rateButtons(act, c, done, sug = -1) {
  act.innerHTML = `<div class="muted" style="text-align:center;font-size:.85rem">Wie gut konntest du es?</div><div class="rate">
    <button class="btn bad${sug === 0 ? ' sug' : ''}" data-q="0">Nochmal<small>nicht gekonnt</small></button>
    <button class="btn warn${sug === 1 ? ' sug' : ''}" data-q="1">Teilweise<small>mit Lücken</small></button>
    <button class="btn good${sug === 2 ? ' sug' : ''}" data-q="2">Gekonnt<small>${IV[Math.min(6, st(c.id).b + 1)]} Tag(e) Pause</small></button></div>`;
  act.querySelectorAll('[data-q]').forEach(b => b.onclick = () => { const q = +b.dataset.q; done(q > 0, q); next(); });
}
function rFlash(c, body, act, done) {
  body.innerHTML = `<div class="q">${fmt(c.q)}</div><div id="ans"></div>`;
  act.innerHTML = `<button class="btn primary big block" id="rv">Antwort zeigen</button>`;
  $('#rv').onclick = () => { $('#ans').innerHTML = `<div class="answer">${fmt(c.a)}${artBox(c.art)}</div>`; rateButtons(act, c, done); };
}
// Wortlaut: Satz aus der Mitschrift aufschreiben (oder aufsagen) → Schlüsselwörter werden geprüft
function rSay(c, body, act, done) {
  body.innerHTML = `<div class="q">${fmt(c.q)}</div><textarea class="sayin" id="sayin" rows="4" placeholder="Schreib den Wortlaut aus den Unterlagen auf – oder sag ihn laut / schreib ihn auf Papier. Dann aufdecken."></textarea><div id="ans"></div>`;
  act.innerHTML = `<button class="btn primary big block" id="rv">Aufdecken &amp; vergleichen</button>`;
  $('#rv').onclick = () => {
    const ta = $('#sayin'), typed = ta.value.trim(), r = typed ? kwCheck(c.a, typed) : null;
    ta.disabled = true; if (!typed) ta.classList.add('gone');
    const pct = r && r.kws.length ? Math.round(r.n / r.kws.length * 100) : null;
    $('#ans').innerHTML = `<div class="answer ms">${markAns(c.a, r && r.hit)}${c.x ? `<div class="ax">${fmt(c.x)}</div>` : ''}${artBox(c.art)}</div>
      ${r ? `<div class="kwscore ${pct >= 80 ? 'ok' : pct >= 50 ? 'mid' : 'no'}"><b>${r.n} von ${r.kws.length}</b> Fachbegriffen getroffen ${pct >= 80 ? '💪' : pct >= 50 ? '– fast!' : ''}<div class="muted">grün = steht in deinem Text · rot = fehlt noch</div></div>` : `<div class="muted" style="font-size:.84rem;margin-top:8px">Die <mark class="kw">markierten Wörter</mark> sind die Fachbegriffe, auf die es ankommt.</div>`}`;
    rateButtons(act, c, done, r ? (pct >= 80 ? 2 : pct >= 50 ? 1 : 0) : -1);
  };
}
// Fachbegriff eintippen – Schreibweise zählt (kleine Tippfehler werden toleriert und angezeigt)
function rType(c, body, act, done, exam) {
  const groups = c.ans, multi = groups.length > 1;
  body.innerHTML = `${artBox(c.art)}<div class="q">${fmt(c.q)}</div>
    <form class="tin" id="tform">${groups.map((_, i) => `<input class="tinp" data-i="${i}" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="${i + 1 < groups.length ? 'next' : 'done'}" placeholder="${multi ? `${i + 1}. Begriff` : 'Fachbegriff eintippen'}">`).join('')}</form>
    ${multi ? `<div class="mhint">${groups.length} Begriffe · Reihenfolge egal</div>` : ''}`;
  act.innerHTML = `<button class="btn primary big block" id="tchk">Prüfen</button>${exam ? '' : '<div class="btngrid" style="margin-top:8px"><button class="btn" id="thint">💡 Anfang zeigen</button><button class="btn ghost" id="tno">Weiß ich nicht</button></div>'}`;
  const inputs = [...body.querySelectorAll('.tinp')];
  let hinted = false, checked = false;
  const check = giveUp => {
    if (checked) return;
    if (!giveUp && inputs.every(i => !i.value.trim())) { inputs[0].focus(); return; }
    checked = true;
    const used = new Set();
    const res = inputs.map(inp => { for (let g = 0; g < groups.length; g++) { if (used.has(g)) continue; const m = matchTerm(inp.value, groups[g]); if (m.ok) { used.add(g); return { g, ...m }; } } return null; });
    const okN = res.filter(Boolean).length, ok = okN === groups.length;
    inputs.forEach((inp, i) => { inp.disabled = true; inp.classList.add(res[i] ? 'ok' : 'no'); });
    const notes = res.filter(r => r && (r.typo || n0(groups[r.g][r.k]).length < n0(groups[r.g][0]).length)).map(r => `<b>${groups[r.g][0]}</b>`);
    done(ok, ok ? (hinted || notes.length ? 1 : 2) : 0);
    let extra = '';
    if (!ok) extra = `<div>Richtig: <b>${groups.map(g => g[0]).join(' · ')}</b>${multi && okN ? ` <span class="muted">(${okN} von ${groups.length} hattest du)</span>` : ''}</div>`;
    else if (notes.length) extra = `<div>✍️ Genau so schreibt man es: ${notes.join(' · ')}</div>`;
    feedback(act, c, ok, exam, extra);
  };
  inputs.forEach((inp, i) => inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); if (i + 1 < inputs.length && !inputs[i + 1].value) inputs[i + 1].focus(); else check(); } }));
  $('#tform').onsubmit = e => { e.preventDefault(); check(); };
  $('#tchk').onclick = () => check();
  const hb = $('#thint');
  if (hb) hb.onclick = () => { hinted = true; hb.disabled = true; inputs.forEach((inp, i) => { inp.placeholder = (multi ? `${i + 1}. ` : '') + groups[i][0].slice(0, 3) + ' …'; }); toast(multi ? '💡 Die Anfänge der Begriffe stehen in den Feldern' : '💡 So fängt der Begriff an'); };
  const nb = $('#tno'); if (nb) nb.onclick = () => check(true);
}
function options(c, body, act, done, exam, renderQ) {
  const order = shuffle(c.o.map((t, i) => ({ t, i })));
  body.innerHTML = `${artBox(c.art)}<div class="q">${renderQ()}</div><div class="opts">${order.map((o, k) => `<button class="opt" data-i="${o.i}"><span class="lt">${'ABCD'[k]}</span><span>${o.t}</span></button>`).join('')}</div>`;
  const opts = body.querySelector('.opts');
  opts.onclick = e => {
    const b = e.target.closest('.opt'); if (!b || opts.classList.contains('locked')) return;
    const i = +b.dataset.i, ok = i === c.c;
    opts.classList.add('locked');
    if (exam) b.classList.add('sel');
    else opts.querySelectorAll('.opt').forEach(o => { const oi = +o.dataset.i; o.classList.add(oi === c.c ? 'ok' : oi === i ? 'no' : 'dim'); });
    if (c.t === 'cloze') { const bl = body.querySelector('.blank'); bl.innerHTML = c.o[i]; if (!exam) bl.classList.add(ok ? 'ok' : 'no'); }
    done(ok);
    feedback(act, c, ok, exam, !ok && c.t === 'cloze' ? `<div>Richtig: <b>${c.o[c.c]}</b></div>` : '');
  };
}
const rMC = (c, body, act, done, exam) => options(c, body, act, done, exam, () => fmt(c.q));
const rCloze = (c, body, act, done, exam) => options(c, body, act, done, exam, () => c.q.replace('___', '<span class="blank">?</span>'));
function rTF(c, body, act, done, exam) {
  body.innerHTML = `${artBox(c.art)}<div class="q">${fmt(c.q)}</div><div class="tf opts"><button class="opt" data-v="1">✓ Richtig</button><button class="opt" data-v="0">✗ Falsch</button></div>`;
  const opts = body.querySelector('.opts');
  opts.onclick = e => {
    const b = e.target.closest('.opt'); if (!b || opts.classList.contains('locked')) return;
    const v = b.dataset.v === '1', ok = v === c.c;
    opts.classList.add('locked');
    if (exam) b.classList.add('sel');
    else opts.querySelectorAll('.opt').forEach(o => o.classList.add((o.dataset.v === '1') === c.c ? 'ok' : o === b ? 'no' : 'dim'));
    done(ok);
    feedback(act, c, ok, exam, !ok ? `<div>Die Aussage ist <b>${c.c ? 'richtig' : 'falsch'}</b>.</div>` : '');
  };
}
function rMatch(c, body, act, done, exam) {
  const L = shuffle(c.pairs.map((p, i) => ({ t: p[0], i }))), Rr = shuffle(c.pairs.map((p, i) => ({ t: p[1], i })));
  if (Rr.every((r, k) => r.i === L[k].i)) Rr.push(Rr.shift()); // nie schon fertig gelöst anzeigen
  body.innerHTML = `${artBox(c.art)}<div class="q">${fmt(c.q)}</div><div class="muted" style="font-size:.85rem;margin-top:4px">Tippe links, dann das passende Feld rechts.</div>
    <div class="match"><div class="col">${L.map(x => `<button class="mi" data-s="L" data-i="${x.i}">${x.t}</button>`).join('')}</div><div class="col">${Rr.map(x => `<button class="mi" data-s="R" data-i="${x.i}">${x.t}</button>`).join('')}</div></div>`;
  let sel = null, mistakes = 0, found = 0;
  body.querySelector('.match').onclick = e => {
    const b = e.target.closest('.mi'); if (!b || b.classList.contains('done')) return;
    if (!sel || sel.dataset.s === b.dataset.s) { if (sel) sel.classList.remove('sel'); sel = b; b.classList.add('sel'); return; }
    if (sel.dataset.i === b.dataset.i) {
      [sel, b].forEach(x => { x.classList.remove('sel'); x.classList.add('done', 'p' + found % 4); });
      found++; vib(8);
      if (found === c.pairs.length) { const ok = mistakes <= 1; done(ok); feedback(act, c, ok, exam, `<div>${mistakes} Fehlversuch${mistakes === 1 ? '' : 'e'}</div>`); }
    } else {
      mistakes++; vib([20, 30, 20]);
      [sel, b].forEach(x => { x.classList.remove('sel'); x.classList.add('no'); setTimeout(() => x.classList.remove('no'), 400); });
    }
    sel = null;
  };
}
// Einordnen: jedes Element einer Kategorie zuordnen
function rCat(c, body, act, done, exam) {
  const items = shuffle(c.items.map(([t, k], i) => ({ t, k, i })));
  const ans = {};
  let checked = false;
  body.innerHTML = `${artBox(c.art)}<div class="q">${fmt(c.q)}</div><div class="cats">${items.map(it => `<div class="catrow" data-i="${it.i}"><span class="ct">${it.t}</span><span class="cbtns">${c.cats.map((name, j) => `<button data-j="${j}">${name}</button>`).join('')}</span></div>`).join('')}</div>`;
  body.querySelector('.cats').onclick = e => {
    const b = e.target.closest('button'); if (!b || checked) return;
    const row = b.closest('.catrow'); ans[row.dataset.i] = +b.dataset.j;
    row.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
    vib(5);
    if (Object.keys(ans).length === items.length && !$('#cchk')) {
      act.innerHTML = `<button class="btn primary big block" id="cchk">Prüfen</button>`;
      $('#cchk').onclick = () => {
        checked = true;
        let wrong = 0;
        items.forEach(it => {
          const row = body.querySelector(`.catrow[data-i="${it.i}"]`), good = ans[it.i] === it.k;
          if (!good) wrong++;
          row.classList.add(good ? 'ok' : 'no');
          if (!good && !exam) row.insertAdjacentHTML('beforeend', `<div class="fix">richtig: ${c.cats[it.k]}</div>`);
        });
        const ok = wrong === 0;
        done(ok);
        feedback(act, c, ok, exam, ok ? '' : `<div>${wrong} von ${items.length} falsch eingeordnet.</div>`);
      };
    }
  };
}
// Mehrfachauswahl: alle richtigen antippen, keine falschen
function rMulti(c, body, act, done, exam) {
  const items = shuffle(c.items.map(([t, ok], i) => ({ t, ok, i }))), need = c.items.filter(it => it[1]).length, sel = new Set();
  let checked = false;
  body.innerHTML = `${artBox(c.art)}<div class="q">${fmt(c.q)}</div><div class="mhint">${need} von ${items.length} sind richtig</div><div class="multi">${items.map(it => `<button class="mopt" data-i="${it.i}"><span class="mbox"></span><span>${it.t}</span></button>`).join('')}</div>`;
  act.innerHTML = `<button class="btn primary big block" id="mchk" disabled>Prüfen</button>`;
  body.querySelector('.multi').onclick = e => {
    const b = e.target.closest('.mopt'); if (!b || checked) return;
    const i = +b.dataset.i;
    sel.has(i) ? sel.delete(i) : sel.add(i);
    b.classList.toggle('on', sel.has(i)); vib(5);
    $('#mchk').disabled = sel.size === 0;
  };
  $('#mchk').onclick = () => {
    checked = true;
    let wrong = 0;
    items.forEach(it => {
      const b = body.querySelector(`.mopt[data-i="${it.i}"]`), picked = sel.has(it.i);
      if (picked !== it.ok) wrong++;
      b.classList.add(it.ok ? (picked ? 'ok' : 'miss') : (picked ? 'no' : 'dim'));
    });
    body.querySelector('.multi').classList.add('locked');
    const ok = wrong === 0;
    done(ok);
    feedback(act, c, ok, exam, ok ? '' : `<div>Richtig wären: <b>${c.items.filter(x => x[1]).map(x => x[0]).join(' · ')}</b></div>`);
  };
}
function grade(p) { return p >= 92 ? [1, 'sehr gut'] : p >= 81 ? [2, 'gut'] : p >= 67 ? [3, 'befriedigend'] : p >= 50 ? [4, 'ausreichend'] : p >= 30 ? [5, 'mangelhaft'] : [6, 'ungenügend']; }
function showResult() {
  const r = sess.res, ok = r.filter(x => x.ok).length, pct = r.length ? Math.round(ok / r.length * 100) : 0, exam = sess.kind === 'exam';
  const wrong = r.filter(x => !x.ok).map(x => CARD[x.id]), mins = Math.max(1, Math.round((Date.now() - sess.start) / 60000));
  if (exam && r.length >= sess.total) { if (sess.ka) S.best.ka = Math.max(S.best.ka || 0, pct); else S.best.exam = Math.max(S.best.exam || 0, pct); if (!sess.bonusGiven) { sess.bonusGiven = true; addXP(ok * 8); sess.xp = ok * 8; } save(); }
  const g = grade(pct), emoji = pct >= 90 ? '🏆' : pct >= 70 ? '🎉' : pct >= 50 ? '💪' : '📚';
  const msg = pct >= 90 ? 'Überragend!' : pct >= 70 ? 'Starke Runde!' : pct >= 50 ? 'Gut dabei – dranbleiben!' : 'Übung macht den Meister!';
  view().innerHTML = `<div class="result"><div class="big-emoji">${emoji}</div><h2>${msg}</h2><div class="muted">${sess.title}</div>
    ${ring(pct, 'richtig', 150)}
    ${exam ? `<div class="grade">Note ${g[0]} · ${g[1]}</div><div class="muted" style="font-size:.75rem;margin-top:6px">Schlüssel: 92 % = 1 · 81 % = 2 · 67 % = 3 · 50 % = 4 · 30 % = 5</div>` : ''}
    <div class="statgrid" style="margin-top:18px"><div class="stat"><b>${ok}/${r.length}</b><span>richtig</span></div><div class="stat"><b>+${sess.xp}</b><span>XP</span></div><div class="stat"><b>${streakAlive()} 🔥</b><span>Tage Serie</span></div></div>
    <div class="stack" style="margin-top:18px">
      ${wrong.length ? `<button class="btn primary big block" id="rw">${ico('target')} ${wrong.length} Fehler wiederholen</button>` : ''}
      <button class="btn ${wrong.length ? '' : 'primary big'} block" id="ra">${exam ? 'Neue Prüfung' : 'Noch eine Runde'}</button>
      <button class="btn ghost block" id="rh">Zur Startseite</button>
    </div>
    ${wrong.length ? `<div class="wrongs"><div class="sec-title">Das solltest du dir nochmal ansehen</div>${wrong.map(c => `<div class="wrong"><div class="wq">${c.t === 'cloze' ? c.q.replace('___', '…') : strip(c.q)}</div><div class="wa">${c.t === 'match' ? c.pairs.map(p => p[0] + ' → ' + p[1]).join(' · ') : strip(answerText(c))}</div></div>`).join('')}</div>` : ''}
    <p class="muted" style="font-size:.78rem;margin-top:18px">⏱ ca. ${mins} Min</p></div>`;
  $('#app').classList.remove('focus');
  if (pct >= 70 && r.length) confetti();
  const w = $('#rw'); if (w) w.onclick = () => startLearn({ ids: wrong.map(c => c.id), title: 'Fehler wiederholen' });
  $('#ra').onclick = () => exam ? startExam() : startLearn({});
  $('#rh').onclick = () => { sess = null; go('#/'); };
  checkBadges();
}

// ───────────── Spiele-Übersicht ─────────────
function spiele() {
  view().innerHTML = `<div class="top"><h2>Üben &amp; Spielen</h2></div>
  <div class="tlist">
    <button class="titem" data-go="#/faden"><div class="thumb emo">🧭</div><div class="grow"><b>Der rote Faden</b><div class="meta" style="margin:2px 0 0">6 Stationen: von „Was ist KI?“ bis zur Falle der seltenen Fälle – erst das große Ganze · ${fadenDone()}/${FADEN.length} geschafft</div></div><span class="go">${ico('play')}</span></button>
    <button class="titem" data-go="#/memory"><div class="thumb">${Art.svg('abk')}</div><div class="grow"><b>Begriffe-Memory</b><div class="meta" style="margin:2px 0 0">Abkürzung und Bedeutung finden – TPR, PPV, KNN …${S.memo.n ? ` · Bestwert ${S.memo.best} Züge` : ''}</div></div><span class="go">${ico('play')}</span></button>
    <button class="titem" data-go="#/kreuz"><div class="thumb">${Art.svg('kreuz')}</div><div class="grow"><b>Kreuzworträtsel</b><div class="meta" style="margin:2px 0 0">Fachbegriffe buchstabengenau – jedes Mal neu, mit Lösungswort${S.kw.n ? ` · ${S.kw.n} gelöst` : ''}</div></div><span class="go">${ico('play')}</span></button>
    <button class="titem" data-go="#/blitz"><div class="thumb emo">⚡</div><div class="grow"><b>Blitzrunde</b><div class="meta" style="margin:2px 0 0">60 Sekunden richtig oder falsch – auch Formeln und Matrix-Werte · Rekord ${S.best.blitz}</div></div><span class="go">${ico('play')}</span></button>
    <button class="titem" data-go="exam"><div class="thumb">${Art.svg('pruefung')}</div><div class="grow"><b>Prüfung simulieren</b><div class="meta" style="margin:2px 0 0">20 gemischte Fragen (auch Wortlaut & Fachbegriffe), Note am Ende${S.best.exam != null ? ` · Bestwert ${S.best.exam}%` : ''}</div></div><span class="go">${ico('play')}</span></button>
  </div>
  <div class="sec-title">Spiele zum Rechnen</div>
  <div class="tlist">
    <button class="titem" data-go="#/kispiel"><div class="thumb">${Art.svg('spam')}</div><div class="grow"><b>Sei die KI: Spamfilter</b><div class="meta" style="margin:2px 0 0">Mails sortieren unter Zeitdruck – danach deine eigene Fehlermatrix ausrechnen</div></div><span class="go">${ico('play')}</span></button>
    <button class="titem" data-go="#/puzzle"><div class="thumb">${Art.svg('puzzle')}</div><div class="grow"><b>Matrix-Puzzle</b><div class="meta" style="margin:2px 0 0">Die komplette Fehlermatrix aus dem Kopf aufbauen</div></div><span class="go">${ico('play')}</span></button>
    <button class="titem" data-go="#/sprint"><div class="thumb emo">🏃</div><div class="grow"><b>Kennwert-Sprint</b><div class="meta" style="margin:2px 0 0">10 schnelle Rechnungen – Formel im Kopf, Ergebnis in Prozent</div></div><span class="go">${ico('play')}</span></button>
  </div>
  <p class="muted" style="text-align:center;font-size:.78rem;margin-top:18px">Alles zählt fürs Tagesziel und bringt XP 🎯</p>`;
  view().querySelectorAll('[data-go]').forEach(b => b.onclick = () => b.dataset.go === 'exam' ? startExam() : go(b.dataset.go));
}

// ───────────── Der rote Faden ─────────────
let fd = null;
const fadenDone = () => FADEN.filter(s => S.faden[s.id]).length;
const fadenStars = n => `${'★'.repeat(n)}<i>${'★'.repeat(3 - n)}</i>`;
function merkCta() {
  const n = savedCards().length;
  return `<button class="card merk-cta" data-go="#/merk"><span class="mk-e">🔖</span><div class="grow"><b>Merkliste</b><div class="muted" style="font-size:.84rem">${n ? `${n} Karte${n === 1 ? '' : 'n'} für später gemerkt – jetzt gezielt üben` : 'Beim Lernen „Für später merken“ antippen – die Karten sammeln sich hier'}</div></div><span class="mk-n">${n}</span></button>`;
}
function prioCards() {
  const box = (p, e, t, sub) => {
    const cs = CARDS.filter(c => c.t === p && shown(c)), s = topicStats(cs), pct = s.total ? Math.round((s.l2 + s.l3) / s.total * 100) : 0;
    return `<button class="prio ${p === 'say' ? 'r' : 'h'}" data-prio="${p}"><span class="prio-e">${e}</span><b>${t}</b><span class="prio-s">${sub}</span><span class="prio-bar"><i style="width:${pct}%"></i></span><span class="prio-n">${cs.length} Karten · ${pct} % sitzen</span></button>`;
  };
  return `<div class="sec-title">Worauf es ankommt</div><div class="prio-row">${box('say', '✍️', 'Wortlaut', 'Definitionen genau so können')}${box('type', '🔤', 'Fachbegriffe', 'Begriffe & Abkürzungen richtig benennen')}</div>`;
}
function rechCta() {
  const n = fmSitzt();
  return `<button class="card fd-cta rx-cta" id="rcta"><div class="fd-cta-ic">🧮</div><div class="grow"><b>Rechnen &amp; Formeln</b><div class="muted" style="font-size:.84rem;line-height:1.35;margin-top:2px">${n >= 5 ? 'Alle 5 Formeln sitzen – jetzt Aufgaben wie in der Prüfung rechnen.' : 'TPR, TNR, PPV, NPV und ACC auswendig lernen – dann rechnen wie in der Prüfung.'}</div><div class="bar" style="margin-top:9px"><i style="width:${n / 5 * 100}%"></i></div></div><div class="fd-cta-n">${n}/5</div></button>`;
}
function fadenCta() {
  const d = fadenDone();
  return `<button class="card fd-cta" id="fcta"><div class="fd-cta-ic">🧭</div><div class="grow"><b>Der rote Faden</b><div class="muted" style="font-size:.84rem;line-height:1.35;margin-top:2px">${d >= FADEN.length ? 'Alle Stationen geschafft – jederzeit wiederholen.' : 'Erst das große Ganze: Was ist KI? Wie lernt eine Maschine? Und wie misst man, ob sie gut ist?'}</div><div class="bar" style="margin-top:9px"><i style="width:${d / FADEN.length * 100}%"></i></div></div><div class="fd-cta-n">${d}/${FADEN.length}</div></button>`;
}
function fadenView(arg) {
  if (arg) return fadenRun(arg);
  fd = null;
  const done = fadenDone(), nextS = FADEN.find(s => !S.faden[s.id]) || FADEN[0];
  view().innerHTML = `<div class="top"><button class="iconbtn" onclick="location.hash='#/'">${ico('back')}</button><h2>Der rote Faden</h2></div>
  <div class="card fd-hero"><div class="fd-emo">🧭</div><p style="margin:0"><b>Erst das große Ganze, dann die Details.</b> In 6 kurzen Stationen gehst du einmal durchs ganze Thema: von der Definition der Intelligenz über das Maschinelle Lernen bis zur Fehlermatrix – und ihrer Falle bei seltenen Fällen.</p>
    <div class="bar" style="margin-top:14px"><i style="width:${done / FADEN.length * 100}%"></i></div><div class="muted" style="font-size:.8rem;margin-top:6px">${done} von ${FADEN.length} Stationen geschafft · je ca. 2 Minuten</div></div>
  <ol class="fd-map">${FADEN.map((s, i) => { const r = S.faden[s.id]; return `<li class="${r ? 'done' : s === nextS ? 'next' : ''}"><button data-s="${s.id}"><span class="fd-dot">${r ? '✓' : i + 1}</span><span class="fd-txt"><b>${s.e} ${s.t}</b><small>${s.sub}</small></span><span class="fd-st">${r ? fadenStars(r) : ''}</span></button></li>`; }).join('')}</ol>
  <button class="btn primary big block" id="fgo">${done >= FADEN.length ? '🔁 Noch einmal von vorn' : done ? `Weiter mit Station ${FADEN.indexOf(nextS) + 1}` : '🚀 Los geht’s'}</button>
  <button class="btn ghost block" style="margin-top:8px" id="fst">${ico('book')} Zum Spickzettel</button>`;
  view().querySelectorAll('[data-s]').forEach(b => b.onclick = () => go('#/faden/' + b.dataset.s));
  $('#fgo').onclick = () => go('#/faden/' + nextS.id);
  $('#fst').onclick = () => go('#/notes');
}
function fadenRun(id) {
  const s = FADEN.find(x => x.id === id); if (!s) return go('#/faden');
  if (!fd || fd.id !== id) fd = { id, s, slides: s.slides(), i: 0, q: 0, ok: 0, phase: 'slide' };
  fadenDraw();
}
function fadenDraw() {
  const { s, slides } = fd, total = slides.length + s.qs.length, idx = fd.phase === 'slide' ? fd.i : slides.length + fd.q;
  if (fd.phase === 'end') return fadenEnd();
  $('#app').classList.add('focus');
  const head = `<div class="sbar"><button class="iconbtn" id="fx">${ico('x')}</button><div class="bar"><i style="width:${idx / total * 100}%"></i></div><div class="cnt">${FADEN.indexOf(s) + 1}/${FADEN.length}</div></div>
    <div class="fd-title"><span>Station ${FADEN.indexOf(s) + 1}</span>${s.e} <b>${s.t}</b></div>`;
  if (fd.phase === 'slide') {
    view().innerHTML = head + `<div class="qcard fd-slide note">${fmt(slides[fd.i])}</div>
      <div class="fd-dots">${slides.map((_, k) => `<i class="${k === fd.i ? 'on' : k < fd.i ? 'seen' : ''}"></i>`).join('')}</div>
      <div class="fd-nav">${fd.i ? '<button class="btn" id="fb">← Zurück</button>' : ''}<button class="btn primary big" id="fn">${fd.i + 1 < slides.length ? 'Weiter →' : 'Kurz-Check ✓'}</button></div>`;
    const b = $('#fb'); if (b) b.onclick = () => { fd.i--; fadenDraw(); };
    $('#fn').onclick = () => { if (fd.i + 1 < slides.length) fd.i++; else fd.phase = 'q'; fadenDraw(); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  } else {
    const q = s.qs[fd.q], order = shuffle(q.o.map((_, j) => j));
    fd.locked = false;
    view().innerHTML = head + `<div class="qcard"><div class="fd-check">Kurz-Check ${fd.q + 1} / ${s.qs.length}</div><div class="q">${fmt(q.q)}</div><div class="opts">${order.map((j, n) => `<button class="opt" data-j="${j}"><span class="lt">${'ABCD'[n]}</span><span>${plain(q.o[j])}</span></button>`).join('')}</div></div><div class="actions" id="fa"></div>`;
    $('.opts').onclick = e => {
      const b = e.target.closest('.opt'); if (!b || fd.locked) return;
      fd.locked = true;
      const ok = +b.dataset.j === q.c, box = $('.opts');
      box.classList.add('locked');
      box.querySelectorAll('.opt').forEach(o => o.classList.add(+o.dataset.j === q.c ? 'ok' : o === b ? 'no' : 'dim'));
      if (ok) fd.ok++;
      vib(ok ? 12 : [30, 40, 30]); logAnswer(ok);
      $('#fa').innerHTML = `<div class="fb ${ok ? 'ok' : 'no'}"><b class="h">${ok ? pick(['Richtig! ✅', 'Genau! 🎯', 'Sitzt! 🔥', 'Stark! 💪']) : 'Nicht ganz'}</b>${ok ? '' : `Richtig ist: <b>${q.o[q.c]}</b>`}${q.x ? `<div style="margin-top:4px">${fmt(q.x)}</div>` : ''}</div><button class="btn primary big block" id="fq">${fd.q + 1 < s.qs.length ? 'Nächste Frage' : 'Station abschließen'}</button>`;
      $('#fq').onclick = () => { if (fd.q + 1 < s.qs.length) fd.q++; else fd.phase = 'end'; fadenDraw(); window.scrollTo({ top: 0, behavior: 'smooth' }); };
      setTimeout(() => $('#fq') && $('#fq').scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 60);
    };
  }
  $('#fx').onclick = () => { fd = null; go('#/faden'); };
}
function fadenEnd() {
  const s = fd.s, stars = 1 + fd.ok, prev = S.faden[s.id] || 0;
  if (!fd.saved) { fd.saved = true; S.faden[s.id] = Math.max(prev, stars); fd.xp = prev ? 2 * fd.ok : 10 + 5 * fd.ok; addXP(fd.xp); save(); }
  const nxt = FADEN[FADEN.indexOf(s) + 1], all = fadenDone() >= FADEN.length;
  $('#app').classList.remove('focus');
  view().innerHTML = `<div class="result"><div class="big-emoji">${nxt ? s.e : '🗺️'}</div><h2>${nxt ? 'Station geschafft!' : all ? 'Du hast den Durchblick!' : 'Letzte Station geschafft!'}</h2><div class="muted">${s.t}</div>
    <div class="fd-stars">${fadenStars(stars)}</div>
    <p class="muted" style="margin:0">${fd.ok} / ${s.qs.length} Kurz-Checks richtig · +${fd.xp} XP</p>
    <div class="stack" style="margin-top:20px">${nxt ? `<button class="btn primary big block" id="fnx">Weiter: ${nxt.e} ${nxt.t}</button>` : `<button class="btn primary big block" id="fall">📚 Jetzt in die Themen</button>`}<button class="btn ghost block" id="fmap">Zur Übersicht</button></div></div>`;
  if (stars === 3 || (!nxt && all)) confetti();
  const n = $('#fnx'); if (n) n.onclick = () => { fd = null; go('#/faden/' + nxt.id); };
  const a = $('#fall'); if (a) a.onclick = () => { fd = null; go('#/topics'); };
  $('#fmap').onclick = () => { fd = null; go('#/faden'); };
  checkBadges();
}

// ───────────── Begriffe-Memory ─────────────
let mem = null;
// weiche Trennstellen für lange Wörter auf den kleinen Memory-Karten
const shy = t => String(t).replace(/(künstliche|maschinelles|neuronale|prognostizierte|tatsächliche|vorhersage|sensitiv|spezifi|präzi)(?=[a-zäöüß]{3})/gi, '$1­');
const memInfo = a => `<b>${a[0]}</b> = ${a[1]}<div class="muted" style="font-size:.88rem;margin-top:3px">${a[2]}</div>`;
function memView(arg) {
  if (arg === 'run') return mem ? memDraw() : go('#/memory');
  mem = null;
  view().innerHTML = `<div class="top"><button class="iconbtn" onclick="location.hash='#/spiele'">${ico('back')}</button><h2>Begriffe-Memory</h2></div>
  <div class="card nt-hero" style="text-align:center"><div class="fd-abc">${ABK.slice(0, 7).map(a => `<span><b>${a[0]}</b></span>`).join('')}<span>…</span></div>
    <p style="margin:10px 0 0">Finde die Paare aus <b>Begriff</b> und <b>Bedeutung</b>. Bei jedem Treffer erfährst du, was dahintersteckt. Jede Runde: 6 zufällige aus ${ABK.length} Paaren.</p>
    <div class="statgrid" style="margin-top:14px"><div class="stat"><b>${S.memo.n}</b><span>Runden</span></div><div class="stat"><b>${S.memo.best || '–'}</b><span>beste Züge</span></div><div class="stat"><b>6</b><span>Paare</span></div></div></div>
  <button class="btn primary big block" id="ms" style="margin-top:14px">🃏 Karten mischen</button>
  <button class="btn ghost block" style="margin-top:8px" id="mn">${ico('book')} Alle Fachbegriffe ansehen</button>`;
  $('#ms').onclick = memStart;
  $('#mn').onclick = () => go('#/note/abk');
}
function memStart() {
  const set = shuffle(ABK).slice(0, 6);
  mem = { set, cards: shuffle(set.flatMap((a, i) => [{ p: i, k: 1, t: a[0] }, { p: i, k: 0, t: a[1] }])), open: [], found: new Set(), moves: 0, start: Date.now(), last: null, lock: false };
  go('#/memory/run');
}
function memDraw() {
  $('#app').classList.add('focus');
  view().innerHTML = `<div class="sbar"><button class="iconbtn" id="mx">${ico('x')}</button><div class="bar"><i id="mbar" style="width:${mem.found.size / mem.set.length * 100}%"></i></div><div class="cnt" id="mcnt">${mem.found.size}/${mem.set.length}</div></div>
    <div class="dscore"><span class="pts" id="mmv">🃏 ${mem.moves} Züge</span><span class="muted" style="font-weight:600;font-size:.85rem">Begriff ↔ Bedeutung</span></div>
    <div class="mem-grid">${mem.cards.map((c, i) => `<button class="mem ${mem.found.has(c.p) ? 'found' : mem.open.includes(i) ? 'open' : ''}" data-i="${i}" aria-label="Karte ${i + 1}"><span class="mem-in"><span class="mem-back">?</span><span class="mem-front ${c.k ? 'abk' : 'lang'}${c.k && c.t.length > 9 ? ' long' : ''}">${shy(c.t)}</span></span></button>`).join('')}</div>
    <div id="minfo" class="card mem-info">${mem.last ? memInfo(mem.last) : '<span class="muted">Tippe zwei Karten an – ein Begriff und seine Bedeutung bilden ein Paar.</span>'}</div>`;
  $('#mx').onclick = () => modal('Memory beenden?', 'Diese Runde wird nicht gewertet.', [['Weiterspielen', 'btn', null], ['Beenden', 'btn bad', () => { mem = null; go('#/memory'); }]]);
  view().querySelector('.mem-grid').onclick = e => memFlip(e.target.closest('.mem'));
}
function memFlip(b) {
  if (!b || !mem || mem.lock) return;
  const i = +b.dataset.i, c = mem.cards[i];
  if (mem.found.has(c.p) || mem.open.includes(i)) return;
  b.classList.add('open'); vib(5);
  mem.open.push(i);
  if (mem.open.length < 2) return;
  mem.moves++;
  $('#mmv').textContent = `🃏 ${mem.moves} Züge`;
  const [a, z] = mem.open.map(k => mem.cards[k]);
  if (a.p === z.p) {
    mem.found.add(a.p); mem.last = mem.set[a.p]; mem.open = [];
    view().querySelectorAll('.mem').forEach(el => { if (mem.cards[+el.dataset.i].p === a.p) el.classList.add('found'); });
    const inf = $('#minfo'); inf.innerHTML = memInfo(mem.last); inf.classList.remove('hit'); void inf.offsetWidth; inf.classList.add('hit');
    $('#mbar').style.width = `${mem.found.size / mem.set.length * 100}%`; $('#mcnt').textContent = `${mem.found.size}/${mem.set.length}`;
    vib(15); logAnswer(true); addXP(2); flyXP('+2');
    if (mem.found.size === mem.set.length) setTimeout(memResult, 900);
  } else {
    mem.lock = true;
    setTimeout(() => {
      if (!mem) return;
      mem.open.forEach(k => { const el = view().querySelector(`.mem[data-i="${k}"]`); if (el) el.classList.remove('open'); });
      mem.open = []; mem.lock = false;
    }, 950);
  }
}
function memResult() {
  if (!mem || mem.done) return;
  mem.done = true;
  const secs = Math.round((Date.now() - mem.start) / 1000), mv = mem.moves;
  S.memo.n++; S.memo.best = S.memo.best ? Math.min(S.memo.best, mv) : mv; addXP(5); save();
  $('#app').classList.remove('focus');
  view().innerHTML = `<div class="result"><div class="big-emoji">${mv <= 8 ? '🏆' : mv <= 11 ? '🃏' : '🧠'}</div><h2>${mv <= 8 ? 'Gedächtnis wie ein Elefant!' : mv <= 11 ? 'Alle Paare gefunden!' : 'Geschafft – weiter so!'}</h2>
    <div class="muted">Begriffe-Memory</div>
    <div class="statgrid" style="margin-top:18px"><div class="stat"><b>${mv}</b><span>Züge</span></div><div class="stat"><b>${secs} s</b><span>Zeit</span></div><div class="stat"><b>${S.memo.best}</b><span>Bestwert</span></div></div>
    <div class="wrongs"><div class="sec-title">Das steckt dahinter</div>${mem.set.map(a => `<div class="wrong"><div class="wq">${a[0]} = ${a[1]}</div><div class="wa mem-wa">${a[2]}</div></div>`).join('')}</div>
    <div class="stack" style="margin-top:18px"><button class="btn primary big block" id="ma">Neue Runde</button><button class="btn ghost block" id="mh">Zur Startseite</button></div></div>`;
  if (mv <= 9) confetti();
  $('#ma').onclick = memStart;
  $('#mh').onclick = () => { mem = null; go('#/'); };
  checkBadges();
}

// ───────────── Kreuzworträtsel ─────────────
let kw = null;
function kwView(arg) {
  if (arg === 'run') return kw ? kwDraw(false) : go('#/kreuz');
  view().innerHTML = `<div class="top"><button class="iconbtn" onclick="location.hash='#/spiele'">${ico('back')}</button><h2>Kreuzworträtsel</h2></div>
  <div class="card nt-hero" style="text-align:center"><div class="artbox" style="max-width:260px;margin:0 auto">${Art.svg('kreuz')}</div>
    <p style="margin:12px 0 0">Errate die <b>Fachbegriffe</b> rund um KI und Fehlermatrix – buchstabengenau, so wie sie in den Unterlagen stehen. Die markierte Spalte ergibt das <b>Lösungswort</b>.</p>
    <div class="statgrid" style="margin-top:14px"><div class="stat"><b>${S.kw.n}</b><span>gelöst</span></div><div class="stat"><b>${S.kw.best}</b><span>Bestwert</span></div><div class="stat"><b>${Kreuz.POOL.length}</b><span>Begriffe</span></div></div></div>
  <div class="card" style="margin-top:12px"><b>Tipps</b><ul class="rules"><li>Tippe eine Zeile oder einen Hinweis an und gib das Wort ein.</li><li>Umlaute kannst du als Ä oder AE schreiben, ß als SS.</li><li>💡 deckt einen Buchstaben auf (kostet 3 Punkte).</li><li>Lösungswort früh erkannt? Raten bringt <b>+15 Bonus</b>.</li></ul></div>
  ${kw && !kw.done ? `<button class="btn primary big block" id="kc" style="margin-top:14px">Weiterspielen</button><button class="btn block" id="ks" style="margin-top:8px">🧩 Neues Rätsel</button>` : `<button class="btn primary big block" id="ks" style="margin-top:14px">🧩 Rätsel starten</button>`}`;
  $('#ks').onclick = kwStart;
  const kc = $('#kc'); if (kc) kc.onclick = () => go('#/kreuz/run');
}
function kwStart() {
  kw = { b: Kreuz.build(), solved: new Set(), mine: new Set(), cur: 0, hints: 0, errors: 0, reveal: {}, start: Date.now(), solEarly: false, done: false, guess: false };
  go('#/kreuz/run');
}
function kwPts() { return Math.max(0, kw.mine.size * 10 + (kw.solEarly ? 15 : 0) - kw.hints * 3 - kw.errors); }
function kwDraw(focus = true) {
  if (kw.done) return kwFinish();
  $('#app').classList.add('focus');
  const b = kw.b, W = b.width, rows = b.rows, cur = rows[kw.cur];
  const cs = Math.max(16, Math.min(30, Math.floor((Math.min(innerWidth, 560) - 32 - 26) / W)));
  const grid = rows.map((r, ri) => {
    const off = b.L - r.k, solved = kw.solved.has(ri), rv = kw.reveal[ri] || new Set();
    let cells = '';
    for (let col = 0; col < W; col++) {
      const j = col - off;
      if (j < 0 || j >= r.w.length) { cells += '<span class="cwc gap"></span>'; continue; }
      const ch = solved ? r.w[j] : rv.has(j) ? `<span class="h">${r.w[j]}</span>` : '';
      cells += `<span class="cwc${col === b.L ? ' sol' : ''}">${ch}</span>`;
    }
    return `<div class="cwr${ri === kw.cur ? ' act' : ''}${solved ? ' done' : ''}" data-r="${ri}"><span class="no">${ri + 1}</span>${cells}</div>`;
  }).join('');
  const solLetters = [...b.sol].map((ch, i) => `<span>${kw.solved.has(i) ? ch : ''}</span>`).join('');
  view().innerHTML = `<div class="sbar"><button class="iconbtn" id="kx">${ico('x')}</button><div class="bar"><i style="width:${kw.solved.size / rows.length * 100}%"></i></div><div class="cnt">${kw.solved.size}/${rows.length}</div></div>
    <div class="dscore"><span class="pts">🧩 ${kwPts()} Punkte</span><span class="muted" style="font-size:.85rem">${b.sol.length} Buchstaben Lösungswort</span></div>
    <div class="cwwrap"><div class="cw" style="--cs:${cs}px">${grid}</div></div>
    <div class="card" style="margin-top:6px">
      ${kw.guess ? `<div class="cwclue">🏁 Lösungswort raten</div><div class="cwsol">${solLetters}</div>
        <form class="cwin" id="kgf"><input id="kgi" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false" enterkeyhint="done" placeholder="Lösungswort"><button class="btn primary" type="submit">OK</button></form>
        <div class="cwmeta"><button type="button" id="kgb">← zurück zu den Begriffen</button><span></span></div>`
      : `<div class="cwclue"><span class="n">${kw.cur + 1}</span>${cur.clue}</div><div class="muted" style="font-size:.8rem;margin-top:4px">${cur.w.length} Buchstaben</div>
        <form class="cwin" id="kf"><input id="ki" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false" enterkeyhint="done" placeholder="Antwort"><button class="btn primary" type="submit">OK</button></form>
        <div class="cwmeta"><button type="button" id="kh">💡 Buchstabe zeigen</button><button type="button" id="kn">Nächster →</button></div>`}
    </div>
    ${kw.guess ? '' : `<button class="btn block" id="kg" style="margin-top:10px">🏁 Lösungswort raten${kw.solved.size < rows.length ? ' (+15 Bonus)' : ''}</button>`}
    <div class="cwlist">${rows.map((r, ri) => `<button class="${kw.solved.has(ri) ? 'done' : ''}${ri === kw.cur && !kw.guess ? ' act' : ''}" data-r="${ri}"><span class="n">${ri + 1}</span><span class="t">${r.clue}${kw.solved.has(ri) ? ` – <b>${r.w}</b>` : ''}</span></button>`).join('')}</div>`;
  $('#kx').onclick = () => modal('Rätsel verlassen?', 'Du kannst später über „Weiterspielen“ zurückkommen.', [['Weiterspielen', 'btn', null], ['Verlassen', 'btn bad', () => { $('#app').classList.remove('focus'); go('#/kreuz'); }]]);
  const pickRow = ri => { if (kw.solved.has(ri)) return; kw.cur = ri; kw.guess = false; kwDraw(true); };
  view().querySelectorAll('.cwr, .cwlist button').forEach(el => el.onclick = () => pickRow(+el.dataset.r));
  if (kw.guess) {
    $('#kgb').onclick = () => { kw.guess = false; kwDraw(true); };
    $('#kgf').onsubmit = e => {
      e.preventDefault();
      const inp = $('#kgi');
      if (Kreuz.norm(inp.value) === Kreuz.norm(b.sol)) {
        kw.solEarly = kw.solved.size < rows.length; rows.forEach((_, i) => kw.solved.add(i)); kw.done = true; vib(20); kwFinish();
      } else { kw.errors++; inp.classList.remove('no'); void inp.offsetWidth; inp.classList.add('no'); vib([30, 40, 30]); inp.select(); }
    };
    if (focus) $('#kgi').focus();
    return;
  }
  $('#kg').onclick = () => { kw.guess = true; kwDraw(true); };
  $('#kh').onclick = () => {
    const rv = kw.reveal[kw.cur] || (kw.reveal[kw.cur] = new Set());
    const j = [...cur.w].findIndex((_, i) => !rv.has(i));
    if (j < 0) return;
    rv.add(j); kw.hints++;
    if (rv.size === cur.w.length) { kw.solved.add(kw.cur); kwAdvance(); }
    kwDraw(true);
  };
  $('#kn').onclick = () => { kwAdvance(true); kwDraw(true); };
  $('#kf').onsubmit = e => {
    e.preventDefault();
    const inp = $('#ki');
    if (!inp.value.trim()) return;
    if (Kreuz.norm(inp.value) === Kreuz.norm(cur.w)) {
      kw.solved.add(kw.cur); kw.mine.add(kw.cur); vib(12); logAnswer(true);
      if (kw.solved.size === rows.length) { kw.done = true; return kwFinish(); }
      kwAdvance(); kwDraw(true);
    } else { kw.errors++; inp.classList.remove('no'); void inp.offsetWidth; inp.classList.add('no'); vib([30, 40, 30]); inp.select(); toast('Noch nicht – versuch’s nochmal oder nimm einen 💡', 1600); }
  };
  if (focus) { const ki = $('#ki'); ki.focus({ preventScroll: true }); }
  const act = view().querySelector('.cwr.act'); if (act && act.scrollIntoView) act.scrollIntoView({ block: 'nearest', inline: 'nearest' });
}
function kwAdvance(skip) {
  const n = kw.b.rows.length;
  for (let k = 1; k <= n; k++) { const ri = (kw.cur + k) % n; if (!kw.solved.has(ri)) { kw.cur = ri; return; } }
  if (!skip) kw.done = true;
}
function kwFinish() {
  const b = kw.b, pts = kwPts(), mins = Math.max(1, Math.round((Date.now() - kw.start) / 60000));
  if (!kw.saved) { kw.saved = true; S.kw.n++; S.kw.best = Math.max(S.kw.best, pts); addXP(Math.round(pts / 2)); save(); }
  $('#app').classList.remove('focus');
  view().innerHTML = `<div class="result"><div class="big-emoji">🧩</div><h2>${kw.solEarly ? 'Lösungswort geknackt!' : 'Rätsel gelöst!'}</h2><div class="muted">Das Lösungswort lautet</div>
    <div class="cwsol" style="margin:14px 0">${[...b.sol].map(ch => `<span>${ch}</span>`).join('')}</div>
    <div class="statgrid"><div class="stat"><b>${pts}</b><span>Punkte</span></div><div class="stat"><b>${kw.hints}</b><span>Tipps</span></div><div class="stat"><b>+${Math.round(pts / 2)}</b><span>XP</span></div></div>
    <div class="card" style="text-align:left;margin-top:14px">${b.rows.map((r, i) => `<div style="margin:4px 0;font-size:.9rem"><b>${i + 1}. ${r.w}</b> <span class="muted">– ${r.clue}</span></div>`).join('')}</div>
    <div class="stack" style="margin-top:18px"><button class="btn primary big block" id="kn2">Neues Rätsel</button><button class="btn ghost block" id="kh2">Zur Startseite</button></div>
    <p class="muted" style="font-size:.78rem;margin-top:18px">⏱ ca. ${mins} Min</p></div>`;
  confetti();
  $('#kn2').onclick = kwStart;
  $('#kh2').onclick = () => { kw = null; go('#/'); };
  checkBadges();
}

// ───────────── Blitzrunde ─────────────
const blitz = { timer: null };
function matrixStatement() {
  const m = { TP: R(10, 90), FP: R(2, 40), FN: R(2, 40), TN: R(10, 90) }, id = pick(CORE), k = KWI[id], v = Fm.val(id, m);
  switch (R(0, 2)) {
    case 0: { // stimmt die Formel?
      const t = Math.random() < .5, bad = { tpr: [['TP'], ['TP', 'FP']], tnr: [['TN'], ['TN', 'FN']], ppv: [['TP'], ['TP', 'FN']], npv: [['TN'], ['TN', 'FP']], acc: [['TP', 'TN'], ['TP', 'FP']] }[id];
      const z = t ? k.z : bad[0], n = t ? k.n : bad[1];
      return { s: `<b>${k.ab}</b> = ${Fm.fracHtml(z, n)}`, c: t, fix: `${k.ab} = ${Fm.formula(id)}` };
    }
    case 1: { // stimmt der Wert?
      const other = CORE.filter(x => x !== id && Math.abs(Fm.val(x, m) - v) > .03), t = Math.random() < .5 || !other.length, sv = t ? v : Fm.val(pick(other), m);
      return { s: `TP ${m.TP} · FP ${m.FP} · FN ${m.FN} · TN ${m.TN}<br>→ <b>${k.ab} ≈ ${Math.round(sv * 100)} %</b>`, c: t, fix: `${k.ab} = ${Fm.formula(id)} ≈ ${Math.round(v * 100)} %` };
    }
    default: { // anderer Name
      const [a, b] = pick([['Sensitivität', 'TPR'], ['Spezifität', 'TNR'], ['Präzision', 'PPV'], ['Accuracy', 'ACC'], ['Trefferrate', 'TPR'], ['Falschtrefferrate', 'FPR'], ['Richtig-Negativ-Rate', 'TNR'], ['Negativer Vorhersagewert', 'NPV']]);
      const t = Math.random() < .5, sh = t ? b : pick(['TPR', 'TNR', 'PPV', 'NPV', 'ACC'].filter(x => x !== b));
      return { s: `${a} = <b>${sh}</b>`, c: t, fix: `${a} = ${b}` };
    }
  }
}
function blitzStatements() {
  const out = [];
  FACTS.forEach(g => g.pairs.forEach(([a, b], i) => {
    const t = Math.random() < .5, other = g.pairs[(i + 1 + Math.floor(Math.random() * Math.max(1, g.pairs.length - 1))) % g.pairs.length][1], shownB = t ? b : other;
    out.push({ s: g.tpl(a, shownB), c: shownB === b, fix: strip(g.tpl(a, b)) });
  }));
  for (let i = 0; i < 12; i++) out.push(matrixStatement());
  eligible().filter(c => c.t === 'tf').forEach(c => out.push({ s: fmt(c.q), c: c.c, fix: c.x ? strip(c.x) : (c.c ? 'Richtig.' : 'Falsch.') }));
  const seen = new Set();
  return shuffle(out.filter(x => !seen.has(x.s) && seen.add(x.s)));
}
function blitzView() {
  clearInterval(blitz.timer);
  view().innerHTML = `<div class="sbar"><button class="iconbtn" onclick="location.hash='#/spiele'">${ico('x')}</button><h2 class="grow">Blitzrunde</h2></div>
  <div class="card" style="text-align:center;padding:28px 20px"><div style="font-size:3rem">⚡</div><h2 style="margin:8px 0">60 Sekunden</h2>
    <p class="muted">Richtig oder falsch? Antworte so schnell du kannst. Jede richtige Antwort in Folge erhöht deinen Combo-Bonus.</p>
    <div class="statgrid" style="margin:18px 0"><div class="stat"><b>${S.best.blitz}</b><span>Rekord</span></div><div class="stat"><b>×3</b><span>max. Combo</span></div><div class="stat"><b>60 s</b><span>Zeit</span></div></div>
    <button class="btn primary big block" id="bs">${ico('bolt')} Los geht’s!</button></div>`;
  $('#bs').onclick = runBlitz;
}
function runBlitz() {
  let items = blitzStatements(), i = 0, score = 0, combo = 0, right = 0, lock = false;
  const wrong = [], end = Date.now() + 60000;
  view().innerHTML = `<div class="sbar"><button class="iconbtn" id="bx">${ico('x')}</button><div class="grow"></div></div>
    <div class="blitz-hud"><span>⚡ <span id="sc">0</span> Punkte</span><span class="combo" id="cb"></span><span id="tm">60</span></div>
    <div class="timebar"><i id="tb" style="width:100%"></i></div>
    <div class="card blitz-card" id="bc"></div><div class="blitz-fix" id="bf"></div>
    <div class="tf opts" style="margin-top:6px"><button class="opt" data-v="0" style="border-color:var(--bad)">✗ Falsch</button><button class="opt" data-v="1" style="border-color:var(--good)">✓ Richtig</button></div>`;
  const show = () => { if (i >= items.length) { items = items.concat(blitzStatements()); } $('#bc').className = 'card blitz-card'; $('#bc').innerHTML = `<div>${items[i].s}</div>`; $('#bf').innerHTML = ''; };
  const finish = () => {
    clearInterval(blitz.timer);
    const rec = score > S.best.blitz; if (rec) S.best.blitz = score; addXP(right * 3); save();
    view().innerHTML = `<div class="result"><div class="big-emoji">${rec ? '🏆' : '⚡'}</div><h2>${rec ? 'Neuer Rekord!' : 'Zeit um!'}</h2>
      ${ring(i ? Math.round(right / i * 100) : 0, 'richtig', 150)}
      <div class="statgrid"><div class="stat"><b>${score}</b><span>Punkte</span></div><div class="stat"><b>${right}/${i}</b><span>richtig</span></div><div class="stat"><b>${S.best.blitz}</b><span>Rekord</span></div></div>
      <div class="stack" style="margin-top:18px"><button class="btn primary big block" id="ba">Nochmal!</button><button class="btn ghost block" onclick="location.hash='#/'">Zur Startseite</button></div>
      ${wrong.length ? `<div class="wrongs"><div class="sec-title">Merke dir</div>${wrong.map(w => `<div class="wrong"><div class="wq">${w.s}</div><div class="wa">${w.fix}</div></div>`).join('')}</div>` : ''}</div>`;
    $('#app').classList.remove('focus');
    if (rec || (i && right / i >= .8)) confetti();
    $('#ba').onclick = () => { $('#app').classList.add('focus'); runBlitz(); };
    checkBadges();
  };
  $('#bx').onclick = () => { clearInterval(blitz.timer); go('#/spiele'); };
  view().querySelector('.opts').onclick = e => {
    const b = e.target.closest('.opt'); if (!b || lock) return;
    const it = items[i], ok = (b.dataset.v === '1') === it.c;
    i++; lock = true;
    if (ok) { combo++; right++; score += Math.min(3, 1 + Math.floor(combo / 4)); vib(10); }
    else { combo = 0; wrong.push(it); vib([30, 40, 30]); }
    logAnswer(ok);
    $('#bc').classList.add(ok ? 'ok' : 'no');
    $('#bf').innerHTML = ok ? '' : '💡 ' + it.fix;
    $('#sc').textContent = score;
    $('#cb').textContent = combo >= 4 ? `Combo ×${Math.min(3, 1 + Math.floor(combo / 4))} 🔥` : '';
    setTimeout(() => { lock = false; if (Date.now() < end) show(); }, ok ? 260 : 1400);
  };
  show();
  blitz.timer = setInterval(() => {
    const left = Math.max(0, end - Date.now());
    $('#tm').textContent = Math.ceil(left / 1000); $('#tb').style.width = (left / 600) + '%';
    if (!left) finish();
  }, 200);
}

// ───────────── Profil ─────────────
function me() {
  const L = lvlOf(S.xp), pool = eligible(), ts = topicStats(pool);
  const days = [...Array(14)].map((_, k) => { const t = Date.now() - (13 - k) * DAY; return { k: dayKey(t), d: new Date(t), v: (S.days[dayKey(t)] || { n: 0 }).n }; });
  const mx = Math.max(10, ...days.map(d => d.v));
  const tot = totals(), nz = CARDS.filter(c => c.z).length;
  const sw = (k, on) => `<button class="switch ${on ? 'on' : ''}" data-sw="${k}" aria-label="umschalten"></button>`;
  const got = BADGES.filter(b => S.badges[b.id]).length;
  view().innerHTML = `<div class="top"><h2>Profil &amp; Fortschritt</h2></div>
  <div class="card lvl"><div class="ava">${L.l}</div><div class="grow"><b>Level ${L.l}</b> <span class="muted">· ${S.xp} XP</span><div class="bar" style="margin-top:8px"><i style="width:${L.rest / L.need * 100}%"></i></div><div class="muted" style="font-size:.75rem;margin-top:4px">noch ${L.need - L.rest} XP bis Level ${L.l + 1}</div></div></div>
  <div class="statgrid" style="margin-top:12px"><div class="stat"><b>${streakAlive()} 🔥</b><span>Tage Serie</span></div><div class="stat"><b>${tot.n}</b><span>Antworten</span></div><div class="stat"><b>${tot.n ? Math.round(tot.ok / tot.n * 100) : 0}%</b><span>Trefferquote</span></div></div>
  <div class="statgrid" style="margin-top:10px"><div class="stat"><b>${fmSitzt()}/5</b><span>Formeln sitzen</span></div><div class="stat"><b>${S.auf.n}</b><span>Aufgaben gerechnet</span></div><div class="stat"><b>${S.best.exam != null ? S.best.exam + '%' : '–'}</b><span>beste Prüfung</span></div></div>
  <div class="sec-title">Abzeichen · ${got} / ${BADGES.length}</div>
  <div class="badges">${BADGES.map(b => `<div class="bdg ${S.badges[b.id] ? '' : 'lock'}"><div class="e">${b.e}</div><b>${b.n}</b><span>${b.d}</span></div>`).join('')}</div>
  <div class="sec-title">Letzte 14 Tage</div>
  <div class="card"><div class="chart">${days.map(d => `<div class="c"><i class="${d.v ? '' : 'z'}" style="height:${Math.max(3, d.v / mx * 90)}%"></i><span>${'SMDMDFS'[d.d.getDay()]}</span></div>`).join('')}</div></div>
  <div class="sec-title">Wissensstand</div>
  <div class="card">${mbar(ts)}<div style="margin-top:10px">${legend}</div><div class="muted" style="font-size:.85rem;margin-top:10px">${ts.l3} gemeistert · ${ts.l2} sitzen · ${ts.l0 + ts.l1} am Lernen · ${ts.neu} neu</div></div>
  <div class="sec-title">Einstellungen</div>
  <div class="card" style="padding:4px 18px">
    <div class="setrow"><div class="lbl">Design</div><div class="minisel" id="theme">${[['auto', 'Auto'], ['light', 'Hell'], ['dark', 'Dunkel']].map(([k, l]) => `<button data-th="${k}" class="${S.settings.theme === k ? 'on' : ''}">${l}</button>`).join('')}</div></div>
    <div class="setrow"><div class="lbl">Ergänzungswissen<small>${nz} Zusatzkarten, die über die Unterlagen hinausgehen</small></div>${sw('extra', S.settings.extra)}</div>
    <div class="setrow"><div class="lbl">Vibration<small>Feedback bei Antworten (Android)</small></div>${sw('vibrate', S.settings.vibrate)}</div>
  </div>
  <div class="sec-title">Deine Karten</div>
  <div class="btngrid"><button class="btn" data-go="#/merk">🔖 Merkliste (${savedCards().length})</button><button class="btn" data-go="#/hidden">🚫 Ausgeblendet (${hiddenCards().length})</button></div>
  <div class="sec-title">Als App installieren (offline)</div>
  <div class="card">
    ${deferredPrompt ? `<button class="btn primary block" id="inst" style="margin-bottom:12px">📲 Jetzt installieren</button>` : ''}
    <b>Android (Chrome)</b><ol class="steps"><li>Menü ⋮ oben rechts</li><li>„App installieren“ bzw. „Zum Startbildschirm hinzufügen“</li></ol>
    <b style="display:block;margin-top:10px">iPhone (Safari)</b><ol class="steps"><li>Teilen-Symbol ⬆︎ antippen</li><li>„Zum Home-Bildschirm“</li></ol>
    <p class="muted" style="font-size:.85rem;margin:10px 0 0">Nach dem ersten Öffnen ist alles auf dem Handy gespeichert und funktioniert auch <b>ohne Internet</b>. ${navigator.serviceWorker && navigator.serviceWorker.controller ? '✅ Offline-Modus aktiv.' : ''}</p>
  </div>
  <div class="sec-title">Sicherung</div>
  <div class="card stack">
    <p class="muted" style="margin:0;font-size:.88rem">Dein Fortschritt liegt nur auf diesem Gerät. Exportiere ihn, um ihn auf ein anderes Gerät zu übertragen.</p>
    <div class="btngrid"><button class="btn" id="ex">⬇︎ Exportieren</button><button class="btn" id="im">⬆︎ Importieren</button></div>
    <a class="btn ghost block" href="kilern-offline.html" download>💾 Offline-Datei (eine HTML-Datei) laden</a>
    <button class="btn ghost block" id="rs" style="color:var(--bad)">Fortschritt zurücksetzen</button>
    <input type="file" id="imf" accept=".json,application/json" hidden>
  </div>
  <p class="muted" style="text-align:center;font-size:.75rem;margin-top:22px">KILern · Künstliche Intelligenz &amp; Maschinelles Lernen · nach den Unterrichtsunterlagen – im Zweifel gilt, was im Unterricht gesagt wurde. Viel Erfolg! 🍀<br>Version ${APP_VERSION}</p>`;
  view().querySelectorAll('[data-go]').forEach(b => b.onclick = () => go(b.dataset.go));
  $('#theme').onclick = e => { const k = e.target.dataset.th; if (k) { S.settings.theme = k; save(); applyTheme(); me(); } };
  view().querySelectorAll('[data-sw]').forEach(b => b.onclick = () => { const k = b.dataset.sw; S.settings[k] = !S.settings[k]; save(); me(); });
  const ib = $('#inst'); if (ib) ib.onclick = async () => { deferredPrompt.prompt(); await deferredPrompt.userChoice; deferredPrompt = null; me(); };
  $('#ex').onclick = () => {
    const blob = new Blob([JSON.stringify({ app: 'kilern', v: 1, at: new Date().toISOString(), data: S }, null, 1)], { type: 'application/json' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `kilern-fortschritt-${dayKey()}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  };
  $('#im').onclick = () => $('#imf').click();
  $('#imf').onchange = async e => {
    try {
      const j = JSON.parse(await e.target.files[0].text());
      if (j.app !== 'kilern' || !j.data) throw new Error();
      modal('Fortschritt importieren?', 'Der aktuelle Stand auf diesem Gerät wird ersetzt.', [['Abbrechen', 'btn', null], ['Importieren', 'btn primary', () => { localStorage.setItem(STORE, JSON.stringify(j.data)); S = load(); applyTheme(); toast('Import erfolgreich ✅'); me(); }]]);
    } catch (err) { toast('Datei konnte nicht gelesen werden'); }
  };
  $('#rs').onclick = () => modal('Wirklich zurücksetzen?', 'Alle Lernfortschritte, XP, Abzeichen und Rekorde werden gelöscht.', [['Abbrechen', 'btn', null], ['Zurücksetzen', 'btn bad', () => { S = defaults(); save(); applyTheme(); toast('Zurückgesetzt'); me(); }]]);
}

// ───────────── UI-Extras ─────────────
function modal(title, text, buttons) {
  const bg = document.createElement('div'); bg.className = 'modal-bg';
  bg.innerHTML = `<div class="modal"><h3>${title}</h3><p>${text}</p><div class="btngrid">${buttons.map((b, i) => `<button class="${b[1]}" data-i="${i}">${b[0]}</button>`).join('')}</div></div>`;
  bg.onclick = e => { const b = e.target.closest('[data-i]'); if (b || e.target === bg) { bg.remove(); if (b && buttons[+b.dataset.i][2]) buttons[+b.dataset.i][2](); } };
  document.body.appendChild(bg);
}
function flyXP(t) {
  const el = document.createElement('div'); el.className = 'xpfly'; el.textContent = t + ' XP';
  const r = $('.qcard') ? $('.qcard').getBoundingClientRect() : { right: innerWidth - 30, top: 80 };
  el.style.left = (r.right - 70) + 'px'; el.style.top = (r.top + 10) + 'px';
  document.body.appendChild(el); setTimeout(() => el.remove(), 950);
}
function confetti() {
  const cv = $('#confetti'), ctx = cv.getContext('2d'), dpr = devicePixelRatio || 1;
  cv.width = innerWidth * dpr; cv.height = innerHeight * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const cols = ['#22d3ee', '#8b5cf6', '#a855f7', '#34d399', '#fbbf24', '#3b82f6', '#f472b6'];
  const ps = [...Array(140)].map(() => ({ x: innerWidth / 2 + (Math.random() - .5) * 80, y: innerHeight * .35, vx: (Math.random() - .5) * 12, vy: -Math.random() * 12 - 4, s: 4 + Math.random() * 6, c: pick(cols), r: Math.random() * 6, vr: (Math.random() - .5) * .3 }));
  let f = 0;
  (function tick() {
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    ps.forEach(p => { p.x += p.vx; p.y += p.vy; p.vy += .32; p.vx *= .99; p.r += p.vr; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.c; ctx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); ctx.restore(); });
    if (++f < 150) requestAnimationFrame(tick); else ctx.clearRect(0, 0, innerWidth, innerHeight);
  })();
}
function applyTheme() {
  const t = S.settings.theme;
  if (t === 'auto') document.documentElement.removeAttribute('data-theme'); else document.documentElement.setAttribute('data-theme', t);
  const dark = t === 'dark' || (t === 'auto' && !matchMedia('(prefers-color-scheme: light)').matches);
  $('meta[name="theme-color"]').setAttribute('content', dark ? '#0e0f1f' : '#f4f2fb');
}

// ───────────── PWA ─────────────
let deferredPrompt = null;
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferredPrompt = e; });
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  navigator.serviceWorker.register('sw.js').then(reg => {
    reg.addEventListener('updatefound', () => {
      const w = reg.installing;
      w && w.addEventListener('statechange', () => {
        if (w.state === 'installed' && navigator.serviceWorker.controller) toast('✨ Neue Version verfügbar – hier tippen', 10000, () => w.postMessage('skip'));
      });
    });
  }).catch(() => { /* Offline-Datei oder kein HTTPS */ });
  let reloaded = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (!reloaded) { reloaded = true; location.reload(); } });
}
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});

applyTheme();
matchMedia('(prefers-color-scheme: light)').addEventListener?.('change', applyTheme);
route();
