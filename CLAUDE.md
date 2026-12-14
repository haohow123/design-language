# design-language

共用的設計語言：`tokens.css`、`surfaces.css`、`fonts.css`、`DESIGN.md`。用法寫在 README，規則寫在 DESIGN.md，修改前先讀這兩份。本檔只記錄在這個 repo 工作時要遵守的規則。每條規則後面註明有沒有自動檢查。

## 這個 repo 的原則
- 顏色、字體、圓角的值只存在 `tokens.css`。`DESIGN.md` 不重複寫色碼，只寫角色的用途和理由。（無自動檢查）
- token 依用途命名，不依顏色命名。同一個角色在淺色和深色下可以是不同色相，叫 `gold` 之類的名字遲早會名不符實。（無自動檢查）
- 每個顏色角色都要有淺色和深色兩個值，而且要通過對比測試。測試沒過就改顏色，不要改門檻。（`npm test`）
- 規則能寫成檢查的就寫成檢查，放在 `lib/` 並附測試；只有檢查不了的才只寫在 `DESIGN.md`。（無自動檢查）
- `DESIGN.md` 裡「速查」兩個標記之間的內容會被 hook 原樣送給在專案裡改畫面的 agent。保持簡短、每條一句、不依賴上下文；標記本身不能改。（測試 `改畫面檔時帶出 DESIGN.md 的速查`）
- 這個 repo 不放元件。等兩個專案真的要共用同一個元件時再加。
- 不加執行時期的相依套件，字體除外。測試只用 Node 內建功能，不需要安裝。（CI 沒有安裝步驟，加了相依套件測試會失敗）
- 這個 repo 是公開的：不放機密、email、本機路徑。（無自動檢查）

## 改動會影響使用的專案
windows-discord-reminders 和 beanfun-launcher 鎖定 tag 安裝。改名或刪掉 token 是破壞性改動：要升版號，並在 PR 說明列出使用的專案要改什麼。只改顏色的值也要在兩個專案實際看過淺色和深色再發版。

## 發版
- 合併和打標籤都要使用者明確同意，兩件事分開問；說了「可以 merge」不等於可以發版。
- 標籤用 `vX.Y.Z`，跟 `package.json` 的版本一致。
- 每個標籤都要有 GitHub Release 的說明，寫給使用這個套件的專案看：改了什麼、要不要跟著改、怎麼改。hook 會把這一頁的連結交給在專案裡工作的 agent。
- 不用另外通知使用的專案。hook 在 agent 改畫面時會比對專案裝的版本和最新的標籤（`hooks/design-reminder.mjs`，有測試），有新版就請 agent 告訴使用者。

## 程式碼
- 非必要不寫註解。只有從程式碼看不出原因、不寫會讓人改錯的地方才留。
- 文件、測試名稱、給使用者看的訊息用繁體中文；程式裡的名稱、commit、PR 用英文。
- 換行一律 LF（`.gitattributes`）。

## Git 與 PR
GitHub Flow。main 有分支保護，所有修改都透過 PR。

1. 從最新的 main 開分支：`git switch main && git pull --ff-only && git switch -c <類型>/<簡短描述>`。
2. 在分支上修改、跑 `npm test`、commit。
3. push 分支，用 `gh pr create` 開 PR。說明要寫：改了什麼、為什麼、怎麼驗證的（附指令輸出）、還沒驗證的部分。
4. 把 PR 連結交給使用者。使用者明確說「可以 merge」時才合併，否則不要自己合併，也不要嘗試繞過分支保護。
5. 合併後：`git switch main && git pull --ff-only`，刪掉本機分支。

一個 PR 只做一件事。
