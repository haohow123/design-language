import { existsSync, readFileSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"

const input = JSON.parse(readFileSync(0, "utf8"))
const file = (input.tool_input?.file_path ?? "").replaceAll("\\", "/")
if (!/\/src\/.*\.(tsx|css)$/.test(file) || file.includes("/node_modules/")) process.exit(0)

const marker = join(tmpdir(), `design-language-reminder-${input.session_id}`)
if (existsSync(marker)) process.exit(0)
writeFileSync(marker, "")

const design = readFileSync(new URL("../DESIGN.md", import.meta.url), "utf8")
const rules = /<!-- 速查:開始 -->\n([\s\S]*?)\n<!-- 速查:結束 -->/.exec(design)?.[1]
if (!rules) process.exit(0)

console.log(
  JSON.stringify({
    hookSpecificOutput: {
      hookEventName: "PreToolUse",
      additionalContext: `要改畫面（.tsx 或 .css）。這個專案遵守共用的設計語言，動手前照下面的規則檢查要寫的東西：\n${rules}`,
    },
  }),
)
