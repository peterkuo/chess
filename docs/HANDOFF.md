# Handoff — Chess (`chess`, MIT)

## Current State
- Version: `v001` (local only, not yet pushed to GitHub).
- License: **MIT** (`LICENSE`).
- Pure-JS 8×8 FIDE chess engine (`engine.js`, verified `perft(3) = 8902`), 6-level pure-JS AI (`ai.js`) with 3-tier progressive evaluation (`fast` / `deep` / `ultra`), 100 engine-verified studies (`classics.js`), Study Mode with interactive tactics & takeover/return, Endgame Setup, PGN/FEN import & export, clean PNG share, offline QR, URL/Siri parameters, and single-file `offline.html` (`Ctrl+S`).
- Mirrors the calm wood visual language and UX of `../xiangqi` and acts as the one-way UI upstream for `../chess-master` (GPL-3.0-or-later, Stockfish 19 Lite Single WASM).

## Next Steps
- Run `git & gh` publish when approved by the user, and add to `webApps` catalog if requested.
- Whenever UI changes are made here, run `node ../chess-master/tools/sync-ui.mjs` + `node ../chess-master/tools/offline.mjs` to sync one-way into `chess-master`.
