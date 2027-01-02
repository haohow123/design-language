import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { it } from "node:test"

const css = readFileSync(new URL("../surfaces.css", import.meta.url), "utf8")

it("面板不在自己的範圍外畫東西，邊緣才對得齊同一欄的其他元素", () => {
  const panel = /\.panel \{([^}]*)\}/.exec(css)[1]
  const shadows = /box-shadow:([^;]*);/.exec(panel)?.[1].split(/,(?![^(]*\))/) ?? []
  assert.deepEqual(shadows.filter((shadow) => !shadow.trim().startsWith("inset")), [])
  assert.doesNotMatch(panel, /outline/)
})

it("區塊標題的標記線用 brand-rim，字維持一般文字色", () => {
  const heading = /\.section-heading \{([^}]*)\}/.exec(css)[1]
  assert.match(heading, /border-left: 4px solid var\(--brand-rim\);/)
  assert.doesNotMatch(heading, /(?<!-)color:/)
})

it("輸入格的焦點框是不透明的，而且元件寫了 outline-none 也還在", () => {
  const focus = /\.slot:focus-within \{([^}]*)\}/.exec(css)[1]
  assert.match(focus, /box-shadow:[^;]*0 0 0 2px var\(--highlight\);/)
  assert.doesNotMatch(focus, /outline/)
})
