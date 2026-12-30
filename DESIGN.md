# 設計語言

haohow123 的網頁與桌面 app 共用的設計規則。目前使用的專案：windows-discord-reminders（瀏覽器單頁工具）、beanfun-launcher（Wails 桌面視窗）。

顏色、字體、圓角不寫在這份文件裡，值只存在 `tokens.css`。這份文件寫的是 token 表達不了的規則，以及每條規則的理由。

<!-- 速查:開始 -->
- 顏色只用 `tokens.css` 的角色（`text-warning`、`bg-brand`、`border-rim`…），元件裡不直接寫 Tailwind 色票或色碼。缺角色就到 design-language 加，不要在專案裡自己定。
- 淺色、深色、跟隨系統三種都要能用。顏色用 `light-dark()` 的 token 切換，不在元件裡為顏色寫 `dark:`；唯一的例外是蓋過 shadcn 元件自帶的 `dark:`，這時淺色和深色寫同一個角色（`bg-slot dark:bg-slot`）。
- 填滿的橘色只給主要按鈕：`border-brand-rim bg-brand text-on-brand hover:bg-brand-hover`。橘色不當文字顏色；要強調文字、連結底線用藍色的 `highlight`。
- 橘色的線（`border-brand-rim`）只用在兩處：主要按鈕的框線，和面板裡區塊小標題左邊的標記線（`border-l-4 border-brand-rim pl-2 text-sm font-semibold`，字維持一般文字色）。面板標題、對話框標題、表單的群組標題、清單裡的分類不加。
- 焦點用外框，已選取用實心填色（`bg-selected text-on-selected`）。外框要不透明（`outline-2 outline-offset-2 outline-highlight`），兩者不能長得一樣。
- 按完會留下狀態的（切換鈕、勾選框）是選取，用藍色的 `selected`；做完就結束的是按鈕。已選取不用橘色，也不用淡底。
- 狀態不能只靠底色或陰影表示，Windows 的對比佈景主題會把兩者都拿掉。已選取用 `bg-selected`、焦點用 `:focus-visible`，design-language 已經處理好；自己做的狀態要另外加框線、圖示或文字。
- 次要按鈕用 `bg-secondary hover:bg-secondary-hover`，不用 `bg-slot`：`slot` 跟頁面同色，按鈕會看不見。`secondary`、`muted` 已經是半透明，不要再加透明度（`bg-muted/50`）。
- 選項 2 到 4 個而且文字短，用並排的三選一切換（原生 radio），不用下拉選單。
- 破壞性動作用確認視窗（AlertDialog），其他浮層用 Dialog。對話框後面壓暗的那層用 `bg-scrim/30`，不用 `bg-black`。
- 錯誤訊息寫「發生什麼」加「下一步怎麼做」，用繁體中文、短句。
- 多個區塊並排的頁面用 Grid，其餘（單一卡片、外殼、區塊內部、工具列）用 Flex。
- HTML 屬性、CSS 或瀏覽器內建功能做得到的，不用 JS 模擬。
- 減少動態效果逐條處理（`motion-safe:` / `motion-reduce:`），不用全域的 `animation-duration: 0.01ms`。
- 疊在圖片上的區塊設 `scheme-dark` 並重新指定 `color`，裡面照常用角色，不直接寫白字或黑色漸層。
- 完整規則和理由在 `node_modules/@haohow123/design-language/DESIGN.md`。
<!-- 速查:結束 -->

## 顏色

### 角色

| 角色 | 用途 |
|---|---|
| `page` | 頁面底色 |
| `panel` | 面板、卡片 |
| `slot` | 輸入格、切換鈕的底，跟 `page` 同色，所以一定要有框線或放在 `panel` 上 |
| `secondary`、`secondary-hover` | 次要按鈕的底和滑過時的底，是半透明的文字色，放在哪種表面上都看得出來。shadcn 的 `muted` 也指向它；兩個都不要再加透明度，會淡到看不見 |
| `hover` | 滑過、展開中的列 |
| `overlay` | 浮層（選單、對話框） |
| `scrim` | 對話框後面壓暗頁面的那一層，搭配透明度用（`bg-scrim/30`） |
| `rim` | 一般邊框、分隔線 |
| `rim-strong` | 輸入格和勾選框的框線（需要 3:1） |
| `text`、`text-dim` | 主要文字、次要文字 |
| `highlight`、`on-highlight` | 強調：文字、連結底線、焦點框，以及拿它當填色時上面的字 |
| `selected`、`on-selected` | 已選取的填色（切換鈕、勾選框）和上面的字 |
| `step-band` | 步驟數字下半部的色塊，數字本身用 `text` |
| `brand`、`brand-hover`、`on-brand` | 橘色當填色：主要按鈕的底、滑過時的底、上面的字。只給主要按鈕 |
| `brand-rim` | 橘色當線：在每種表面上都至少 3:1。用在主要按鈕的框線，和區塊小標題的標記線。不當文字，也不當填色 |
| `success`、`warning`、`info`、`danger` | 狀態：成功、警告、進行中或提示、錯誤 |
| `danger-solid`、`on-danger-solid` | 確認刪除這類實心紅色按鈕 |

shadcn 的角色（`background`、`primary`、`muted`、`border`、`ring`…）在 `tokens.css` 裡對應到上面這些，shadcn 元件不用改就會跟著走。

### 兩個主題是同一套，不是兩套

淺色是米白底，深色是深紫底。兩邊的分工相同：橘色是主色，藍色表示「目前在這裡」，給已選取、焦點、連結和強調文字。連結是例外：它是藍色，但按下去會做事，所以要保留底線。

橘色有兩種畫法，意思不同。填滿的橘色表示「按這裡」，只給主要按鈕。橘色的線用來標出邊界：主要按鈕的框線，和區塊小標題左邊的標記線。線沒有框也沒有底，不會被看成按鈕。橘色不當文字顏色。

標記線只在一個面板裡有兩個以上區塊時，加在區塊的小標題上。面板標題、對話框標題、表單的群組標題、清單裡的分類不加：到處都有線，就標不出區塊了。

主要按鈕的畫法兩邊不一樣。淺色是深橘實心配白字；深色是橘色框線加淡橘底。亮橘實心只能配深色字，在深紫底上不協調；橘色壓深到能配白字又會變紅、跟刪除按鈕混淆，所以深色用框線帶出橘色。這是 `brand-rim` 要跟 `brand` 分開的原因：深色的 `brand` 單獨看是偏褐的底色，不能拿來當文字、框線或勾選框的顏色。

`selected` 也跟 `highlight` 分開。當文字和當填色需要的深淺不同：深色的 `highlight` 夠亮才讀得到，拿來當大塊填色就太刺眼。

`panel` 跟 `page` 的顏色很接近，面板的邊緣靠 `rim` 那圈細框，不能省。

`warning` 刻意偏黃，跟橘色的主要按鈕拉開，警告才不會被看成可以按的東西。

### 狀態色怎麼用

- 一行文字：`text-warning`。
- 提示條、狀態標籤：`border-warning/40 bg-warning/15 text-warning`。`tokens.css` 的測試保證文字在自己 15% 的底色上有 4.5:1，但只保證疊在 `page` 和 `panel` 上，不要放在 `hover` 上。
- 「今天」「進行中」這類標示用 `info`，不用 `success`。`success` 只表示成功。
- 不要為了深色另外寫一組。token 自己會切換。

### shadcn 元件自帶的 `dark:`

用 shadcn 指令加進專案的元件（`components/ui/`）出廠時帶著 `dark:bg-input/30` 這類 class，因為 shadcn 預設的深色輸入框底色跟淺色不同。這些檔案是專案自己的原始碼，但改得越多，之後用 `shadcn add --diff` 跟上游比對就越吵。

- 不為了這條規則去整批清掉 `components/ui/` 裡的 `dark:`。
- 自己的元件要蓋過它時，淺色和深色寫同一個角色（`bg-slot dark:bg-slot`）。這是唯一允許為顏色寫 `dark:` 的情況。
- 不能寫出淺色和深色用不同角色的 `dark:`。需要兩個主題不一樣，就是缺一個角色，到 design-language 加。
- 哪天因為別的原因要改某個 `components/ui/` 的檔案，順手把它顏色的 `dark:` 換成角色。
- shadcn 的 `border-input` 在這裡指向 `rim-strong`，所以 Input、Textarea、Select、Checkbox 不用改就有 3:1 的框線；`bg-input`（深色輸入框的淡底色）仍然是 `rim`。副作用：shadcn 的外框按鈕（outline）在深色下也用 `border-input`，框線會比淺色下明顯。

### 疊在圖片上的內容

橫幅這類底下是圖片的區塊，不管主題是淺是深，上面的字都要用深色主題的顏色才讀得到。不要為它直接寫白字或黑色漸層，也不需要替顏色檢查開例外：

- 在那個區塊設 `scheme-dark`（CSS 的 `color-scheme: dark`），裡面照常用角色：`text-foreground`、`from-page/55`。
- 設了 `color-scheme` 的元素要重新指定會繼承的顏色（至少 `color`）。`light-dark()` 是在算出值的時候決定的，從外層繼承下來的顏色已經是外層主題的結果，不會跟著變。

### 對比

`npm test` 檢查兩個主題下每個文字角色對每種表面至少 4.5:1、框線至少 3:1、填色上的字至少 4.5:1；步驟數字是大字，壓在 `step-band` 上至少 3:1。改顏色後測試沒過就是不能用，不要改測試的門檻。

## 主題切換

- 三個狀態：淺色、深色、系統。預設是系統，不存任何值。
- 用 `<meta name="color-scheme">` 當唯一的開關：`light dark` 是跟隨系統，`light` 或 `dark` 是指定。`tokens.css` 會把它對應到 CSS 的 `color-scheme`，所有 `light-dark()` 的顏色、原生控制項、捲軸都跟著走。
- 要在畫面出現前套用已存的選擇，避免閃一下：瀏覽器頁面用 `<head>` 裡一小段同步的 script 讀 localStorage；桌面 app 由設定檔在載入時寫入。
- 使用者選了跟系統目前相同的主題，也照樣存。系統之後自動切換時不能把它清掉，不然就沒辦法固定主題。
- 瀏覽器頁面的 `<meta name="theme-color">`（瀏覽器工具列的顏色）要等於 `page`，淺色和深色各一個，用 `media` 區分。`media` 只會跟隨系統，所以使用者指定外觀時，套用外觀的那段 script 要一併把它更新成指定主題的值，回到「系統」時還原。色碼寫在 HTML 裡，`design-check-colors` 掃不到，用 `design-check-theme-color index.html` 檢查它有沒有跟 `tokens.css` 一致。桌面 app 沒有這個 meta，對應的是視窗底色。
- 切換鈕的位置：有設定頁就放設定頁；沒有設定頁的單頁工具才放頁首。
- 選項順序目前是「淺色、深色、系統」，跟 Android、Chrome、shadcn、Tailwind 文件一致。

## 表面

`surfaces.css` 提供兩個表面：

- `.panel`：面板。兩個主題都只有一條細邊框，不在面板外面畫任何東西，所以面板的邊緣就是它佔的位置，跟同一欄的其他元素對得齊。
- `.slot`：輸入格。比面板凹一階，框線用 `rim-strong`；焦點在裡面時框線變 `highlight` 並在外面加一圈不透明的 2px。這一圈用 `box-shadow` 畫，因為 shadcn 的輸入元件帶著 `outline-none`。

只換 token 能讓兩個 app 是同一個色系；要看起來是同一家的產品，面板和輸入格也要用同一份。

## 字體與圓角

- 內文用 Noto Sans TC，標題數字和時間用 Oxanium（`font-display`）。兩個都打包進 app，不從外部 CDN 載入；`fonts.css` 負責匯入。
- 圓角基準是 `0.5rem`，其他大小由它推算。

## 互動

- **焦點和已選取是兩件事。** 焦點表示鍵盤現在在哪，是暫時的，用 2px 的外框，跟元件隔 2px。外框要不透明，半透明的光暈對比不到 3:1。已選取表示目前的值，是持續的，用實心填色。兩個都是藍色，靠外框和填色區分；長得一樣的話，鍵盤使用者分不出「我停在哪」和「目前選的是哪個」。
- **切換鈕是選取，不是按鈕。** 看按完之後留下什麼：會一直顯示目前的值，就是選取（切換鈕、勾選框、開關）；做完就結束，就是按鈕（下載、儲存）。選了立刻生效的也算選取，例如切換外觀。
  - 已選取不用橘色。橘色表示「按這裡」，選中的格子用橘色會跟主要按鈕長得一樣；深色的 `brand` 對切換鈕的底也不到 3:1，要加上框線才看得清楚，那就完全是主要按鈕了。
  - 已選取用實心，不用淡底加框。那是狀態標籤的畫法，而且 15% 的淡底對切換鈕的底不到 1.5:1，看不出選了哪個。
- **對比佈景主題（`forced-colors`）。** 使用者開啟 Windows 的對比佈景主題時，瀏覽器會把顏色換成系統的顏色，並拿掉底色和 `box-shadow`。`tokens.css` 處理了兩件事，元件不用另外寫：
  - `bg-selected` 改用系統的反白色（`Highlight`、`HighlightText`）。同時設了 `forced-color-adjust: none`，因為瀏覽器會在文字後面墊一塊頁面底色，深色下會蓋住字。這個問題從 `getComputedStyle` 看不出來，要看截圖。
  - 有焦點的元素都畫 `outline`。平常用 `box-shadow` 畫的焦點框在這個模式下會消失。
- **選項少就並排。** 2 到 4 個短選項用並排切換，一眼看得到全部選項，一次點擊就完成。5 個以上或選項文字長才用下拉選單。並排切換用原生的 radio 做，方向鍵和表單行為都是瀏覽器給的。
- **確認視窗。** 會刪除資料、改到系統、或無法復原的動作，用 AlertDialog，並寫出會發生什麼。其他浮層用 Dialog。
- **兩條程式路徑，使用者只看到一個概念。** 實作上有兩種做法時，把實作統一，不要把兩個選項丟給使用者選。
- **標籤和控制項共用點擊範圍。** 整列可以點就讓整列切換，編輯另外給按鈕。

## 版面

- 一個頁面由幾個區塊並排組成時用 Grid（`grid grid-cols-12 gap-4`，區塊用 col-span、row-span）。
- 單一卡片的畫面、app 外殼、區塊內部、工具列用 Flex。拿不準就先用 Flex。
- 不用 `{" "}` 這種空白字元排版，用 flex 加 gap。

## 動態效果

- 回應使用者動作的動畫（展開、開啟、確認）可以有；不是使用者觸發的動畫盡量不要。
- 減少動態效果要逐條處理：位移、縮放關掉，顏色變化可以留。持續性的動畫（例如載入中的脈動）改成變慢，不是停掉，停掉看起來像當機。
- 不用全域的 `animation-duration: 0.01ms`。

## 文案

- 畫面文字、錯誤訊息用繁體中文；程式裡的名稱、commit、PR 用英文。
- 錯誤訊息寫發生了什麼，加上使用者下一步能做什麼。不道歉，不含糊。
- 按鈕寫按下去會發生的事；同一個動作在整個流程裡用同一個名字。

## 平台優先

HTML 屬性、CSS 或瀏覽器內建功能做得到的，不用 JS 模擬。寫畫面前先用 modern-web-guidance skill 查。

各載體的差異：

| | 瀏覽器頁面 | Wails 桌面視窗 |
|---|---|---|
| 支援範圍 | Baseline，照指南準備 fallback | 最新的 Evergreen WebView2，不準備 fallback |
| 視窗 | 響應式，從手機到桌面 | 固定大小，不可縮放 |
| 導覽 | 單頁 | 沒有網址和歷史，頁面由狀態決定 |
| 設定存在哪 | 瀏覽器（localStorage） | 設定檔 |
| 網路 | 依專案的隱私規則 | 只能連專案核准的主機，字體和圖示都要打包 |

## 還沒決定

- 文案的標點要不要統一成全形（launcher 目前半形、全形混用）。
- 「系統」選項要不要顯示目前系統是淺色還是深色。
