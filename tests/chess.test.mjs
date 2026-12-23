import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const req = createRequire(import.meta.url);
const E = req('../engine.js');
const AI = req('../ai.js');
const C = req('../classics.js');

test('standard opening has 20 legal moves, perft(3)=8902, and FEN round-trips', () => {
  const st = E.parseFen(E.INITIAL_FEN);
  assert.equal(E.generateLegalMoves(st).length, 20);
  assert.equal(E.stateToFen(st), E.INITIAL_FEN);
  function perft(s, d) {
    const ms = E.generateLegalMoves(s);
    if (d === 1) return ms.length;
    let n = 0;
    for (const m of ms) { const p = E.applyMoveInPlace(s, m); n += perft(s, d - 1); E.undoMoveInPlace(s, m, p); }
    return n;
  }
  assert.equal(perft(st, 3), 8902);
});

test('castling, en passant, and pawn promotion work legally', () => {
  // Castling kingside and queenside
  const cSt = E.parseFen('r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1');
  const oo = E.parseSanMove(cSt, 'O-O');
  const ooo = E.parseSanMove(cSt, 'O-O-O');
  assert.ok(oo && oo.isCastle && ooo && ooo.isCastle);

  // En passant
  const epSt = E.parseFen('4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 1');
  const ep = E.parseSanMove(epSt, 'exd6');
  assert.ok(ep && ep.isEp);
  E.applyMoveInPlace(epSt, ep);
  assert.equal(epSt.board[E.algToSq('d5')], '');
  assert.equal(epSt.board[E.algToSq('d6')], 'P');

  // Pawn promotion generates all 4 choices
  const pSt = E.parseFen('4k3/P7/8/8/8/8/8/4K3 w - - 0 1');
  const promos = E.generateLegalMoves(pSt).filter(m => m.from === E.algToSq('a7') && m.to === E.algToSq('a8'));
  assert.deepEqual(promos.map(m => m.promo).sort(), ['b', 'n', 'q', 'r']);
});

test('checkmate, stalemate, and setup validation work accurately', () => {
  const mate = E.parseFen('6k1/6Q1/6K1/8/8/8/8/8 b - - 0 1');
  assert.equal(E.getGameStatus(mate).reason, 'checkmate');
  assert.equal(E.getGameStatus(mate).winner, 'w');

  const stale = E.parseFen('7k/5Q2/6K1/8/8/8/8/8 b - - 0 1');
  assert.equal(E.getGameStatus(stale).reason, 'stalemate');
  assert.equal(E.getGameStatus(stale).winner, null);

  const badPawn = new Array(64).fill('');
  badPawn[4] = 'k'; badPawn[60] = 'K'; badPawn[0] = 'P';
  assert.equal(E.validateSetup(badPawn, 'w').ok, false);
});

test('PGN export and import round-trip cleanly', () => {
  const st = E.parseFen(E.INITIAL_FEN);
  const seq = [];
  for (const tok of ['e4', 'e5', 'Nf3', 'Nc6', 'Bb5', 'a6', 'Ba4', 'Nf6', 'O-O']) {
    const m = E.parseSanMove(st, tok);
    assert.ok(m, 'Expected legal move ' + tok);
    seq.push(m);
    E.applyMoveInPlace(st, m);
  }
  const pgn = E.exportPgn(E.INITIAL_FEN, seq);
  const back = E.importGameOrFen(pgn);
  assert.equal(back.ok, true);
  assert.equal(back.moves.length, seq.length);
  assert.equal(E.moveToUci(back.moves[8]), 'e1g1');
});

test('AI 6 levels return legal moves and evaluation finds mate-in-1', async () => {
  const st = E.parseFen(E.INITIAL_FEN);
  for (const lv of [1, 2, 3, 4, 5, 6]) {
    const res = await AI.chooseMoveAsync(st, lv, { timeMs: 220 });
    assert.ok(res && res.move);
  }
  const mateSt = E.parseFen('6k1/5ppp/8/8/8/8/5PPP/4R1K1 w - - 0 1');
  const top = await AI.evaluateMovesAsync(mateSt, -1, { profile: 'fast', timeMs: 300 });
  assert.equal(E.moveToUci(top[0].move), 'e1e8');
  assert.equal(top[0].winPct, 99);
});

test('all 100 built-in classic studies have valid FENs, legal moves, and verified mate tactics', () => {
  assert.equal(C.GAMES.length, 100);
  const ids = new Set();
  for (const g of C.GAMES) {
    assert.ok(g.id && !ids.has(g.id), 'Duplicate id: ' + g.id);
    ids.add(g.id);
    const st = E.parseFen(g.fen || E.INITIAL_FEN);
    assert.ok(st, 'Invalid FEN: ' + g.id);
    for (let i = 0; i < g.moves.length; i++) {
      const m = E.uciToMove(st, g.moves[i]);
      assert.ok(m, `Illegal move ${g.moves[i]} at ply ${i} in ${g.id}`);
      E.applyMoveInPlace(st, m);
    }
    if (g.mate) {
      const gs = E.getGameStatus(st);
      assert.equal(gs.over, true, 'Expected checkmate in ' + g.id);
      assert.equal(gs.reason, 'checkmate', 'Expected checkmate reason in ' + g.id);
    }
  }
});
