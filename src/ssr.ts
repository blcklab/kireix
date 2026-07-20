import { normalizeThemePrefix, serializeThemeVariables } from './dom'
import type {
  CreateThemeBootstrapScriptOptions,
  CreateThemeStyleOptions,
  KireixMode,
  KireixTheme,
} from './types'

function escapeScriptJson(value: unknown): string {
  return JSON.stringify(value).replace(/</g, '\\u003c')
}

function normalizeMode(value: unknown, fallback: KireixMode): KireixMode {
  return value === 'system' || value === 'light' || value === 'dark' ? value : fallback
}

export function createThemeStyle(
  theme: KireixTheme,
  appearance: 'light' | 'dark',
  options: CreateThemeStyleOptions = {},
): string {
  const selector = options.selector?.trim() || ':root'
  const declarations = serializeThemeVariables(theme, appearance, options.prefix)
  const colorScheme = options.colorScheme === false ? '' : `color-scheme:${appearance};`
  return `${selector}{${declarations}${colorScheme}}`
}

/**
 * Creates a small inline script for applying one known theme before application hydration.
 * The optional storage value may be a raw mode string or JSON containing `{ mode }`.
 */
export function createThemeBootstrapScript(options: CreateThemeBootstrapScriptOptions): string {
  const prefix = normalizeThemePrefix(options.prefix || 'kireix')
  const fallbackMode = normalizeMode(options.mode, 'system')
  const variables = {
    light: serializeThemeVariables(options.theme, 'light', prefix),
    dark: serializeThemeVariables(options.theme, 'dark', prefix),
  }
  const config = {
    themeId: options.theme.id,
    fallbackMode,
    storageKey: options.storageKey || '',
    variables,
    attributes: options.attributes !== false,
    darkClass: options.darkClass === undefined ? 'dark' : options.darkClass,
    colorScheme: options.colorScheme !== false,
  }

  return `(function(){try{var c=${escapeScriptJson(config)},r=document.documentElement,m=c.fallbackMode;if(c.storageKey){try{var s=localStorage.getItem(c.storageKey);if(s){try{var p=JSON.parse(s);m=typeof p==="string"?p:(p&&p.mode)||m}catch(_){m=s}}}catch(_){}}if(m!=="light"&&m!=="dark"&&m!=="system")m=c.fallbackMode;var a=m==="system"?((typeof matchMedia==="function"&&matchMedia("(prefers-color-scheme: dark)").matches)?"dark":"light"):m;r.style.cssText+=c.variables[a];if(c.colorScheme)r.style.setProperty("color-scheme",a);if(c.attributes){r.dataset.kireixTheme=c.themeId;r.dataset.kireixAppearance=a}if(c.darkClass)r.classList.toggle(c.darkClass,a==="dark")}catch(_){}})();`
}
