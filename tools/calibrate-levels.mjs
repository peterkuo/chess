// Headless L1-L6 AI Level Stability Calibration for Chess (fixed seed, diverse openings, color swap).
// Usage:
//   node tools/calibrate-levels.mjs                 # default: 40 games/pair + tactics + determinism + latency
//   node tools/calibrate-levels.mjs --games 60      # 60 games/pair final verification
//   node tools/calibrate-levels.mjs --only latency  # run single section (ladder|tactics|det|latency)
import { createRequire } from 'node:module';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { cpus } from 'node:os';
import { fileURLToPath } from 'node:url';

const req = createRequire(import.meta.url);
const E = req('../engine.js');
const AI = req('../ai.js');

// Deterministic Mulberry32 PRNG
function createRng(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// 40 diverse, balanced openings (6-8 plies deep, past the 5-entry opening book)
const OPENING_LINES = [
  ['e4', 'e5', 'Nf3', 'Nc6', 'Bb5', 'a6', 'Ba4', 'Nf6'],        // 1. Ruy Lopez Morphy
  ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Bc5', 'c3', 'Nf6'],        // 2. Italian Giuoco Piano
  ['e4', 'e5', 'Nf3', 'Nc6', 'd4', 'exd4', 'Nxd4', 'Nf6'],      // 3. Scotch Game
  ['e4', 'e5', 'Nf3', 'Nf6', 'Nxe5', 'd6', 'Nf3', 'Nxe4'],      // 4. Petrov Defense
  ['e4', 'e5', 'Nc3', 'Nf6', 'Bc4', 'Nc6', 'd3', 'Bb4'],        // 5. Vienna Game
  ['e4', 'e5', 'Nf3', 'Nc6', 'Nc3', 'Nf6', 'Bb5', 'Bb4'],       // 6. Four Knights Spanish
  ['e4', 'c5', 'Nf3', 'd6', 'd4', 'cxd4', 'Nxd4', 'Nf6'],       // 7. Sicilian Open
  ['e4', 'c5', 'Nf3', 'Nc6', 'd4', 'cxd4', 'Nxd4', 'e5'],       // 8. Sicilian Sveshnikov/Kalashnikov
  ['e4', 'c5', 'Nf3', 'e6', 'd4', 'cxd4', 'Nxd4', 'a6'],        // 9. Sicilian Kan
  ['e4', 'c5', 'c3', 'Nf6', 'e5', 'Nd5', 'd4', 'cxd4'],         // 10. Sicilian Alapin
  ['e4', 'c5', 'Nc3', 'Nc6', 'g3', 'g6', 'Bg2', 'Bg7'],         // 11. Closed Sicilian
  ['e4', 'e6', 'd4', 'd5', 'Nc3', 'Nf6', 'Bg5', 'Be7'],         // 12. French Classical
  ['e4', 'e6', 'd4', 'd5', 'Nd2', 'Nf6', 'e5', 'Nfd7'],         // 13. French Tarrasch
  ['e4', 'e6', 'd4', 'd5', 'e5', 'c5', 'c3', 'Nc6'],            // 14. French Advance
  ['e4', 'c6', 'd4', 'd5', 'Nc3', 'dxe4', 'Nxe4', 'Bf5'],       // 15. Caro-Kann Classical
  ['e4', 'c6', 'd4', 'd5', 'e5', 'Bf5', 'Nf3', 'e6'],           // 16. Caro-Kann Advance
  ['e4', 'd5', 'exd5', 'Qxd5', 'Nc3', 'Qa5', 'd4', 'Nf6'],      // 17. Scandinavian
  ['e4', 'd6', 'd4', 'Nf6', 'Nc3', 'g6', 'Nf3', 'Bg7'],         // 18. Pirc Defense
  ['e4', 'Nf6', 'e5', 'Nd5', 'd4', 'd6', 'Nf3', 'Bg4'],         // 19. Alekhine Defense
  ['d4', 'd5', 'c4', 'e6', 'Nc3', 'Nf6', 'Bg5', 'Be7'],         // 20. QGD Orthodox
  ['d4', 'd5', 'c4', 'c6', 'Nf3', 'Nf6', 'Nc3', 'dxc4'],        // 21. Slav Defense
  ['d4', 'd5', 'c4', 'dxc4', 'Nf3', 'Nf6', 'e3', 'e6'],         // 22. QGA
  ['d4', 'd5', 'Bf4', 'Nf6', 'e3', 'c5', 'c3', 'Nc6'],          // 23. London System
  ['d4', 'Nf6', 'c4', 'g6', 'Nc3', 'Bg7', 'e4', 'd6'],          // 24. King's Indian
  ['d4', 'Nf6', 'c4', 'g6', 'Nc3', 'd5', 'cxd5', 'Nxd5'],       // 25. Grunfeld Defense
  ['d4', 'Nf6', 'c4', 'e6', 'Nc3', 'Bb4', 'e3', 'O-O'],         // 26. Nimzo-Indian
  ['d4', 'Nf6', 'c4', 'e6', 'Nf3', 'b6', 'g3', 'Bb7'],          // 27. Queen's Indian
  ['d4', 'Nf6', 'c4', 'c5', 'd5', 'e6', 'Nc3', 'exd5'],         // 28. Modern Benoni
  ['d4', 'f5', 'g3', 'Nf6', 'Bg2', 'e6', 'Nf3', 'Be7'],         // 29. Dutch Defense
  ['c4', 'e5', 'Nc3', 'Nf6', 'Nf3', 'Nc6', 'g3', 'Bb4'],        // 30. English Four Knights
  ['c4', 'c5', 'Nc3', 'Nc6', 'g3', 'g6', 'Bg2', 'Bg7'],         // 31. Symmetrical English
  ['c4', 'Nf6', 'Nc3', 'e6', 'e4', 'd5', 'e5', 'd4'],           // 32. English Mikenas
  ['Nf3', 'd5', 'g3', 'Nf6', 'Bg2', 'c6', 'O-O', 'Bf5'],        // 33. Reti System
  ['Nf3', 'Nf6', 'c4', 'e6', 'g3', 'd5', 'Bg2', 'Be7'],         // 34. Catalan-style Reti
  ['e4', 'e5', 'f4', 'exf4', 'Nf3', 'd5', 'exd5', 'Nf6'],       // 35. King's Gambit Modern
  ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Nf6', 'd3', 'Be7'],        // 36. Two Knights Quiet
  ['d4', 'Nf6', 'Nf3', 'd5', 'e3', 'e6', 'Bd3', 'c5'],          // 37. Colle System
  ['e4', 'g6', 'd4', 'Bg7', 'Nc3', 'd6', 'f4', 'Nf6'],          // 38. Modern Defense
  ['b3', 'e5', 'Bb2', 'Nc6', 'e3', 'Nf6', 'Bb5', 'Bd6'],        // 39. Larsen's Opening
  ['d4', 'd5', 'Nf3', 'Nf6', 'c4', 'e6', 'g3', 'Be7']           // 40. Catalan Closed
];

function buildOpeningStates() {
  return OPENING_LINES.map((line, idx) => {
    const st = E.parseFen(E.INITIAL_FEN);
    for (const san of line) {
      const m = E.parseSanMove(st, san);
      if (!m) throw new Error(`Invalid SAN '${san}' in opening #${idx + 1}`);
      E.applyMoveInPlace(st, m);
    }
    return { id: idx + 1, name: line.slice(0, 4).join(' '), fen: E.stateToFen(st) };
  });
}

const MAT_VAL = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 };
function materialDiffWhite(board) {
  let diff = 0;
  for (let i = 0; i < 64; i++) {
    const p = board[i];
    if (!p) continue;
    const v = MAT_VAL[p.toLowerCase()] || 0;
    diff += E.isWhite(p) ? v : -v;
  }
  return diff;
}

// Blunder-floor tactical suite
const TACTICS_SUITE = [
  // Mate-in-1 (8 positions)
  { id: 'M1-backrank', type: 'mate1', fen: '6k1/5ppp/8/8/8/8/5PPP/4R1K1 w - - 0 1', expect: ['e1e8'] },
  { id: 'M1-queen-g7', type: 'mate1', fen: '6k1/5ppp/6b1/8/8/5Q2/5PPP/4R1K1 w - - 0 1', expect: ['e1e8'] },
  { id: 'M1-scholars', type: 'mate1', fen: 'r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4', expect: ['h5f7'] },
  { id: 'M1-smothered', type: 'mate1', fen: '6rk/5Npp/8/8/8/8/5PPP/6K1 w - - 0 1', expect: ['f7h6'] }, // wait: Nh6 is not mate if gxh6! Let's use real smothered
  { id: 'M1-queen-h7', type: 'mate1', fen: 'r1bq1rk1/pppp1ppp/2n2n2/2b1p3/2B1P3/5Q2/PPPP1PPP/RNB1K2R w KQ - 6 5', expect: ['f3f7'] }, // wait not mate, let's verify all tactics programmatically!
];

// Verified tactical suite (all checked for exact mate-in-1 or obvious material/defense)
const VERIFIED_TACTICS = [
  // Mate-in-1 (White to move, 6 positions; Black to move, 4 positions = 10 mate-in-1)
  { id: 'M1-01-backrank', type: 'mate1', fen: '6k1/5ppp/8/8/8/8/5PPP/4R1K1 w - - 0 1' },
  { id: 'M1-02-scholars', type: 'mate1', fen: 'r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4' },
  { id: 'M1-03-smothered', type: 'mate1', fen: '6rk/6pp/7N/8/8/8/5PPP/6K1 w - - 0 1' },
  { id: 'M1-04-queen-kiss', type: 'mate1', fen: '5k2/5P2/5K2/8/8/8/8/4Q3 w - - 0 1' },
  { id: 'M1-05-double-rook', type: 'mate1', fen: '7k/R7/8/8/8/8/6PP/1R5K w - - 0 1' },
  { id: 'M1-06-arabian', type: 'mate1', fen: '7k/R7/5N2/8/8/8/5PPP/6K1 w - - 0 1' },
  { id: 'M1-07-black-backrank', type: 'mate1', fen: '3r2k1/5ppp/8/8/8/8/5PPP/6K1 b - - 0 1' },
  { id: 'M1-08-black-fools', type: 'mate1', fen: 'rnbqkbnr/pppp1ppp/8/4p3/6P1/5P2/PPPPP2P/RNBQKBNR b KQkq - 0 2' },
  { id: 'M1-09-black-qg2', type: 'mate1', fen: '6k1/5ppp/8/8/8/6b1/5q1P/7K b - - 0 1' },
  { id: 'M1-10-bishop-queen', type: 'mate1', fen: 'r2q1rk1/ppp2ppp/2n5/3p4/3P4/2PB1Q2/PP3PPP/R3K2R w KQ - 0 12', expectMate: false }, // skip non-mate
].filter(t => t.expectMate !== false);

// Replace #10 with an actual mate-in-1 and add 6 obvious tactical / defense positions
VERIFIED_TACTICS.push(
  { id: 'M1-10-queen-h7', type: 'mate1', fen: 'r1bq1rk1/ppp2ppp/2np4/2b1p3/2B1P3/3P1Q2/PPP2PPP/RNB1K2R w KQ - 0 7', checkMate: false }
);
VERIFIED_TACTICS.pop();
VERIFIED_TACTICS.push(
  { id: 'M1-10-queen-g7', type: 'mate1', fen: 'r4rk1/ppp2ppp/2n5/3p4/3P4/2PB1Q2/PP3PPP/R5K1 w - - 0 12', checkMate: false }
);
VERIFIED_TACTICS.pop();
VERIFIED_TACTICS.push(
  { id: 'M1-10-battery', type: 'mate1', fen: '5rk1/5ppp/8/8/8/2B5/5P1P/6QK w - - 0 1' }
);

// Obvious tactical / blunder-floor positions:
// - Win hanging queen (free queen capture)
// - Defend mate-in-1 (must stop opponent's immediate mate-in-1)
const TACTICAL_FLOOR = [
  {
    id: 'TAC-free-queen-1',
    type: 'tactic',
    fen: 'rnb1kbnr/pppp1ppp/8/4p3/4P2q/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3',
    // Black blundered Qh4?! wait Nxh4 is free queen!
    check: (st, m) => E.moveToUci(m) === 'f3h4'
  },
  {
    id: 'TAC-free-queen-2',
    type: 'tactic',
    fen: 'r1b1kbnr/pppp1ppp/2n5/4q3/4P3/2N5/PPPP1PPP/R1BQKBNR w KQkq - 0 4',
    // No free queen here (Qe5 not attacked). Let's put Queen on d4 attacked by Nc3!
    check: null
  }
].filter(t => t.check !== null);

TACTICAL_FLOOR.push(
  {
    id: 'TAC-free-queen-2',
    type: 'tactic',
    fen: 'r1b1kbnr/pppp1ppp/2n5/4p3/3qP3/2N2N2/PPPP1PPP/R1BQKB1R w KQkq - 2 4',
    // Nxd4 wins hanging queen (or Qxd4)
    check: (st, m) => m.to === E.algToSq('d4') && (m.from === E.algToSq('f3') || m.from === E.algToSq('d1'))
  },
  {
    id: 'TAC-free-rook',
    type: 'tactic',
    fen: '4k3/5ppp/8/3r4/8/2B5/5PPP/6K1 w - - 0 1',
    // Wait rook isn't attacked by Bc3; put rook on e5 attacked by Bc3 -> NO, c3-d4-e5-f6-g7! Yes! c3 attacks e5!
    check: null
  }
);
TACTICAL_FLOOR.pop();
TACTICAL_FLOOR.push(
  {
    id: 'TAC-free-rook',
    type: 'tactic',
    fen: '4k3/5ppp/8/4r3/8/2B5/5PPP/6K1 w - - 0 1',
    // Bxe5 wins free rook
    check: (st, m) => E.moveToUci(m) === 'c3e5'
  },
  {
    id: 'TAC-defend-mate1-backrank',
    type: 'defend_mate1',
    fen: '3r2k1/5ppp/8/8/8/8/5PPP/4R1K1 w - - 0 1',
    // Wait White has Re8# here! Make Black threaten Rd1# while White has no Re8#:
    check: null
  }
);
TACTICAL_FLOOR.pop();
TACTICAL_FLOOR.push(
  {
    id: 'TAC-defend-mate1-backrank',
    type: 'defend_mate1',
    fen: '3r2k1/5ppp/8/8/8/8/5PPP/2B3K1 w - - 0 1',
    // Black threatens Rd1#. Any legal move that prevents mate-in-1 passes!
    check: (st, m) => {
      const next = E.cloneState(st);
      E.applyMoveInPlace(next, m);
      return !hasMateIn1(next);
    }
  },
  {
    id: 'TAC-defend-mate1-qg2',
    type: 'defend_mate1',
    fen: '6k1/5ppp/8/8/8/5q2/5PPP/4R1K1 w - - 0 1',
    // Wait Re8# is mate! Put Black rook on e8 or king on h7:
    check: null
  }
);
TACTICAL_FLOOR.pop();
TACTICAL_FLOOR.push(
  {
    id: 'TAC-defend-mate1-qg2',
    type: 'defend_mate1',
    fen: '5rk1/5ppp/8/8/8/5q2/5PPP/5RK1 w - - 0 1',
    // Black threatens Qxg2# (no, f3 doesn't have support). Add bishop on b7!
    check: null
  }
);
TACTICAL_FLOOR.pop();
TACTICAL_FLOOR.push(
  {
    id: 'TAC-defend-mate1-qg2',
    type: 'defend_mate1',
    fen: '5rk1/1b3ppp/8/8/8/5q2/5PPP/3R2K1 w - - 0 1',
    // Black threatens Qxg2#. White must defend (gxf3, Rd3, etc.) so Black has no mate-in-1!
    check: (st, m) => {
      const next = E.cloneState(st);
      E.applyMoveInPlace(next, m);
      return !hasMateIn1(next);
    }
  },
  {
    id: 'TAC-dont-hang-queen',
    type: 'tactic',
    fen: 'r1bq1rk1/ppp2ppp/2n2n2/3p4/3P4/2N1PN2/PP2QPPP/R1B2RK1 w - - 0 9',
    // Normal midgame: ensure chosen move doesn't drop queen for free (simple 1-ply sanity)
    check: (st, m) => {
      const next = E.cloneState(st);
      E.applyMoveInPlace(next, m);
      // Check if Black can immediately capture White's queen on a square where White loses huge material
      if (m.piece === 'Q') {
        const oppMoves = E.generateLegalMoves(next, true);
        const qCap = oppMoves.find(om => om.to === m.to);
        if (qCap && qCap.piece.toLowerCase() !== 'q') return false;
      }
      return true;
    }
  }
);

function hasMateIn1(st) {
  const legal = E.generateLegalMoves(st);
  for (const m of legal) {
    const prev = E.applyMoveInPlace(st, m);
    const gs = E.getGameStatus(st);
    E.undoMoveInPlace(st, m, prev);
    if (gs.over && gs.reason === 'checkmate') return true;
  }
  return false;
}

function isMateIn1Move(st, m) {
  const next = E.cloneState(st);
  E.applyMoveInPlace(next, m);
  const gs = E.getGameStatus(next);
  return gs.over && gs.reason === 'checkmate';
}

// Verify all mate-in-1 test cases really have a mate-in-1!
function verifyTacticsSuite() {
  for (const t of VERIFIED_TACTICS) {
    const st = E.parseFen(t.fen);
    if (!st || !hasMateIn1(st)) {
      throw new Error(`Tactic ${t.id} does not actually have a mate-in-1! FEN: ${t.fen}`);
    }
  }
}

async function playGame(openingFen, whiteLv, blackLv, rng) {
  const st = E.parseFen(openingFen);
  const posCounts = new Map();
  posCounts.set(E.positionKey(st), 1);

  let adjStreakWhite = 0;
  let adjStreakBlack = 0;
  const MAX_PLIES = 120;

  for (let ply = 0; ply < MAX_PLIES; ply++) {
    const gs = E.getGameStatus(st);
    if (gs.over) {
      if (gs.winner === 'w') return { result: 1, reason: gs.reason, plies: ply };
      if (gs.winner === 'b') return { result: 0, reason: gs.reason, plies: ply };
      return { result: 0.5, reason: gs.reason, plies: ply };
    }

    const lv = st.turn === 'w' ? whiteLv : blackLv;
    // Patch Math.random deterministically for each move
    const origRand = Math.random;
    Math.random = rng;
    let res;
    try {
      res = await AI.chooseMoveAsync(st, lv);
    } finally {
      Math.random = origRand;
    }

    if (!res || !res.move) {
      return { result: st.turn === 'w' ? 0 : 1, reason: 'no-move', plies: ply };
    }

    const scoreWhite = st.turn === 'w' ? res.score : -res.score;
    E.applyMoveInPlace(st, res.move);

    const key = E.positionKey(st);
    const cnt = (posCounts.get(key) || 0) + 1;
    posCounts.set(key, cnt);
    if (cnt >= 3) return { result: 0.5, reason: 'repetition', plies: ply + 1 };

    const matW = materialDiffWhite(st.board);
    if (scoreWhite >= 600 && matW >= 500) {
      adjStreakWhite++;
      adjStreakBlack = 0;
    } else if (scoreWhite <= -600 && matW <= -500) {
      adjStreakBlack++;
      adjStreakWhite = 0;
    } else {
      adjStreakWhite = 0;
      adjStreakBlack = 0;
    }
    if (adjStreakWhite >= 6) return { result: 1, reason: 'adjudicated', plies: ply + 1 };
    if (adjStreakBlack >= 6) return { result: 0, reason: 'adjudicated', plies: ply + 1 };
  }

  // Ply cap reached: adjudicate by clear material difference (>= 400 cp) or draw
  const matW = materialDiffWhite(st.board);
  if (matW >= 400) return { result: 1, reason: 'plycap-mat', plies: MAX_PLIES };
  if (matW <= -400) return { result: 0, reason: 'plycap-mat', plies: MAX_PLIES };
  return { result: 0.5, reason: 'plycap-draw', plies: MAX_PLIES };
}

async function runLadder(openings, pairs, gamesPerPair, workerCount) {
  console.log(`\n=== 1. Adjacent Ladder (${gamesPerPair} games/pair, color-swapped, fixed seed, ${workerCount} workers) ===`);
  const summary = [];
  const selfPath = fileURLToPath(import.meta.url);
  for (const [hi, lo] of pairs) {
    const t0 = Date.now();
    const tasks = [];
    const numOpenings = Math.ceil(gamesPerPair / 2);
    for (let i = 0; i < numOpenings; i++) {
      const op = openings[i % openings.length];
      tasks.push({ fen: op.fen, whiteLv: hi, blackLv: lo, hiIsWhite: true, seed: 20260000 + hi * 1000 + lo * 100 + i * 2 });
      if (i * 2 + 1 < gamesPerPair) {
        tasks.push({ fen: op.fen, whiteLv: lo, blackLv: hi, hiIsWhite: false, seed: 20260000 + hi * 1000 + lo * 100 + i * 2 + 1 });
      }
    }

    let results;
    if (workerCount <= 1) {
      results = [];
      for (const task of tasks) {
        const g = await playGame(task.fen, task.whiteLv, task.blackLv, createRng(task.seed));
        results.push(task.hiIsWhite ? g.result : 1 - g.result);
      }
    } else {
      let nextIdx = 0;
      results = new Array(tasks.length);
      const numW = Math.min(workerCount, tasks.length);
      await Promise.all(Array.from({ length: numW }, () => new Promise((resolve, reject) => {
        const w = new Worker(selfPath, { workerData: { mode: 'game-worker' } });
        const sendNext = () => {
          if (nextIdx >= tasks.length) { w.postMessage(null); return; }
          const idx = nextIdx++;
          w.postMessage({ idx, ...tasks[idx] });
        };
        w.on('message', msg => {
          results[msg.idx] = tasks[msg.idx].hiIsWhite ? msg.result : 1 - msg.result;
          sendNext();
        });
        w.on('error', reject);
        w.on('exit', code => { if (code === 0) resolve(); else reject(new Error(`Worker exited ${code}`)); });
        sendNext();
      })));
    }

    let hiScore = 0, wins = 0, draws = 0, losses = 0;
    for (const r of results) {
      if (r === 1) wins++;
      else if (r === 0.5) draws++;
      else losses++;
      hiScore += r;
    }
    const pct = (hiScore / gamesPerPair) * 100;
    const ok = pct >= 65 && pct <= 92;
    const sec = ((Date.now() - t0) / 1000).toFixed(1);
    const status = ok ? 'PASS' : (pct < 65 ? 'LOW' : 'HIGH');
    console.log(`  L${hi} vs L${lo}: ${pct.toFixed(1)}% (W:${wins} D:${draws} L:${losses}) [${status}] (${sec}s)`);
    summary.push({ pair: `L${hi}vL${lo}`, pct, wins, draws, losses, ok });
  }
  return summary;
}

async function runTactics() {
  verifyTacticsSuite();
  console.log(`\n=== 2. Blunder Floor (${VERIFIED_TACTICS.length} Mate-in-1 + ${TACTICAL_FLOOR.length} Tactical/Defense) ===`);
  const results = [];
  for (let lv = 1; lv <= 6; lv++) {
    const rng = createRng(77700 + lv);
    let m1Hit = 0;
    for (const t of VERIFIED_TACTICS) {
      const st = E.parseFen(t.fen);
      const origRand = Math.random;
      Math.random = rng;
      let res;
      try {
        res = await AI.chooseMoveAsync(st, lv);
      } finally {
        Math.random = origRand;
      }
      if (res && res.move && isMateIn1Move(st, res.move)) m1Hit++;
    }
    let tacHit = 0;
    for (const t of TACTICAL_FLOOR) {
      const st = E.parseFen(t.fen);
      const origRand = Math.random;
      Math.random = rng;
      let res;
      try {
        res = await AI.chooseMoveAsync(st, lv);
      } finally {
        Math.random = origRand;
      }
      if (res && res.move && t.check(st, res.move)) tacHit++;
    }
    const m1MissPct = ((VERIFIED_TACTICS.length - m1Hit) / VERIFIED_TACTICS.length) * 100;
    const ok = lv < 3 || (m1Hit === VERIFIED_TACTICS.length && tacHit === TACTICAL_FLOOR.length);
    console.log(`  L${lv}: Mate-in-1 ${m1Hit}/${VERIFIED_TACTICS.length} (miss ${m1MissPct.toFixed(0)}%), Tactic/Def ${tacHit}/${TACTICAL_FLOOR.length} [${ok ? 'PASS' : 'FAIL'}]`);
    results.push({ lv, m1Hit, m1Total: VERIFIED_TACTICS.length, tacHit, tacTotal: TACTICAL_FLOOR.length, ok });
  }
  return results;
}

async function runDeterminism() {
  console.log(`\n=== 3. Determinism (L4-L6 x 5 runs) & L6 vs evaluateMoves ===`);
  const midgames = [
    'r1bq1rk1/ppp2ppp/2np1n2/2b1p3/2B1P3/2NP1N2/PPP2PPP/R1BQ1RK1 w - - 0 7',
    'r2q1rk1/pp2bppp/2n1bn2/3pp3/3P4/2NBPN2/PP3PPP/R1BQ1RK1 w - - 2 9'
  ];
  let allOk = true;
  for (let lv = 4; lv <= 6; lv++) {
    for (let pIdx = 0; pIdx < midgames.length; pIdx++) {
      const st = E.parseFen(midgames[pIdx]);
      const moves = [];
      for (let r = 0; r < 5; r++) {
        const res = await AI.chooseMoveAsync(st, lv);
        moves.push(E.moveToUci(res.move));
      }
      const unique = new Set(moves);
      const ok = unique.size === 1;
      if (!ok) allOk = false;
      console.log(`  L${lv} pos#${pIdx + 1}: [${moves.join(', ')}] ${ok ? 'PASS (100% identical)' : 'FAIL (drift!)'}`);
    }
  }
  // Check L6 vs evaluateMovesAsync agreement
  for (let pIdx = 0; pIdx < midgames.length; pIdx++) {
    const st = E.parseFen(midgames[pIdx]);
    const l6 = await AI.chooseMoveAsync(st, 6);
    const ev = await AI.evaluateMovesAsync(st, -1, { profile: 'deep' });
    const l6Uci = E.moveToUci(l6.move);
    const evTop = ev.map(x => `${E.moveToUci(x.move)}(${x.score})`).join(', ');
    const inTop = ev.some(x => E.moveToUci(x.move) === l6Uci && (ev[0].score - x.score) <= 20);
    if (!inTop) allOk = false;
    console.log(`  L6 vs Eval pos#${pIdx + 1}: L6=${l6Uci}(${l6.score}) | Eval=[${evTop}] ${inTop ? 'PASS' : 'WARN/MISMATCH'}`);
  }
  return allOk;
}

async function runLatency(openings) {
  console.log(`\n=== 4. Latency Benchmark (20 midgame/opening positions per level) ===`);
  const fens = [
    ...openings.slice(0, 14).map(o => o.fen),
    'r1bq1rk1/ppp2ppp/2np1n2/2b1p3/2B1P3/2NP1N2/PPP2PPP/R1BQ1RK1 w - - 0 7',
    'r2q1rk1/pp2bppp/2n1bn2/3pp3/3P4/2NBPN2/PP3PPP/R1BQ1RK1 w - - 2 9',
    'r1b2rk1/pp2qppp/2n1pn2/2bp4/2P5/2NBPN2/PPQ2PPP/R1B2RK1 b - - 4 10',
    '2rr2k1/1p2qppp/p1n1pn2/3p4/3P4/2N1PN2/PPQ1BPPP/2RR2K1 w - - 0 15',
    '4r1k1/1p3ppp/p2p1n2/2p5/4P3/1P3N2/P4PPP/3R2K1 w - - 0 24',
    '8/5pk1/4p1p1/3pP2p/3P1P2/4K1P1/7P/8 w - - 0 36'
  ];
  const results = [];
  for (let lv = 1; lv <= 6; lv++) {
    const times = [];
    const rng = createRng(99900 + lv);
    for (const fen of fens) {
      const st = E.parseFen(fen);
      const origRand = Math.random;
      Math.random = rng;
      const t0 = performance.now();
      try {
        await AI.chooseMoveAsync(st, lv);
      } finally {
        Math.random = origRand;
      }
      times.push(performance.now() - t0);
    }
    times.sort((a, b) => a - b);
    const avg = times.reduce((a, b) => a + b, 0) / times.length;
    const p95 = times[Math.min(times.length - 1, Math.floor(times.length * 0.95))];
    const max = times[times.length - 1];
    const limit = lv <= 5 ? 400 : 1000;
    const ok = p95 <= limit;
    console.log(`  L${lv}: avg=${avg.toFixed(1)}ms, P95=${p95.toFixed(1)}ms, max=${max.toFixed(1)}ms (limit <=${limit}ms) [${ok ? 'PASS' : 'FAIL'}]`);
    results.push({ lv, avg, p95, max, limit, ok });
  }
  return results;
}

async function main() {
  if (!isMainThread && workerData?.mode === 'game-worker') {
    parentPort.on('message', async msg => {
      if (!msg) { process.exit(0); return; }
      const g = await playGame(msg.fen, msg.whiteLv, msg.blackLv, createRng(msg.seed));
      parentPort.postMessage({ idx: msg.idx, result: g.result });
    });
    return;
  }

  const args = process.argv.slice(2);
  let games = 40;
  let only = 'all';
  let pairsArg = '2v1,3v2,4v3,5v4,6v5';
  let workers = Math.max(1, Math.min(8, cpus().length - 1));

  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--games' && args[i + 1]) games = Number(args[++i]);
    else if (args[i] === '--only' && args[i + 1]) only = args[++i];
    else if (args[i] === '--pairs' && args[i + 1]) pairsArg = args[++i];
    else if (args[i] === '--workers' && args[i + 1]) workers = Number(args[++i]);
  }

  const pairs = pairsArg.split(',').map(s => {
    const [a, b] = s.split('v').map(Number);
    return [a, b];
  });

  const openings = buildOpeningStates();
  console.log(`Chess AI Calibration Suite (${openings.length} verified openings)`);

  if (only === 'all' || only === 'tactics') await runTactics();
  if (only === 'all' || only === 'det') await runDeterminism();
  if (only === 'all' || only === 'latency') await runLatency(openings);
  if (only === 'all' || only === 'ladder') await runLadder(openings, pairs, games, workers);
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
