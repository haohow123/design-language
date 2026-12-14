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
