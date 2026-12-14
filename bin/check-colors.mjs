#!/usr/bin/env node
import { scan } from "../lib/palette.mjs"

const dirs = process.argv.slice(2)
if (dirs.length === 0) {
  console.error("用法：design-check-colors <資料夾>…")
  process.exit(2)
}

const found = dirs.flatMap(scan)
for (const { file, line, match } of found) console.error(`${file}:${line}  ${match}`)
if (found.length > 0) {
  console.error(`\n有 ${found.length} 處直接寫了顏色。改用 tokens.css 的角色（例如 text-warning、bg-brand）；缺角色就到 design-language 加。`)
  process.exit(1)
}
