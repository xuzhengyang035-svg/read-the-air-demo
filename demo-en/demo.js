// Read the Air demo (English): the chat on the left plays B's scripted messages; on the right is the real extension side panel (panel.html loads extension/sidepanel)
const $ = (s) => document.querySelector(s);

// ───────── Data shared with the side panel (stands in for chrome.storage) ─────────
window.PR = {
  url: location.href.split('#')[0],
  store: { local: { drafts: [], burned: 0 }, session: { analysis: null, tone: null, face: null } },
  listeners: [],
  set(area, obj) {
    const changes = {};
    for (const [k, v] of Object.entries(obj)) { changes[k] = { oldValue: this.store[area][k], newValue: v }; this.store[area][k] = v; }
    this.listeners.forEach(l => { try { l(changes, area); } catch (e) { console.warn(e); } });
  },
  toTab(p) { if (p.type === 'replace') replaceInput(p.text); },
  tone(text) { setTone(text); },
};

// ───────── Script ─────────
const S = { scene: null, replyIdx: 0, auto: true, minutes: 0, lastB: '' };
const START = { 1: 21 * 60 + 40, 2: 23 * 60 + 10, 3: 23 * 60 + 20 };
const clock = () => { const m = ((S.minutes % 1440) + 1440) % 1440; return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };
const tick = (n) => { S.minutes += n; $('#clock').textContent = clock(); };
const simTime = () => { const d = new Date(); d.setHours(Math.floor(S.minutes / 60) % 24, S.minutes % 60, 0, 0); return d.getTime(); };

const msgs = $('#msgs'), input = $('#input');
function addMsg(who, text) {
  const row = document.createElement('div');
  row.className = 'msg' + (who === 'a' ? ' me' : '');
  row.innerHTML = `<div class="ava">${who === 'a' ? 'A' : 'B'}</div><div class="bub"></div>`;
  row.querySelector('.bub').textContent = text;
  msgs.appendChild(row); msgs.scrollTop = 1e9;
}
function bSays(m, delay = 1400) {
  $('#typingHint').textContent = 'B is typing…';
  setTimeout(() => {
    $('#typingHint').textContent = '';
    tick(1 + Math.floor(Math.random() * 3));
    addMsg('b', m.text);
    S.lastB = m.text;
    // the extension reads this message: emotion + reply suggestions
    PR.set('session', { analysis: { pending: true, message: m.text } });
    readB(m);
  }, delay);
}
// read B's message with the extension's local model; the scripted reading is only a fallback if the model can't load
async function readB(m) {
  const t0 = Date.now();
  let r = null;
  try { r = window.LocalModel && await window.LocalModel.reading(m.text); } catch (e) { console.warn('[local model]', e); }
  const a = r ? { engine: 'local', ...r } : { engine: 'demo', emotion: m.emotion, guess: m.guess, also: m.also, tags: m.tags, suggestions: m.sugg };
  setTimeout(() => {
    if (PR.store.session.analysis && PR.store.session.analysis.message !== m.text) return;   // a newer message is already being read
    PR.set('session', { analysis: { ...a, message: m.text, time: Date.now() } });
  }, Math.max(0, 700 - (Date.now() - t0)));
}
function nextB() {
  if (!S.scene) return;
  const list = STORY[S.scene].replies;
  if (S.replyIdx < list.length) bSays(list[S.replyIdx++], 500);
}
function send() {
  const t = input.value.trim(); if (!t) return;
  addMsg('a', t);
  dropSent(t);
  input.value = ''; tr.peak = tr.last = ''; tr.deleting = false; clearTimeout(tr.idle);
  setTone('');
  tick(1);
  if (S.auto && S.scene) { const list = STORY[S.scene].replies; if (S.replyIdx < list.length) bSays(list[S.replyIdx++], 1800); }
}
$('#send').onclick = send;
// same as the extension: sending almost the same words as a draft saved in the last 5 minutes means it was said after all
const words = (t) => t.toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, ' ').split(/\s+/).filter(Boolean);
function similar(a, b) {
  if (/[\u4e00-\u9fff]/.test(a + b)) { const A = new Set(a.replace(/\s/g, '')), B = new Set(b.replace(/\s/g, '')); return [...A].filter(x => B.has(x)).length / Math.max(A.size, 1); }
  const A = words(a), B = new Set(words(b)); return A.filter(x => B.has(x)).length / Math.max(A.length, 1);
}
function dropSent(text) {
  const drafts = PR.store.local.drafts;
  const keep = drafts.filter(d => !(d.status === 'open' && Date.now() - d.real < 300000 && similar(d.text, text) >= 0.8));
  if (keep.length !== drafts.length) PR.set('local', { drafts: keep });
}
input.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); send(); } });

function startScene(n, hold) {
  S.scene = n; S.replyIdx = 0; S.minutes = START[n];
  msgs.innerHTML = `<div class="tm">${clock()}</div>`; $('#clock').textContent = clock();
  input.value = ''; tr.peak = tr.last = ''; setTone('');
  document.querySelectorAll('[data-scene]').forEach(b => b.classList.toggle('on', +b.dataset.scene === n));
  if (!hold) STORY[n].opening.forEach((m, i) => bSays(m, 900 + i * 900));
  input.focus();
}

// ───────── How what you're typing might read ─────────
// Uses the extension's real local model (model.js) once it has loaded; until then, a simple keyword check.
function toneOf(t) {
  const M = window.LocalModel;
  if (M && M.cache.has(t)) return M.cache.get(t);
  return keywordTone(t);
}
function keywordTone(t) {
  const s = t.toLowerCase();
  if (/who are you|defending|so annoying|shut up/.test(s)) return { emotion: '生气', note: 'This might come across as sharp.' };
  if (/a bit much|too far/.test(s)) return { emotion: '生气', note: 'This might make them feel worse.' };
  if (/hurt|upset me/.test(s)) return { emotion: '伤心', note: '' };
  if (/^(mm|ok|k|fine|sure|okay)[.!]?$|overthink|it's fine|it’s fine/.test(s)) return { emotion: '平静', note: 'This might read as a little dismissive.' };
  if (/homework|tired|no time|might not have time/.test(s)) return { emotion: '焦虑', note: '' };
  if (/love|haha|thanks|heard it/.test(s)) return { emotion: '开心', note: '' };
  if (/must have been hard|take your time|get some rest|it's okay|i know/.test(s)) return { emotion: '关心', note: '' };
  if (s.includes('?')) return { emotion: '疑问', note: '' };
  return { emotion: '平静', note: '' };
}
let toneTimer = 0, toneText = '';
function setTone(text) {
  clearTimeout(toneTimer);
  toneText = text;
  toneTimer = setTimeout(async () => {
    const t = text.trim();
    if (!t) return PR.set('session', { tone: null });
    const M = window.LocalModel;
    let r;
    if (M && M.ready) { try { r = { engine: 'local', ...(await M.tone(t)) }; } catch (e) { console.warn(e); } }
    else if (M) M.load();
    if (!r) r = { engine: 'demo', ...keywordTone(t) };
    if (toneText === text) PR.set('session', { tone: { text: t, ...r } });
  }, text ? 400 : 0);
}
// when the model finishes loading, re-read whatever is in the box
window.addEventListener('localmodelready', () => { if (toneText.trim()) setTone(toneText); });

// ───────── Drafts: saved once when you finish deleting (same logic as the extension) ─────────
const tr = { peak: '', last: '', deleting: false, composing: false, idle: 0 };
let uid = 0;
function saveDraft(text, how) {
  text = text.trim(); if (text.length < 2) return;
  const drafts = PR.store.local.drafts;
  if (drafts.some(d => d.text.startsWith(text) && Date.now() - d.real < 180000)) return;   // don't save again a fragment saved halfway through deleting
  const face = PR.store.session.face;
  const d = {
    id: 'demo-' + (++uid) + '-' + Date.now(), text, how, time: simTime(), real: Date.now(),
    url: PR.url, host: 'demo', title: 'demo', anchor: S.lastB,
    emo: toneOf(text).emotion, face: face && Date.now() - face.t < 4000 ? face : null, status: 'open',
  };
  PR.set('local', { drafts: [...drafts, d] });
  const sv = $('#saved'); sv.classList.add('on'); clearTimeout(sv._t); sv._t = setTimeout(() => sv.classList.remove('on'), 1600);
}
// suggestions inserted from the side panel are not your own words: replacing or deleting them is never a draft
const suggested = [];
const squash = (t) => (t || '').replace(/\s+/g, ' ').trim().toLowerCase();
const fromSuggestion = (t) => { t = squash(t); return suggested.some(sg => t === sg || (t.includes(sg) && sg.length >= t.length * 0.7)); };
const minRemoved = (t) => /[\u4e00-\u9fff]/.test(t) ? 3 : 8;
function commit() {
  const removed = tr.peak.length - tr.last.length, keep = tr.peak.trim();
  // same rule as the extension: enough removed, and either the box cleared or close to half deleted
  if (!fromSuggestion(keep) && keep.length >= 4 && removed >= minRemoved(keep) && (tr.last.trim() === '' || removed >= tr.peak.length * 0.4))
    saveDraft(tr.peak, removed >= tr.peak.length / 2 ? 'deleted' : 'rewritten');
  tr.peak = tr.last; tr.deleting = false;
}
function onInput() {
  if (tr.composing) return;
  const cur = input.value;
  if (cur.length > tr.last.length) { if (tr.deleting) commit(); tr.peak = cur; }
  else if (cur.length < tr.last.length) tr.deleting = true;
  tr.last = cur;
  clearTimeout(tr.idle); tr.idle = setTimeout(() => { if (tr.deleting) commit(); }, 1500);
  setTone(cur);
}
input.addEventListener('input', onInput);
input.addEventListener('compositionstart', () => { tr.composing = true; });
input.addEventListener('compositionend', () => { tr.composing = false; setTimeout(onInput, 0); });

// a suggestion was clicked in the side panel: keep your own words as a draft, then put the suggestion in the box
function replaceInput(text) {
  const cur = input.value.trim();
  if (cur.length >= 4 && !fromSuggestion(cur)) saveDraft(cur, 'replaced by a suggestion');
  suggested.push(squash(text)); if (suggested.length > 20) suggested.shift();
  clearTimeout(tr.idle); tr.deleting = false;
  input.value = text; tr.peak = tr.last = text; setTone(text); input.focus();
}

// ───────── Controls ─────────
document.querySelectorAll('[data-scene]').forEach(b => b.onclick = () => startScene(+b.dataset.scene));
$('#next').onclick = nextB;
$('#auto').onclick = () => { S.auto = !S.auto; $('#auto').classList.toggle('on', S.auto); };
document.addEventListener('keydown', (e) => {
  if (e.target === input) return;
  if (['1', '2', '3'].includes(e.key)) startScene(+e.key);
  else if (e.key === 'ArrowRight' || e.key.toLowerCase() === 'n') nextB();
  else if (e.key.toLowerCase() === 'a') $('#auto').click();
  else if (e.key.toLowerCase() === 'h') $('#ctrl').hidden = !$('#ctrl').hidden;
  else if (e.key.toLowerCase() === 'r') PR.set('local', { drafts: [], burned: 0 });
});

// ───────── For screen recording: fake cursor ─────────
if (/[?&]rec=1/.test(location.search)) {
  document.body.classList.add('rec');
  const cur = document.getElementById('fakeCursor');
  const put = (x, y, hide) => { cur.style.left = x + 'px'; cur.style.top = y + 'px'; cur.classList.toggle('off', !!hide); };
  document.addEventListener('mousemove', (e) => put(e.clientX, e.clientY), true);
  const fr = document.getElementById('panel');
  const hook = () => {
    try {
      const d = fr.contentDocument; if (!d || d.__hooked) return; d.__hooked = true;
      d.addEventListener('mousemove', (e) => {
        const r = fr.getBoundingClientRect(), mind = d.querySelector('#page-mind.on');
        const overMind = mind && e.target.closest && e.target.closest('#page-mind') && !e.target.closest('.card');
        put(r.left + e.clientX, r.top + e.clientY, overMind);
      }, true);
    } catch (e) {}
  };
  setInterval(hook, 500);
}

// interface used by the screen-recording script
window.DEMO = {
  start: (n, hold) => startScene(n, hold),
  opening: (delay = 600) => STORY[S.scene].opening.forEach((m, i) => bSays(m, delay + i * 900)),
  drafts: () => PR.store.local.drafts,
  seedKept: (list) => PR.set('local', { drafts: [...PR.store.local.drafts, ...list.map((t, i) => ({ id: 'kept-' + i, text: t, how: 'deleted', time: simTime() - 86400000, real: 0, url: PR.url, host: 'demo', title: 'demo', anchor: '', emo: toneOf(t).emotion, face: null, status: 'kept' }))] }),
  clear: () => PR.set('local', { drafts: [], burned: 0 }),
};
