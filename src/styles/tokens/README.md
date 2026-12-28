# tikkle design tokens

`index.css` imports all CSS tokens before `workspace.css`. The reset in `app/globals.css` and every workspace component use these shared variables.

| File | Responsibility |
| --- | --- |
| `colors.css` | Primitive neutral, accent and translucent colors |
| `themes.css` | Semantic roles for light/dark: surfaces, text, buttons, alerts and export colors |
| `spacing.css` | Pixel spacing, control sizes, layout dimensions and optical alignment offsets |
| `typography.css` | Font family, sizes, weights and line heights |
| `radii.css` | Corner radii, circles and pills |
| `shadows.css` | Named elevation and inset shadows |
| `palettes.ts` | Shared Mandalart palettes for the grid, palette picker and PNG renderer |

## Usage

Prefer a semantic role such as `var(--menu-surface)` or `var(--menu-muted)` when one exists. Use a primitive only for a specific fixed color. Define new reusable values here rather than adding literal colors or pixel values to components.

Use `var(--space-12)`, `var(--font-size-13)`, `var(--radius-10)` and `var(--shadow-popover)` for component spacing, text, corners and elevation. Layout dimensions use `--size-*`; exact icon alignment corrections use `--offset-*`.

Light values are defined on `:root`; `body.dark` overrides theme roles. The root `.dark` class controls the page background and browser chrome. PNG export intentionally reads the fixed light `--export-*` roles rather than inheriting the currently selected UI theme.

## Responsive behavior

Media query thresholds remain literal (`599px` / `600px`, plus the existing small-screen adjustments) because CSS custom properties cannot be substituted into media conditions. Responsive selectors choose from shared token values; fluid percentages, viewport/container units and text-fit calculations stay in the layout code.

The migration preserves existing exact values, including legacy scale entries. Do not round optical offsets or remove older values without checking the rendered layout at mobile, tablet and desktop widths.
