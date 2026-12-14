import assert from "node:assert/strict"
import { spawnSync } from "node:child_process"
import { randomUUID } from "node:crypto"
import { mkdtempSync, readFileSync, rmSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { after, it } from "node:test"
import { fileURLToPath } from "node:url"

const hook = fileURLToPath(new URL("../examples/design-reminder.mjs", import.meta.url))
const packageDir = fileURLToPath(new URL("..", import.meta.url))
const { version } = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"))
const temp = mkdtempSync(join(tmpdir(), "design-language-test-"))
after(() => rmSync(temp, { recursive: true, force: true }))

function remoteWithTags(name, tags) {
  const dir = join(temp, name)
  const git = (...args) => assert.equal(spawnSync("git", ["-C", dir, "-c", "user.name=test", "-c", "user.email=test@example.invalid", ...args]).status, 0)
  assert.equal(spawnSync("git", ["init", "-q", dir]).status, 0)
  git("commit", "-q", "--allow-empty", "-m", "start")
  for (const tag of tags) git("tag", tag)
  return dir
}

const sameVersionOnly = remoteWithTags("current", [`v${version}`, "v0.0.1", "not-a-version"])

function run(file_path, { session = randomUUID(), remote = sameVersionOnly } = {}) {
  const result = spawnSync(process.execPath, [hook, packageDir], {
    input: JSON.stringify({ session_id: session, tool_input: { file_path } }),
    encoding: "utf8",
    env: { ...process.env, DESIGN_LANGUAGE_REMOTE: remote },
  })
  assert.equal(result.status, 0)
  return result.stdout === "" ? "" : JSON.parse(result.stdout).hookSpecificOutput.additionalContext
}

it("改畫面檔時帶出 DESIGN.md 的速查，同一個 session 只提醒一次", () => {
  const session = randomUUID()
  const context = run("D:\\repos\\app\\web\\src\\components\\Panel.tsx", { session })
  assert.match(context, /顏色只用 `tokens\.css` 的角色/)
  assert.match(context, /焦點用外框，已選取用實心填色/)
  assert.equal(run("/repos/app/web/src/index.css", { session }), "")
})

it("不是畫面檔就不出聲", () => {
  assert.equal(run("/repos/app/internal/launcher/launch.go"), "")
  assert.equal(run("/repos/app/node_modules/pkg/src/a.tsx"), "")
})

it("裝的已經是最新版就不提新版", () => {
  assert.doesNotMatch(run("/repos/app/src/App.tsx"), /有新版/)
})

it("有更新的標籤就說出新舊版本，並挑最大的那個", () => {
  const remote = remoteWithTags("newer", [`v${version}`, "v99.2.0", "v99.10.0"])
  const context = run("/repos/app/src/App.tsx", { remote })
  assert.match(context, new RegExp(`有新版 v99\\.10\\.0，這個專案裝的是 v${version.replaceAll(".", "\\.")}`))
  assert.match(context, /releases\/tag\/v99\.10\.0/)
  assert.match(context, /顏色只用 `tokens\.css` 的角色/)
})

it("查不到標籤（沒網路、網址壞了）照樣給規則，不提新版", () => {
  const context = run("/repos/app/src/App.tsx", { remote: join(temp, "does-not-exist") })
  assert.match(context, /顏色只用 `tokens\.css` 的角色/)
  assert.doesNotMatch(context, /有新版/)
})

it("套件還沒安裝（剛 clone 完）就安靜結束，裝好之後同一個 session 仍然會提醒", () => {
  const session = randomUUID()
  const input = JSON.stringify({ session_id: session, tool_input: { file_path: "/repos/app/src/App.tsx" } })
  const env = { ...process.env, DESIGN_LANGUAGE_REMOTE: sameVersionOnly }
  for (const args of [[hook, join(temp, "not-installed")], [hook]]) {
    const missing = spawnSync(process.execPath, args, { input, encoding: "utf8", env })
    assert.deepEqual([missing.status, missing.stdout, missing.stderr], [0, "", ""])
  }
  assert.match(run("/repos/app/src/App.tsx", { session }), /顏色只用/)
})

it("輸入不是 JSON 就安靜結束", () => {
  const result = spawnSync(process.execPath, [hook, packageDir], { input: "not json", encoding: "utf8" })
  assert.deepEqual([result.status, result.stdout, result.stderr], [0, "", ""])
})

it("套件不出貨 hook", () => {
  const pkg = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"))
  assert.equal(pkg.files.some((entry) => /hook|example/i.test(entry)), false)
  assert.equal(JSON.stringify(pkg.exports).includes("example"), false)
})
