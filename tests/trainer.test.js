import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LineTrainer } from '../js/trainer.js';

const mv = (...sans) => sans.map((san) => ({ san, note: `note ${san}` }));
const classical = { id: 'c', name: 'Classical', moves: mv('e4', 'c6', 'd4', 'd5', 'Nc3', 'dxe4', 'Nxe4', 'Bf5') };

test('starts at ply 0 with start fen', () => {
  const t = new LineTrainer(classical, 'black');
  assert.equal(t.ply, 0);
  assert.equal(t.length, 8);
  assert.ok(t.fen().startsWith('rnbqkbnr/pppppppp'));
  assert.equal(t.lastMove(), null);
});

test('isLearnerTurn at ply 0 for black is false', () => {
  const t = new LineTrainer(classical, 'black');
  assert.equal(t.isLearnerTurn(), false);
  t.advance();
  assert.equal(t.isLearnerTurn(), true);
  assert.deepEqual(t.lastMove(), ['e2', 'e4']);
});

test('isLearnerTurn at ply 0 for white is true', () => {
  assert.equal(new LineTrainer(classical, 'white').isLearnerTurn(), true);
});

test('nextMove gives from/to', () => {
  const t = new LineTrainer(classical, 'black');
  assert.deepEqual(t.nextMove(), { san: 'e4', from: 'e2', to: 'e4', note: 'note e4' });
});

test('tryMove wrong move returns false and keeps ply', () => {
  const t = new LineTrainer(classical, 'black');
  t.advance();
  assert.equal(t.tryMove('e7', 'e5'), false);
  assert.equal(t.ply, 1);
});

test('tryMove right move advances', () => {
  const t = new LineTrainer(classical, 'black');
  t.advance();
  assert.equal(t.tryMove('c7', 'c6'), true);
  assert.equal(t.ply, 2);
});

test('currentNote labels', () => {
  const t = new LineTrainer(classical, 'black');
  assert.equal(t.currentNote(), null);
  t.advance();
  assert.deepEqual(t.currentNote(), { label: '1. e4', note: 'note e4' });
  t.advance();
  assert.equal(t.currentNote().label, '1... c6');
});

test('goTo clamps', () => {
  const t = new LineTrainer(classical, 'black');
  t.goTo(99);
  assert.equal(t.ply, 8);
  assert.equal(t.isFinished(), true);
  assert.equal(t.nextMove(), null);
  assert.equal(t.isLearnerTurn(), false);
  t.goTo(-3);
  assert.equal(t.ply, 0);
});

test('illegal san throws', () => {
  assert.throws(() => new LineTrainer({ id: 'x', name: 'x', moves: mv('e4', 'e4') }, 'white'), /Illegal move 2: e4/);
});

test('accepts king-onto-rook castling', () => {
  const line = { id: 'i', name: 'Italian', moves: mv('e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Bc5', 'O-O') };
  const t = new LineTrainer(line, 'white');
  t.goTo(6);
  assert.equal(t.tryMove('e1', 'h1'), true);
  assert.equal(t.ply, 7);
});

test('moveList labels and plies', () => {
  const list = new LineTrainer(classical, 'black').moveList();
  assert.equal(list.length, 8);
  assert.deepEqual(list[0], { ply: 1, label: '1. e4' });
  assert.deepEqual(list[1], { ply: 2, label: '1... c6' });
});

test('legalDests at start has 20 moves total', () => {
  const dests = new LineTrainer(classical, 'white').legalDests();
  const total = [...dests.values()].reduce((n, d) => n + d.length, 0);
  assert.equal(total, 20);
});
