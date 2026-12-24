# 專案知識庫｜chess（西洋棋）

> 最後更新：2026-12-24
> 跨棋種共通憲法、UI/RWD、L1–L6 校準 SOP 與共用踩坑已集中於 [KNOWLEDGE-TWO-PLAYER.md](../../webapp-kit/docs/KNOWLEDGE-TWO-PLAYER.md)，本檔僅保留 **chess 專案獨有** 決策與坑點。

## ⚠️ 待裁決衝突／待確認是否過時

（目前無）

## 🏛️ 第一層：專案憲法原則（不可動底線）

1. **完整 FIDE 規則基準（MIT）**：`engine.js` 嚴格涵蓋入堡、吃過路兵、升變、三次重複、50 步與子力不足和局，改動著法產生器必驗 `perft(3) = 8902`。
2. **單向 MIT 上游**：所有 UI、名局題庫與已校準 L1–L5 均維護於本專案，單向同步至 `../chess-master`（GPL-3.0-or-later）；嚴禁反向複製。

## ⭐ 第二層：核心重點與現行決策

- **100 局引擎驗證題庫（`classics.js`）**：內建名局與戰術題皆經引擎驗證，支援打譜互動、隨時接管對局與返回原譜。
- **L1–L6 分級校準（v003 鎖版）**：已透過 `tools/calibrate-levels.mjs` 完成 6 級校準，並移植校準後的 L1–L5 至 `../chess-master/ai-lite.js`。
- **三檔漸進評估**：支援 `fast` / `deep` / `ultra` 漸進深度評估，搭配 `opponentLevel` 換算新手友善勝率。

## 📥 第三層：近期討論收件區（待壓縮）

（目前清空）
