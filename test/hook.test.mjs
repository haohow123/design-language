import assert from "node:assert/strict"
import { spawnSync } from "node:child_process"
import { randomUUID } from "node:crypto"
import { it } from "node:test"
import { fileURLToPath } from "node:url"

const hook = fileURLToPath(new URL("../hooks/design-reminder.mjs", import.meta.url))
const run = (session_id, file_path) => spawnSync(process.execPath, [hook], { input: JSON.stringify({ session_id, tool_input: { file_path } }), encoding: "utf8" })

it("改畫面檔時帶出 DESIGN.md 的速查，同一個 session 只提醒一次", () => {
  const session = randomUUID()
  const first = run(session, "D:\\repos\\app\\web\\src\\components\\Panel.tsx")
  assert.equal(first.status, 0)
  const context = JSON.parse(first.stdout).hookSpecificOutput.additionalContext
  assert.match(context, /顏色只用 `tokens\.css` 的角色/)
  assert.match(context, /焦點用外框，已選取用實心填色/)
  assert.equal(run(session, "/repos/app/web/src/index.css").stdout, "")
})

it("不是畫面檔就不出聲", () => {
  assert.equal(run(randomUUID(), "/repos/app/internal/launcher/launch.go").stdout, "")
  assert.equal(run(randomUUID(), "/repos/app/node_modules/pkg/src/a.tsx").stdout, "")
})
