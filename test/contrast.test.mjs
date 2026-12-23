import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { describe, it } from "node:test"
import { contrast, mix, readTokens } from "../lib/contrast.mjs"

const css = readFileSync(new URL("../tokens.css", import.meta.url), "utf8")
const tokens = readTokens(css)
const textTint = (name) => {
  const percent = new RegExp(`--${name}: color-mix\\(in srgb, var\\(--text\\) (\\d+)%, transparent\\);`).exec(css)?.[1]
  assert.ok(percent, `tokens.css 的 --${name} 要是文字色的淡底`)
  return Number(percent) / 100
}
const SURFACES = ["page", "panel", "slot", "hover", "overlay"]
const TEXT_ROLES = ["text", "text-dim", "highlight", "success", "warning", "info", "danger"]
const STATUS_ROLES = ["success", "warning", "info", "danger"]

it("DESIGN.md 角色表的每個顏色角色都有對應的 Tailwind class", () => {
  const design = readFileSync(new URL("../DESIGN.md", import.meta.url), "utf8")
  const table = design.slice(design.indexOf("### 角色"), design.indexOf("### 兩個主題"))
  const roles = [...table.matchAll(/^\| (`[^|]+) \|/gm)].flatMap(([, cell]) => [...cell.matchAll(/`([a-z-]+)`/g)].map(([, role]) => role))
  assert.ok(roles.length > 20)
  const renamed = { text: "foreground", "text-dim": "dim" }
  const missing = roles.filter((role) => !css.includes(`--color-${renamed[role] ?? role}:`))
  assert.deepEqual(missing, [])
})

for (const theme of ["light", "dark"]) {
  const color = (name) => {
    assert.ok(tokens[name], `tokens.css 找不到 --${name}`)
    return tokens[name][theme]
  }
  const atLeast = (ratio, fg, bg, what) => assert.ok(contrast(fg, bg) >= ratio, `${what}：${contrast(fg, bg).toFixed(2)}:1，需要 ${ratio}:1`)

  describe(`${theme} 主題的對比（WCAG 2.2 AA）`, () => {
    for (const role of TEXT_ROLES) {
      it(`--${role} 當文字對每種表面至少 4.5:1`, () => {
        for (const surface of SURFACES) atLeast(4.5, color(role), color(surface), `--${role} 在 --${surface} 上`)
      })
    }

    for (const role of STATUS_ROLES) {
      it(`--${role} 的文字放在自己 15% 的底色上至少 4.5:1`, () => {
        for (const surface of ["page", "panel"]) atLeast(4.5, color(role), mix(color(role), color(surface), 0.15), `--${role} 在 ${surface} 的淡底上`)
      })
    }

    it("輸入格和勾選框的框線對每種表面至少 3:1", () => {
      for (const surface of SURFACES) atLeast(3, color("rim-strong"), color(surface), `--rim-strong 在 --${surface} 上`)
    })

    it("shadcn 輸入框的框線（border-input）對每種表面至少 3:1", () => {
      for (const surface of SURFACES) atLeast(3, color("border-color-input"), color(surface), `border-input 在 --${surface} 上`)
    })

    it("shadcn 輸入框在深色下自己的底色（input 30%）上，框線至少 3:1、文字至少 4.5:1", () => {
      for (const surface of ["page", "panel"]) {
        const fill = mix(color("input"), color(surface), 0.3)
        atLeast(3, color("border-color-input"), fill, `border-input 在 ${surface} 的輸入框底色上`)
        for (const role of ["text", "text-dim"]) atLeast(4.5, color(role), fill, `--${role} 在 ${surface} 的輸入框底色上`)
      }
    })

    it("實心按鈕和已選取的填色，上面的字至少 4.5:1", () => {
      for (const fill of ["brand", "brand-hover"]) atLeast(4.5, color("on-brand"), color(fill), `--on-brand 在 --${fill} 上`)
      atLeast(4.5, color("on-selected"), color("selected"), "--on-selected 在 --selected 上")
      atLeast(4.5, color("on-danger-solid"), color("danger-solid"), "--on-danger-solid 在 --danger-solid 上")
      atLeast(4.5, color("on-highlight"), color("highlight"), "--on-highlight 在 --highlight 上")
    })

    it("主要按鈕的框線對每種表面至少 3:1", () => {
      for (const surface of SURFACES) atLeast(3, color("brand-rim"), color(surface), `--brand-rim 在 --${surface} 上`)
    })

    it("已選取的填色對切換鈕的底至少 3:1", () => {
      atLeast(3, color("selected"), color("slot"), "--selected 在 --slot 上")
    })

    it("次要按鈕平常和滑過時，上面的字對每種表面至少 4.5:1，而且滑過時更明顯", () => {
      for (const name of ["secondary", "secondary-hover"]) {
        for (const surface of SURFACES) atLeast(4.5, color("text"), mix(color("text"), color(surface), textTint(name)), `--text 在 ${surface} 的 --${name} 上`)
      }
      assert.ok(textTint("secondary-hover") > textTint("secondary"))
    })

    it("步驟數字（大字）壓在色塊上至少 3:1", () => {
      atLeast(3, color("text"), color("step-band"), "--text 在 --step-band 上")
    })
  })
}
