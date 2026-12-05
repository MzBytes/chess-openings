import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { validateOpening, parseHash, formatHash, resolveSelection, openingsForSide, sideOf } from '../js/openings.js';

const sided = [
  { id: 'caro-kann', side: 'black' },
  { id: 'scotch', side: 'white' },
  { id: 'italian', side: 'white' },
];

test('openingsForSide keeps only that colour, in manifest order', () => {
  assert.deepEqual(openingsForSide(sided, 'white').map((o) => o.id), ['scotch', 'italian']);
  assert.deepEqual(openingsForSide(sided, 'black').map((o) => o.id), ['caro-kann']);
});

test('sideOf reads the side from the manifest, defaulting to the first opening', () => {
  assert.equal(sideOf(sided, 'scotch'), 'white');
  assert.equal(sideOf(sided, 'caro-kann'), 'black');
  assert.equal(sideOf(sided, 'nope'), 'black');
});

const mv = (...sans) => sans.map((san) => ({ san, note: `note ${san}` }));
const middlegame = { overview: 'o', plans: ['p'], opponentPlans: ['q'], pitfalls: ['r'] };
const good = () => ({
  id: 'caro-kann',
  name: 'Caro-Kann Defence',
  eco: 'B10',
  side: 'black',
  summary: 's',
  lines: [
    { id: 'classical', name: 'Classical', summary: 's', moves: mv('e4', 'c6', 'd4', 'd5'), middlegame },
    { id: 'advance', name: 'Advance', summary: 's', moves: mv('e4', 'c6', 'd4', 'd5', 'e5', 'Bf5'), middlegame },
  ],
});

test('validateOpening accepts good opening', () => {
  assert.deepEqual(validateOpening(good()), []);
});

test('validateOpening reports illegal move', () => {
  const o = good();
  o.lines[0].moves = mv('e4', 'e4');
  const errors = validateOpening(o);
  assert.equal(errors.length, 1);
  assert.match(errors[0], /Classical/);
  assert.match(errors[0], /Illegal move 2/);
});

test('validateOpening reports bad side', () => {
  const o = good();
  o.side = 'red';
  assert.ok(validateOpening(o).some((e) => e.includes('side')));
});

test('validateOpening reports missing middlegame and duplicate ids', () => {
  const o = good();
  delete o.lines[0].middlegame;
  o.lines[1].id = 'classical';
  const errors = validateOpening(o);
  assert.ok(errors.some((e) => e.includes('middlegame')));
  assert.ok(errors.some((e) => e.includes('duplicate')));
});

test('parseHash', () => {
  assert.deepEqual(parseHash('#caro-kann/advance'), { openingId: 'caro-kann', lineId: 'advance' });
  assert.deepEqual(parseHash('#caro-kann'), { openingId: 'caro-kann' });
  assert.deepEqual(parseHash(''), {});
  assert.equal(formatHash('a', 'b'), '#a/b');
});

test('parseHash ignores malformed percent-encoding', () => {
  assert.deepEqual(parseHash('#%'), {});
  assert.deepEqual(parseHash('#%E0/x'), {});
});

const manifest = [{ id: 'caro-kann' }, { id: 'italian' }];

test('resolveSelection falls back for unknown opening', () => {
  assert.deepEqual(resolveSelection(manifest, null, { openingId: 'nope', lineId: 'x' }), { openingId: 'caro-kann', lineId: undefined });
});

test('resolveSelection falls back for unknown line', () => {
  assert.deepEqual(resolveSelection(manifest, good(), { openingId: 'caro-kann', lineId: 'nope' }), { openingId: 'caro-kann', lineId: 'classical' });
  assert.deepEqual(resolveSelection(manifest, good(), { openingId: 'caro-kann', lineId: 'advance' }), { openingId: 'caro-kann', lineId: 'advance' });
});

test('all opening files are valid', () => {
  const list = JSON.parse(readFileSync(new URL('../openings/index.json', import.meta.url)));
  assert.ok(list.length > 0);
  for (const entry of list) {
    const o = JSON.parse(readFileSync(new URL(`../openings/${entry.id}.json`, import.meta.url)));
    assert.equal(o.id, entry.id);
    assert.equal(o.side, entry.side);
    assert.deepEqual(validateOpening(o), [], `${entry.id} has errors`);
  }
});
