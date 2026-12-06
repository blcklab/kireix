# Plugin security

Kireix plugins run as JavaScript. Install or lazy-load modules that your app trusts. Accept user preferences as theme IDs and modes, and keep import paths and loader functions in app code.

Kireix checks the structure of a plugin and writes its token values to CSS variables. Treat token values as trusted CSS. Validate any `extensions` fields your app reads before using them in places such as HTML, URLs, or CSS. Keep secrets out of theme data because the browser can read it.

For server rendering, build the bootstrap from a trusted theme. Use a nonce or an approved hash if you have a Content Security Policy. See [server rendering](./ssr.md).

Report suspected vulnerabilities privately. [GitHub security advisories](https://github.com/blcklab/kireix/security/advisories/new)
