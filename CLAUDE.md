# design-language

共用的 design system：樣式（`tokens.css`、`surfaces.css`、`fonts.css`）、專案共用的 React 元件（`components/`）、規則（`DESIGN.md`）。repo 和套件的名稱還是 design-language。用法寫在 README，規則寫在 DESIGN.md，修改前先讀這兩份。本檔只記錄在這個 repo 工作時要遵守的規則。每條規則後面註明有沒有自動檢查。

## 這個 repo 的原則
- 顏色、字體、圓角的值只存在 `tokens.css`。`DESIGN.md` 不重複寫色碼，只寫角色的用途和理由。（無自動檢查）
- token 依用途命名，不依顏色命名。同一個角色在淺色和深色下可以是不同色相，叫 `gold` 之類的名字遲早會名不符實。（無自動檢查）
- 每個顏色角色都要有淺色和深色兩個值，而且要通過對比測試。測試沒過就改顏色，不要改門檻。（`npm test`）
- 規則能寫成檢查的就寫成檢查，放在 `lib/` 並附測試；只有檢查不了的才只寫在 `DESIGN.md`。（無自動檢查）
- `DESIGN.md` 裡「速查」兩個標記之間的內容，會被各專案自己的 hook 原樣送給在那個專案裡改畫面的 agent。改這一段等於改所有專案裡 agent 的行為，審核時要當成程式碼看，不是當成文件看。保持簡短、每條一句、不依賴上下文；標記本身不能改。（測試 `改畫面檔時帶出 DESIGN.md 的速查`）
- 這個套件不出貨任何 hook。hook 會在使用者的電腦上執行、也會對 agent 說話，所以它的程式碼要放在各專案自己的 repo 裡，經過那個專案的審核；升級套件不能悄悄改掉它。`examples/` 只放給專案複製的範例，不列在 `package.json` 的 `files` 裡。（測試 `套件不出貨 hook`）
- 通用的 UI 元件放在這個 repo 的 `components/`，只寫一份；只屬於一個專案的留在那個專案。有哪些元件是設計出稿時決定的，不是看哪個專案先實作：設計稿附元件清單，要新增的預設先在這裡做，專案再實作。分類和清單的寫法在 `DESIGN.md` 的「元件」。（無自動檢查）
- 在專案裡實作的人或 agent 可以提出稿沒涵蓋的元件，但要不要放進這裡由設計和使用者決定；「設計」指在這個 repo 負責出稿和規則的人或 agent。在這個 repo 工作時，看到兩個專案各寫了一份同樣的 UI，要主動向使用者提出，不要等使用者自己發現。（無自動檢查）
- 功能的邏輯不放這裡，例如「近期提醒」怎麼分類。這裡只放畫面的元件和樣式。（無自動檢查）
- 相依套件只允許這些，其他的要先問使用者：
  - `dependencies`：兩個字體套件；元件用來定樣式變化的 `class-variance-authority`，和合併 class 的 `clsx`、`tailwind-merge`。
  - `peerDependencies`：`react`、`react-dom`、`@base-ui/react`、`tailwindcss`，版本由使用的專案決定。
  - `devDependencies`：只給元件測試用的 `vitest`、`@testing-library/react`、`@testing-library/user-event`、`jsdom`。
  - 還沒有元件用到的（`@base-ui/react`、`tailwindcss`），等用到的那個元件再加。（無自動檢查）
- 顏色、對比、hook 的檢查只用 Node 內建功能（`node --test`）。元件的測試用 Vitest 和 Testing Library，要先 `npm ci`；`npm test` 兩種都跑。（無自動檢查）
- 這個 repo 是公開的：不放機密、email、本機路徑。（無自動檢查）

## 改動會影響使用的專案
windows-discord-reminders 和 beanfun-launcher 鎖定 tag 安裝。改名或刪掉 token、改掉元件的名稱或 props、改變元件預設的樣子，都是破壞性改動：要升版號，並在 PR 說明列出使用的專案要改什麼。只改顏色的值也要在兩個專案實際看過淺色和深色再發版。

## 發版
- 合併和打標籤都要使用者明確同意，兩件事分開問；說了「可以 merge」不等於可以發版。
- 標籤用 `vX.Y.Z`，跟 `package.json` 的版本一致。
- 每個標籤都要有 GitHub Release 的說明，寫給使用這個套件的專案看：改了什麼、要不要跟著改、怎麼改。hook 會把這一頁的連結交給在專案裡工作的 agent。
- 版本標籤受 ruleset 保護，不能移動或刪除。打錯了就發下一個版本。
- 不用另外通知使用的專案。README 建議專案照 `examples/design-reminder.mjs` 寫自己的 hook，它會比對專案裝的版本和最新的標籤，有新版就請 agent 告訴使用者。

## 程式碼
- 非必要不寫註解。只有從程式碼看不出原因、不寫會讓人改錯的地方才留。
- 文件、測試名稱、給使用者看的訊息用繁體中文；程式裡的名稱、commit、PR 用英文。
- 換行一律 LF（`.gitattributes`）。

## 寫元件的慣例
第一個元件是 `components/segmented-radio.tsx`，之後的元件照它寫。（無自動檢查）
- class 一律用 `components/cn.ts` 的 `cn` 合併，專案傳的要放最後，才蓋得過預設。
- 最外層的樣式入口是 `className`；裡面的部位用 `classNames`，一個部位一個鍵（`classNames={{ option }}`），不要一個部位開一個 prop。
- 每個部位加 `data-slot`，最外層是元件名，裡面是「元件名-部位」，專案的 CSS 才選得到。
- 樣式種類和尺寸用 `class-variance-authority` 的 `cva` 定義，不手寫對照表。尺寸只改大小，不換顏色。
- 其餘屬性（`id`、`aria-*`、`data-*`）傳到最外層。
- 需要名稱的控制項，型別要強制給 `aria-label` 或 `aria-labelledby`。
- 每個元件要有測試：行為、鍵盤、`className` 和 `classNames` 蓋得過預設。

## Git 與 PR
GitHub Flow。main 有分支保護，所有修改都透過 PR。

1. 從最新的 main 開分支：`git switch main && git pull --ff-only && git switch -c <類型>/<簡短描述>`。
2. 在分支上修改、跑 `npm test`、commit。
3. push 分支，用 `gh pr create` 開 PR。說明要寫：改了什麼、為什麼、怎麼驗證的（附指令輸出）、還沒驗證的部分。
4. 把 PR 連結交給使用者。使用者明確說「可以 merge」時才合併，否則不要自己合併，也不要嘗試繞過分支保護。
5. 合併後：`git switch main && git pull --ff-only`，刪掉本機分支。

一個 PR 只做一件事。
