# Chess

A calm, minimal offline Chess game against a 6-level pure-JavaScript AI with progressive move evaluation, 100 built-in classic studies, endgame setup, and standard PGN/FEN support.

- **6 calibrated levels**: Beginner to Grandmaster Max (pure-JavaScript Alpha-Beta search; actual playing strength varies with device speed and search time), plus progressive evaluation (`Fast` / `Deep` / `Maximum`) with direct-tap win% badges.
- **100 engine-verified studies**: classic games, opening encyclopedia, 30 verified checkmate tactics, opening traps, and essential endgames — with try-variation branches, book-vs-AI comparison, and instant takeover.
- **Endgame setup & sharing**: place pieces freely, share clean textbook PNG boards, offline QR codes, or compact FEN/study URLs.
- **Works 100% offline**: installable PWA or save a single portable HTML file (`Ctrl+S` / `⌘S`).

## Local Development

```powershell
node tools/icons.mjs
node tools/offline.mjs
node --test tools/verify.mjs tests/chess.test.mjs
node tools/preview.mjs 4175
```

## License

MIT License — see [LICENSE](LICENSE) and [docs/RIGHTS.md](docs/RIGHTS.md).

I write under the pen name TaiOne, which sounds like Taiwan. I hope these little tools bring Taiwan a little closer to your heart.
