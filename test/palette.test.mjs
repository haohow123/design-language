import assert from "node:assert/strict"
import { it } from "node:test"
import { findRawColors } from "../lib/palette.mjs"

const matches = (text) => findRawColors(text).map((found) => found.match)

it("抓得到直接寫的 Tailwind 色票和任意顏色", () => {
  assert.deepEqual(matches(`<p className="text-amber-600 dark:text-amber-300 bg-emerald-500/15">`), ["text-amber-600", "text-amber-300", "bg-emerald-500/15"])
  assert.deepEqual(matches(`className="bg-[#141833] text-white border-black/10"`), ["text-white", "border-black/10", "[#141833]"])
  assert.deepEqual(matches(`className="ring-[rgb(242_181_68)]"`), ["[rgb(242_181_68)]"])
})

it("不會誤判角色名稱和長得像的字", () => {
  assert.deepEqual(
    matches(`className="text-warning bg-brand/10 border-rim-strong text-dim whitespace-nowrap bg-background text-foreground bg-slot text-sm border-2"`),
    [],
  )
  assert.deepEqual(matches(`const label = "text-blue"; // blue-500 是什麼`), [])
})

it("回報行號", () => {
  assert.deepEqual(findRawColors("a\nb text-red-500"), [{ line: 2, match: "text-red-500" }])
})
