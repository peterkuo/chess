# 專案知識庫｜chess（西洋棋）

> 最後壓縮日期：2026-12-25（R2 規範升級／v004）
> 本檔為 `chess` 專案專屬知識（純標準 Markdown、隨專案 Git 保存；跨棋種共通規則見 [TWO-PLAYER-GAME-SPEC.md](../../webapp-kit/docs/TWO-PLAYER-GAME-SPEC.md) 與 [KNOWLEDGE-TWO-PLAYER.md](../../webapp-kit/docs/KNOWLEDGE-TWO-PLAYER.md)）。壓縮後維持 ≤ 150 行。

## ⚠️ 待裁決衝突／待確認是否過時

（目前無）

## 🎯 第一層：願景、憲法與真人原話（神聖不可動區）

> 僅在使用者明確拍板後才可增修或廢止；壓縮時不得自動刪除或改寫。任何 AI 接手前必先完整閱讀此區。

### 專案願景與「為什麼要做」
- 提供一款安靜、極簡、零外部素材且 100% 離線可用的西洋棋 Web App：打開 1 秒就能對抗 6 級校準純 JS AI、打譜 100 局名局與戰術題、擺殘局與分享對局，同時作為 `chess-master` 的單向 MIT 上游。

### 🏛️ 不可動憲法原則
1. **完整 FIDE 規則基準（MIT）**：`engine.js` 嚴格涵蓋入堡、吃過路兵、升變、三次重複、50 步與子力不足和局，改動著法產生器必驗 `perft(3) = 8902`。
2. **單向 MIT 上游**：所有 UI、名局題庫與已校準 L1–L5 均維護於本專案，單向同步至 `../chess-master`（GPL-3.0-or-later）；嚴禁反向複製。
3. **二人對戰棋類基準**：對齊象棋／西洋棋統一介面、18 語系、名局打譜、擺殘局、完整存／讀 PGN 與 FEN、雙人電腦輔助、悔棋同意制與獨立分享鍵＋QR。

### 🗣️ 真人關鍵原話摘錄（原汁原味保留，公開專案不含個資）
- （源自 `TWO-PLAYER-GAME-SPEC.md` 棋類憲法原則）：「我們提供，使用者可以不用；我們有了不提供，想要的使用者就覺得不貼心。一致的棋類體驗是重要的。」

## 💡 第二層：給人看的技術真相與決策依據（消滅 AI 黑盒）

- `2026-12-24`｜純 JS AI 與特級大師版取捨｜本專案用純 JS Alpha-Beta 達成秒開與輕量 `offline.html`（約 650 KB），棋力受限於 JS 速度；若要職業／世界冠軍級天花板，改用同源下游 `chess-master`（Stockfish WASM）｜未來若改動 UI 或 L1–L5，需另外執行 `../chess-master/tools/sync-ui.mjs`。
- `2026-12-24`｜離線單檔 vs. 線上 P2P｜單人對弈、名局打譜、擺殘局與同機雙人皆 100% 離線零依賴；只有「線上 P2P 開房對戰」會連線 `wss://0.peerjs.com/peerjs` 做信令交換，斷網或信令伺服器異常時僅影響線上開房，不影響其他模式。
- `2026-12-25`｜歷史封存正規式限制｜`tools/history.mjs` 會自動將 `localStorage.getItem/setItem/removeItem(` 改寫加上 `archive:chess:vXXX:` 前綴，因此不可把 `localStorage` 指派給別名變數；且 `tools/verify.mjs` 禁止 `offline.html` 出現 `location.reload`、`fetch(`、`serviceWorker` 等字串，全域錯誤逃生出口改採 `location.replace(location.href)` 確保離線驗收與封存皆能通過。

## ⭐ 第三層：核心決策與踩坑解法（按重要度排序）

### 關鍵決策（為何這樣做）
- `2026-12-24`｜100 局引擎驗證題庫（`classics.js`）｜內建名局、開局、30 題殺法與殘局皆經引擎驗證，支援猜著、試走分支與接手對弈。
- `2026-12-24`｜L1–L6 分級校準（v003）｜透過 `tools/calibrate-levels.mjs` 鎖定單調階梯與零漏殺，並移植校準後的 L1–L5 至下游 `chess-master`。
- `2026-12-24`｜三檔漸進評估｜支援 `fast` / `deep` / `ultra`，搭配 `opponentLevel` 換算新手友善勝率。
- `2026-12-25`｜R053 分享與 R2 防禦性前端（v004）｜保留右上角彎箭頭獨立分享彈窗（對齊棋類憲法），補上「分享此網站連結」一鍵 `navigator.share`／複製乾淨正式網址卡片與 18 語系翻譯；`localStorage` 加 `schemaVersion: 1`、全域錯誤逃生出口、Open Graph、`--radius`／`--tap-min: 44px`、`prefers-reduced-motion` 與 GitHub Actions CI（`.github/workflows/verify.yml`＋`tools/smoke.mjs`）。
- `2026-12-26`｜R106 全面體檢與修繕（v006）｜完成猜招防洩題（暫停／隱藏評估＋鎖定評估鈕）與兩段式提示（起點圈→正解箭頭、提示步不計純命中）、補齊 `classics.js` 12 局完整歷史名局（100 局全數引擎驗證）、`#moveLog`／`#studyMoves` 標準雙欄回合格式與 `statusMeta` 回合同步、全 18 語系 `level6`/`helpLevels`/`studyHint*` 補齊與誠實純 JS 引擎表述、首次預設難度改為 Lv.2。

### 踩坑與解法（防重踩）
- `2026-12-25`｜錨定 Toast 垂直拉長｜`.app-toast` 預設有 `bottom: max(...)`，JS 設 `top` 定位時未清除 `bottom`，且 JS class 為 `.is-anchored` 而 CSS 寫成 `.anchored` → 已統一相容並在錨定時設 `bottom: auto`、改為 `1800ms` 淡出。
- `2026-12-25`｜未定義 CSS 變數與對比度｜`.pvp-banner` 與 `.pvp-code-input` 誤用未定義的 `var(--panel)`（已改 `var(--surface)`）；`--muted: #6c655a` 在 `--btn` 上對比度 `4.45:1` 略低於 WCAG AA（已微調為 `#5d564c` 達 `> 5.3:1`）。
- `2026-12-25`｜殘留 `xiangqi` 字樣與未翻譯分享鍵｜`AGENTS.md`、`versions.js` 與 `tools/history.mjs` 殘留象棋名稱／下載檔名前綴，`locales.js` 有 15 語系 `quickShare` 與 13 語系 `shareExportTitle` 未翻譯，且 `translate()` 未同步更新 `#quickShareBtn` 的 `aria-label`/`title` → v004 已全數修齊。

## 📥 第四層：近期討論收件區（待壓縮）

- `2026-12-25`｜完成 R2 規範升級（對齊 `webapp-kit` `d6540e5`）、封存 `v002`/`v003`、編版發布 `v004`，待後續決定是否單向同步 UI 至 `chess-master`。
- `2026-12-26`｜完成 `v005` Wave1-PublicFix（打譜著法列修復、觀戰 UI 修正、長按認輸防誤觸、白方暖棕棋譜標色與首屏瘦身）與 `v006` R106 五大項目修繕（猜招防洩題＋兩段提示、12 局完整名局、雙欄棋譜編號、18 語系誠實引擎表述、預設 Lv.2），待使用者確認是否 `git & gh`。
