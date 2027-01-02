# design-language

haohow123 的網頁與桌面 app 共用的 design system：顏色 token、表面樣式、字體、專案共用的 React 元件，以及寫成文件的設計規則。

目前使用的專案：[windows-discord-reminders](https://github.com/haohow123/windows-discord-reminders)、[beanfun-launcher](https://github.com/haohow123/beanfun-launcher)。

## 內容

| 檔案 | 用途 |
|---|---|
| `tokens.css` | 顏色角色（淺色、深色各一個值）、主題切換、字體堆疊、圓角，以及給 Tailwind 和 shadcn 用的對應 |
| `surfaces.css` | `.panel` 和 `.slot` 兩個表面，區塊標題 `.section-heading`，以及文字樣式 `.body-text`、`.item-name`、`.caption-text`、`.date-label` |
| `fonts.css` | 匯入打包的 Noto Sans TC 和 Oxanium |
| `components/` | 共用的 React 元件，直接出 `.tsx` 原始碼。目前有切換鈕 `segmented-radio` 和狀態標籤 `status-badge` |
| `components.css` | 讓專案的 Tailwind 掃到元件用的 class |
| `DESIGN.md` | token 表達不了的規則和理由 |
| `bin/check-colors.mjs` | 檢查元件裡有沒有直接寫顏色 |

## 在專案裡使用

需要 Tailwind CSS v4。

```sh
npm install github:haohow123/design-language#v0.2.2
```

在專案的 CSS 入口：

```css
@import "tailwindcss";
@import "@haohow123/design-language/fonts.css";
@import "@haohow123/design-language/tokens.css";
@import "@haohow123/design-language/surfaces.css";
```

要用元件的話，CSS 入口再加一行，Tailwind 才會產生元件用到的 class：

```css
@import "@haohow123/design-language/components.css";
```

```tsx
import { SegmentedRadio } from "@haohow123/design-language/components/segmented-radio"
import { StatusBadge } from "@haohow123/design-language/components/status-badge"

<SegmentedRadio name="range" aria-label="顯示範圍" size="sm" options={RANGES} value={range} onChange={setRange} />
<StatusBadge tone="warning">明天結束</StatusBadge>
```

元件需要 React 19。專案可以傳 `className` 小幅調整樣式，例如 `w-full` 讓它撐滿。

`index.html` 的 `<head>` 要有：

```html
<meta name="color-scheme" content="light dark" />
```

把這個 meta 的 `content` 改成 `light` 或 `dark` 就是指定主題，改回 `light dark` 就是跟隨系統。

檢查有沒有直接寫顏色，加到專案的 lint 或測試：

```sh
npx design-check-colors src
```

瀏覽器頁面如果有 `<meta name="theme-color">`，檢查它的色碼有沒有跟 `tokens.css` 的 `page` 一致：

```sh
npx design-check-theme-color index.html
```

## 建議：讓 agent 自動看到規則和新版本

規則寫在文件裡，agent 不一定會去讀；套件鎖定了版本，也沒有人會記得通知每個專案有新版。建議在專案裡加一個 Claude Code 的 hook 同時解決這兩件事：agent 第一次改畫面檔時，把 `DESIGN.md` 的速查交給它，並順便比對專案裝的版本和這個 repo 最新的標籤。

**這個套件不出貨 hook，hook 要放在專案自己的 repo 裡。** hook 會在你的電腦上執行，它輸出的文字會直接進到 agent 的上下文；指向 `node_modules` 裡的檔案，等於讓套件的每次升級都能改掉這兩件事，而且不會出現在專案的差異裡。放在專案裡，它的每一行都經過專案自己的審核。

做法：

1. 把 [`examples/design-reminder.mjs`](https://github.com/haohow123/design-language/blob/main/examples/design-reminder.mjs) 複製到專案的 `.claude/hooks/design-reminder.mjs`，讀過一遍，照專案的需要改（例如哪些路徑算畫面檔）。
2. 在專案的 `.claude/settings.json` 接上，並把套件安裝的位置當參數傳進去：

```json
{
  "hooks": {
    "PreToolUse": [
      {
        "matcher": "Edit|Write",
        "hooks": [
          {
            "type": "command",
            "command": "node \"$CLAUDE_PROJECT_DIR/.claude/hooks/design-reminder.mjs\" \"$CLAUDE_PROJECT_DIR/node_modules/@haohow123/design-language\""
          }
        ]
      }
    ]
  }
}
```

如果專案的 `package.json` 不在 repo 根目錄，第二個路徑改成實際的 `node_modules` 位置。

範例做的事：

- 只在 `src/` 底下的 `.tsx`、`.css` 被修改時出聲，每個 session 一次。
- 從裝好的套件讀 `DESIGN.md` 的速查段落，交給 agent。這段文字仍然來自套件，所以升級套件時要看一下速查有沒有變。
- 用 `git ls-remote` 讀這個 repo 的標籤，比專案裝的版本新就請 agent 告訴你，並附上發版說明的連結。沒有網路、沒有 git 或 4 秒內沒回應就略過，規則照常送出。
- 套件還沒安裝（剛 clone 完還沒跑 `npm install`）或輸入讀不懂時安靜結束，不會讓每次編輯都跳錯誤。

之後範例有更新，不會自動進到你的專案；發版說明會寫出範例改了什麼，要不要跟著改由專案決定。

## 建議：共用的 ui-ux-designer

使用這個套件的專案用同一個設計 agent，設計意見才會是同一套標準。它只能讀檔：改畫面前請它提案，改完請它對照截圖檢查。

跟 hook 一樣，**這個套件不出貨 agent，定義要放在專案自己的 repo 裡**，升級套件不會悄悄改掉它說的話。

安裝：

1. 把 [`examples/ui-ux-designer.md`](https://github.com/haohow123/design-language/blob/main/examples/ui-ux-designer.md) 複製到專案的 `.claude/agents/ui-ux-designer.md`，原樣 commit，不要在裡面加專案的內容。
2. 專案自己的限制寫在專案的 `CLAUDE.md`，或 `CLAUDE.md` 指到的文件：視窗或畫面的大小、支援的瀏覽器、以前的 UI 決定記在哪、頁面和元件放在哪。agent 會去讀。
3. 專案原本有自己的設計 agent（例如 `ui-designer.md`）：把裡面專案專屬的限制搬到第 2 步的地方，再刪掉舊檔，並把 `CLAUDE.md`、hook 裡提到舊名字的地方改成 `ui-ux-designer`。

更新：發版說明會寫出這個檔案有沒有改。有改就重新複製一次；因為專案那份沒有加自己的內容，直接蓋掉即可。

## 建議：搭配使用的 skill

這些 skill 由別人維護，這個 repo 不複製它們的內容，只列出要啟用哪些。寫在專案的 `.claude/settings.json`，每個在這個專案工作的人和 agent 才會用到同一套：

```json
{
  "enabledPlugins": {
    "frontend-design@claude-plugins-official": true,
    "modern-web-guidance@googlechrome": true
  },
  "extraKnownMarketplaces": {
    "googlechrome": {
      "source": { "source": "github", "repo": "GoogleChrome/modern-web-guidance" }
    }
  }
}
```

| skill | 用在哪 |
|---|---|
| `frontend-design` | `ui-ux-designer` 會預先載入它。沒裝也能用，agent 會在回覆開頭說明 |
| `modern-web-guidance` | `DESIGN.md` 要求 HTML、CSS、瀏覽器內建功能優先於 JS，寫之前用它查現在的做法 |

個人電腦上另外裝的 skill（例如 `shadcn`、`web-design-guidelines`）可以照用，但它們跟 `DESIGN.md` 衝突時以 `DESIGN.md` 為準。

## 開發

```sh
npm test
```

測試不需要先安裝套件。它檢查兩個主題的對比、顏色檢查的規則、範例 hook 的輸出，以及套件沒有把 hook 出貨出去。

## 版本

用 git tag（`vX.Y.Z`）發佈，專案鎖定 tag 安裝。每個版本的說明在 [Releases](https://github.com/haohow123/design-language/releases)。改了 token 的值或名稱就要發新版本，並在 PR 說明寫出使用的專案要跟著改什麼。
