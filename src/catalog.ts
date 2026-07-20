export const KIREIX_PREMIUM_THEME_IDS = Object.freeze([
  'kireix',
  'kireix-obsidian',
  'kireix-pearl',
  'kireix-aurora',
  'kireix-oceanic',
  'kireix-verdant',
  'kireix-rosewood',
  'kireix-ember',
  'kireix-midnight',
  'kireix-nordic',
  'kireix-sandstone',
  'kireix-sakura',
] as const)

export type KireixPremiumThemeId = (typeof KIREIX_PREMIUM_THEME_IDS)[number]
