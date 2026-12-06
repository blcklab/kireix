# How Kireix works

| Term | Meaning |
| --- | --- |
| Theme | A palette and set of design tokens, with light and dark versions. |
| Theme definition | The input for a theme. A definition can extend an existing theme and override a few values. |
| Mode | The user's preference (`light`, `dark`, or `system`). |
| Appearance | The result Kireix applies (`light` or `dark`). In `system` mode, it follows the device preference. |
| Plugin | A versioned JavaScript module that provides one or more theme definitions. |
| Registry | The collection of available themes. It validates plugins and fills in inherited values. |
| Controller | The object that tracks the active theme and mode, applies CSS variables, and tells subscribers when they change. |

A registry starts empty. Registering `premiumThemePlugin` adds all 12 presets, including `kireix`. If you ask the registry for an unknown ID, it uses its fallback theme. Set `fallbackTheme` when you create the registry to choose a different default.

Start with [the built-in themes](./themes.md), or see how to [write a plugin](./plugins.md) and [control when it loads](./lazy-loading.md).
