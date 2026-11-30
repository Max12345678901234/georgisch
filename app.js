/* Georgisch lernen – App-Logik (läuft komplett lokal im Browser) */
(function () {
'use strict';
const { KIND, LETTERS: L, ORDER, UNITS, WORDS, MODULES, SIM } = window.KA_DATA;
const LM = Object.fromEntries(L.map(x => [x.g, x]));
const VOC = [];
MODULES.forEach(m => m.lessons.forEach((l, li) => l.items.forEach(([ka, de, note]) => VOC.push({ id: 'v:' + ka, ka, de, note: note || '', m: m.id, li }))));
const VM = Object.fromEntries(VOC.map(v => [v.id, v]));
const IV = [0, 1, 2, 4, 8, 16, 32, 64];

/* ---------- Hilfsfunktionen ---------- */
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = n => String(n).padStart(2, '0');
const fmt = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const today = () => fmt(new Date());
const addDays = (ds, n) => { const [y, m, d] = ds.split('-').map(Number); return fmt(new Date(y, m - 1, d + n)); };
const diffDays = (a, b) => { const p = s => { const [y, m, d] = s.split('-').map(Number); return Date.UTC(y, m - 1, d); }; return Math.round((p(b) - p(a)) / 864e5); };
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const translit = w => [...w].map(c => LM[c] ? LM[c].tr : c).join('');
const byTr = t => L.find(x => x.tr === t);
const deDate = s => { const [y, m, d] = s.split('-'); return d + '.' + m + '.' + y; };
const deKey = s => s.replace(/\s*\(.*?\)/g, '').trim().toLowerCase();
const tagCls = k => k === 'e' ? 'e' : k === 'a' ? 'a' : '';

/* ---------- Zustand ---------- */
const KEY = 'ka-app-v1';
function fresh() {
  return { v: 1, onboarded: false,
    settings: { newPerDay: 3, newVocab: 6, minutes: 15, answer: 'mixed', translit: 'tap', strict: true, tts: true, parallel: false, target: '2027-09-01' },
    cards: {}, intro: [], vintro: [], introDate: {}, log: {}, streak: { n: 0, last: null }, conf: {}, updatedAt: 0 };
}
function normalize(s) {
  const f = fresh(); if (!s || typeof s !== 'object') return f;
  s.settings = Object.assign(f.settings, s.settings || {});
  for (const k of ['cards', 'introDate', 'log', 'conf']) if (!s[k] || typeof s[k] !== 'object') s[k] = {};
  s.intro = Array.isArray(s.intro) ? s.intro.filter(g => LM[g]) : [];
  s.vintro = Array.isArray(s.vintro) ? s.vintro.filter(id => VM[id]) : [];
  if (!s.streak) s.streak = { n: 0, last: null };
  return Object.assign(f, s);
}
let S = fresh();
try { const raw = localStorage.getItem(KEY); if (raw) S = normalize(JSON.parse(raw)); } catch (e) { }
function save() { S.updatedAt = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } }
try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) { }

/* ---------- Lernlogik ---------- */
const dayLog = d => { const l = S.log[d] || (S.log[d] = {}); for (const k of ['r', 'w', 'n', 'nv', 'x', 'xv']) if (typeof l[k] !== 'number') l[k] = 0; if (typeof l.done !== 'boolean') l.done = false; return l; };
const bases = () => [...S.intro, ...S.vintro];
const cardIds = () => bases().flatMap(b => [b + '|r', b + '|p']).filter(id => S.cards[id]);
const dueCards = () => { const t = today(); return cardIds().filter(id => S.cards[id].due <= t).sort((a, b) => S.cards[a].box - S.cards[b].box || S.cards[a].due.localeCompare(S.cards[b].due)); };
function st(base) { const a = S.cards[base + '|r'], b = S.cards[base + '|p']; if (!a && !b) return 0; const m = Math.min(a ? a.box : 0, b ? b.box : 0); return m <= 1 ? 1 : m <= 3 ? 2 : 3; }
const letterState = g => S.intro.includes(g) ? st(g) : 0;
const itemState = id => S.vintro.includes(id) ? st(id) : 0;
function addCards(base) { const t = today(); for (const d of ['r', 'p']) if (!S.cards[base + '|' + d]) S.cards[base + '|' + d] = { box: 0, due: t, r: 0, w: 0 }; S.introDate[base] = t; }
function introduce(g) { if (S.intro.includes(g)) return; S.intro.push(g); addCards(g); dayLog(today()).n++; save(); }
function introduceV(id) { if (S.vintro.includes(id)) return; S.vintro.push(id); addCards(id); dayLog(today()).nv++; save(); }
function grade(id, ok) { const c = S.cards[id]; if (!c) return; const t = today(); if (ok) { c.box = Math.min(7, c.box + 1); c.r++; } else { c.box = 1; c.w++; } c.due = addDays(t, IV[c.box]); c.last = t; }
const alphaDone = () => S.intro.length >= ORDER.length;
const vocabOpen = () => alphaDone() || S.settings.parallel;

function planInfo() {
  const t = today(), lg = dayLog(t), due = dueCards(), s = S.settings;
  const remaining = ORDER.filter(g => !S.intro.includes(g));
  const remV = VOC.filter(v => !S.vintro.includes(v.id));
  const weakL = S.intro.filter(g => S.introDate[g] !== t && st(g) === 1).length;
  const weakV = S.vintro.filter(id => S.introDate[id] !== t && st(id) === 1).length;
  const backlog = due.length > s.minutes * 3;
  let allowL = Math.max(0, s.newPerDay + lg.x - lg.n), allowV = vocabOpen() ? Math.max(0, s.newVocab + lg.xv - lg.nv) : 0, reason = '';
  if (backlog && (allowL || allowV) && (remaining.length || remV.length)) { allowL = 0; allowV = 0; reason = 'Heute stehen viele Wiederholungen an. Erst aufholen – Neues gibt es morgen wieder.'; }
  if (allowL && remaining.length && weakL >= 6) { allowL = 0; reason = weakL + ' Buchstaben sitzen noch nicht sicher. Heute erst festigen, dann geht es mit neuen weiter.'; }
  if (allowV && remV.length && weakV >= 10) { allowV = 0; reason = weakV + ' Vokabeln sitzen noch nicht sicher. Heute erst festigen, dann kommen neue dazu.'; }
  const newL = remaining.slice(0, allowL), newV = remV.slice(0, allowV).map(v => v.id);
  const known = new Set([...S.intro, ...newL]);
  const readable = WORDS.filter(w => [...w[0]].every(c => known.has(c))).length;
  return { due, newL, newV, reason, remaining, remV, reading: !alphaDone() && readable >= 3 };
}
const typable = v => v.ka.split(' ').length <= 2 && translit(v.ka).length <= 18;
function cardItem(cid, gr) {
  const base = cid.slice(0, -2), d = cid.slice(-1), box = S.cards[cid].box, a = S.settings.answer;
  if (base.startsWith('v:')) {
    const v = VM[base];
    if (d === 'r') return { t: 'vr', id: base, cid, grade: gr };
    if (v.ka.split(' ').length >= 3 && box >= 1) return { t: 'vbuild', id: base, cid, grade: gr };
    if (typable(v) && (a === 'type' || (a === 'mixed' && box >= 2))) return { t: 'vtype', id: base, cid, grade: gr };
    return { t: 'vp', id: base, cid, grade: gr };
  }
  if (d === 'p') return { t: 'pmc', g: base, cid, grade: gr };
  return { t: (a === 'type' || (a === 'mixed' && box >= 2)) ? 'rtype' : 'rmc', g: base, cid, grade: gr };
}
function readingItems(n, prefer) {
  const known = new Set([...S.intro, ...prefer]), pf = new Set(prefer);
  let el = WORDS.filter(w => [...w[0]].every(c => known.has(c))); if (el.length < 3) return [];
  const has = w => [...w[0]].some(c => pf.has(c)) ? 1 : 0;
  el = shuffle(el).sort((a, b) => has(b) - has(a)).slice(0, n);
  const s = S.settings, t = s.translit === 'show' ? 'meaning' : s.answer === 'mc' ? 'readmc' : 'read';
  return el.map(w => ({ t, w }));
}
function buildDaily() {
  const p = planInfo(), cap = S.settings.minutes * 3, items = [];
  const slots = Math.max(8, cap - p.newL.length * 4 - p.newV.length * 3 - (p.reading ? 6 : 0));
  shuffle(p.due.slice(0, slots)).forEach(id => items.push(cardItem(id, true)));
  const startedU = new Set(S.intro.map(g => LM[g].u));
  p.newL.forEach(g => { const u = LM[g].u; if (!startedU.has(u)) { items.push({ t: 'unit', u }); startedU.add(u); } items.push({ t: 'intro', g }); items.push({ t: 'rmc', g, cid: g + '|r', grade: true }); });
  shuffle(p.newL).forEach(g => items.push({ t: 'pmc', g, cid: g + '|p', grade: true }));
  if (p.newL.length > 1) shuffle(p.newL).forEach(g => items.push({ t: 'rmc', g, cid: g + '|r', grade: false }));
  const startedLs = new Set(S.vintro.map(id => VM[id].m + '-' + VM[id].li));
  p.newV.forEach(id => { const v = VM[id], k = v.m + '-' + v.li; if (!startedLs.has(k)) { items.push({ t: 'info', m: v.m, li: v.li }); startedLs.add(k); } items.push({ t: 'vintro', id }); items.push({ t: 'vr', id, cid: id + '|r', grade: true }); });
  shuffle(p.newV).forEach(id => items.push({ t: 'vp', id, cid: id + '|p', grade: true }));
  if (p.reading) readingItems(6, p.newL).forEach(x => items.push(x));
  return items;
}
function buildFree() {
  const ids = cardIds(); if (!ids.length) return [];
  const w = ids.slice().sort((a, b) => S.cards[a].box - S.cards[b].box + (Math.random() - .5) * 2);
  return shuffle(w.slice(0, 14).map(id => cardItem(id, false))).concat(alphaDone() ? [] : readingItems(4, []));
}
function buildLesson(m, li) { // gezieltes Üben einer bereits begonnenen Lektion
  const ids = VOC.filter(v => v.m === m && v.li === li && S.vintro.includes(v.id)).flatMap(v => [v.id + '|r', v.id + '|p']);
  return shuffle(ids.map(id => cardItem(id, false)));
}
const buildPlace = () => ORDER.filter(g => !S.intro.includes(g)).map(g => ({ t: 'place', g }));
function markDone() { const t = today(), lg = dayLog(t); if (lg.done) return; lg.done = true; const y = addDays(t, -1); S.streak.n = S.streak.last === y ? S.streak.n + 1 : S.streak.last === t ? S.streak.n : 1; S.streak.last = t; }
const streakNow = () => { const t = today(); return (S.streak.last === t || S.streak.last === addDays(t, -1)) ? S.streak.n : 0; };
function conf(a, b) { if (!b || a === b) return; const k = a + '>' + b; S.conf[k] = (S.conf[k] || 0) + 1; }
const dueOn = d => cardIds().filter(id => S.cards[id].due <= d).length;

/* ---------- Eingabeprüfung ---------- */
const strip = s => String(s).toLowerCase().replace(/[\s?!.,;:„“"«»–—-]/g, '');
function canon(s) {
  s = String(s).toLowerCase().trim().replace(/[’‘`´ʼʻ′]/g, "'");
  s = s.replace(/ž/g, 'zh').replace(/š/g, 'sh').replace(/č/g, 'ch').replace(/ğ/g, 'gh').replace(/x/g, 'kh').replace(/w/g, 'v').replace(/dj/g, 'j').replace(/c(?!h)/g, 'ts');
  return strip(s);
}
function checkTyped(inp, expRaw) {
  const a = canon(inp), exp = strip(expRaw); if (!a) return { ok: false, note: '' }; if (a === exp) return { ok: true, note: '' };
  if (a.replace(/'/g, '') === exp.replace(/'/g, '')) {
    if (S.settings.strict) return { ok: false, note: "Fast! Nur der Apostroph stimmt nicht. Genau der unterscheidet behauchte von ejektiven Lauten, z. B. თ (t) und ტ (t')." };
    return { ok: true, note: 'Achte auf den Apostroph: korrekt ist „' + expRaw + '“.' };
  }
  return { ok: false, note: '' };
}

/* ---------- Antwortoptionen ---------- */
function distractLetters(g, prod) {
  const known = new Set(S.intro), out = [], sim = [...(SIM[g] || '')];
  const add = x => { if (x !== g && !out.includes(x) && out.length < 3) out.push(x); };
  if (prod) { sim.filter(x => known.has(x)).forEach(add); shuffle(S.intro).forEach(add); sim.forEach(add); }
  else { sim.forEach(add); shuffle(S.intro).forEach(add); }
  shuffle(ORDER).forEach(add);
  return shuffle([g, ...out]);
}
function mutate(w) { const cs = [...w]; for (const i of shuffle(cs.map((c, i) => i))) { const s = SIM[cs[i]]; if (s) { cs[i] = s[0]; return cs.join(''); } } return null; }
function readOpts(w) {
  const right = translit(w[0]), o = new Set([right]);
  for (let k = 0; k < 2; k++) { const m = mutate(w[0]); if (m) o.add(translit(m)); }
  const known = new Set(S.intro);
  shuffle(WORDS.filter(x => [...x[0]].every(c => known.has(c)))).forEach(x => { if (o.size < 4) o.add(translit(x[0])); });
  shuffle(WORDS).forEach(x => { if (o.size < 4) o.add(translit(x[0])); });
  return shuffle([...o]);
}
function meaningOpts(w) { const o = new Set([w[1]]); shuffle(WORDS).forEach(x => { if (o.size < 4 && x[1] !== w[1]) o.add(x[1]); }); return shuffle([...o]); }
function vocabPool(v) { // Kandidaten: gleiche Lektion, gleiches Modul, dann alle
  const k = deKey(v.de), ok = x => x.id !== v.id && deKey(x.de) !== k;
  return [...shuffle(VOC.filter(x => ok(x) && x.m === v.m && x.li === v.li)), ...shuffle(VOC.filter(x => ok(x) && x.m === v.m && x.li !== v.li)), ...shuffle(VOC.filter(x => ok(x) && x.m !== v.m))];
}
function vrOpts(v) { const o = [v.de]; for (const x of vocabPool(v)) { if (o.length >= 4) break; if (!o.includes(x.de)) o.push(x.de); } return shuffle(o); }
function vpOpts(v) { const o = [v.id], seen = new Set([v.ka]); for (const x of vocabPool(v)) { if (o.length >= 4) break; if (!seen.has(x.ka)) { o.push(x.id); seen.add(x.ka); } } return shuffle(o); }
function buildTiles(v) {
  const words = v.ka.split(' '), set = new Set(words);
  const extra = shuffle(VOC.filter(x => x.m === v.m && x.id !== v.id).flatMap(x => x.ka.split(' '))).find(w => !set.has(w));
  return shuffle(extra ? [...words, extra] : words);
}

/* ---------- Sprachausgabe (nur mit georgischer Systemstimme) ---------- */
let kaVoice = null;
function findVoice() { try { kaVoice = speechSynthesis.getVoices().find(v => /^ka/i.test(v.lang)) || null; } catch (e) { kaVoice = null; } }
try { if ('speechSynthesis' in window) { findVoice(); speechSynthesis.addEventListener('voiceschanged', findVoice); } } catch (e) { }
const canSpeak = () => !!(kaVoice && S.settings.tts);
function speak(t) { if (!canSpeak()) return; try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.voice = kaVoice; u.lang = kaVoice.lang; u.rate = .8; speechSynthesis.speak(u); } catch (e) { } }
const SPK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 5.5a9 9 0 0 1 0 13"/></svg>';
const spkBtn = t => canSpeak() ? `<button class="spk" data-a="speak" data-v="${esc(t)}" aria-label="Anhören">${SPK}</button>` : '';

/* ---------- Installation ---------- */
let installEvt = null;
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; if (tab === 'home' && !ses) render(); });
const standalone = () => { try { return matchMedia('(display-mode: standalone)').matches || navigator.standalone === true; } catch (e) { return false; } };
const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

/* ---------- Ansichten ---------- */
let tab = 'home', sub = 'abc', ses = null, resetArm = false;
const stateName = ['neu', 'lernend', 'gefestigt', 'sicher'];
function render() {
  document.querySelectorAll('nav button').forEach(b => b.classList.toggle('on', b.dataset.v === tab));
  $('#app').innerHTML = tab === 'home' ? vHome() : tab === 'learn' ? vLearn() : tab === 'stats' ? vStats() : vSettings();
}
function seg(k, opts) { return `<div class="seg">${opts.map(([v, l]) => `<button class="${String(S.settings[k]) === String(v) ? 'on' : ''}" data-a="set" data-k="${k}" data-v="${v}">${l}</button>`).join('')}</div>`; }
function strip33() {
  return `<div class="strip">${ORDER.map(g => `<button class="s${letterState(g)}" data-a="letter" data-v="${g}" aria-label="${esc(LM[g].tr)} – ${stateName[letterState(g)]}">${g}</button>`).join('')}</div>
  <div class="legend"><span><i></i>neu</span><span><i class="s1"></i>lernend</span><span><i class="s2"></i>gefestigt</span><span><i class="s3"></i>sicher</span></div>`;
}
function installHint() {
  if (standalone()) return '';
  if (installEvt) return `<div class="note"><b>Als App installieren:</b> Dann startet sie mit eigenem Icon, im Vollbild und offline. <div class="btns"><button class="btn soft" data-a="install">App installieren</button></div></div>`;
  if (isIOS()) return `<div class="note"><b>Als App installieren:</b> Unten in Safari auf „Teilen“ tippen und „Zum Home-Bildschirm“ wählen. Danach läuft die App mit eigenem Icon und offline.</div>`;
  return `<div class="note"><b>Als App installieren:</b> Im Browser-Menü „App installieren“ bzw. „Zum Startbildschirm hinzufügen“ wählen.</div>`;
}
function vOnboard() {
  const s = S.settings;
  return `<div class="today"><h2>Los geht's – kurz einrichten</h2><p class="mute">Alles lässt sich später unter Einstellungen ändern.</p>
  <div class="set" style="margin-top:14px">
  <div><label class="l" for="tg">Bis wann? (Reise)</label><input type="date" id="tg" data-s="target" value="${esc(s.target)}"></div>
  <div><span class="l">Minuten pro Tag</span>${seg('minutes', [[10, '10'], [15, '15'], [20, '20']])}</div>
  <div><span class="l">Umschrift in lateinischen Buchstaben</span>${seg('translit', [['show', 'immer zeigen'], ['tap', 'auf Antippen'], ['off', 'aus']])}</div>
  <div><span class="l">Kennst du schon georgische Buchstaben?</span>
  <div class="btns"><button class="btn" data-a="onbNo">Nein, von vorn</button><button class="btn ghost" data-a="onbYes">Ja – Einstufungstest</button></div></div>
  </div></div>`;
}
function vHome() {
  if (!S.onboarded) return vOnboard() + installHint() + roadmap();
  const t = today(), lg = dayLog(t), p = planInfo(), s = S.settings, days = diffDays(t, s.target);
  let card;
  if (lg.done) {
    const more = p.remaining.length ? '2 weitere Buchstaben' : p.remV.length ? '4 weitere Vokabeln' : '';
    card = `<div class="today"><h2>Heute erledigt</h2><p class="mute">${lg.r} richtig, ${lg.w} falsch. Morgen fällig: ${dueOn(addDays(t, 1))} Wiederholungen.</p>
    <div class="btns"><button class="btn soft" data-a="free">Freies Üben</button>${more ? `<button class="btn ghost" data-a="extra">${more}</button>` : ''}</div></div>`;
  } else {
    const hasWork = p.newL.length || p.newV.length || p.due.length || p.reading;
    const prevV = p.newV.slice(0, 3).map(id => VM[id]);
    card = `<div class="today"><h2>Deine Lektion für heute</h2>
    <div class="row"><div class="stat"><b>${Math.min(p.due.length, Math.max(8, s.minutes * 3))}</b><span>Wiederholungen</span></div>
    ${p.newL.length || !vocabOpen() ? `<div class="stat"><b>${p.newL.length}</b><span>neue Buchstaben</span></div>` : ''}
    ${vocabOpen() ? `<div class="stat"><b>${p.newV.length}</b><span>neue Vokabeln</span></div>` : ''}
    <div class="stat"><b>~${s.minutes}</b><span>Minuten</span></div></div>
    ${p.newL.length ? `<div class="newg">${p.newL.map(g => `<div class="pop">${g}</div>`).join('')}</div>` : ''}
    ${prevV.length ? `<div class="newv">${prevV.map(v => `<div class="pop"><span class="geo">${esc(v.ka)}</span><small>${esc(v.de)}</small></div>`).join('')}${p.newV.length > 3 ? `<p class="small mute">und ${p.newV.length - 3} weitere</p>` : ''}</div>` : ''}
    ${p.reason ? `<div class="note">${esc(p.reason)}</div>` : ''}
    ${!hasWork ? '<p class="mute">Heute ist nichts fällig. Freies Üben geht immer.</p>' : ''}
    <div class="btns">${hasWork ? '<button class="btn" data-a="start">Lektion starten</button>' : '<button class="btn" data-a="free">Freies Üben</button>'}</div></div>`;
  }
  const left = p.remaining.length ? Math.ceil(p.remaining.length / s.newPerDay) : 0;
  return card + `<section><div class="cards4">
  <div><b>${S.intro.length}/33</b><span>Buchstaben</span></div>
  <div><b>${S.vintro.length}/${VOC.length}</b><span>Vokabeln & Sätze</span></div>
  <div><b>${streakNow()}</b><span>Tage in Folge</span></div>
  <div><b>${days >= 0 ? days : 0}</b><span>Tage bis ${deDate(s.target)}</span></div></div>
  ${left ? `<p class="small mute" style="margin-top:8px">Alphabet komplett eingeführt in etwa ${left} Tagen. Danach starten die Vokabel-Module automatisch.</p>` : ''}</section>
  ${!alphaDone() ? `<section><h3 style="margin-bottom:10px">Dein Alphabet</h3>${strip33()}</section>` : ''}
  ${roadmap()}${installHint()}`;
}
function roadmap() {
  const aS = ORDER.filter(g => letterState(g) === 3).length;
  const rows = [[1, 'Alphabet lesen und schreiben', S.intro.length, 33, aS]].concat(MODULES.map(m => { const it = VOC.filter(v => v.m === m.id); return [m.id, m.title, it.filter(v => S.vintro.includes(v.id)).length, it.length, it.filter(v => itemState(v.id) === 3).length]; }));
  return `<section><h3 style="margin-bottom:10px">Lernpfad</h3><div class="roadmap">${rows.map(([n, t, a, tot, sure]) => `<div class="mod${a > 0 && a < tot ? ' act' : ''}${a === tot ? ' fin' : ''}"><span class="n">${n}</span><div style="flex:1"><b>${esc(t)}</b>
  <div class="mbar"><i class="b1" style="width:${a / tot * 100}%"></i><i class="b2" style="width:${sure / tot * 100}%"></i></div><em>${a}/${tot} eingeführt · ${sure} sicher</em></div></div>`).join('')}</div></section>`;
}
function vLearn() {
  return `<section><div class="seg" style="margin-bottom:16px">${[['abc', 'Alphabet'], ['phr', 'Sprachführer']].map(([v, l]) => `<button class="${sub === v ? 'on' : ''}" data-a="sub" data-v="${v}">${l}</button>`).join('')}</div>
  ${sub === 'abc' ? vAbc() : vPhrase()}</section>`;
}
function vAbc() {
  const triads = [['ბ b', 'ფ p', "პ p'"], ['დ d', 'თ t', "ტ t'"], ['გ g', 'ქ k', "კ k'"], ['ძ dz', 'ც ts', "წ ts'"], ['ჯ j', 'ჩ ch', "ჭ ch'"], ['–', '–', "ყ q'"]];
  return `<h2>Das georgische Alphabet</h2><p class="mute">Mchedruli – 33 Buchstaben in klassischer Reihenfolge. Tippe auf einen Buchstaben für Details.</p>
  <div class="grid" style="margin-top:14px">${L.map(x => `<button class="cell s${letterState(x.g)}" data-a="letter" data-v="${x.g}"><span class="g">${x.g}</span><span class="t">${esc(x.tr)}</span><span class="k">${KIND[x.k]}</span></button>`).join('')}</div>
  <h3 style="margin:24px 0 10px">Gut zu wissen</h3><div class="info">
  <div><b>Keine Großbuchstaben.</b> Es gibt nur eine Form pro Buchstabe. Für Überschriften wird manchmal eine Großbuchstaben-Variante (Mtavruli) verwendet, im Alltag spielt sie keine Rolle.</div>
  <div><b>Geschrieben wie gesprochen.</b> Jeder Buchstabe steht für genau einen Laut. Wer das Alphabet kann, kann jedes Wort korrekt vorlesen.</div>
  <div><b>Fünf Vokale</b> – ა a, ე e, ი i, ო o, უ u. Alle kurz, keine Doppellaute, keine Umlaute.</div>
  <div><b>Die Dreierreihen.</b> Viele Konsonanten gibt es in drei Varianten. Der Apostroph in der Umschrift markiert den ejektiven Laut.
  <div style="overflow-x:auto;margin-top:8px"><table><thead><tr><th>stimmhaft</th><th>behaucht</th><th>ejektiv</th></tr></thead><tbody>${triads.map(r => `<tr>${r.map(c => `<td>${c === '–' ? '–' : `<span class="geo">${c.split(' ')[0]}</span> ${esc(c.split(' ')[1])}`}</td>`).join('')}</tr>`).join('')}</tbody></table></div></div>
  <div><b>Konsonantenhäufungen</b> sind normal, z. B. <span class="geo">მწვრთნელი</span> (mts'vrtneli, Trainer). Einfach Laut für Laut sprechen – ohne eingeschobene Vokale.</div>
  <div><b>Betonung</b> ist im Georgischen schwach ausgeprägt. Sprich am Anfang alle Silben gleichmäßig, das klingt natürlicher als eine deutsche Betonung.</div>
  <div><b>Umschrift.</b> Diese App nutzt die verbreitete Lern-Umschrift mit Apostroph für Ejektive (k', p', t', ts', ch', q'). Auf Schildern in Georgien steht die amtliche Umschrift meist ohne Apostroph – dort sind თ und ტ beide einfach „t“.</div></div>`;
}
function vPhrase() {
  return `<h2>Sprachführer</h2><p class="mute">Alle Inhalte der Module zum Nachschlagen – auch unterwegs und offline. Der Punkt zeigt deinen Lernstand.</p>
  ${MODULES.map(m => `<h3 style="margin:22px 0 8px">Modul ${m.id}: ${esc(m.title)}</h3>${m.lessons.map((l, li) => {
    const it = VOC.filter(v => v.m === m.id && v.li === li), n = it.filter(v => S.vintro.includes(v.id)).length;
    return `<details class="les"><summary><span>${esc(l.t)}</span><span class="small mute">${n}/${it.length}</span></summary>
    <p class="small lesinfo">${esc(l.info)}</p>
    <table class="phr"><tbody>${it.map(v => `<tr><td><i class="dot s${itemState(v.id)}"></i></td><td><span class="geo">${esc(v.ka)}</span><br><span class="small mute">${esc(translit(v.ka))}</span></td><td>${esc(v.de)}${v.note ? `<br><span class="small mute">${esc(v.note)}</span>` : ''}</td><td>${spkBtn(v.ka)}</td></tr>`).join('')}</tbody></table>
    ${n ? `<div class="btns"><button class="btn soft" data-a="lesson" data-v="${m.id}-${li}">Diese Lektion üben</button></div>` : ''}</details>`;
  }).join('')}`).join('')}`;
}
function vStats() {
  const t = today(), sL = [0, 0, 0, 0], sV = [0, 0, 0, 0]; ORDER.forEach(g => sL[letterState(g)]++); VOC.forEach(v => sV[itemState(v.id)]++);
  let r7 = 0, w7 = 0; const days = []; for (let i = 13; i >= 0; i--) { const d = addDays(t, -i), l = S.log[d] || { r: 0, w: 0 }; days.push([d, l.r || 0, l.w || 0]); if (i < 7) { r7 += l.r || 0; w7 += l.w || 0; } }
  const mx = Math.max(1, ...days.map(d => d[1] + d[2])), acc = r7 + w7 ? Math.round(r7 / (r7 + w7) * 100) + ' %' : '–';
  const per = bases().map(b => { let r = 0, w = 0; for (const d of ['r', 'p']) { const c = S.cards[b + '|' + d]; if (c) { r += c.r; w += c.w; } } return [b, r, w, r + w ? r / (r + w) : 0]; }).filter(x => x[1] + x[2] > 0).sort((a, b) => a[3] - b[3]).slice(0, 8);
  const cf = Object.entries(S.conf).sort((a, b) => b[1] - a[1]).slice(0, 6);
  const lbl = b => b.startsWith('v:') ? `<span class="geo sm">${esc(VM[b].ka)}</span>` : `<span class="geo">${b}</span>`;
  return `<section><h2>Statistik</h2><div class="cards4" style="margin-top:14px">
  <div><b>${acc}</b><span>Trefferquote, 7 Tage</span></div><div><b>${streakNow()}</b><span>Tage in Folge</span></div>
  <div><b>${sL[3]}/33</b><span>Buchstaben sicher</span></div><div><b>${sV[3]}/${VOC.length}</b><span>Vokabeln sicher</span></div></div>
  <p class="small mute" style="margin-top:10px">Buchstaben: ${sL[1]} lernend, ${sL[2]} gefestigt, ${sL[0]} neu · Vokabeln: ${sV[1]} lernend, ${sV[2]} gefestigt, ${sV[0]} neu. „Sicher“ heißt: in beiden Richtungen mindestens viermal in Folge richtig.</p></section>
  <section><h3>Antworten der letzten 14 Tage</h3><p class="small mute">Dunkelrot richtig, Safran falsch</p>
  <div class="bars" role="img" aria-label="Antworten pro Tag">${days.map(([d, r, w]) => `<div title="${deDate(d)}: ${r} richtig, ${w} falsch"><i class="w" style="height:${w / mx * 100}%"></i><i style="height:${r / mx * 100}%"></i><small>${d.slice(8)}</small></div>`).join('')}</div></section>
  <section><h3 style="margin-bottom:10px">Am schwächsten</h3>${per.length ? `<div class="lst">${per.map(([b, r, w, q]) => `<div>${lbl(b)}<div class="bar"><i style="width:${Math.round(q * 100)}%"></i></div><span>${Math.round(q * 100)} % (${r + w})</span></div>`).join('')}</div>` : '<p class="mute">Noch keine Daten – starte deine erste Lektion.</p>'}</section>
  <section><h3 style="margin-bottom:10px">Häufigste Buchstaben-Verwechslungen</h3>${cf.length ? `<table><thead><tr><th>gesucht</th><th>gewählt</th><th style="text-align:right">mal</th></tr></thead><tbody>${cf.map(([k, n]) => { const [a, b] = k.split('>'); return `<tr><td><span class="geo">${a}</span> ${esc(LM[a] ? LM[a].tr : '')}</td><td><span class="geo">${b}</span> ${esc(LM[b] ? LM[b].tr : '')}</td><td style="text-align:right">${n}</td></tr>`; }).join('')}</tbody></table>` : '<p class="mute">Noch keine Verwechslungen.</p>'}</section>`;
}
function vSettings() {
  const s = S.settings;
  return `<section><h2>Einstellungen</h2><div class="set" style="margin-top:16px">
  <div><label class="l" for="tg2">Zieldatum (Reise)</label><input type="date" id="tg2" data-s="target" value="${esc(s.target)}"></div>
  <div><span class="l">Minuten pro Tag</span>${seg('minutes', [[10, '10'], [15, '15'], [20, '20']])}<p class="small mute">Bestimmt, wie viele Wiederholungen eine Lektion höchstens enthält (etwa 3 pro Minute).</p></div>
  <div><span class="l">Neue Buchstaben pro Tag</span>${seg('newPerDay', [[2, '2'], [3, '3'], [4, '4'], [5, '5']])}</div>
  <div><span class="l">Neue Vokabeln pro Tag</span>${seg('newVocab', [[4, '4'], [6, '6'], [8, '8'], [10, '10']])}<p class="small mute">Neues kommt nur dazu, wenn das Bisherige halbwegs sitzt und kein Wiederholungsstau besteht.</p></div>
  <label class="sw"><input type="checkbox" data-s="parallel" ${s.parallel ? 'checked' : ''}> Vokabeln schon parallel zum Alphabet lernen</label>
  <div><span class="l">Umschrift bei georgischen Wörtern</span>${seg('translit', [['show', 'immer zeigen'], ['tap', 'auf Antippen'], ['off', 'aus']])}<p class="small mute">Gilt für Übungen. Bei „immer zeigen“ fragen Leseübungen die Bedeutung ab. Bei Buchstaben-Übungen ist die Umschrift die Antwort und bleibt bis dahin verdeckt. Im Sprachführer steht sie immer dabei.</p></div>
  <div><span class="l">Antwortformat</span>${seg('answer', [['mc', 'nur Auswahl'], ['mixed', 'gemischt'], ['type', 'tippen']])}<p class="small mute">„Gemischt“: Neues per Auswahl; sobald es sitzt, tippst du die Umschrift. Längere Sätze baust du aus Wortbausteinen.</p></div>
  <label class="sw"><input type="checkbox" data-s="strict" ${s.strict ? 'checked' : ''}> Apostroph bei Ejektiven muss stimmen (empfohlen)</label>
  <div><label class="sw"><input type="checkbox" data-s="tts" ${s.tts ? 'checked' : ''}> Aussprache vorlesen, wenn verfügbar</label>
  <p class="small mute">${kaVoice ? 'Georgische Stimme gefunden: ' + esc(kaVoice.name) : 'Auf diesem Gerät ist keine georgische Systemstimme verfügbar. Für die Aussprache nutzt du dann deine Hör-App.'}</p></div>
  <div><span class="l">Einstufung</span><button class="btn soft" data-a="onbYes">Einstufungstest Alphabet</button><p class="small mute">Buchstaben, die du sicher erkennst, werden als bekannt übernommen.</p></div>
  <div><span class="l">Sicherung</span><p class="small mute">Dein Fortschritt liegt nur auf diesem Gerät. Sichere ihn ab und zu als Datei oder Text.</p>
  <div class="btns"><button class="btn soft" data-a="exportFile">Als Datei sichern</button><button class="btn soft" data-a="export">Als Text kopieren</button></div>
  <textarea id="bk" aria-label="Sicherung als Text" placeholder="Hier eine Sicherung einfügen …"></textarea>
  <div class="btns"><button class="btn ghost" data-a="import">Text importieren</button><label class="btn ghost" for="bkf">Datei importieren</label><input type="file" id="bkf" accept=".json,application/json,text/plain" hidden></div>
  <p class="small" id="bkmsg"></p></div>
  <div><span class="l">Zurücksetzen</span><button class="btn ghost" data-a="reset">${resetArm ? 'Wirklich alles löschen? Nochmal tippen' : 'Fortschritt zurücksetzen'}</button></div>
  <p class="small mute">Version ${esc(window.KA_VERSION || '')}</p>
  </div></section>`;
}
function letterModal(g) {
  const x = LM[g], s = letterState(g), c1 = S.cards[g + '|r'], c2 = S.cards[g + '|p'];
  $('#modal').innerHTML = `<div class="modal" data-a="close"><div role="dialog" aria-modal="true" aria-label="Buchstabe ${esc(x.tr)}">
  <div class="mhead"><div class="mglyph">${g}</div><button class="x" data-a="close" aria-label="Schließen">×</button></div>
  <h2>${esc(x.tr)} ${spkBtn(x.name)}</h2>
  <p>Name: <span class="geo">${x.name}</span> (${esc(translit(x.name))}) · <span class="tag ${tagCls(x.k)}">${KIND[x.k]}</span></p>
  <p style="font-size:18px">${esc(x.hint)}</p>
  <div class="exw" style="text-align:left"><span class="geo">${x.ex}</span> <b>${esc(translit(x.ex))}</b> – ${esc(x.exDe)} ${spkBtn(x.ex)}</div>
  <p class="small mute" style="margin-top:12px">Einheit ${x.u} · Stand: ${stateName[s]}${c1 ? ` · Erkennen: Stufe ${c1.box}, Zuordnen: Stufe ${c2 ? c2.box : 0}` : ''}</p>
  </div></div>`;
}

/* ---------- Übungs-Engine ---------- */
function startSession(kind, items) { if (!items.length) return; ses = { kind, q: items, i: 0, ok: 0, bad: 0, answered: false, revealed: false, known: [], sel: [] }; document.body.style.overflow = 'hidden'; renderEx(); }
const cur = () => ses.q[ses.i];
function exFrame(body, foot) {
  const pct = Math.round(ses.i / ses.q.length * 100);
  $('#ex').innerHTML = `<div class="ex"><div class="exbar"><button class="x" data-a="quit" aria-label="Beenden">×</button><div class="pb"><i style="width:${pct}%"></i></div><span class="small mute">${ses.i + 1}/${ses.q.length}</span></div>
  <div class="exbody">${body}</div><div id="fb">${foot || ''}</div></div>`;
}
const trLine = ka => { const m = S.settings.translit; return m === 'show' ? `<div class="trline">${esc(translit(ka))}</div>` : m === 'tap' ? `<div class="trline" id="trl"><button class="btn soft mini" data-a="reveal">Umschrift zeigen</button></div>` : '<div class="trline"></div>'; };
const optBtns = (it, label, cls) => `<div class="opts">${it.opts.map((o, i) => `<button class="opt ${cls || ''}" data-a="opt" data-v="${i}" data-i="${i + 1}">${label(o)}</button>`).join('')}</div>`;
function renderEx() {
  if (ses.i >= ses.q.length) return finish();
  ses.answered = false; ses.revealed = false; ses.sel = [];
  const it = cur(), x = it.g ? LM[it.g] : null, v = it.id ? VM[it.id] : null;
  let b = '', f = '';
  const nextBtn = l => `<div class="fb"><div><button class="btn wide" data-a="next">${l}</button></div></div>`;
  switch (it.t) {
    case 'unit': { const u = UNITS[it.u]; b = `<div class="unitc pop"><span class="uN">Alphabet · Einheit ${it.u} von 7</span><h2>${esc(u[0])}</h2><p>${esc(u[1])}</p><p class="mute">Neu: <span class="geo" style="font-size:26px;color:var(--wine)">${ORDER.filter(g => LM[g].u === it.u).join(' ')}</span></p></div>`; f = nextBtn("Los geht's"); break; }
    case 'info': { const m = MODULES.find(z => z.id === it.m), l = m.lessons[it.li]; b = `<div class="unitc pop"><span class="uN">Modul ${m.id} · Lektion ${it.li + 1} von ${m.lessons.length}</span><h2>${esc(l.t)}</h2><p>${esc(l.info)}</p></div>`; f = nextBtn("Los geht's"); break; }
    case 'intro': introduce(it.g); b = `<div class="introc pop"><p class="kick">Neuer Buchstabe · Einheit ${x.u}</p><div class="glyph">${x.g}</div><div class="tr">${esc(x.tr)} ${spkBtn(x.name)}</div>
      <p>Name: <span class="geo">${x.name}</span> (${esc(translit(x.name))}) · <span class="tag ${tagCls(x.k)}">${KIND[x.k]}</span></p><p class="hint">${esc(x.hint)}</p>
      <div class="exw"><span class="geo">${x.ex}</span> ${spkBtn(x.ex)}<br><b>${esc(translit(x.ex))}</b> – ${esc(x.exDe)}</div></div>`; f = nextBtn('Verstanden'); break;
    case 'vintro': introduceV(it.id); b = `<div class="introc pop"><p class="kick">Neu</p><div class="word">${esc(v.ka)}</div><div class="trline">${esc(translit(v.ka))} ${spkBtn(v.ka)}</div>
      <p class="vde">${esc(v.de)}</p>${v.note ? `<p class="mute">${esc(v.note)}</p>` : ''}</div>`; f = nextBtn('Verstanden'); break;
    case 'rmc': case 'place': it.opts = it.opts || distractLetters(it.g, false);
      b = `<p class="q">${it.t === 'place' ? 'Einstufung: ' : ''}Welcher Laut ist das?</p><div class="glyph">${x.g}</div>${optBtns(it, g => esc(LM[g].tr))}${it.t === 'place' ? '<div class="btns"><button class="btn ghost" data-a="opt" data-v="?">Weiß ich nicht</button></div>' : ''}`; break;
    case 'pmc': it.opts = it.opts || distractLetters(it.g, true);
      b = `<p class="q">Welcher Buchstabe ist das?</p><div class="latin">${esc(x.tr)}</div><p><span class="tag ${tagCls(x.k)}">${KIND[x.k]}</span></p>${optBtns(it, g => g, 'g')}`; break;
    case 'rtype': b = `<p class="q">Tippe die Umschrift</p><div class="glyph">${x.g}</div>${typeBox()}`; break;
    case 'read': b = `<p class="q">Lies das Wort und tippe die Umschrift</p><div class="word">${esc(it.w[0])}</div>${S.settings.translit === 'tap' ? trLine(it.w[0]) : '<div class="trline"></div>'}${typeBox()}`; break;
    case 'readmc': it.opts = it.opts || readOpts(it.w); b = `<p class="q">Wie liest man das?</p><div class="word">${esc(it.w[0])}</div>${optBtns(it, o => esc(o), 'd')}`; break;
    case 'meaning': it.opts = it.opts || meaningOpts(it.w); b = `<p class="q">Was bedeutet das?</p><div class="word">${esc(it.w[0])}</div><div class="trline">${esc(translit(it.w[0]))}</div>${optBtns(it, o => esc(o), 'd')}`; break;
    case 'vr': it.opts = it.opts || vrOpts(v); b = `<p class="q">Was bedeutet das?</p><div class="word">${esc(v.ka)}</div>${trLine(v.ka)}${optBtns(it, o => esc(o), 'd')}`; break;
    case 'vp': it.opts = it.opts || vpOpts(v); b = `<p class="q">Wie sagt man auf Georgisch?</p><p class="vde">${esc(v.de)}</p>${optBtns(it, id => `<span class="geo">${esc(VM[id].ka)}</span>${S.settings.translit === 'show' ? `<small>${esc(translit(VM[id].ka))}</small>` : ''}`, 'k')}`; break;
    case 'vtype': b = `<p class="q">Wie sagt man auf Georgisch? Tippe die Umschrift</p><p class="vde">${esc(v.de)}</p>${typeBox()}`; break;
    case 'vbuild': it.tiles = it.tiles || buildTiles(v); b = `<p class="q">Bau den Satz auf Georgisch</p><p class="vde">${esc(v.de)}</p><div class="answer" id="ans"></div><div class="pool" id="pool"></div><div class="btns"><button class="btn" data-a="checkBuild" id="cb" disabled>Prüfen</button></div>`; break;
  }
  exFrame(b, f);
  if (it.t === 'vbuild') drawTiles();
  const inp = $('#ti'); if (inp) setTimeout(() => { try { inp.focus(); } catch (e) { } }, 60);
}
function typeBox() { return `<form class="typein" data-f="type" autocomplete="off"><input id="ti" type="text" inputmode="text" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="Umschrift"><button class="btn" type="submit">Prüfen</button></form><p class="help">Ejektive mit Apostroph: k' p' t' ts' ch' q'</p>`; }
function drawTiles() {
  const it = cur(); if (!it || !it.tiles) return;
  $('#ans').innerHTML = ses.sel.length ? ses.sel.map((ti, k) => `<button class="tile" data-a="untile" data-v="${k}"${ses.answered ? ' disabled' : ''}>${esc(it.tiles[ti])}</button>`).join('') : '<span class="small mute">Tippe die Wörter in der richtigen Reihenfolge an</span>';
  $('#pool').innerHTML = it.tiles.map((w, i) => `<button class="tile" data-a="tile" data-v="${i}"${ses.sel.includes(i) || ses.answered ? ' disabled' : ''}>${esc(w)}</button>`).join('');
  const cb = $('#cb'); if (cb) cb.disabled = !ses.sel.length || ses.answered;
}
function rightValue(it) {
  switch (it.t) {
    case 'rmc': case 'place': case 'pmc': return it.g;
    case 'readmc': return translit(it.w[0]);
    case 'meaning': return it.w[1];
    case 'vr': return VM[it.id].de;
    case 'vp': return it.id;
  }
  return null;
}
function answer(raw) {
  if (!ses || ses.answered) return; const it = cur();
  if (['unit', 'intro', 'info', 'vintro'].includes(it.t)) return;
  ses.answered = true;
  let ok = false, note = '', chosenG = null, given = raw, rightShow = '';
  const isMC = it.opts && raw !== '?' && /^\d+$/.test(String(raw));
  const val = isMC ? it.opts[Number(raw)] : raw;
  const v = it.id ? VM[it.id] : null;
  switch (it.t) {
    case 'rmc': case 'place': ok = val === it.g; if (!ok && val !== '?') chosenG = val; rightShow = LM[it.g].tr; break;
    case 'pmc': ok = val === it.g; if (!ok) chosenG = val; rightShow = it.g + ' (' + LM[it.g].tr + ')'; break;
    case 'rtype': { rightShow = LM[it.g].tr; const r = checkTyped(val, rightShow); ok = r.ok; note = r.note; if (!ok) { const o = byTr(canon(val)); chosenG = o && o.g; } break; }
    case 'read': { rightShow = translit(it.w[0]); const r = checkTyped(val, rightShow); ok = r.ok; note = r.note; if (ses.revealed && ok) note = (note ? note + ' ' : '') + 'Mit Umschrift-Hilfe – versuch es nächstes Mal ohne.'; break; }
    case 'readmc': rightShow = translit(it.w[0]); ok = val === rightShow; break;
    case 'meaning': rightShow = it.w[1]; ok = val === rightShow; break;
    case 'vr': rightShow = v.de; ok = val === v.de; if (ses.revealed && ok) note = 'Mit Umschrift-Hilfe.'; break;
    case 'vp': rightShow = v.ka; ok = val === it.id; break;
    case 'vtype': { rightShow = translit(v.ka); const r = checkTyped(val, rightShow); ok = r.ok; note = r.note; break; }
    case 'vbuild': rightShow = v.ka; given = ses.sel.map(i => it.tiles[i]).join(' '); ok = given === v.ka; break;
  }
  if (it.g && chosenG && ses.kind !== 'place') conf(it.g, chosenG);
  if (ses.kind === 'place') { if (ok) ses.known.push(it.g); }
  else {
    const lg = dayLog(today()); if (ok && !ses.revealed) lg.r++; else if (!ok) lg.w++;
    if (it.grade && it.cid) { if (ses.revealed && ok) S.cards[it.cid].due = addDays(today(), 1); else grade(it.cid, ok); }
    if (ok) ses.ok++; else ses.bad++;
    if (!ok && (it.tries || 0) < 2) { const c = Object.assign({}, it, { grade: false, tries: (it.tries || 0) + 1, opts: null, tiles: null }); ses.q.splice(Math.min(ses.i + 3, ses.q.length), 0, c); }
    save();
  }
  const rv = rightValue(it);
  document.querySelectorAll('.opt').forEach(btn => { btn.disabled = true; const o = it.opts ? it.opts[Number(btn.dataset.v)] : null; if (o === rv) btn.classList.add('ok'); else if (isMC && btn.dataset.v === String(raw)) btn.classList.add('no'); });
  const inp = $('#ti'); if (inp) inp.disabled = true;
  if (it.t === 'vbuild') drawTiles();
  feedback(it, ok, val, given, rightShow, note, chosenG);
}
function feedback(it, ok, val, given, rightShow, note, chosenG) {
  let det = '';
  if (it.g) {
    const x = LM[it.g]; det = `<p><span class="geo fbg">${x.g}</span> = <b>${esc(x.tr)}</b> · ${KIND[x.k]} ${spkBtn(x.name)}<br>${esc(x.hint)}</p>`;
    if (!ok && chosenG && LM[chosenG]) det += `<p>Du hast <span class="geo">${chosenG}</span> (${esc(LM[chosenG].tr)}) gewählt.</p>`;
    else if (!ok && it.t === 'rtype' && val) det += `<p>Deine Eingabe: „${esc(val)}“</p>`;
  } else if (it.id) {
    const v = VM[it.id]; det = `<p><span class="geo fbg">${esc(v.ka)}</span> ${spkBtn(v.ka)}<br><b>${esc(translit(v.ka))}</b> – ${esc(v.de)}${v.note ? `<br><span class="mute">${esc(v.note)}</span>` : ''}</p>`;
    if (!ok && (it.t === 'vtype' || it.t === 'vbuild') && given) det += `<p>Deine Antwort: „${esc(given)}“</p>`;
  } else {
    const w = it.w; det = `<p><span class="geo fbg">${esc(w[0])}</span> = <b>${esc(translit(w[0]))}</b> – ${esc(w[1])} ${spkBtn(w[0])}</p>`;
    if (!ok && it.t === 'read' && val) det += `<p>Deine Eingabe: „${esc(val)}“</p>`;
  }
  const dunno = val === '?';
  if (ses.kind === 'place' && dunno) det = `<p><span class="geo fbg">${it.g}</span> = <b>${esc(LM[it.g].tr)}</b> – kommt in den Lektionen dran.</p>`;
  $('#fb').innerHTML = `<div class="fb ${ok ? 'ok' : 'no'}"><div><h3>${ok ? 'Richtig!' : dunno ? 'Kein Problem' : 'Nicht ganz'}</h3>${!ok && !dunno ? `<p>Richtig ist: <b class="${it.id && it.t !== 'vr' && it.t !== 'vtype' ? 'geo' : ''}">${esc(rightShow)}</b></p>` : ''}${note ? `<p><b>${esc(note)}</b></p>` : ''}${det}<button class="btn wide" data-a="next" id="nx">Weiter</button></div></div>`;
  const nx = $('#nx'); if (nx) setTimeout(() => { try { nx.focus(); } catch (e) { } }, 30);
}
function next() { if (!ses) return; ses.i++; renderEx(); }
function finish() {
  const k = ses.kind; let html;
  if (k === 'place') {
    const t = today();
    ses.known.forEach((g, i) => { if (!S.intro.includes(g)) { S.intro.push(g); S.introDate[g] = addDays(t, -1); } for (const d of ['r', 'p']) { const c = S.cards[g + '|' + d]; if (!c || c.box < 2) S.cards[g + '|' + d] = { box: 2, due: addDays(t, 1 + (i % 3)), r: (c ? c.r : 0) + 1, w: c ? c.w : 0 }; } });
    save(); html = `<div class="done"><div class="big">${ses.known.length}</div><h2 style="margin-top:10px">Einstufung fertig</h2><p class="mute">${ses.known.length} Buchstaben wurden als bekannt übernommen und kommen in den nächsten Tagen zur Kontrolle. Den Rest lernst du Schritt für Schritt.</p><div class="btns" style="justify-content:center"><button class="btn" data-a="close-ex">Zur Übersicht</button></div></div>`;
  } else {
    if (k === 'daily') markDone(); save();
    const tot = ses.ok + ses.bad, q = tot ? Math.round(ses.ok / tot * 100) : 100;
    html = `<div class="done"><div class="big">${q} %</div><h2 style="margin-top:10px">${k === 'daily' ? 'Lektion geschafft' : 'Übung beendet'}</h2><p class="mute">${ses.ok} richtig, ${ses.bad} falsch${k === 'daily' ? ' · ' + streakNow() + ' Tage in Folge' : ''}</p>
    <p class="mute">Morgen fällig: ${dueOn(addDays(today(), 1))} Wiederholungen</p><div class="btns" style="justify-content:center"><button class="btn" data-a="close-ex">Zur Übersicht</button></div></div>`;
  }
  $('#ex').innerHTML = `<div class="ex"><div class="exbody">${html}</div></div>`;
}
function closeEx() { ses = null; $('#ex').innerHTML = ''; document.body.style.overflow = ''; render(); }

/* ---------- Sicherung ---------- */
function importText(txt) {
  const m = $('#bkmsg');
  try { const o = JSON.parse(txt); if (!o || !Array.isArray(o.intro)) throw 0; S = normalize(o); save(); render(); $('#bkmsg').textContent = 'Import erfolgreich.'; }
  catch (err) { if (m) m.textContent = 'Das sieht nicht nach einer gültigen Sicherung aus.'; }
}

/* ---------- Ereignisse ---------- */
document.addEventListener('click', e => {
  const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a, v = b.dataset.v;
  if (a === 'close' && b.classList.contains('modal') && e.target !== b) return;
  switch (a) {
    case 'tab': tab = v; resetArm = false; render(); try { window.scrollTo(0, 0); } catch (err) { } break;
    case 'sub': sub = v; render(); break;
    case 'start': startSession('daily', buildDaily()); break;
    case 'free': startSession('free', buildFree()); break;
    case 'lesson': { const [m, li] = v.split('-').map(Number); startSession('free', buildLesson(m, li)); break; }
    case 'extra': { const lg = dayLog(today()), p = planInfo(); if (p.remaining.length) lg.x += 2; else lg.xv += 4; lg.done = true; save(); startSession('extra', buildDaily()); break; }
    case 'onbNo': S.onboarded = true; save(); render(); break;
    case 'onbYes': { S.onboarded = true; save(); const it = buildPlace(); if (it.length) startSession('place', it); else render(); break; }
    case 'opt': answer(v); break;
    case 'tile': if (ses && !ses.answered) { ses.sel.push(Number(v)); drawTiles(); } break;
    case 'untile': if (ses && !ses.answered) { ses.sel.splice(Number(v), 1); drawTiles(); } break;
    case 'checkBuild': if (ses && ses.sel.length) answer('build'); break;
    case 'next': next(); break;
    case 'quit': case 'close-ex': closeEx(); break;
    case 'reveal': if (ses && !ses.answered) { ses.revealed = true; const it = cur(), ka = it.w ? it.w[0] : VM[it.id].ka; $('#trl').textContent = translit(ka); } break;
    case 'speak': speak(v); break;
    case 'letter': letterModal(v); break;
    case 'close': $('#modal').innerHTML = ''; break;
    case 'install': if (installEvt) { installEvt.prompt(); installEvt.userChoice.finally(() => { installEvt = null; render(); }); } break;
    case 'set': { const k = b.dataset.k; S.settings[k] = ['minutes', 'newPerDay', 'newVocab'].includes(k) ? Number(v) : v; save(); render(); break; }
    case 'export': { const t = $('#bk'); t.value = JSON.stringify(S); t.select(); const m = $('#bkmsg'); try { navigator.clipboard.writeText(t.value).then(() => { m.textContent = 'In die Zwischenablage kopiert.'; }, () => { m.textContent = 'Text ist markiert – bitte manuell kopieren.'; }); } catch (err) { m.textContent = 'Text ist markiert – bitte manuell kopieren.'; } break; }
    case 'exportFile': { try { const blob = new Blob([JSON.stringify(S)], { type: 'application/json' }); const u = URL.createObjectURL(blob); const l = document.createElement('a'); l.href = u; l.download = 'georgisch-sicherung-' + today() + '.json'; document.body.appendChild(l); l.click(); l.remove(); setTimeout(() => URL.revokeObjectURL(u), 2000); $('#bkmsg').textContent = 'Sicherungsdatei erstellt.'; } catch (err) { $('#bkmsg').textContent = 'Datei-Download nicht möglich – nutze „Als Text kopieren“.'; } break; }
    case 'import': importText($('#bk').value); break;
    case 'reset': if (!resetArm) { resetArm = true; render(); } else { resetArm = false; S = fresh(); save(); tab = 'home'; render(); } break;
  }
});
document.addEventListener('submit', e => { const f = e.target.closest('[data-f="type"]'); if (!f) return; e.preventDefault(); const i = $('#ti'); if (i && i.value.trim()) answer(i.value); });
document.addEventListener('change', e => {
  if (e.target.id === 'bkf') { const f = e.target.files && e.target.files[0]; if (f) { const r = new FileReader(); r.onload = () => importText(String(r.result)); r.readAsText(f); } return; }
  const el = e.target.closest('[data-s]'); if (!el) return; const k = el.dataset.s; S.settings[k] = el.type === 'checkbox' ? el.checked : el.value; save(); if (el.type === 'checkbox') render();
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && $('#modal').innerHTML) { $('#modal').innerHTML = ''; return; }
  if (!ses || (e.target && e.target.id === 'ti')) return;
  if (/^[1-4]$/.test(e.key) && !ses.answered) { const b = document.querySelector(`.opt[data-i="${e.key}"]`); if (b) b.click(); }
  else if (e.key === 'Enter') { const n = document.querySelector('[data-a="next"]'); if (n) { e.preventDefault(); n.click(); } }
});
window.addEventListener('focus', () => { if (!ses && tab === 'home') render(); }); // neuer Tag nach Wechsel zurück in die App

render();
window.KA_TEST = { get S() { return S; }, VOC, VM, translit };
})();
