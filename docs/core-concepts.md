# Core Concepts

## Theme

A resolved Kireix theme contains metadata plus complete `light` and `dark` variants. Each variant contains every required semantic token and a three-color navigation gradient.

```ts
{
  id: 'kireix-aurora',
  label: 'Aurora',
  description: '...',
  tags: ['colorful', 'modern'],
  light: { tokens: { /* complete token set */ }, navigationGradient: [...] },
  dark: { tokens: { /* complete token set */ }, navigationGradient: [...] },
}
```

## Appearance

Appearance is the concrete visual result:

```ts
type KireixAppearance = 'light' | 'dark'
```

## Mode

Mode expresses the user's preference:

```ts
type KireixMode = 'system' | 'light' | 'dark'
```

When mode is `system`, Kireix resolves the current appearance with `prefers-color-scheme` and reacts to operating-system changes while the controller is active.

## Theme definition

A theme definition is the input registered by a plugin. It may be complete or inherit from another theme.

```ts
{
  id: 'acme-brand',
  label: 'Acme Brand',
  extends: 'kireix',
  light: {
    tokens: { accent: '#2457d6' },
    navigationGradient: ['#2457d6', '#6655d8', '#148aa0'],
  },
  dark: {
    tokens: { accent: '#8faaff' },
    navigationGradient: ['#8faaff', '#c1a3ff', '#7ee1e8'],
  },
}
```

The registry resolves inheritance into an immutable, complete theme.

## Plugin

A plugin is a versioned collection of theme definitions.

```ts
{
  apiVersion: 1,
  id: '@acme/kireix-theme-brand',
  version: '1.0.0',
  themes: [/* theme definitions */],
}
```

Plugins are trusted executable modules. Applications decide which plugins to install or lazy-load.

## Registry

The registry validates plugins, resolves inheritance, tracks ownership, provides fallback behavior, and coordinates lazy loaders. Registration is transactional: a failed plugin does not partially change the registry.

## Controller

The controller connects a registry to a style target. It owns the active theme ID and mode, applies CSS variables, tracks system appearance changes, and notifies subscribers.

## Fallback theme

The default fallback ID is `kireix`. It must be registered before resolving or applying an unknown theme. Registering `premiumThemePlugin` provides it.

A custom fallback can be selected when the registry is created:

```ts
const registry = createThemeRegistry({ fallbackTheme: 'acme-brand' })
registry.register(acmePlugin)
```
