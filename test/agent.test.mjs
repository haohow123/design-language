import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { it } from "node:test"

const agent = readFileSync(new URL("../examples/ui-ux-designer.md", import.meta.url), "utf8")
const frontmatter = agent.split("---")[1]

it("ui-ux-designer 只能讀檔，不能改檔或執行指令", () => {
  assert.match(frontmatter, /^name: ui-ux-designer$/m)
  assert.match(frontmatter, /^tools: Read, Grep, Glob$/m)
})

it("ui-ux-designer 不寫死任何一個專案的限制", () => {
  assert.doesNotMatch(agent, /beanfun|launcher|reminders|480|640|WebView2|Wails/i)
})
