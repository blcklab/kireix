import { TOKEN_KEYS, tokenToKebabCase } from './token-map'
import type {
  ApplyThemeOptions,
  ClearThemeOptions,
  KireixAppearance,
  KireixMatchMedia,
  KireixMode,
  KireixStyleTarget,
  KireixTheme,
} from './types'

export function normalizeThemePrefix(prefix: string): string {
  const normalized = prefix.trim().replace(/^--/, '').replace(/[^a-zA-Z0-9-]/g, '-')
  return normalized || 'kireix'
}

export function resolveAppearance(
  mode: KireixMode,
  matchMedia?: KireixMatchMedia,
): KireixAppearance {
  if (mode === 'light' || mode === 'dark') return mode
  return matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export function serializeThemeVariables(
  theme: KireixTheme,
  appearance: KireixAppearance,
  prefix = 'kireix',
): string {
  const normalized = normalizeThemePrefix(prefix)
  const variant = theme[appearance]
  const declarations = TOKEN_KEYS.map(
    (key) => `--${normalized}-${tokenToKebabCase(key)}:${variant.tokens[key]};`,
  )
  declarations.push(`--${normalized}-navigation-gradient:${variant.navigationGradient.join(',')};`)
  return declarations.join('')
}

export function applyTheme(
  target: KireixStyleTarget,
  theme: KireixTheme,
  appearance: KireixAppearance,
  options: ApplyThemeOptions = {},
): void {
  const prefix = normalizeThemePrefix(options.prefix || 'kireix')
  const variant = theme[appearance]

  for (const key of TOKEN_KEYS) {
    target.style.setProperty(`--${prefix}-${tokenToKebabCase(key)}`, variant.tokens[key])
  }

  target.style.setProperty(`--${prefix}-navigation-gradient`, variant.navigationGradient.join(','))

  if (options.colorScheme !== false) {
    target.style.setProperty('color-scheme', appearance)
  }

  if (options.attributes !== false && target.dataset) {
    target.dataset.kireixTheme = theme.id
    target.dataset.kireixAppearance = appearance
  }

  const darkClass = options.darkClass === undefined ? 'dark' : options.darkClass
  if (darkClass && target.classList) target.classList.toggle(darkClass, appearance === 'dark')
}

export function clearTheme(target: KireixStyleTarget, options: ClearThemeOptions = {}): void {
  const prefix = normalizeThemePrefix(options.prefix || 'kireix')

  if (target.style.removeProperty) {
    for (const key of TOKEN_KEYS) {
      target.style.removeProperty(`--${prefix}-${tokenToKebabCase(key)}`)
    }
    target.style.removeProperty(`--${prefix}-navigation-gradient`)
    if (options.colorScheme !== false) target.style.removeProperty('color-scheme')
  }

  if (options.attributes !== false && target.dataset) {
    delete target.dataset.kireixTheme
    delete target.dataset.kireixAppearance
  }

  const darkClass = options.darkClass === undefined ? 'dark' : options.darkClass
  if (darkClass && target.classList) target.classList.toggle(darkClass, false)
}
