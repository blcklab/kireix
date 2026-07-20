import test from 'node:test'
import assert from 'node:assert/strict'
import { createThemeRegistry, premiumThemePlugin } from '../dist/index.js'

function parseColor(value) {
  const color = value.trim()
  if (/^#[0-9a-f]{6}$/i.test(color)) {
    return {
      red: Number.parseInt(color.slice(1, 3), 16),
      green: Number.parseInt(color.slice(3, 5), 16),
      blue: Number.parseInt(color.slice(5, 7), 16),
      alpha: 1,
    }
  }

  const rgb = color.match(/^rgb\(\s*(\d+)\s+(\d+)\s+(\d+)(?:\s*\/\s*([\d.]+))?\s*\)$/i)
  if (rgb) {
    return {
      red: Number(rgb[1]),
      green: Number(rgb[2]),
      blue: Number(rgb[3]),
      alpha: rgb[4] === undefined ? 1 : Number(rgb[4]),
    }
  }

  throw new Error(`Unsupported test color: ${value}`)
}

function composite(foreground, background) {
  const fg = parseColor(foreground)
  const bg = parseColor(background)
  const alpha = fg.alpha + bg.alpha * (1 - fg.alpha)
  return {
    red: ((fg.red * fg.alpha) + (bg.red * bg.alpha * (1 - fg.alpha))) / alpha,
    green: ((fg.green * fg.alpha) + (bg.green * bg.alpha * (1 - fg.alpha))) / alpha,
    blue: ((fg.blue * fg.alpha) + (bg.blue * bg.alpha * (1 - fg.alpha))) / alpha,
    alpha,
  }
}

function channel(value) {
  const normalized = value / 255
  return normalized <= 0.04045
    ? normalized / 12.92
    : ((normalized + 0.055) / 1.055) ** 2.4
}

function luminance(value, background = '#ffffff') {
  const parsed = parseColor(value)
  const color = parsed.alpha < 1 ? composite(value, background) : parsed
  return (0.2126 * channel(color.red)) + (0.7152 * channel(color.green)) + (0.0722 * channel(color.blue))
}

function contrast(first, second, base = '#ffffff') {
  const a = luminance(first, base)
  const b = luminance(second, base)
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)
}

test('premium presets preserve production contrast in both appearances', () => {
  const registry = createThemeRegistry()
  registry.register(premiumThemePlugin)

  for (const theme of registry.list()) {
    for (const appearance of ['light', 'dark']) {
      const tokens = theme[appearance].tokens
      const label = `${theme.id} ${appearance}`

      assert.ok(contrast(tokens.text, tokens.canvas) >= 7, `${label} primary text`)
      assert.ok(contrast(tokens.textSecondary, tokens.surface) >= 4.5, `${label} secondary text`)
      assert.ok(contrast(tokens.textMuted, tokens.surface) >= 4.5, `${label} muted text`)
      assert.ok(contrast(tokens.onAccent, tokens.accent) >= 4.5, `${label} accent content`)
      assert.ok(contrast(tokens.codeCaret, tokens.codeBackground) >= 7, `${label} code foreground`)
      assert.ok(contrast(tokens.focus, tokens.canvas) >= 3, `${label} focus indicator`)
      assert.ok(contrast(tokens.success, tokens.successSoft, tokens.surface) >= 4.5, `${label} success state`)
      assert.ok(contrast(tokens.warning, tokens.warningSoft, tokens.surface) >= 4.5, `${label} warning state`)
      assert.ok(contrast(tokens.danger, tokens.dangerSoft, tokens.surface) >= 4.5, `${label} danger state`)
      assert.ok(contrast(tokens.info, tokens.infoSoft, tokens.surface) >= 4.5, `${label} info state`)
    }
  }
})
