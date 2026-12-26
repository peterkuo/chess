# 專案交接｜chess（西洋棋）

> 家族共通規則與踩坑請見 [KNOWLEDGE-TWO-PLAYER.md](../../webapp-kit/docs/KNOWLEDGE-TWO-PLAYER.md) 與 [TWO-PLAYER-GAME-SPEC.md](../../webapp-kit/docs/TWO-PLAYER-GAME-SPEC.md)。

## 目前狀態（v006）
- **授權**：MIT（輕量純 JS 版，作為 `../chess-master` 單向 UI + L1–L5 上游）。
- **正式站**：`https://peterkuo.github.io/chess/`（Repo：`peterkuo/chess`）。
- **本輪更新（v006 / 2026-12-26，依共通規範提案 `R106` 體檢與修繕）**：
  - **(1) 猜招防洩題＋兩段式提示**：進入猜招自動暫停／隱藏 AI 評估箭頭與勝率徽章並鎖定 `#studyEvalBtn`（退出猜招／從此接手／換局／退出打譜自動恢復）；新增 `#studyHintBtn`（第 1 下標示起點棋子金色虛線圈、第 2 下顯示正解虛線箭頭與目標格圈，提示另計 `studyGuessHints` 次數且該步不計入純命中率 `studyGuessHits`）。
  - **(2) 內建歷史經典名局完整性核對**：檢查 `classics.js` 全 100 局（15 名局、25 開局、30 殺法、15 陷阱、15 殘局），補齊原中局截斷的 12 局真實歷史名局至完整歷史原局（含 `cls-game-of-century` 82 步 `mate: true`、`cls-kasparov-topalov` 87 步、`cls-carlsen-anand` 115 步等），全數經 `engine.js` 驗證 100% 合法步與將死結局。
  - **(3) 棋譜紀錄標準雙欄回合格式**：`describeMoveList()` 補帶 `fullmove`，新增 `appendPairedMoves()` 將 `#moveLog` 與 `#studyMoves` 改為標準西洋棋雙欄回合格式（`1. e4 c5`／`2. Nc3 Nc6`，黑方開局加 `…` 補位），並同步 `study` 模式 `statusMeta` 為回合步數（`curMove / totalMoves`）與副標題步數一致。
  - **(4) 引擎棋力宣稱誠實專業（18 語系＋README）**：核對本專案無 ELO 數字誇大宣稱；修正 `locales.js` 15 語系未翻譯之 `level6` 與 `helpLevels`，並於全 18 語系 `helpLevels` 與 `README.md` 改為誠實純 JS Alpha-Beta 引擎規格與「實際棋力依裝置速度與思考時間而異」表述，補齊 18 語系 `studyHint*`／`studyGuessHintsUsed` 翻譯。
  - **(5) 首次預設難度改為 Lv.2**：將 `config.js` 與 `app.js` 預設難度由 `3` 改為新手友善 `2`（保留 `localStorage` 記住使用者上次選擇）。
  - **編版與驗證**：升級 `version.js` 至 `v006`、擴充 `tests/chess.test.mjs`、重建 `offline.html`；通過 `node --test tools/verify.mjs tests/chess.test.mjs`（23/23）、`stability-lint chess`（0 error / 0 warn）、`stability-smoke chess`（5/5 gates）與真實無頭 Edge CDP 實測 R106 互動流程。
- **上輪更新（v005 / 2026-12-26，依 `docs/REVIEW.md` Wave1-PublicFix 修繕）**：
  - **P0 核心功能修復**：修正 `app.js` `renderStudyPanel()` 與 `playStudyVariationMove()` 誤讀 `info.label`/`info.captured` 導致 100 局名局打譜着法列全空的 Bug（改對齊 `describeMoveList()` 回傳的 `${i + 1}. ${info.san}`、`info.cap` 與 `.cap-tag`）；修正 `renderMoveLog()` 的 `' future'` → `' is-future'` 並補上白／黑方著法標色；在 `index.html` `#pvpActivePanel` 補齊 `#pvpActiveRulesBox` 與 `#pvpActiveActionRow`，讓觀戰者僅看到房號／複製觀戰連結而不誤見規則變更與認輸鈕。
  - **P1 安全防誤觸與去象棋化**：為 `#pvpBarResignBtn` 與 `#pvpActiveResignBtn` 接上長按 0.65s 確認機制（`.hold-confirm-btn` + `bindHoldConfirm()`，含鍵盤無障礙與 18 語系 `pvpHoldToResign` 短按提示）；將白方棋盤托盤、著法與評估選單由象棋鮮紅改為正統西洋棋暖棕／深木色調（`.is-white` / `.white`）；對齊 `renderCleanSharePng()` 底部網址色碼 `#6c655a` → `#5d564c`。
  - **P2 版面瘦身與分享主從分明**：無走法時隱藏 `#moveLog` 釋放首屏空間；將 `#language` 收進 `#helpDialog` `.prefs-box` 避免手機直屏頂欄擠壓，並清理 `app.js` 無對應 DOM 之殘留偏好綁定；`#exportShareGroup` 收斂為 1 顆主強調按鈕「分享殘局圖＋連結」＋ 2×2 緊湊次要按鈕列。
  - **編版與驗證**：升級 `version.js` 至 `v005` 並重建 `offline.html`；通過 `node --test tools/verify.mjs tests/chess.test.mjs`（22/22）、`stability-lint.mjs chess`（0 error / 0 warn）與 `stability-smoke.mjs chess`（5/5 gates）。
- **上輪更新（v004 / 2026-12-25，對齊 `webapp-kit` `d6540e5`）**：
  - **四層知識庫與專案文件**：升級 `docs/KNOWLEDGE.md` 為四層黃金結構；修正 `AGENTS.md`、`versions.js`、`tools/history.mjs` 殘留的 `xiangqi` 標題／下載檔名前綴。
  - **防禦性前端**：`localStorage` 全部 `try/catch` 安全包裝並加入 `schemaVersion: 1`（相容舊版無版號資料、損毀 JSON 安全降級、移動字串格式過濾）；加入全域 `window.onerror` / `unhandledrejection` 友善逃生出口（18 語系「重設設定／重新載入」，採用 `location.replace(location.href)` 相容離線檢查）；維持零外部執行期 CDN 依賴。
  - **系列一致性與 UI/UX 打磨**：補齊 Open Graph（`og:type`/`og:title`/`og:description`/`og:url`）、CSS Design Tokens（`--radius: 12px`、`--tap-min: 44px`）、`@media (prefers-reduced-motion: reduce)`；修正 `--muted` 對 `--btn` 對比度（`#6c655a` → `#5d564c`，達 WCAG AA ≥ 4.5:1）、修正 `.pvp-banner`/`.pvp-code-input` 未定義 `var(--panel)` → `var(--surface)`；修正 `.app-toast` 錨定垂直拉長與 `1800ms` 淡出；補齊 `#exportRoomLabel` 與 `#qrDialogHint` DOM 節點；新增 `?` 開說明與 `Esc` 關升變列快捷鍵。
  - **R053 分享與 18 語系補齊**：保留右上角彎箭頭獨立分享彈窗（對齊棋類憲法），新增 `#shareAppUrlBtn` 一鍵 `navigator.share`／降級複製乾淨正式網址 `https://peterkuo.github.io/chess/`＋1.8s Toast；補齊 18 語系 `quickShare`、`shareExportTitle`、`shareAppLink`、`shareAppLinkDesc`，並讓 `translate()` 同步更新 `#quickShareBtn` 的 `aria-label`/`title`。
  - **CI 與歷史封存**：新增 `.github/workflows/verify.yml` 與 `tools/smoke.mjs`（靜態/單元/離線＋無頭瀏覽器＋部署後 Pages 檢查）；封存 `v002` 與 `v003` 至 `history/`，編版 `v004` 並重建 `offline.html`。

## 檔案分工
- `engine.js`：8×8 完整 FIDE 規則（已驗 `perft(3) = 8902`）、FEN / SAN / PGN 匯出入。
- `ai.js`：已校準 6 級純 JS Alpha-Beta 引擎與三檔漸進評估（`fast` / `deep` / `ultra`，依 `opponentLevel` 換算勝率）。
- `classics.js` / `app.js` / `pvp.js` / `qr.js` / `locales.js`：100 局名局與戰術題、擺殘局、線上 P2P＋觀戰、獨立分享／QR、18 語系。
- `version.js` / `sw.js` / `offline.html` / `history/`：版號 `v006`、`Ctrl+S` 單檔離線版與歷史封存（`v001`–`v003`）。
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
