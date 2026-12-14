import { readdirSync, readFileSync } from "node:fs"
import { join } from "node:path"

const FAMILIES =
  "slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose"
const UTILITIES = "bg|text|border|ring|outline|fill|stroke|from|via|to|decoration|divide|shadow|accent|caret|placeholder"
const RAW_CLASS = new RegExp(`(?<![\\w-])(?:${UTILITIES})-(?:(?:${FAMILIES})-\\d{2,3}|white|black)(?:/\\d{1,3})?(?![\\w-])`, "g")
const ARBITRARY_COLOR = /\[(?:#[0-9a-fA-F]{3,8}|(?:rgb|hsl|oklch)a?\([^\]]*\))\]/g

export function findRawColors(text) {
  return text.split("\n").flatMap((line, i) => [...line.matchAll(RAW_CLASS), ...line.matchAll(ARBITRARY_COLOR)].map((m) => ({ line: i + 1, match: m[0] })))
}

function files(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) return entry.name === "node_modules" ? [] : files(path)
    return /\.(tsx|jsx)$/.test(entry.name) && !/\.test\./.test(entry.name) ? [path] : []
  })
}

export function scan(dir) {
  return files(dir).flatMap((file) => findRawColors(readFileSync(file, "utf8")).map((found) => ({ file, ...found })))
}
