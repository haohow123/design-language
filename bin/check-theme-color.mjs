#!/usr/bin/env node
import { readFileSync } from "node:fs"
import { checkThemeColor } from "../lib/theme-color.mjs"

const files = process.argv.slice(2)
if (files.length === 0) {
  console.error("用法：design-check-theme-color <index.html>…")
  process.exit(2)
}

const tokens = readFileSync(new URL("../tokens.css", import.meta.url), "utf8")
const found = files.flatMap((file) => checkThemeColor(readFileSync(file, "utf8"), tokens).map((problem) => ({ file, ...problem })))
for (const { file, tag, expected } of found) console.error(`${file}  ${tag}\n  應該是 ${expected.join(" 或 ")}（tokens.css 的 page）`)
if (found.length > 0) process.exit(1)
