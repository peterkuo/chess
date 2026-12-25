# Chess 專案規則

本專案沿用上層共用規範 `../webapp-kit/AGENTS.md`（備援快照見 `docs/WEBAPP-RULES.md`）與 [二人對戰類共通規範](../webapp-kit/docs/TWO-PLAYER-GAME-SPEC.md)。

## 專案定位與例外

- **產品名稱**：`chess`（繁中「西洋棋」、英文「Chess」）。
- **裝置定位**：一般全裝置，手機與平板直向優先，兼顧電腦寬螢幕。
- **核心設計**：
  - 完整 FIDE 規則（`engine.js`：入堡、吃過路兵、升變、三次重複、50 步、子力不足和局），改動著法產生器必驗 `perft(3) = 8902`。
  - 單向 MIT 上游：所有 UI、名局題庫與已校準 L1–L5 維護於本專案，單向同步至 `../chess-master`（GPL-3.0-or-later）；嚴禁反向複製。
  - 棋盤 SVG 內限制選字避免連點反白，其餘文字保持原生可選取與複製。
  - 木頭落子聲以 Web Audio 短脈衝合成，預設開啟並可在 `?` 偏好設定關閉，不使用無聲音訊防休眠。
  - 穩健性底線：所有 `localStorage` 讀寫包 `try/catch` 並帶 `schemaVersion`，保持直接呼叫 `localStorage.getItem/setItem/removeItem` 以相容 `tools/history.mjs` 封存隔離；全域錯誤逃生出口禁含 `location.reload` 字串以相容離線驗證。

## 常用指令

```powershell
node tools/icons.mjs
node tools/offline.mjs
node --test tools/verify.mjs tests/chess.test.mjs
node tools/calibrate-levels.mjs
node tools/preview.mjs 4175
```
