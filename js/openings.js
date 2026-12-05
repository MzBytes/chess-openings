import { LineTrainer } from './trainer.js';

const nonEmptyString = (v) => typeof v === 'string' && v.trim() !== '';
const nonEmptyList = (v) => Array.isArray(v) && v.length > 0 && v.every(nonEmptyString);

/** Checks an opening's structure and replays every line. Returns error strings ([] = valid). */
export function validateOpening(o) {
  const name = o?.name ?? o?.id ?? 'Unknown opening';
  const errors = [];
  const fail = (where, msg) => errors.push(`${name} / ${where}: ${msg}`);

  for (const f of ['id', 'name', 'summary']) if (!nonEmptyString(o?.[f])) fail('opening', `missing ${f}`);
  if (o?.side !== 'white' && o?.side !== 'black') fail('opening', `side must be "white" or "black", got ${JSON.stringify(o?.side)}`);
  if (!Array.isArray(o?.lines) || o.lines.length === 0) {
    fail('opening', 'has no lines');
    return errors;
  }

  const seen = new Set();
  o.lines.forEach((line, i) => {
    const where = line?.name ?? `line ${i + 1}`;
    if (!nonEmptyString(line?.id)) fail(where, 'missing id');
    else if (seen.has(line.id)) fail(where, `duplicate line id "${line.id}"`);
    else seen.add(line.id);
    if (!nonEmptyString(line?.name)) fail(where, 'missing name');
    if (!Array.isArray(line?.moves) || line.moves.length === 0) {
      fail(where, 'has no moves');
      return;
    }
    line.moves.forEach((m, j) => {
      if (!nonEmptyString(m?.note)) fail(where, `move ${j + 1} (${m?.san}) has no note`);
    });
    const mg = line.middlegame;
    if (!mg || !nonEmptyString(mg.overview) || !nonEmptyList(mg.plans) || !nonEmptyList(mg.opponentPlans) || !nonEmptyList(mg.pitfalls)) {
      fail(where, 'middlegame needs overview, plans, opponentPlans and pitfalls');
    }
    try {
      new LineTrainer(line, o.side);
    } catch (e) {
      fail(where, e.message);
    }
  });
  return errors;
}

export function parseHash(hash) {
  let decoded;
  try {
    decoded = decodeURIComponent((hash || '').replace(/^#/, ''));
  } catch {
    return {}; // malformed link (e.g. "#%"): fall back to defaults
  }
  const [openingId, lineId] = decoded.split('/');
  const sel = {};
  if (openingId) sel.openingId = openingId;
  if (lineId) sel.lineId = lineId;
  return sel;
}

/** Openings for one colour ('white' | 'black'), in manifest order. */
export function openingsForSide(manifest, side) {
  return manifest.filter((m) => m.side === side);
}

/** The colour an opening is for; unknown ids fall back to the first opening's colour. */
export function sideOf(manifest, openingId) {
  return (manifest.find((m) => m.id === openingId) ?? manifest[0])?.side;
}

export function formatHash(openingId, lineId) {
  return `#${openingId}/${lineId}`;
}

/** Picks a valid opening/line, falling back to the first of each. `opening` may be null if not loaded yet. */
export function resolveSelection(manifest, opening, sel) {
  const openingId = manifest.some((m) => m.id === sel.openingId) ? sel.openingId : manifest[0]?.id;
  if (!opening || opening.id !== openingId) return { openingId, lineId: undefined };
  const lines = opening.lines ?? [];
  const lineId = lines.some((l) => l.id === sel.lineId) ? sel.lineId : lines[0]?.id;
  return { openingId, lineId };
}
