import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { describe, it } from "node:test"

const css = readFileSync(new URL("../tokens.css", import.meta.url), "utf8")
const block = (start) => {
  const from = css.indexOf(start)
  assert.notEqual(from, -1, `tokens.css 找不到 ${start}`)
  return css.slice(from, css.indexOf("\n}\n", from))
}

describe("Windows 對比佈景主題（forced-colors）", () => {
  it("bg-selected 改用系統的反白色，並關掉瀏覽器墊在文字後面的底色", () => {
    const selected = block("@utility bg-selected {")
    assert.match(selected, /@media \(forced-colors: active\) \{/)
    assert.match(selected, /--selected: Highlight;/)
    assert.match(selected, /--on-selected: HighlightText;/)
    assert.match(selected, /forced-color-adjust: none;/)
  })

  it("已選取的元素有焦點時，焦點框跟填色不同色", () => {
    const selected = block("@utility bg-selected {")
    for (const role of ["highlight", "ring"]) assert.match(selected, new RegExp(`--${role}: CanvasText;`))
  })

  it("焦點用真的 outline，元件寫了 outline-none 也蓋不掉", () => {
    const base = block("@layer base {")
    assert.match(base, /@media \(forced-colors: active\) \{\s*:focus-visible \{\s*outline: 2px solid Highlight !important;/)
  })
})
