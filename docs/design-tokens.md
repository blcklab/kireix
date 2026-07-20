# Design Tokens

Kireix exposes semantic CSS variables rather than component-specific styles. This keeps the engine compatible with plain CSS, CSS Modules, Tailwind, Vue scoped styles, React styling systems, and custom design systems.

## Variable prefix

The default prefix is `kireix`:

```css
--kireix-canvas
--kireix-text
--kireix-accent
```

Use a custom prefix when multiple token systems share a page:

```ts
const kireix = createKireix({
  registry,
  prefix: 'acme',
})
```

The variables become `--acme-canvas`, `--acme-text`, and so on.

## Token reference

### Typography and shape

| Variable | Purpose |
| --- | --- |
| `--kireix-font-sans` | Primary UI font stack |
| `--kireix-font-mono` | Monospace and code font stack |
| `--kireix-radius-control` | Inputs, buttons, and compact controls |
| `--kireix-radius-panel` | Cards, panels, and content surfaces |
| `--kireix-radius-overlay` | Dialogs, popovers, and floating surfaces |

### Surfaces

| Variable | Purpose |
| --- | --- |
| `--kireix-canvas` | Page background |
| `--kireix-surface` | Primary content surface |
| `--kireix-surface-subtle` | Low-emphasis surface |
| `--kireix-surface-muted` | Selected or grouped surface |
| `--kireix-surface-elevated` | Floating or elevated surface |

### Text

| Variable | Purpose |
| --- | --- |
| `--kireix-text` | Primary text |
| `--kireix-text-secondary` | Supporting text |
| `--kireix-text-muted` | Metadata and subdued labels |
| `--kireix-text-subtle` | Lowest-emphasis readable text |

### Borders and focus

| Variable | Purpose |
| --- | --- |
| `--kireix-border` | Standard border |
| `--kireix-border-strong` | Emphasized border or divider |
| `--kireix-focus` | Focus ring and keyboard highlight |

### Accent and brand

| Variable | Purpose |
| --- | --- |
| `--kireix-accent` | Primary interactive color |
| `--kireix-accent-hover` | Accent hover or active color |
| `--kireix-accent-soft` | Subtle accent background |
| `--kireix-on-accent` | Content placed on the accent color |
| `--kireix-brand-start` | Brand gradient start |
| `--kireix-brand-middle` | Brand gradient midpoint |
| `--kireix-brand-end` | Brand gradient end |
| `--kireix-navigation-gradient` | Comma-separated three-color navigation gradient |

### Semantic states

| Variable | Purpose |
| --- | --- |
| `--kireix-success` | Success text, icon, or strong state |
| `--kireix-success-soft` | Success background |
| `--kireix-warning` | Warning text, icon, or strong state |
| `--kireix-warning-soft` | Warning background |
| `--kireix-danger` | Destructive or error state |
| `--kireix-danger-soft` | Destructive or error background |
| `--kireix-info` | Informational state |
| `--kireix-info-soft` | Informational background |

### Code surfaces

| Variable | Purpose |
| --- | --- |
| `--kireix-code-background` | Code editor or block background |
| `--kireix-code-toolbar` | Code toolbar background |
| `--kireix-code-border` | Code surface border |
| `--kireix-code-caret` | Editor caret |
| `--kireix-code-selection` | Selection background |

### Overlays and shadows

| Variable | Purpose |
| --- | --- |
| `--kireix-overlay` | Backdrop or scrim |
| `--kireix-shadow-soft` | Cards and low elevation |
| `--kireix-shadow-overlay` | Dialogs and popovers |
| `--kireix-header-shadow` | Sticky header separation |
| `--kireix-table-shadow` | Table or data-surface elevation |

## Recommended CSS patterns

```css
.focusable:focus-visible {
  outline: 2px solid var(--kireix-focus);
  outline-offset: 2px;
}

.notice-success {
  color: var(--kireix-success);
  background: var(--kireix-success-soft);
  border: 1px solid color-mix(in srgb, var(--kireix-success) 30%, transparent);
}

.navigation-active {
  background-image: linear-gradient(
    135deg,
    var(--kireix-navigation-gradient)
  );
}
```

`color-mix()` is optional and depends on the application's browser support policy. The Kireix variables themselves do not require it.
