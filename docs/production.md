# Production setup

## Themes and preferences

Register the fallback before applying any theme. Create one controller for each independently themed element and use its snapshot as the source of truth for the current selection.

Store the theme ID and mode with the [persistence adapter](./persistence.md). For IDs that come from account settings or URLs, use `registry.resolveDetailed()` to find out when the registry fell back. Register [lazy loaders](./lazy-loading.md) with import paths you control.

## First paint and cleanup

For server-rendered pages, use the same initial theme settings on the server and client. [Server rendering](./ssr.md) shows how to apply the preferred appearance before hydration.

Destroy the controller when its layout or app unmounts. If your app tracks errors, pass `onListenerError` to the registry or controller to report subscriber failures.

## Check both appearances

Test text and accent contrast on the actual surfaces your app uses. Check that keyboard focus is visible and that hover, selected, disabled, and error states are clear. If you use your own syntax highlighting, check its contrast against the theme's code background.

See [package entry points](./package-exports.md) for smaller imports and [troubleshooting](./troubleshooting.md) for common setup errors.
