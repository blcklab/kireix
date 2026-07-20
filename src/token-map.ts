import type { KireixThemeTokens } from './types'

export const TOKEN_KEYS = [
  'fontSans', 'fontMono', 'radiusControl', 'radiusPanel', 'radiusOverlay',
  'canvas', 'surface', 'surfaceSubtle', 'surfaceMuted', 'surfaceElevated',
  'text', 'textSecondary', 'textMuted', 'textSubtle',
  'border', 'borderStrong', 'focus',
  'accent', 'accentHover', 'accentSoft', 'onAccent',
  'brandStart', 'brandMiddle', 'brandEnd',
  'success', 'successSoft', 'warning', 'warningSoft', 'danger', 'dangerSoft', 'info', 'infoSoft',
  'codeBackground', 'codeToolbar', 'codeBorder', 'codeCaret', 'codeSelection',
  'overlay', 'shadowSoft', 'shadowOverlay', 'headerShadow', 'tableShadow',
] as const satisfies readonly (keyof KireixThemeTokens)[]

export function tokenToKebabCase(token: keyof KireixThemeTokens): string {
  return token.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)
}
