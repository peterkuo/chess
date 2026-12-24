# 專案交接｜chess（西洋棋）

> 家族共通規則與踩坑請見 [KNOWLEDGE-TWO-PLAYER.md](../../webapp-kit/docs/KNOWLEDGE-TWO-PLAYER.md) 與 [TWO-PLAYER-GAME-SPEC.md](../../webapp-kit/docs/TWO-PLAYER-GAME-SPEC.md)。

## 目前狀態（v003）
- **授權**：MIT（輕量純 JS 版，作為 `../chess-master` 單向 UI + L1–L5 上游）。
- **正式站**：`https://peterkuo.github.io/chess/`（Repo：`peterkuo/chess`）。
- **近期更新（v003）**：完成 L1–L6 分級校準（`tools/calibrate-levels.mjs`），已同步移植校準後的 L1–L5 至 `../chess-master/ai-lite.js` 並重建 `offline.html`。

## 檔案分工
- `engine.js`：8×8 完整 FIDE 規則（入堡、吃過路兵、升變、三次重複、50 步、子力不足和局，已驗 `perft(3) = 8902`）、FEN / SAN / PGN 匯出入。
- `ai.js`：已校準 6 級純 JS Alpha-Beta 引擎與三檔漸進評估（`fast` / `deep` / `ultra`，依 `opponentLevel` 換算勝率）。
- `classics.js` / `app.js` / `pvp.js` / `qr.js` / `locales.js`：100 局引擎驗證名局與戰術題、擺殘局、線上 P2P＋觀戰、獨立分享／QR、18 語系。
- `version.js` / `sw.js` / `offline.html`：版號 `v003`、`Ctrl+S` 單檔離線版。

## 驗證、建置與下游同步指令
```powershell
node tools/offline.mjs
node --test tools/verify.mjs tests/chess.test.mjs
node tools/calibrate-levels.mjs
node tools/preview.mjs
# 若修改 UI 或 ai.js，須單向同步至大師版：
node ../chess-master/tools/sync-ui.mjs; node ../chess-master/tools/offline.mjs
```

## 已驗收項目
- `tools/verify.mjs`：16/16 PASS；`perft` 與 L1–L6 分級校準全通過。
