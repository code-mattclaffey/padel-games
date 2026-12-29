const $ = s => document.querySelector(s), app = $('#app'), dlg = $('#dlg');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const LIMITS = { courts: [1, 3], points: [4, 99], games: [1, 24] };
// The host chooses players. The stored number is games, which starts as players minus one. More can be added while playing.
const PLAYERS = [4, 13], sizeOf = t => Math.max(PLAYERS[0], Math.min(PLAYERS[1], t.games + 1));
const recall = (k, d) => { try { return JSON.parse(localStorage.getItem('xp:' + k)) ?? d; } catch { return d; } };
const keep = (k, v) => { try { localStorage.setItem('xp:' + k, JSON.stringify(v)); } catch {} };

let screen = '', id = null, T = null, stop = null, view = null, asPlayer = false, editing = false;
let draft = { name: '', theme: 'padel', courts: 3, points: 24, games: 12, ...recall('draft', {}) };
if (!THEMES[draft.theme]) draft.theme = 'padel';
// Changes theme on the start screen. A name still at its default follows the theme.
function setTheme(t) { if (!draft.name.trim() || Object.values(THEMES).some(x => x.name === draft.name)) draft.name = THEMES[t].name; draft.theme = t; keep('draft', draft); }
setTheme(draft.theme);
let mine = { name: '', avatar: 'elf-1', ...recall('me', {}) };

const isHost = () => T.host === store.uid && !asPlayer;
// Which game this device is showing. The host's device is always on the current one.
const shownGame = () => Math.min(isHost() ? T.round : view ?? T.round, gamesFor(T, T.seats.length) - 1);
const myId = () => LIVE ? store.uid : 'visitor';
let toastTimer;
function toast(m) { $('#toast').textContent = m; clearTimeout(toastTimer); toastTimer = setTimeout(() => $('#toast').textContent = '', 4500); }
function fail(e) { console.error(e); toast(/permission/i.test(e?.message + e?.code) ? 'That change was not allowed. Try it on the device that created the tournament.' : 'Could not save. Check the connection and try again.'); }
const save = c => store.update(id, c).catch(fail);

/* ---------- Tournament logic ---------- */
// Anyone can share a tournament link, so never trust what is stored: numbers are forced to be numbers before they reach the page.
function tidy(t) {
  if (!t) return t;
  const num = (v, lo, hi) => Math.max(lo, Math.min(hi, Math.trunc(Number(v)) || 0));
  for (const k in LIMITS) t[k] = num(t[k], ...LIMITS[k]);
  t.round = num(t.round, 0, LIMITS.games[1] - 1);
  for (const k in t.scores || {}) t.scores[k] = { a: num(t.scores[k]?.a, 0, t.points), b: num(t.scores[k]?.b, 0, t.points) };
  return t;
}
const playersOf = t => Object.entries(t.players || {}).map(([pid, p]) => ({ pid, ...p })).sort((a, b) => a.at - b.at || (a.pid < b.pid ? -1 : 1));
const courtsFor = (t, n) => Math.min(t.courts, Math.floor(n / 4));
// One game fewer than players, so everyone partners everyone once when all courts are full.
const gamesWith = n => n - 1;
const drawFor = (t, n) => { const k = n + '-' + courtsFor(t, n); return ((t.created < DRAWS_IMPROVED && OLD_SCHEDULE[k]) || SCHEDULE[k]).split(' '); };
const gamesFor = (t, n) => Math.min(t.games, drawFor(t, n).length);

// Turns the stored seat order into { courts: [[a, b, c, d]], rest: [] } for one game.
function gameAt(t, r) {
  const n = t.seats.length, c = courtsFor(t, n), code = drawFor(t, n)[r];
  const seats = [...code].map(ch => parseInt(ch, 16)), playing = seats.map(i => t.seats[i]);
  return { courts: Array.from({ length: c }, (_, i) => playing.slice(i * 4, i * 4 + 4)), rest: t.seats.filter(p => !playing.includes(p)) };
}
// Ranked on average points per game, so a rest never costs anyone a place. Can leave one game out.
function standings(t, without) {
  const s = Object.fromEntries(t.seats.map(p => [p, { pid: p, pts: 0, played: 0, wins: 0 }]));
  for (const k in t.scores || {}) {
    const [r, c] = k.split('_').map(Number); if (r === without) continue;
    const { a, b } = t.scores[k];
    gameAt(t, r).courts[c].forEach((p, i) => { const f = i < 2 ? a : b, g = i < 2 ? b : a; s[p].pts += f; s[p].played++; if (f > g) s[p].wins++; });
  }
  const l = Object.values(s); l.forEach(x => x.avg = x.played ? x.pts / x.played : 0);
  l.sort((x, y) => y.avg - x.avg || y.wins - x.wins || t.players[x.pid].name.localeCompare(t.players[y.pid].name));
  l.forEach((x, i) => { const p = l[i - 1]; x.pos = p && p.avg === x.avg && p.wins === x.wins ? p.pos : i + 1; });
  return l;
}
const done = (t, r) => gameAt(t, r).courts.every((_, c) => t.scores?.[r + '_' + c]);
const face = pid => avatar(T.players[pid].avatar, Math.max(0, (T.seats || playersOf(T).map(p => p.pid)).indexOf(pid)));
const nm = pid => esc(T.players[pid].name);

/* ---------- Pieces ---------- */
const steppers = v => `<div class="steps">${[['players', 'Players', sizeOf(v), PLAYERS], ['courts', 'Courts', v.courts, LIMITS.courts], ['points', 'Points per game', v.points, LIMITS.points]].map(([k, l, now, [lo, hi]]) =>
  `<div class="step"><span>${l}</span><div><button type="button" data-do="step" data-k="${k}" data-d="-1" aria-label="Fewer: ${l}" ${now <= lo ? 'disabled' : ''}>−</button><output>${now}</output><button type="button" data-do="step" data-k="${k}" data-d="1" aria-label="More: ${l}" ${now >= hi ? 'disabled' : ''}>+</button></div></div>`).join('')}</div>`;

const picker = (code) => {
  const [ch, tone] = castAs(code, currentTheme).split('-'), hasTone = THEMES[currentTheme].cast.find(c => c.id === ch)?.tones;
  return `<div class="me">${avatar(code)}</div>
  <div class="chars" role="group" aria-label="Character">${THEMES[currentTheme].cast.map((c, i) => `<button type="button" data-do="char" data-v="${c.id}" aria-label="${c.name}" title="${c.name}" aria-pressed="${c.id === ch}">${avatar(c.id + '-' + tone, i)}</button>`).join('')}</div>
  ${hasTone ? `<div class="tones" role="group" aria-label="Skin tone">${TONES.map((t, i) => `<button type="button" data-do="tone" data-v="${i}" aria-label="Skin tone ${i + 1}" aria-pressed="${i == tone}" style="background:${t.skin}"></button>`).join('')}</div>` : ''}`;
};
const star = '<svg class="ic" viewBox="0 0 24 24" role="img" aria-label="Leading"><path d="M12 1l3.200 7 7.800.9-5.800 5.200 1.600 7.600L12 18l-6.800 3.700 1.600-7.600L1 8.900 8.800 8z" fill="#c42c46"/></svg>';
const lastIcon = () => `<svg class="ic" viewBox="0 0 24 24" role="img" aria-label="${THEMES[currentTheme].lastLabel}"><title>${THEMES[currentTheme].lastLabel}</title>${THEMES[currentTheme].lastIcon}</svg>`;
const themePicker = v => `<label class="field theme">Theme<select id="theme">${Object.entries(THEMES).map(([k, t]) => `<option value="${k}" ${k === v ? 'selected' : ''}>${t.label}</option>`).join('')}</select></label>`;

const NAUGHTY = 3; let showAll = false;
function board(title) {
  const now = standings(T), any = now.some(p => p.played), before = T.status === 'live' ? standings(T, T.round) : null;
  const lastAvg = now.at(-1).pos, all = now.every(p => p.played), canCut = T.status === 'live' && all && now.length >= 8, cut = canCut && !showAll;
  const shown = cut ? now.slice(0, -NAUGHTY) : now, bad = now.slice(-NAUGHTY);
  return `<section class="board"><h2>${title}</h2><div class="hd"><span>Player</span><span>Total</span><span>Avg</span></div><ol class="rows">${shown.map(p => {
    const was = before?.find(b => b.pid === p.pid), mv = was?.played && p.played ? was.pos - p.pos : 0;
    const first = any && p.pos === 1, last = all && !first && p.pos === lastAvg;
    return `<li class="row ${first ? 'first' : last ? 'last' : ''}" data-pid="${esc(p.pid)}"><span class="pos">${p.played ? p.pos : ''}</span><span class="who"><i>${face(p.pid)}${first ? star : last ? lastIcon() : ''}</i><em>${nm(p.pid)}</em>${mv ? `<span class="mv ${mv < 0 ? 'dn' : ''}" aria-label="${mv > 0 ? 'Up' : 'Down'} ${Math.abs(mv)}">${mv > 0 ? '▲' : '▼'}${Math.abs(mv)}</span>` : ''}</span><span class="num tot">${p.pts}</span><span class="num avg">${p.played ? p.avg.toFixed(1) : '–'}</span></li>`;
  }).join('')}</ol>${canCut ? `<button class="naughty" data-do="naughty" aria-expanded="${!cut}" aria-label="${cut ? `${THEMES[currentTheme].bottom(NAUGHTY)}: ${bad.map(p => nm(p.pid)).join(', ')}. Show everyone` : THEMES[currentTheme].hideBottom}">${lastIcon()}<span>${cut ? THEMES[currentTheme].bottom(NAUGHTY) : THEMES[currentTheme].hideBottom}</span>${cut ? bad.map(p => `<i>${face(p.pid)}</i>`).join('') : ''}</button>` : ''}</section>`;
}

function court(r, c, four) {
  const s = T.scores?.[r + '_' + c], spots = [[27, 28.5], [73, 28.5], [27, 71.5], [73, 71.5]];
  const label = `Court ${c + 1}: ${four.slice(0, 2).map(nm).join(' and ')} against ${four.slice(2).map(nm).join(' and ')}. ${s ? `Score ${s.a} to ${s.b}. Edit score` : 'Add score'}`;
  return `<button class="court" data-do="score" data-c="${c}" aria-label="${label}"><span class="lab">Court ${c + 1}${s ? '<span>Finished</span>' : ''}</span>
  <span class="turf"><span class="ln s1"></span><span class="ln s2"></span><span class="ln c"></span><span class="net"></span>
  ${four.map((p, i) => `<span class="pl" style="left:${spots[i][0]}%;top:${spots[i][1]}%"><span class="ring">${face(p)}</span><b>${nm(p)}</b></span>`).join('')}
  ${s ? `<span class="sc ${s.a > s.b ? 'win' : ''}" style="top:44%">${s.a}</span><span class="sc ${s.b > s.a ? 'win' : ''}" style="top:56%">${s.b}</span>` : '<span class="tap">Add score</span>'}</span></button>`;
}

/* ---------- Screens ---------- */
function home() {
  const last = recall('last', null);
  return `<main class="home"><div class="hero"><h1>${THEMES[currentTheme].heading}</h1><p>New partner every game, one champion at the end.</p><div class="crew">${THEMES[currentTheme].crew.map((a, i) => `<span>${avatar(a, i)}</span>`).join('')}</div></div>
  <form class="panel" data-form="create"><label class="field">Tournament name<input id="tname" data-keep maxlength="40" value="${esc(draft.name)}" required></label>${themePicker(draft.theme)}${steppers(draft)}<p class="note">${plan(sizeOf(draft), courtsFor(draft, sizeOf(draft)))}</p>
  <button class="btn">Create tournament</button>${last ? `<button type="button" class="link" data-do="resume">Carry on with ${esc(last.name)}</button>` : ''}</form></main>`;
}

const plan = (n, c) => `${n} players on ${c} court${c > 1 ? 's' : ''}, ${gamesWith(n)} games. ${n - c * 4 ? `${n - c * 4} rest${n - c * 4 > 1 ? '' : 's'} each game.` : 'Nobody rests.'}`;
function lobby() {
  const MAX = sizeOf(T), ps = playersOf(T), n = Math.min(ps.length, MAX), c = courtsFor(T, n);
  // Describe the tournament that was set up, not just the people who have joined so far.
  const full = courtsFor(T, MAX), sum = plan(MAX, full) + (T.courts > full ? ` You need ${(full + 1) * 4} players to fill another court.` : '');
  const left = MAX - n, away = n - c * 4;
  const wait = !left ? '' : `Waiting for ${left} more.${n < 4 ? '' : ` Start now with ${n} and you play on ${c} court${c > 1 ? 's' : ''}, with ${away || 'nobody'} resting each game.`}`;
  const url = location.href.split('#')[0] + '#' + id;
  return `<main class="lobby"><header><div><h1>${esc(T.name)}</h1><p>${sum}</p>${wait ? `<p class="wait">${wait}</p>` : ''}</div><button class="btn" data-do="start" ${n < 4 ? 'disabled' : ''}>Start tournament</button></header>
  <div class="lob"><div class="side"><section class="panel"><h2>Join in</h2>${LIVE ? `<div id="qr"></div><p class="url">${esc(url.replace(/^https?:\/\//, ''))}</p><button class="btn alt" data-do="copy" data-v="${esc(url)}">Copy link</button>`
    : `<p style="margin:10px 0 14px">Once Firebase is connected, a QR code and link show here so people can add themselves.</p><div class="acts" style="justify-content:flex-start;margin:0"><button class="btn alt" data-do="asplayer">Try the join screen</button><button class="btn alt" data-do="fill">Add test players</button></div>`}</section>
  <section class="panel setup">${themePicker(currentTheme)}${steppers(T)}</section></div>
  <section class="panel"><h2>${ps.length ? `${n} of ${MAX} players` : 'Players'}</h2><form class="add" data-form="add"><input id="addname" data-keep maxlength="18" placeholder="Add a player" aria-label="Player name" autocomplete="off"><button class="btn">Add</button></form>
  ${ps.length ? `<div class="guests">${ps.map((p, i) => `<button class="guest ${i >= MAX ? 'res' : ''}" data-do="edit" data-v="${esc(p.pid)}" aria-label="Edit ${esc(p.name)}"><span>${avatar(p.avatar, i)}</span><span>${esc(p.name)}</span></button>`).join('')}</div>` : '<p class="empty">No one here yet. Add names above.</p>'}</section></div></main>`;
}

function join() {
  const MAX = sizeOf(T), ps = playersOf(T), i = ps.findIndex(p => p.pid === myId()), me = ps[i];
  if (me && !editing) return `<main class="join"><h1>${esc(T.name)}</h1><section class="panel pick"><div class="you"><span>${avatar(me.avatar, i)}</span><div><h2>${i < MAX ? `You’re in, ${esc(me.name)}` : 'You’re on the reserve list'}</h2><p class="note">${i < MAX ? 'Watch the TV for your first court.' : `All ${MAX} places are taken. You move up if someone drops out.`}</p></div></div><div class="acts"><button class="link" data-do="leave">Leave</button><button class="btn alt" data-do="editme">Change name or character</button></div></section>
  <section class="panel"><h2 style="margin-bottom:14px">Who’s playing</h2><div class="guests">${ps.map((p, j) => `<div class="guest ${j >= MAX ? 'res' : ''}"><span>${avatar(p.avatar, j)}</span><span>${esc(p.name)}</span></div>`).join('')}</div></section></main>`;
  return `<main class="join"><h1>${esc(T.name)}</h1><form class="panel pick" data-form="join"><label class="field">Your name<input id="jname" data-keep maxlength="18" value="${esc(mine.name)}" autocomplete="given-name" required></label>${picker(mine.avatar)}<button class="btn">${me ? 'Save changes' : 'Join tournament'}</button></form></main>`;
}

// Every game in a row, so the host can jump ahead while someone is late and come back later.
function gameStrip(r, total) {
  const tick = '<svg class="tick" viewBox="0 0 20 20" aria-hidden="true"><path d="M4 11l4 4 8-10" fill="none" stroke="currentColor" stroke-width="3.500" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  return `<nav class="games" aria-label="Games">${Array.from({ length: total }, (_, i) => {
    const { courts, rest } = gameAt(T, i), scored = courts.filter((_, c) => T.scores?.[i + '_' + c]).length, full = scored === courts.length;
    const state = full ? 'Finished' : scored ? `${scored} of ${courts.length} scored` : i < T.round ? 'Skipped' : i === T.round ? 'Playing now' : '';
    return `<button class="game ${full ? 'full' : i < T.round ? 'skipped' : ''}" data-do="game" data-v="${i}" ${i === r ? 'aria-current="true"' : ''} aria-label="Game ${i + 1}. ${state ? state + '. ' : ''}${rest.length ? `Resting: ${rest.map(nm).join(', ')}` : 'Nobody rests'}"><span class="no">${i + 1}${full ? tick : i < T.round ? '<small>Skipped</small>' : ''}</span>${rest.length ? `<span class="off">${rest.map(p => `<i>${face(p)}</i>`).join('')}<span><small>Resting</small>${rest.length === 1 ? `<em>${nm(rest[0])}</em>` : ''}</span></span>` : ''}</button>`;
  }).join('')}${total < drawFor(T, T.seats.length).length ? '<button class="game more" data-do="askmore" aria-label="Add games"><span class="no">+</span></button>' : ''}</nav>`;
}
// The next game that still needs a score, going back to skipped ones at the end.
const nextGame = (r, total) => Array.from({ length: total - 1 }, (_, i) => (r + 1 + i) % total).find(i => !done(T, i));

function live() {
  const total = gamesFor(T, T.seats.length), h = isHost(), r = shownGame(), g = gameAt(T, r), full = done(T, r), next = nextGame(r, total);
  return `<main class="live"><header class="top"><h1>${esc(T.name)}</h1><b class="count">Game ${r + 1} of ${total}</b>
  ${full && next === undefined ? '' : '<button class="btn ghost" data-do="askfinish">Finish early</button>'}${r !== T.round ? `<button class="btn alt" data-do="game" data-v="${T.round}">Back to current game</button>` : full ? next === undefined ? '<button class="btn" data-do="finish">Show the winners</button>' : `<button class="btn" data-do="advance" data-v="${next}">Next game</button>` : next === undefined || !h ? '' : `<button class="btn alt" data-do="game" data-v="${next}">Skip for now</button>`}</header>
  ${gameStrip(r, total)}
  <section class="courts" style="--n:${g.courts.length}">${g.courts.map((f, c) => court(r, c, f)).join('')}</section>
  ${g.rest.length ? `<section class="rest"><h2>Resting</h2>${g.rest.map(p => `<div><span>${face(p)}</span>${nm(p)}</div>`).join('')}</section>` : ''}
  ${board('Leaderboard')}</main>`;
}

function finish() {
  const s = standings(T), champs = s.filter(p => p.pos === 1), pod = [[s[1], 's'], [s[0], 'g'], [s[2], 'b']];
  return `<main class="fin"><section><h1>${champs.map(p => nm(p.pid)).join(' and ')} ${champs.length > 1 ? 'win' : 'wins'} ${T.name === THEMES.padel.name ? 'the tournament' : esc(T.name)}</h1>
  <div class="pod">${pod.map(([p, k]) => `<div class="${k}"><span class="ring">${face(p.pid)}</span>${nm(p.pid)}<div class="blk">${p.pos}</div></div>`).join('')}</div>
  ${isHost() ? '<div class="acts"><button class="btn" data-do="new">New tournament</button><button class="btn ghost" data-do="reopen">Back to the games</button></div>' : ''}</section>${board('Final standings')}</main>`;
}

/* ---------- Render, keeping typed text and sliding the leaderboard ---------- */
function render() {
  dress();
  $('#actors').style.display = T?.status === 'live' ? 'none' : ''; // the background match stops while games are on
  const old = {}, typed = {}, act = document.activeElement?.id;
  document.querySelectorAll('.row').forEach(e => old[e.dataset.pid] = e.getBoundingClientRect().top);
  app.querySelectorAll('[data-keep]').forEach(e => typed[e.id] = e.value);
  app.innerHTML = !id ? home() : T === undefined ? '<main class="join"><h1>Loading the tournament</h1></main>'
    : !T ? '<main class="join"><section class="panel pick"><h1>Tournament not found</h1><p>Check the link, or start a new one.</p><button class="btn" data-do="new">New tournament</button></section></main>'
    : T.status === 'lobby' ? (isHost() ? lobby() : join()) : T.status === 'live' ? live() : finish();
  if (asPlayer) app.insertAdjacentHTML('beforeend', '<button class="btn bar" data-do="astv">Back to the TV view</button>');
  for (const k in typed) { const e = document.getElementById(k); if (e) e.value = typed[k]; }
  if (act && typed[act] !== undefined) document.getElementById(act)?.focus();
  const same = screen === T?.status; screen = T?.status;
  if (same && !matchMedia('(prefers-reduced-motion:reduce)').matches) document.querySelectorAll('.row').forEach(e => {
    const d = old[e.dataset.pid] - e.getBoundingClientRect().top;
    if (Math.abs(d) > 2) { e.style.zIndex = d > 0 ? 2 : 1; e.animate([{ transform: `translateY(${d}px)` }, { transform: 'none' }], { duration: 1100, easing: 'cubic-bezier(.3,1.250,.5,1)' }); if (d > 0) e.classList.add('up'); }
  });
  const on = $('.game[aria-current]'); if (on) on.parentNode.scrollLeft = on.offsetLeft - (on.parentNode.clientWidth - on.offsetWidth) / 2;
  const q = $('#qr'); if (q) drawQR(q);
}
let qrLib;
function drawQR(el) {
  qrLib ??= new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'qrcode.js'; s.onload = ok; s.onerror = no; document.head.append(s); });
  qrLib.then(() => { const q = qrcode(0, 'M'); q.addData(location.href.split('#')[0] + '#' + id); q.make(); el.innerHTML = q.createSvgTag({ scalable: true, margin: 3 }); const s = el.firstElementChild; s.classList.add('qr'); s.removeAttribute('width'); s.removeAttribute('height'); }).catch(() => {});
}

/* ---------- Dialogs ---------- */
let D = null;
function scoreDialog(c) {
  const r = shownGame(), s = T.scores?.[r + '_' + c], f = gameAt(T, r).courts[c], a = s ? s.a : Math.ceil(T.points / 2);
  D = { kind: 'score', key: r + '_' + c, a };
  const side = (ps, k, l) => `<div class="big"><div class="duo">${ps.map(p => `<span>${face(p)}</span>`).join('')}</div><span>${ps.map(nm).join(' & ')}</span><div class="ctl"><button type="button" data-do="pt" data-d="${k === 'a' ? -1 : 1}" aria-label="One less for ${l}">−</button><output id="s${k}" aria-live="polite"></output><button type="button" data-do="pt" data-d="${k === 'a' ? 1 : -1}" aria-label="One more for ${l}">+</button></div></div>`;
  dlg.innerHTML = `<form data-form="score"><h2>Court ${c + 1} score</h2><div class="vs">${side(f.slice(0, 2), 'a', 'first pair')}${side(f.slice(2), 'b', 'second pair')}</div><input type="range" id="sr" min="0" max="${T.points}" aria-label="Slide to share the points"><p class="note">The ${T.points} points are shared, so the other side fills in for you.</p>
  <div class="acts">${s ? '<button type="button" class="link" data-do="clear">Clear score</button>' : ''}<button type="button" class="btn alt" data-do="close">Cancel</button><button class="btn">Save score</button></div></form>`;
  setA(a); dlg.showModal(); $('#sr').focus(); // a slider, so phones keep the keyboard away
}
function setA(v) { D.a = Math.max(0, Math.min(T.points, Math.round(+v) || 0)); $('#sa').value = D.a; $('#sb').value = T.points - D.a; $('#sr').value = T.points - D.a; }
function moreDialog(n) {
  const now = gamesFor(T, T.seats.length), most = drawFor(T, T.seats.length).length - now;
  D = { kind: 'more', n: Math.max(1, Math.min(most, n)), now };
  dlg.innerHTML = `<form data-form="more"><h2>Add games</h2><div class="step"><span>How many more?</span><div><button type="button" data-do="more" data-d="-1" aria-label="Fewer" ${D.n <= 1 ? 'disabled' : ''}>−</button><output>${D.n}</output><button type="button" data-do="more" data-d="1" aria-label="More" ${D.n >= most ? 'disabled' : ''}>+</button></div></div><p class="note">That makes ${now + D.n} games. All the scores so far stay, and some partners may repeat.</p><div class="acts"><button type="button" class="btn alt" data-do="close">Cancel</button><button class="btn">Add ${D.n} game${D.n > 1 ? 's' : ''}</button></div></form>`;
  if (!dlg.open) dlg.showModal();
}
function editDialog(pid) {
  if (pid) D = { kind: 'player', pid, avatar: T.players[pid].avatar, name: T.players[pid].name };
  dlg.innerHTML = `<form class="pick" data-form="player"><label class="field">Name<input id="pname" maxlength="18" required value="${esc(D.name)}"></label>${picker(D.avatar)}<div class="acts"><button type="button" class="link" data-do="remove">Remove player</button><button type="button" class="btn alt" data-do="close">Cancel</button><button class="btn">Save player</button></div></form>`;
  if (!dlg.open) dlg.showModal();
}

/* ---------- Actions ---------- */
const taken = (name, not) => playersOf(T).some(p => p.pid !== not && p.name.toLowerCase() === name.toLowerCase());
const nameErr = (name, not) => !name ? 'Enter a name first.' : taken(name, not) ? `There’s already a ${name}. Add an initial.` : '';
const rnd = n => { const a = new Uint32Array(n); crypto.getRandomValues(a); return [...a]; };
const newId = n => rnd(n).map(x => 'abcdefghjkmnpqrstuvwxyz23456789'[x % 31]).join('');
function spare() { // a character nobody has yet
  const used = Object.values(T.players || {}).map(p => castAs(p.avatar, currentTheme)), all = THEMES[currentTheme].cast.flatMap(c => c.tones ? TONES.map((_, i) => c.id + '-' + i) : [c.id + '-1']);
  const free = all.filter(a => !used.includes(a)), kinds = [...new Set(free.map(a => a.split('-')[0]))], fresh = kinds.filter(k => !used.some(u => u.startsWith(k + '-')));
  const k = (fresh.length ? fresh : kinds)[rnd(1)[0] % (fresh.length || kinds.length)], o = free.filter(a => a.startsWith(k + '-')); return o[rnd(1)[0] % o.length];
}
const pickAvatar = f => { if (dlg.open) { D.avatar = f(D.avatar); D.name = $('#pname').value; editDialog(); } else { mine.avatar = f(mine.avatar); render(); } };

const acts = {
  step({ k, d }) {
    const src = id ? T : draft, many = k === 'players', [lo, hi] = many ? PLAYERS : LIMITS[k], v = Math.max(lo, Math.min(hi, (many ? sizeOf(src) : src[k]) + +d)), key = many ? 'games' : k, val = many ? v - 1 : v;
    if (id) save({ [key]: val }); else { draft[key] = val; keep('draft', draft); render(); }
    app.querySelector(`[data-k="${k}"][data-d="${d}"]`)?.focus();
  },
  char: ({ v }) => pickAvatar(a => v + '-' + castAs(a, currentTheme).split('-')[1]),
  tone: ({ v }) => pickAvatar(a => castAs(a, currentTheme).split('-')[0] + '-' + v),
  reload: () => location.reload(),
  resume() { location.hash = recall('last').id; },
  new() { if (T) setTheme(themeNow()); location.hash = draft.theme; },
  copy: ({ v }) => navigator.clipboard.writeText(v).then(() => toast('Link copied'), () => toast('Could not copy. Select the link instead.')),
  asplayer() { asPlayer = true; render(); }, astv() { asPlayer = false; editing = false; render(); },
  editme() { const me = T.players[myId()]; mine = { name: me.name, avatar: me.avatar }; editing = true; render(); },
  leave() { save({ ['players/' + myId()]: null }); },
  fill() { const names = ['Holly', 'Jamal', 'Priya', 'Tom', 'Aisha', 'Callum', 'Sofia', 'Dev', 'Grace', 'Marco', 'Yuki', 'Ellie', 'Noah'].filter(n => !taken(n)).slice(0, Math.max(0, sizeOf(T) - playersOf(T).length)), c = {};
    names.forEach((n, i) => { const p = { name: n, avatar: spare(), at: Date.now() + i }; T.players = { ...T.players, ['t' + i + newId(6)]: p }; }); save({ players: T.players }); },
  start() {
    const seats = playersOf(T).slice(0, sizeOf(T)).map(p => p.pid);
    rnd(seats.length).forEach((x, i) => { const j = i + x % (seats.length - i); [seats[i], seats[j]] = [seats[j], seats[i]]; });
    view = null; save({ seats, games: gamesWith(seats.length), status: 'live', round: 0, scores: null });
  },
  score: ({ c }) => scoreDialog(+c), pt: ({ d }) => setA(D.a + +d),
  clear() { save({ ['scores/' + D.key]: null }); dlg.close(); },
  close: () => dlg.close(), edit: ({ v }) => editDialog(v),
  remove() { save({ ['players/' + D.pid]: null }); dlg.close(); },
  // Any device can move everyone on once a game's scores are in.
  advance({ v }) { view = null; save({ round: +v }); },
  // The host moves everyone to a game; anyone else just looks at it until the host moves on.
  game({ v }) { if (isHost()) save({ round: +v }); else { view = +v === T.round ? null : +v; render(); } $(`.game[data-v="${v}"]`)?.focus({ preventScroll: true }); },
  naughty() { showAll = !showAll; render(); },
  askmore: () => moreDialog(1), more: ({ d }) => { moreDialog(D.n + +d); (dlg.querySelector(`[data-d="${d}"]:enabled`) || dlg.querySelector('.step button:enabled'))?.focus(); },
  askfinish() { dlg.innerHTML = `<h2>Finish now?</h2><p>The winner is whoever leads on average points. Courts without a score don’t count.</p><div class="acts"><button class="btn alt" data-do="close">Keep playing</button><button class="btn" data-do="finish">Finish tournament</button></div>`; dlg.showModal(); },
  finish() { dlg.close(); save({ status: 'done' }); }, reopen() { view = null; save({ status: 'live' }); }
};
document.addEventListener('click', e => { const b = e.target.closest('[data-do]'); if (b && !b.disabled) acts[b.dataset.do](b.dataset); });
document.addEventListener('change', e => {
  if (e.target.id !== 'theme') return;
  if (id) save({ theme: e.target.value, ...(Object.values(THEMES).some(x => x.name === T.name) && { name: THEMES[e.target.value].name }) }); else { setTheme(e.target.value); if ($('#tname')) $('#tname').value = draft.name; if (location.hash.slice(1) !== draft.theme) location.hash = draft.theme; }
  $('#theme')?.focus();
});
document.addEventListener('input', e => {
  const i = e.target.id, v = e.target.value;
  if (i === 'sr') setA(T.points - v);
  else if (i === 'tname') { draft.name = v; keep('draft', draft); } else if (i === 'jname') mine.name = v;
});
const forms = {
  async create() {
    const n = newId(6), name = draft.name.trim() || THEMES[draft.theme].name, b = $('[data-form=create] .btn');
    if (b.disabled) return; b.disabled = true;
    try { await connect(); await store.create(n, { host: store.uid, name, theme: draft.theme, courts: draft.courts, points: draft.points, games: draft.games, status: 'lobby', round: 0, created: store.now() }); keep('last', { id: n, name }); location.hash = n; } catch (e) { fail(e); b.disabled = false; }
  },
  add() {
    const el = $('#addname'), name = el.value.trim(), err = nameErr(name); if (err) return toast(err);
    if (playersOf(T).length >= sizeOf(T)) return toast(`All ${sizeOf(T)} places are taken. Add more in the settings.`);
    el.value = ''; save({ ['players/p' + newId(10)]: { name, avatar: spare(), at: store.now() } }); $('#addname')?.focus();
  },
  join() {
    const name = $('#jname').value.trim(), err = nameErr(name, myId()); if (err) return toast(err);
    mine.name = name; keep('me', mine); editing = false;
    save({ ['players/' + myId()]: { name, avatar: mine.avatar, at: T.players?.[myId()]?.at ?? store.now() } });
  },
  player() {
    const name = $('#pname').value.trim(), err = nameErr(name, D.pid); if (err) return toast(err);
    save({ ['players/' + D.pid + '/name']: name, ['players/' + D.pid + '/avatar']: D.avatar }); dlg.close();
  },
  more() { store.update(id, { games: D.now + D.n }).catch(e => { console.error(e); toast('Could not add games. The Firebase rules may need updating.'); }); dlg.close(); },
  score() { save({ ['scores/' + D.key]: { a: D.a, b: T.points - D.a } }); dlg.close(); }
};
document.addEventListener('submit', e => { e.preventDefault(); forms[e.target.dataset.form]?.(); });

/* ---------- Routing and scenery ---------- */
function go() {
  const h = location.hash.slice(1), themed = Object.hasOwn(THEMES, h);
  if (themed && draft.theme !== h) setTheme(h);
  if (themed && $('#tname')) $('#tname').value = draft.name;
  const next = !themed && /^[a-z0-9]{6}$/.test(h) ? h : null;
  if (next && next === id) return;
  stop?.(); stop = null; id = next; T = undefined; view = null; asPlayer = editing = false; if (dlg.open) dlg.close();
  render();
  if (!id) return;
  const slow = id; setTimeout(() => {
    if (id === slow && T === undefined && !$('#app .panel')) app.innerHTML = '<main class="join"><section class="panel pick"><h1>Still connecting</h1><p>The tournament is safe. Check your signal or switch between Wi-Fi and mobile data, then try again.</p><button class="btn" data-do="reload">Try again</button></section></main>';
  }, 10000);
  let left = false; stop = () => left = true; // in case they leave before the connection is ready
  connect().then(() => { if (!left) stop = store.watch(id, v => { const was = T?.round; T = tidy(v); if (T?.round !== was) view = null; render(); }); }).catch(e => { console.error(e); if (!left) app.innerHTML = '<main class="join"><section class="panel pick"><h1>Could not connect to Firebase</h1><p>Check your connection and refresh. If it keeps happening, check config.js, and that Anonymous sign-in and Realtime Database are switched on.</p></section></main>'; });
}
addEventListener('hashchange', go);

const cv = $('#snow'), cx = cv.getContext('2d'); let bits = [], dressed = '', rallyTime = 0;
// Everyone who has joined takes a turn in the background match; regulars fill in until there are four.
function onCourt() { const all = T ? playersOf(T).slice(0, sizeOf(T)).map(p => p.avatar) : [], crew = THEMES.padel.crew; return all.length >= 4 ? all : [...all, ...crew].slice(0, 4); }
const themeNow = () => T ? (Object.hasOwn(THEMES, T.theme) ? T.theme : 'christmas') : draft.theme;
function dress() { // puts the current theme on the page; does nothing if it is already on
  currentTheme = themeNow(); if (dressed === currentTheme) return; dressed = currentTheme;
  document.documentElement.dataset.theme = currentTheme; document.title = THEMES[currentTheme].heading; $('meta[name=theme-color]').content = THEMES[currentTheme].color;
  $('#scene').innerHTML = THEMES[currentTheme].scene(); RALLY[THEMES[currentTheme].particles === 'rally' ? 'mount' : 'unmount']($('#actors')); size();
}
function size() {
  cv.width = innerWidth; cv.height = innerHeight; $('#lights').innerHTML = THEMES[currentTheme].strip(innerWidth);
  bits = THEMES[currentTheme].particles === 'snow'
    ? Array.from({ length: Math.min(220, innerWidth * innerHeight / 7000) }, () => ({ x: Math.random() * cv.width, y: Math.random() * cv.height, r: .8 + Math.random() ** 2 * 3.6, p: Math.random() * 6.3 }))
    : [];
  for (const s of ['#scene', '#actors']) $(s).setAttribute('viewBox', THEMES[currentTheme].view());
  paint(0);
}
function paint(dt) {
  cx.clearRect(0, 0, cv.width, cv.height);
  if (THEMES[currentTheme].particles === 'snow') {
    cx.fillStyle = '#ffffffd0'; cx.beginPath();
    for (const f of bits) { f.y += (12 + f.r * 14) * dt; f.p += dt * .8; f.x += Math.sin(f.p) * f.r * 5 * dt; if (f.y > cv.height + 5) { f.y = -5; f.x = Math.random() * cv.width; } cx.moveTo(f.x + f.r, f.y); cx.arc(f.x, f.y, f.r, 0, 6.3); }
    return cx.fill();
  }
  if (T?.status === 'live') return;
  rallyTime += dt; RALLY.draw(rallyTime, onCourt());
}
addEventListener('resize', size);
let was = 0; if (!matchMedia('(prefers-reduced-motion:reduce)').matches) requestAnimationFrame(function f(t) { paint(Math.min(.05, (t - was) / 1000)); was = t; requestAnimationFrame(f); });

go();
// On the start screen, begin connecting at the first touch so Create feels instant.
for (const e of ['pointerdown', 'keydown']) addEventListener(e, () => connect().catch(() => {}), { once: true });
if ('serviceWorker' in navigator) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(console.warn));
