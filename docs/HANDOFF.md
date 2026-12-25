# 專案交接｜chess（西洋棋）

> 家族共通規則與踩坑請見 [KNOWLEDGE-TWO-PLAYER.md](../../webapp-kit/docs/KNOWLEDGE-TWO-PLAYER.md) 與 [TWO-PLAYER-GAME-SPEC.md](../../webapp-kit/docs/TWO-PLAYER-GAME-SPEC.md)。

## 目前狀態（v004）
- **授權**：MIT（輕量純 JS 版，作為 `../chess-master` 單向 UI + L1–L5 上游）。
- **正式站**：`https://peterkuo.github.io/chess/`（Repo：`peterkuo/chess`）。
- **本輪更新（v004 / 2026-12-25，對齊 `webapp-kit` `d6540e5`）**：
  - **四層知識庫與專案文件**：升級 `docs/KNOWLEDGE.md` 為四層黃金結構；修正 `AGENTS.md`、`versions.js`、`tools/history.mjs` 殘留的 `xiangqi` 標題／下載檔名前綴。
  - **防禦性前端**：`localStorage` 全部 `try/catch` 安全包裝並加入 `schemaVersion: 1`（相容舊版無版號資料、損毀 JSON 安全降級、移動字串格式過濾）；加入全域 `window.onerror` / `unhandledrejection` 友善逃生出口（18 語系「重設設定／重新載入」，採用 `location.replace(location.href)` 相容離線檢查）；維持零外部執行期 CDN 依賴。
  - **系列一致性與 UI/UX 打磨**：補齊 Open Graph（`og:type`/`og:title`/`og:description`/`og:url`）、CSS Design Tokens（`--radius: 12px`、`--tap-min: 44px`）、`@media (prefers-reduced-motion: reduce)`；修正 `--muted` 對 `--btn` 對比度（`#6c655a` → `#5d564c`，達 WCAG AA ≥ 4.5:1）、修正 `.pvp-banner`/`.pvp-code-input` 未定義 `var(--panel)` → `var(--surface)`；修正 `.app-toast` 錨定垂直拉長與 `1800ms` 淡出；補齊 `#exportRoomLabel` 與 `#qrDialogHint` DOM 節點；新增 `?` 開說明與 `Esc` 關升變列快捷鍵。
  - **R053 分享與 18 語系補齊**：保留右上角彎箭頭獨立分享彈窗（對齊棋類憲法），新增 `#shareAppUrlBtn` 一鍵 `navigator.share`／降級複製乾淨正式網址 `https://peterkuo.github.io/chess/`＋1.8s Toast；補齊 18 語系 `quickShare`、`shareExportTitle`、`shareAppLink`、`shareAppLinkDesc`，並讓 `translate()` 同步更新 `#quickShareBtn` 的 `aria-label`/`title`。
  - **CI 與歷史封存**：新增 `.github/workflows/verify.yml` 與 `tools/smoke.mjs`（靜態/單元/離線＋無頭瀏覽器＋部署後 Pages 檢查）；封存 `v002` 與 `v003` 至 `history/`，編版 `v004` 並重建 `offline.html`。

## 檔案分工
- `engine.js`：8×8 完整 FIDE 規則（已驗 `perft(3) = 8902`）、FEN / SAN / PGN 匯出入。
- `ai.js`：已校準 6 級純 JS Alpha-Beta 引擎與三檔漸進評估（`fast` / `deep` / `ultra`，依 `opponentLevel` 換算勝率）。
- `classics.js` / `app.js` / `pvp.js` / `qr.js` / `locales.js`：100 局名局與戰術題、擺殘局、線上 P2P＋觀戰、獨立分享／QR、18 語系。
- `version.js` / `sw.js` / `offline.html` / `history/`：版號 `v004`、`Ctrl+S` 單檔離線版與歷史封存（`v001`–`v003`）。
- `.github/workflows/verify.yml` / `tools/smoke.mjs`：GitHub Actions CI 自動驗證。

## 驗證、建置與下游同步指令
```powershell
node tools/offline.mjs
node --test tools/verify.mjs tests/chess.test.mjs
node tools/calibrate-levels.mjs
node tools/preview.mjs 4175
# 若後續要同步本次 UI 升級至大師版（本輪未動 chess-master）：
node ../chess-master/tools/sync-ui.mjs; node ../chess-master/tools/offline.mjs
```

## 待辦與限制
- `../chess-master` 尚未同步 `v004` 的 UI／穩健性更新（本輪限定僅修改 `chess`）。
- `webApps` 公開清單版號由協調者統一批次同步。
- 實體手機觸控與 Safari/iOS 離線下載／Web Share 面板尚未實機複測。
