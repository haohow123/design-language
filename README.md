# design-language

haohow123 的網頁與桌面 app 共用的設計語言：顏色 token、表面樣式、字體，以及寫成文件的設計規則。

目前使用的專案：[windows-discord-reminders](https://github.com/haohow123/windows-discord-reminders)、[beanfun-launcher](https://github.com/haohow123/beanfun-launcher)。

## 內容

| 檔案 | 用途 |
|---|---|
| `tokens.css` | 顏色角色（淺色、深色各一個值）、主題切換、字體堆疊、圓角，以及給 Tailwind 和 shadcn 用的對應 |
| `surfaces.css` | `.panel` 和 `.slot` 兩個表面 |
| `fonts.css` | 匯入打包的 Noto Sans TC 和 Oxanium |
| `DESIGN.md` | token 表達不了的規則和理由 |
| `bin/check-colors.mjs` | 檢查元件裡有沒有直接寫顏色 |
| `hooks/design-reminder.mjs` | Claude Code 的 hook：改畫面檔時自動帶出 `DESIGN.md` 的速查，並提醒有沒有新版 |

## 在專案裡使用

需要 Tailwind CSS v4。

```sh
npm install github:haohow123/design-language#v0.1.2
```

在專案的 CSS 入口：

```css
@import "tailwindcss";
@import "@haohow123/design-language/fonts.css";
@import "@haohow123/design-language/tokens.css";
@import "@haohow123/design-language/surfaces.css";
```

`index.html` 的 `<head>` 要有：

```html
<meta name="color-scheme" content="light dark" />
```

把這個 meta 的 `content` 改成 `light` 或 `dark` 就是指定主題，改回 `light dark` 就是跟隨系統。

檢查有沒有直接寫顏色，加到專案的 lint 或測試：

```sh
npx design-check-colors src
```

讓 Claude Code 在改畫面時自動看到規則，在專案的 `.claude/settings.json` 加：

```json
{
  "hooks": {
    "PreToolUse": [
      {
        "matcher": "Edit|Write",
        "hooks": [{ "type": "command", "command": "node \"$CLAUDE_PROJECT_DIR/node_modules/@haohow123/design-language/hooks/design-reminder.mjs\"" }]
      }
    ]
  }
}
```

如果專案的 `package.json` 不在 repo 根目錄，把路徑改成實際的 `node_modules` 位置。

這個 hook 也會順便檢查有沒有新版：它用 `git ls-remote` 讀這個 repo 的標籤，比專案裝的版本新就請 agent 告訴你，並附上發版說明的連結。每個 session 只查一次，查不到（沒有網路、沒有 git）就略過。

## 開發

```sh
npm test
```

測試不需要先安裝套件。它檢查兩個主題的對比、顏色檢查的規則、以及 hook 的輸出。

## 版本

用 git tag（`vX.Y.Z`）發佈，專案鎖定 tag 安裝。每個版本的說明在 [Releases](https://github.com/haohow123/design-language/releases)。改了 token 的值或名稱就要發新版本，並在 PR 說明寫出使用的專案要跟著改什麼。
