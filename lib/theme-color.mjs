import { readTokens } from "./contrast.mjs"

const attribute = (tag, name) => new RegExp(`\\s${name}\\s*=\\s*["']([^"']*)["']`, "i").exec(tag)?.[1]

export function checkThemeColor(html, tokensCss) {
  const { page } = readTokens(tokensCss)
  const metas = (html.match(/<meta\b[^>]*>/gi) ?? []).filter((tag) => attribute(tag, "name")?.toLowerCase() === "theme-color")
  return metas.flatMap((tag) => {
    const content = (attribute(tag, "content") ?? "").toLowerCase()
    const media = attribute(tag, "media") ?? ""
    const allowed = /dark/.test(media) ? [page.dark] : /light/.test(media) ? [page.light] : [page.light, page.dark]
    return allowed.includes(content) ? [] : [{ tag, content, expected: allowed }]
  })
}
