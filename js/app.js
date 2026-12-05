import { Chessground } from 'chessground';
import { LineTrainer } from './trainer.js';
import { validateOpening, parseHash, formatHash, resolveSelection, openingsForSide, sideOf } from './openings.js';

const OPPONENT_DELAY_MS = 500;
const $ = (id) => document.getElementById(id);

const state = {
  manifest: [],
  opening: null,
  lineId: null,
  trainer: null,
  pendingTimer: null,
  arrowOn: true,
};

let cg; // created in init(), once stylesheets have loaded and the board has a size

function createBoard() {
  cg = Chessground($('board'), {
    movable: { free: false, showDests: true, events: { after: onUserMove } },
    premovable: { enabled: false },
    drawable: { enabled: true },
    animation: { enabled: true, duration: 200 },
  });
  // chessground caches the board's size; redraw when it changes (window resize, rotation).
  new ResizeObserver(() => cg.redrawAll()).observe($('board'));
}

// ---------- loading ----------

async function fetchJson(path) {
  const res = await fetch(path, { cache: 'no-cache' });
  if (!res.ok) throw new Error(`Could not load ${path} (${res.status})`);
  return res.json();
}

function showErrors(errors) {
  state.errors = errors;
  $('error-banner').hidden = errors.length === 0;
  $('error-banner').textContent = errors.join('\n');
}

/** A line couldn't be loaded: reset to a safe, inert state and add the error to the banner. */
function showBrokenLine(message) {
  state.trainer = null;
  showErrors([...new Set([...(state.errors ?? []), message])]);
  cg.set({ fen: 'start', lastMove: undefined, movable: { color: undefined, dests: new Map() } });
  cg.setAutoShapes([]);
  for (const id of ['btn-start', 'btn-back', 'btn-fwd', 'btn-end']) $(id).disabled = true;
  $('move-list').replaceChildren();
  $('middlegame').hidden = true;
}

async function loadFromHash() {
  clearPending();
  const wanted = parseHash(location.hash);
  let sel = resolveSelection(state.manifest, state.opening, wanted);

  if (!state.opening || state.opening.id !== sel.openingId) {
    try {
      state.opening = await fetchJson(`openings/${sel.openingId}.json`);
    } catch (e) {
      showErrors([e.message]);
      return;
    }
    showErrors(validateOpening(state.opening));
    fillSelect($('line-select'), state.opening.lines);
    sel = resolveSelection(state.manifest, state.opening, wanted);
  }

  const hash = formatHash(sel.openingId, sel.lineId);
  if (location.hash !== hash) history.replaceState(null, '', hash);
  showSide(sideOf(state.manifest, sel.openingId));
  $('opening-select').value = sel.openingId;
  $('line-select').value = sel.lineId;
  startLine(sel.lineId);
}

/** Highlights the White/Black switch and lists only that colour's openings. */
function showSide(side) {
  for (const btn of document.querySelectorAll('.side-btn')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.side === side));
  }
  fillSelect($('opening-select'), openingsForSide(state.manifest, side));
}

function startLine(lineId) {
  const opening = state.opening;
  const line = opening.lines?.find((l) => l.id === lineId);
  state.lineId = lineId;
  if (!line) {
    showBrokenLine(`${opening.name ?? opening.id}: line "${lineId}" not found (check the opening's id matches openings/index.json).`);
    return;
  }
  try {
    state.trainer = new LineTrainer(line, opening.side);
  } catch (e) {
    showBrokenLine(`${opening.name} / ${line.name}: ${e.message}`);
    return;
  }

  cg.set({ orientation: opening.side });
  $('line-title').textContent = line.name;
  $('line-summary').textContent = line.summary ?? '';
  $('opening-summary').textContent = opening.summary ?? '';
  buildMoveList();
  fillMiddlegame(line.middlegame);
  setStatus('');
  render();
  autoplay();
}

function fillSelect(select, items) {
  select.replaceChildren(...items.map((it) => new Option(it.name, it.id)));
}

// ---------- rendering ----------

function render() {
  const t = state.trainer;
  if (!t) return;
  const learnerColor = state.opening.side;
  const next = t.nextMove();
  const learnerTurn = t.isLearnerTurn();

  cg.set({
    fen: t.fen(),
    lastMove: t.lastMove() ?? undefined,
    turnColor: t.colorAt(t.ply) === 'w' ? 'white' : 'black',
    movable: { color: learnerTurn ? learnerColor : undefined, dests: learnerTurn ? t.legalDests() : new Map() },
  });
  cg.setAutoShapes(state.arrowOn && next ? [{ orig: next.from, dest: next.to, brush: learnerTurn ? 'green' : 'blue' }] : []);

  const note = t.currentNote();
  $('note-label').textContent = note ? note.label : 'Start of the line';
  $('note-text').textContent = note ? note.note : (state.opening.lines.find((l) => l.id === state.lineId)?.summary ?? '');

  for (const btn of $('move-list').querySelectorAll('button')) {
    const ply = Number(btn.dataset.ply);
    btn.classList.toggle('current', ply === t.ply);
    btn.classList.toggle('future', ply > t.ply);
  }
  // Scroll only inside the move list, never the page (scrollIntoView would jump the window on phones).
  const list = $('move-list');
  const current = list.querySelector('button.current');
  if (current) list.scrollTop = Math.max(0, current.offsetTop - list.clientHeight / 2);

  $('btn-start').disabled = t.ply === 0;
  $('btn-back').disabled = t.ply === 0;
  $('btn-fwd').disabled = t.isFinished();
  $('btn-end').disabled = t.isFinished();
  $('middlegame').hidden = !t.isFinished();
}

function buildMoveList() {
  const items = state.trainer.moveList().map(({ ply, label }) => {
    const li = document.createElement('li');
    const btn = document.createElement('button');
    btn.textContent = label;
    btn.dataset.ply = ply;
    btn.addEventListener('click', () => goTo(ply));
    li.append(btn);
    return li;
  });
  $('move-list').replaceChildren(...items);
}

function fillMiddlegame(mg) {
  $('mg-overview').textContent = mg?.overview ?? '';
  const fill = (id, list) => $(id).replaceChildren(...(list ?? []).map((txt) => Object.assign(document.createElement('li'), { textContent: txt })));
  fill('mg-plans', mg?.plans);
  fill('mg-opponent', mg?.opponentPlans);
  fill('mg-pitfalls', mg?.pitfalls);
}

function setStatus(text, wrong = false) {
  $('status').textContent = text;
  $('status').classList.toggle('wrong', wrong);
}

// ---------- moving ----------

function clearPending() {
  clearTimeout(state.pendingTimer);
  state.pendingTimer = null;
}

/** Plays the opponent's move after a short delay, if it is their turn. */
function autoplay() {
  clearPending();
  const t = state.trainer;
  if (!t || t.isFinished() || t.isLearnerTurn()) return;
  state.pendingTimer = setTimeout(() => {
    state.pendingTimer = null;
    t.advance();
    render();
    if (t.isFinished()) setStatus('Line complete — see the middlegame plans below.');
  }, OPPONENT_DELAY_MS);
}

function onUserMove(orig, dest) {
  const t = state.trainer;
  if (!t) return;
  if (t.tryMove(orig, dest)) {
    setStatus(t.isFinished() ? 'Line complete — see the middlegame plans below.' : 'Correct!');
    render();
    autoplay();
  } else {
    const expected = t.nextMove();
    setStatus(`Not the move in this line — try again${state.arrowOn ? '' : ` (hint: ${expected.san})`}.`, true);
    render();
  }
}

/** Manual navigation never auto-plays, so stepping back always works. */
function goTo(ply) {
  if (!state.trainer) return;
  clearPending();
  state.trainer.goTo(ply);
  setStatus('');
  render();
}

// ---------- wiring ----------

$('btn-start').addEventListener('click', () => { goTo(0); autoplay(); });
$('btn-back').addEventListener('click', () => goTo((state.trainer?.ply ?? 0) - 1));
$('btn-fwd').addEventListener('click', () => goTo((state.trainer?.ply ?? 0) + 1));
$('btn-end').addEventListener('click', () => goTo(state.trainer?.length ?? 0));
$('arrow-toggle').addEventListener('change', (e) => { state.arrowOn = e.target.checked; render(); });

document.addEventListener('keydown', (e) => {
  if (!state.trainer || e.altKey || e.ctrlKey || e.metaKey) return;
  const keys = { ArrowLeft: () => $('btn-back').click(), ArrowRight: () => $('btn-fwd').click(), Home: () => $('btn-start').click(), End: () => $('btn-end').click() };
  if (!keys[e.key]) return;
  // ←/→ always step through the moves, even while a dropdown still has focus
  // (otherwise the browser would use them to switch opening or line).
  // Home/End inside a dropdown keep their normal meaning.
  if (e.target.closest('select') && !e.key.startsWith('Arrow')) return;
  if (e.target.closest('textarea, input:not([type=checkbox])')) return;
  e.preventDefault();
  if (e.target.closest('select')) e.target.blur();
  keys[e.key]();
});

// After picking from a dropdown, hand focus back to the page so the keys drive the board.
$('opening-select').addEventListener('change', (e) => { e.target.blur(); location.hash = `#${e.target.value}`; });
$('line-select').addEventListener('change', (e) => { e.target.blur(); location.hash = formatHash(state.opening.id, e.target.value); });
for (const btn of document.querySelectorAll('.side-btn')) {
  btn.addEventListener('click', () => {
    const first = openingsForSide(state.manifest, btn.dataset.side)[0];
    if (first && sideOf(state.manifest, state.opening?.id) !== btn.dataset.side) location.hash = `#${first.id}`;
  });
}
window.addEventListener('hashchange', loadFromHash);

(async function init() {
  if (document.readyState !== 'complete') await new Promise((r) => window.addEventListener('load', r, { once: true }));
  createBoard();
  try {
    state.manifest = await fetchJson('openings/index.json');
  } catch (e) {
    showErrors([e.message]);
    return;
  }
  await loadFromHash();
})();
