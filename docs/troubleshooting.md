# Troubleshooting

| Problem | What to check |
| --- | --- |
| The fallback theme is missing | Register `premiumThemePlugin` for the default `kireix` fallback, or register the plugin that owns your custom fallback. |
| The page looks the same after applying a theme | Check the target's CSS variables and `data-kireix-appearance` in DevTools. Make sure the page uses the same variable prefix in its CSS. |
| The theme ignores the device's dark-mode setting | Use `mode: 'system'` and keep `observeSystem` enabled. A custom `matchMedia` needs to report `matches` and support change listeners. |
| The `dark` class is already in use | Set `applyOptions.darkClass` to a different name or to `false`. |
| A lazy theme falls back or fails to load | Call `await kireix.setTheme(id)` or `await registry.ensure(id)`. Verify the plugin provides every ID listed in the loader. |
| Replacing a plugin throws | Check for a removed parent, a cycle, an ID owned by another plugin, or incomplete tokens in a standalone theme. A failed replacement leaves the old plugin in place. |
| Preferences disappear | Check that you read and write the same storage key. Verify the browser or iframe allows local storage. |
| The first paint shows the wrong appearance | Apply the [server rendering](./ssr.md) setup and match the initial browser settings. |
| TypeScript cannot resolve an import | Use a public subpath and a module-resolution mode such as `NodeNext`, `Node16`, or `Bundler`. |

For CommonJS, use a [public entry point](./package-exports.md) such as `require('@blcklab/kireix/core')`.
