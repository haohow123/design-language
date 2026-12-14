import assert from "node:assert/strict"
import { spawnSync } from "node:child_process"
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { it } from "node:test"
import { fileURLToPath } from "node:url"
import { readTokens } from "../lib/contrast.mjs"
import { checkThemeColor } from "../lib/theme-color.mjs"

const tokens = readFileSync(new URL("../tokens.css", import.meta.url), "utf8")
const { page } = readTokens(tokens)
const meta = (content, media) => `<meta name="theme-color" content="${content}"${media ? ` media="(prefers-color-scheme: ${media})"` : ""} />`

it("theme-color 等於 page 就通過，屬性順序和大小寫不影響", () => {
  const html = `${meta(page.light, "light")}\n<meta media="(prefers-color-scheme: dark)" content="${page.dark.toUpperCase()}" name="theme-color">`
  assert.deepEqual(checkThemeColor(html, tokens), [])
})

it("沒有 media 的 theme-color 可以是任一個主題的 page", () => {
  assert.deepEqual(checkThemeColor(meta(page.dark), tokens), [])
})

it("淺色和深色寫反、或寫了別的色碼，都會被指出來", () => {
  const problems = checkThemeColor(`${meta(page.dark, "light")}${meta("#000000", "dark")}`, tokens)
  assert.deepEqual(problems.map((p) => [p.content, p.expected]), [[page.dark, [page.light]], ["#000000", [page.dark]]])
})

it("沒有 theme-color 的頁面（桌面 app）通過，其他 meta 不管", () => {
  assert.deepEqual(checkThemeColor(`<meta name="color-scheme" content="light dark">`, tokens), [])
})

it("指令：色碼不對時結束碼是 1 並印出該用的值", () => {
  const file = join(mkdtempSync(join(tmpdir(), "theme-color-")), "index.html")
  const bin = fileURLToPath(new URL("../bin/check-theme-color.mjs", import.meta.url))
  writeFileSync(file, meta("#ffffff", "light"))
  const bad = spawnSync(process.execPath, [bin, file], { encoding: "utf8" })
  assert.equal(bad.status, 1)
  assert.match(bad.stderr, new RegExp(page.light))
  writeFileSync(file, meta(page.light, "light"))
  assert.equal(spawnSync(process.execPath, [bin, file]).status, 0)
})
