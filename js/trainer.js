import { Chess } from 'chess.js';

// Squares a king may be dragged onto to castle (king-onto-rook), keyed by king target.
const ROOK_SQUARE = { g1: 'h1', c1: 'a1', g8: 'h8', c8: 'a8' };

/**
 * Steps through one opening line. Every position is precomputed up front,
 * so moving back and forth is just changing `ply`.
 */
export class LineTrainer {
  constructor(line, side) {
    this.line = line;
    this.learner = side === 'black' ? 'b' : 'w';
    this.ply = 0;

    const chess = new Chess();
    this.fens = [chess.fen()];
    this.moves = [];
    line.moves.forEach((m, i) => {
      let played;
      try {
        played = chess.move(m.san);
      } catch {
        played = null;
      }
      if (!played) throw new Error(`Illegal move ${i + 1}: ${m.san}`);
      this.moves.push({ san: played.san, from: played.from, to: played.to, note: m.note });
      this.fens.push(chess.fen());
    });
    this.length = this.moves.length;
  }

  fen() {
    return this.fens[this.ply];
  }

  lastMove() {
    if (this.ply === 0) return null;
    const m = this.moves[this.ply - 1];
    return [m.from, m.to];
  }

  nextMove() {
    return this.ply < this.length ? { ...this.moves[this.ply] } : null;
  }

  /** Whose turn it is at a given ply: 'w' on even plies, 'b' on odd. */
  colorAt(ply) {
    return ply % 2 === 0 ? 'w' : 'b';
  }

  isLearnerTurn() {
    return !this.isFinished() && this.colorAt(this.ply) === this.learner;
  }

  isFinished() {
    return this.ply >= this.length;
  }

  tryMove(from, to) {
    const next = this.nextMove();
    if (!next || next.from !== from) return false;
    const castlingViaRook = (next.san.startsWith('O-O')) && ROOK_SQUARE[next.to] === to;
    if (next.to !== to && !castlingViaRook) return false;
    this.advance();
    return true;
  }

  advance() {
    this.goTo(this.ply + 1);
  }

  goTo(ply) {
    this.ply = Math.max(0, Math.min(this.length, ply));
  }

  label(ply) {
    const m = this.moves[ply - 1];
    const num = Math.ceil(ply / 2);
    return ply % 2 === 1 ? `${num}. ${m.san}` : `${num}... ${m.san}`;
  }

  currentNote() {
    if (this.ply === 0) return null;
    return { label: this.label(this.ply), note: this.moves[this.ply - 1].note };
  }

  moveList() {
    return this.moves.map((_, i) => ({ ply: i + 1, label: this.label(i + 1) }));
  }

  legalDests() {
    const dests = new Map();
    for (const m of new Chess(this.fen()).moves({ verbose: true })) {
      if (!dests.has(m.from)) dests.set(m.from, []);
      dests.get(m.from).push(m.to);
    }
    return dests;
  }
}
