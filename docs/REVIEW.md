# 產品評審團審查意見：`chess`

> 修繕進度：已於 v005 完成 Top 3 與關鍵 Bug 修繕
> 審閱日期：2026-12-26｜審閱模式：多觀點產品評審團（唯讀審閱，未修改任何程式碼）
> 綜合評分：**78 / 100**（🟡 75-89 堪用待打磨）｜美學 84 · 介面合理性 72 · 極簡 74 · 傳播 82 · 護城河 83
> 一句總評：極具無印書卷氣的離線西洋棋工作台，卻因打譜着法欄位錯配全空、觀戰選單漏鎖與一鍵秒認輸等細節瑕疵，卡在精品門前最後一哩。

---

## 1. 一句總評與五維短評

> **總評（78 / 100 · 🟡 75-89 堪用待打磨）**：骨子裡是一套極具品味與深度的離線西洋棋工作台，但「100 局名局打譜」着法列因欄位名錯配而整排空白、多處母版殘碼與防呆缺口拉低了臨門一腳的完成度。

| 評審維度 | 分數 | 一句短評 |
| --- | :---: | --- |
| 🎨 **美學與視覺氣質** | **84** | 暖米無印紙感配純 SVG Staunton 棋子與雙欄桌面佈局極優雅，但白方標籤沿用象棋鮮紅色（`.is-red`）且歷史「未來步」變淡樣式失效。 |
| 🖐️ **互動與介面合理性** | **72** | 點擊勝率氣泡直接落子與面對面 180° 轉子超順手，但打譜着法列全空（重大 Bug）、觀戰者選單漏關操作鈕、認輸無長按防呆且直屏頂欄擠成兩列。 |
| ✂️ **80/20 極簡克制** | **74** | 首屏零登入秒開、功能收進「模式」與「？」方向正確，但頂欄常駐語系選單、空棋局佔位著法條與 5 卡式分享窗仍顯臃腫。 |
| 🚀 **病毒傳播與分享力** | **82** | 潔淨棋譜圖＋「AI 回應前快照」＋ 4 碼房號 QR 非常懂棋友需求，唯獨分享面板卡片太多讓輕度用戶猶豫該按哪張。 |
| 🎯 **差異化護城河** | **83** | 對手級距校準勝率評估、100 局驗證庫含猜著／接手／回跳與零伺服器 WebRTC 觀戰很強，但純 JS Depth 6 標「特級大師」名不副實。 |

---

## 2. 七問直擊

### 1. 賣點是什麼？
- **核心定位**：一款**零登入、免安裝、單檔離線可用（`Ctrl+S`）**的西洋棋全能棋室——對內提供「依對手棋力換算的勝率評估＋100 局名局戰術打譜練習」，對外支援「截圖級殘局分享＋免伺服器 P2P 連線對戰／觀戰」。
- **誰在什麼情境最受益**：想在通勤離線練殘局與殺法、或和身邊朋友同機／遠端隨時開一局又不想被 Chess.com 帳號與廣告打擾的業餘玩家與西洋棋教學者。
- **重疊／模糊處提醒**：在自家兄弟站已有掛載 Stockfish WASM 的大師版前提下，本版受限於純 JS 搜尋深度（`ai.js` `LEVELS[6]` 上限僅 `maxDepth: 6`、`940ms`），卻在難度清單與 `README.md` 仍宣稱「Grandmaster Max」，容易與大師版定位模糊，實戰上更該主打**「秒開輕量、教學與隨手分享版」**。

### 2. 操作方式與介面配置合理、最佳化了嗎？
- **先看嚴重壞掉的地方（必修 Bug）**：
  1. **名局打譜着法列表全空**：`describeMoveList()`（`app.js`）回傳 `{ san, side, cap }`，但 `renderStudyPanel()` 卻讀取 `info.label` 與 `info.captured`（`playStudyVariationMove()` 同樣讀 `studyMoveLabels[studyCursor]?.label`），導致進入 100 局打譜或匯入 PGN 研究時，`#studyMoves` 除了 `Start` 按鈕之外，**每顆着法按鈕都是空白文字**，吃子標記也因 CSS 沒有 `.move-cap`（`renderMoveLog` 用的是 `.cap-tag`）而完全失效。
  2. **對局紀錄「未來步」區分失效**：`renderMoveLog()` 給未走到的步數加上 `future` class，但 `style.css` 寫的是 `.move-chip.is-future { opacity: 0.45; }`，導致悔棋或點擊歷史步回看時，分不出當前步與之後的步；且 `renderMoveLog()` 也漏加 `.is-red` / `.is-black`（對比 `renderStudyPanel`）。
  3. **觀戰者權限 UI 破口**：`openPvpDialog()` 試圖隱藏 `el('pvpActiveRulesBox')` 與 `el('pvpActiveActionRow')`，但 `index.html` 的 `#pvpActivePanel` 根本沒幫對應的 `.newgame-opts` 與 `.btn-row` 加上這兩個 `id`，使觀戰者點開房間選單仍看得到「提議改規則 / 提和 / 再來一局 / 認輸」按鈕。
- **操作動線與防誤觸檢視**：
  - **認輸零防誤觸**：`style.css` 甚至已經寫好 `.hold-confirm-btn` 與 0.65s `.hold-fill` 紅色填充條樣式，但 `index.html` 與 `app.js` 完全沒掛上；玩家在連線對戰按下 `#pvpBarResignBtn` 或 `#pvpActiveResignBtn` 會**一鍵直接判負**。
  - **手機直屏頂欄折行擠壓**：`.topbar` 塞了 `Chess`＋`#modeBadge`＋`v004 by TaiOne`＋`#levelSelect`＋`#language`＋`#quickShareBtn`＋`#help`，在 375px 手機上 `.top-controls` 必然換行，加上 `#statusBar` 與開局尚未走棋就佔掉 `min-height: 30px` 顯示「尙無走法」的 `#moveLog`，棋盤上方堆了四層控制列。
  - **桌面橫屏體驗極佳**：`min-width: 720px` 橫向佈局把左側整個正方形留給棋盤、右側 `17rem` 垂直整合狀態＋直向卷軸棋譜＋動作鈕，滑鼠／鍵盤流（`←` / `→` / `Space` / `Home` / `End` / `?` / `Esc`）相當完整，唯獨普通對弈模式未支援 `←` / `→` 回看著法。

### 3. KISS 了嗎？最簡了嗎？
- **做得好的減法**：首屏零教學遮罩與登入牆，打開就能直接拿起白兵開走；進階對戰（連線／同機）、殘局擺盤、PGN/FEN 匯出入與 100 局題庫都收進 `#menuBtn`（模式），沒有散落在主畫面。
- **還沒減乾淨的冗餘與工程師味**：
  - **語系選單常駐頂欄**：App 已有瀏覽器自動偵測，語系屬於「最多設一次」的低頻選項，卻佔據 `.topbar` 最黃金的 ~100px 寬度，應收進 `？` 的偏好設定中。
  - **白方用象棋紅字**：`index.html` 的 `#pvpAssistSelect` / `#pvpMidAssist` 使用 `value="red"`、`style.css` 用 `.tray-piece.red` / `.move-chip.is-red` / `.eval-mini-sel.is-red`（`#b52b27` 鮮紅）來表示西洋棋「白方」，與米白棋子形象衝突，對西洋棋手相當困惑。
  - **設定面板與 JS 殘碼脫節**：`app.js` 還留著 `#evalToggleBtn`、`#evalOpponentPrefSelect`、`#startupModeSelect`、`#saveStartupBtn`、`#startupStatus` 的事件綁定，但 `index.html` 的 `#helpDialog` 裡全數被拿掉了；造成單人對弈時 `prefs.evalOpponent` 找不到任何設定入口（`#evalOpponentSelect` 只在同機雙人 `pvpMode === 'local'` 才顯示）。
  - **分享面板資訊過載**：按右上角 `#quickShareBtn` 會跳出 5 張大卡片（分享殘局圖、QR、複製殘局連結、複製打譜連結、分享本網站連結）＋「對局時刻切換」，輕度玩家只想要「傳這一局給朋友」，卻得讀完五段說明才敢按。

### 4. 有達到預期的目標嗎？
- **對照 `README.md` 與 `docs/HANDOFF.md`**：
  - **已達標**：6 級單調階梯純 JS AI、三檔漸進評估（`fast`/`deep`/`ultra`）與點擊勝率氣泡落子、全離線單檔 `offline.html`、`localStorage` schema 防禦與 `window.onerror` 逃生出口、18 語系覆蓋與 R053 雙路分享結構皆已實作到位。
  - **未達標／落差**：
    1. `README.md` 主打的「100 engine-verified studies … with try-variation branches」目前因 `info.label` Bug 導致棋譜列表空白，嚴重傷害核心教學體驗。
    2. `README.md` 與難度選單宣稱的「Grandmaster Max」對照實際 `maxDepth: 6` 的純 JS 引擎落差過大，應正名為「大師級／專家級（純 JS 輕量版）」並適度引導極限棋力需求者至同源大師版，才不致失信於內行棋手。
    3. `renderCleanSharePng()` 底部網址還寫死舊色碼 `#6c655a`（未對齊 `v004` 修正過的 `--muted: #5d564c`）。

### 5. 有更好的做法嗎？
- **1. 把「空狀態 `#moveLog`」摺疊或內嵌進狀態列**：未下任何一手前不需要佔一行高度顯示「尙無走法」，第一手落下後再展開 `#moveLog`，或手機直屏將最近一手直接放在 `#statusText`（目前已做 `· 吃子` 提示），能讓首屏棋盤立刻再放大一截。
- **2. 分享對話框做成「一主兩輔」分層**：頂部一個強調色主按鈕「傳送此局圖＋連結」（涵蓋 80% 分享需求），下方並排小按鈕「QR Code｜複製連結｜分享本網站」，把「打譜連結／對局時刻切換」收進可展開的「更多分享選項」或記譜匯出區，讓日常分享 1 秒決策。
- **3. 強化「名局猜著」的即時回饋**：把 `classics.js` 100 局的互動性推到極致——修復 `info.label` 後，在 Guess Mode 答對時可加上微幅棋盤綠光閃爍／答錯時自動標示威脅線，並把「今天學一局（每日精選／未完戰術）」做成模式選單裡最誘人的入口。

---

## 3. 六大評審犀利點評

- **🎨 美學與視覺總監**：`#f4f1e8` 和紙底配純 SVG Staunton 棋子與虛線曲尾最後一步提示非常有書卷氣，但用鮮紅色 `.is-red` 去標示白方子力與著法根本是象棋幽靈附體，改回深琥珀／暖象牙描邊才對味。
- **🖐️ 互動與介面合理性審查員**：我點開《歌劇院名局》想看每一步記譜，結果 `#studyMoves` 一整排按鈕全空白（`info.label` 對不上 `san`），這種會直接弄瞎核心功能的低級欄位錯配必須列為 P0 急診！另外認輸居然點一下就立刻投降，CSS 裡現成的 `.hold-confirm-btn` 是寫心酸的嗎？
- **✂️ 80/20 減法極簡師**：手機直屏主畫面上面擠了兩行 topbar、狀態列、空著法列、下面又六顆等寬鈕，明明語系選單一輩子只切一次，搬進「？」設定區就能救回整條頂部空間；另外 `#notationDialog` 分享頁一次攤五張卡片也太貪心。
- **🚀 病毒傳播與分享顧問**：**我跟極簡師意見衝突**——「AI 回應前快照（Before AI reply）」和乾淨去標記的 PNG 棋譜圖是天才設計，拿來發在 LINE 群組問「這步怎麼走」超容易引發討論，千萬不能砍！只是卡片文案太像工程規格書，應該把主分享鈕做成單一焦點，其餘收進次要列。
- **😈 魔鬼代言人**：純 JS `maxDepth: 6` 在殘局還算夠用，但開中局隨便走個複雜變化就被人類業餘一段反殺，你標「Grandmaster Max」不怕被棋力 1800 的玩家笑掉大牙？同時 `pvpActiveRulesBox` 沒加 ID 讓觀戰者看得到認輸跟改規則鈕，測試劇本顯然漏了觀戰者視角。
- **🎯 領域／目標族群專家**：**我和魔鬼代言人對 AI 名稱有同感，但為學習設計平反**——西洋棋初學者最怕看不懂「為什麼引擎說這步 -3.0」，這裡用「依對手級距估算勝率（Softmax）」＋點擊氣泡直接試走＋「↩ 回到打譜」完美打中自學痛點，只要把 `info.label` 修好、白方改對色，教學體驗立刻起飛。

---

## 4. 🏆 Top 3 最該改的高槓桿升級建議

1. **【P0 急診｜10 分鐘修復核心功能】補齊打譜着法欄位、歷史未來步與觀戰權限綁定**
   - **哪裡改**：`app.js` 的 `renderStudyPanel()` / `playStudyVariationMove()`、`renderMoveLog()`、`index.html` 的 `#pvpActivePanel`。
   - **怎麼改**：將 `info.label` 改為 `${i + 1}. ${info.san}`、`info.captured` 改為 `info.cap`（並把 `.move-cap` 對齊 `.cap-tag`）；`renderMoveLog()` 的 `' future'` 改為 `' is-future'`；在 `#pvpActivePanel` 對應區塊補上 `id="pvpActiveRulesBox"` 與 `id="pvpActiveActionRow"`。
   - **改完多爽**：100 局名局／戰術題／PGN 打譜與悔棋歷史回顧立刻恢復正常清晰可讀，觀戰者也不會再看到無效按鈕。

2. **【P1 安全與體驗｜20 分鐘】啟用長按確認認輸＋移除「白方變紅字」象棋殘留視覺**
   - **哪裡改**：`index.html` 的 `#pvpBarResignBtn` / `#pvpActiveResignBtn`、`style.css` 的 `.tray-piece.red` / `.move-chip.is-red` / `.eval-mini-sel.is-red`、`app.js` 的 `renderCleanSharePng()`。
   - **怎麼改**：把現成的 `.hold-confirm-btn` 樣式接到兩顆認輸鈕（長按 0.65s 才送出 `sendResign`）；將西洋棋白方的紅色文字與邊框改為高對比暖棕／深灰底配象牙徽標（如 `#6b5638` 或白底深邊框）；順手把 `renderCleanSharePng()` 寫死的 `#6c655a` 對齊為 `#5d564c`。
   - **改完多爽**：連線對戰再也不會手滑一鍵投降，整體視覺徹底擺脫象棋母版影子、成為正統優雅的西洋棋質感。

3. **【P2 版面瘦身｜30 分鐘】手機頂欄去重（語系收進「？」）＋空棋譜列不佔位＋分享面板主從分明**
   - **哪裡改**：`index.html` 的 `.topbar` 與 `#helpDialog`、`app.js` 的 `renderMoveLog()`、`#notationDialog` 的 `#exportShareGroup`。
   - **怎麼改**：在開局 `moves.length === 0` 時先隱藏 `#moveLog`（有第一步才顯現）；將 `#language` 移入 `#helpDialog` 的 `.prefs-box`（同時清理 `app.js` 裡無對應 DOM 的死事件綁定，或補回 `evalOpponentPrefSelect`）；`#exportShareGroup` 設一顆主要強調色按鈕「分享局面圖＋連結」，其餘 QR / 純連結 / 打譜連結 / 網站連結並排次要按鈕。
   - **改完多爽**：手機直屏不再雙排頂欄壓迫棋盤，首屏更像無印良品棋盤，按下分享也不用讀 5 段說明文字。

---

## 5. 💎 最值得保留、千萬別改壞的原亮點

- **點擊勝率氣泡直接落子 + 依對手級距校準模型（`evalAgainstOpponent`）**：不用再抽象猜測 `+1.2` 是什麼意思，直接看對上目前難度的勝率百分比，點一下就能試走，對新手與中階棋友是殺手級體驗。
- **「AI 回應前快照（`#momentBeforeAiBtn`）」與乾淨去標記 PNG 棋譜圖**：極少見卻極貼心的分享設計——跟 AI 下完手一滑想問朋友「剛才這步我有沒有更好走法」，不必悔棋就能直接匯出「AI 還沒回手前」的乾淨局面圖。
- **面對面同機 180° 轉子（`localOrient === 'face'`）＋ 無伺服器 WebRTC 連線／觀戰**：一台平板放桌上就能像實體木棋盤一樣面對面下棋，還能 4 碼房號直接 P2P 連線對弈。
- **桌面橫屏左盤右控極大化空間配置 + 100% 單檔離線 `Ctrl+S`**：零外部請求、隨手存成單一 HTML 檔在飛機上也能打譜 100 局名局。

---

## 6. 📋 給開發窗口的討論起手式（精準改版指令）

> 以下是針對 `chess (v004)` 實作盤點的優化提案，請與開發窗口確認後排程處理：
> 1. **緊急修補 3 處斷裂（P0）**：修正 `app.js` `renderStudyPanel()` 與 `playStudyVariationMove()` 誤讀 `info.label`/`info.captured` 的問題（應對齊 `describeMoveList()` 回傳的 `san`/`cap` 並修正 `.move-cap` 為 `.cap-tag`）；修正 `renderMoveLog()` 的 `' future'` 為 `' is-future'`；在 `index.html` `#pvpActivePanel` 補回 `#pvpActiveRulesBox` 與 `#pvpActiveActionRow` ID 以完善觀戰者權限隔離。
> 2. **防誤觸與去象棋化（P1）**：將 `style.css` 已寫好的 `.hold-confirm-btn` 接上 `#pvpBarResignBtn` 與 `#pvpActiveResignBtn`（長按 0.65s 確認認輸）；將 `.tray-piece.red`、`.move-chip.is-red`、`.eval-mini-sel.is-red` 的鮮紅色改為符合西洋棋白方的暖棕／深木色調，並同步更新 `renderCleanSharePng()` 底部色碼為 `#5d564c`；同步確認難度 L6 文案是否調整為「純 JS 大師／專家級」以區隔 Stockfish 版定位。
> 3. **首屏與分享減法（P2，需評估家族對齊規範）**：評估將 `#language` 收進 `#helpDialog` `.prefs-box`（並清理或補齊 `app.js` L2816–2862 無對應節點的偏好控制項）、無走法時隱藏 `#moveLog` 以釋放手機直屏棋盤高度，並將 `#exportShareGroup` 收斂為「1 顆主強調分享按鈕＋精簡次要選項列」。
