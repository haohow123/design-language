const channels = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
const linear = (c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)

export function luminance(hex) {
  const [r, g, b] = channels(hex).map(linear)
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

export function contrast(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

export function mix(top, bottom, alpha) {
  const under = channels(bottom)
  return (
    "#" +
    channels(top)
      .map((c, i) =>
        Math.round((c * alpha + under[i] * (1 - alpha)) * 255)
          .toString(16)
          .padStart(2, "0"),
      )
      .join("")
  )
}

export function readTokens(css) {
  const tokens = {}
  for (const [, name, light, dark, single] of css.matchAll(/--([a-z-]+):\s*(?:light-dark\((#[0-9a-f]{6}),\s*(#[0-9a-f]{6})\)|(#[0-9a-f]{6}));/gi)) {
    tokens[name] = { light: light ?? single, dark: dark ?? single }
  }
  for (const [, name, target] of css.matchAll(/--([a-z-]+):\s*var\(--([a-z-]+)\);/g)) {
    if (!tokens[name] && tokens[target]) tokens[name] = tokens[target]
  }
  return tokens
}
