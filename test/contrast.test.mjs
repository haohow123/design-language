import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { describe, it } from "node:test"
import { contrast, mix, readTokens } from "../lib/contrast.mjs"

const tokens = readTokens(readFileSync(new URL("../tokens.css", import.meta.url), "utf8"))
const SURFACES = ["page", "panel", "slot", "hover", "overlay"]
const TEXT_ROLES = ["text", "text-dim", "highlight", "success", "warning", "info", "danger"]
const STATUS_ROLES = ["success", "warning", "info", "danger"]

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
      atLeast(4.5, color("on-brand"), color("brand"), "--on-brand 在 --brand 上")
      atLeast(4.5, color("on-danger-solid"), color("danger-solid"), "--on-danger-solid 在 --danger-solid 上")
      atLeast(4.5, color("on-highlight"), color("highlight"), "--on-highlight 在 --highlight 上（已選取）")
    })
  })
}
