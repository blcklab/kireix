# Kireix plugin authoring

Kireix 1.x uses plugin API version 1. Export a plugin from your package so an app can register it.

```js
import { defineThemePlugin } from '@blcklab/kireix/core'

export default defineThemePlugin({
  apiVersion: 1,
  id: '@acme/kireix-theme-brand',
  version: '1.0.0',
  themes: [{ id: 'acme-brand', label: 'Acme Brand', extends: 'kireix' }],
})
```

Register the plugin that provides the parent theme first. A plugin can also declare its own parents in any order. Standalone themes need all tokens and a three-color navigation gradient for both appearances.

Use lowercase npm-style plugin IDs and semantic versions. Theme IDs use lowercase letters, digits, and hyphens and start with a letter or digit. Keep published IDs stable across compatible releases.

Store serializable app metadata in `light.extensions` or `dark.extensions`. Kireix passes it through for your app to use and validate.

For lazy loading, register a trusted import with `registry.registerLoader(['acme-brand'], load)`. The imported plugin must provide every listed ID.

See the [plugin guide](https://github.com/blcklab/kireix/blob/master/docs/plugins.md) for a working brand theme and [compatibility](https://github.com/blcklab/kireix/blob/master/docs/versioning.md) for release guidance.
