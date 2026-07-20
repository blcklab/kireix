# Package Entry Points

Kireix provides explicit exports so applications can import only the capabilities they use.

## Main package

```ts
import {
  createKireix,
  createThemeRegistry,
  premiumThemePlugin,
} from '@blcklab/kireix'
```

The root includes core APIs, premium definitions, the catalog, SSR helpers, and persistence helpers. It is the easiest starting point.

## Core

```ts
import {
  applyTheme,
  clearTheme,
  createKireix,
  createThemeRegistry,
  defineTheme,
  defineThemePlugin,
} from '@blcklab/kireix/core'
```

Use `core` for the registry, controller, DOM helpers, and public types without importing premium presets.

## Catalog

```ts
import {
  KIREIX_PREMIUM_THEME_IDS,
  type KireixPremiumThemeId,
} from '@blcklab/kireix/catalog'
```

The catalog contains IDs and types only. It is appropriate for selectors, validation, and metadata-driven UIs that load definitions elsewhere.

## Presets

```ts
import {
  premiumThemePlugin,
  premiumThemes,
} from '@blcklab/kireix/presets'
```

This entry contains the premium theme definitions.

## SSR

```ts
import {
  createThemeBootstrapScript,
  createThemeStyle,
} from '@blcklab/kireix/ssr'
```

## Persistence

```ts
import {
  createLocalStoragePreferenceAdapter,
  DEFAULT_KIREIX_STORAGE_KEY,
} from '@blcklab/kireix/persistence'
```

## Module formats

Every public entry supports:

- ESM imports.
- CommonJS `require()`.
- TypeScript declarations for both resolution modes.

The package declares `sideEffects: false`, allowing bundlers to remove unused exports. Prefer direct subpath imports when bundle boundaries matter.
