<p align="center">
  <a href="https://claymorph-ui.lauroguedes.dev"><img src="public/og/home.jpg" alt="Claymorph UI: clay that gives when you press it" width="100%" /></a>
</p>

<h1 align="center">Claymorph UI</h1>

<p align="center">
  Soft clay web components drawn by one WebGL2 shader, accessible by default with <a href="https://ui-sdk.dev">ui-sdk</a>.
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/claymorph-ui"><img src="https://img.shields.io/npm/v/claymorph-ui?color=4e9fa3&label=npm" alt="npm version" /></a>
  <a href="https://github.com/lauroguedes/claymorph-ui/actions/workflows/ci.yml"><img src="https://github.com/lauroguedes/claymorph-ui/actions/workflows/ci.yml/badge.svg" alt="CI" /></a>
  <img src="https://img.shields.io/npm/types/claymorph-ui?color=8d7fd6" alt="TypeScript types included" />
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-f0a27c" alt="MIT license" /></a>
</p>

<p align="center">
  <a href="https://claymorph-ui.lauroguedes.dev/docs/introduction"><strong>Documentation</strong></a> ·
  <a href="https://claymorph-ui.lauroguedes.dev/playground">Playground</a> ·
  <a href="https://claymorph-ui.lauroguedes.dev/showcase.html">Showcase</a> ·
  <a href="https://claymorph-ui.lauroguedes.dev/changelog">Changelog</a>
</p>

---

Claymorph UI gives ui-sdk's web components a clay body. You keep writing the ui-sdk parts you know, like `<ui-button>` or `<ui-select>`, and wrap them in a clay element. The wrapper adds the material and the motion: one shared WebGL2 shader draws every surface, with springs that swell, squash and melt parts into each other. The keyboard, focus, ARIA and forms stay in ui-sdk.

## Features

- **One shader, every surface.** A single WebGL2 context draws all the clay on a page, and stops drawing the moment nothing moves.
- **Accessible by default.** Each element wraps a ui-sdk part, so keyboard support, focus management and ARIA come built in.
- **Parts that melt together.** Lists, menus, cards and tooltips squeeze out of their trigger and stay fused to it, and `fuse` sets how far. Dialogs fly out of their button as a bead and swell into place.
- **Import only what you use.** One entry per element, with types. A page with a single button ships about 22 KB gzipped, ui-sdk included.
- **Works without WebGL2.** Before the first frame, on older devices and in forced colours, the same clay is drawn with CSS.
- **Any framework.** They're web components: use them in React, Vue, Svelte, Angular, Astro or plain HTML.
- **Ready for agents.** `llms.txt`, Markdown docs and an agent skill ship with it, and every control can be operated over WebMCP.

## Install

```bash
npm install claymorph-ui @ui-sdk/web @ui-sdk/core
```

`@ui-sdk/web` and `@ui-sdk/core` are peer dependencies, so your app and Claymorph UI share one copy.

Or, on a page with no bundler, load the CDN build, with ui-sdk inside:

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/claymorph-ui@0/dist/cdn/claymorph-ui.css" />
<script type="module" src="https://cdn.jsdelivr.net/npm/claymorph-ui@0/dist/cdn/claymorph-ui.js"></script>
```

## Quick start

Load the styles once, then import the elements you use. Each import registers its element and the ui-sdk parts it wraps.

```ts
import "@ui-sdk/core/web.css"
import "claymorph-ui/clay.css"
import "claymorph-ui/button"
import "claymorph-ui/select"
```

```html
<clay-button color="teal">
  <ui-button><button>Save</button></ui-button>
</clay-button>

<clay-select attached color="teal">
  <ui-select default-value="week">
    <ui-select-label>Period</ui-select-label>
    <ui-select-trigger><button><ui-select-value></ui-select-value></button></ui-select-trigger>
    <ui-select-content>
      <ui-select-item value="day">Today</ui-select-item>
      <ui-select-item value="week">This week</ui-select-item>
    </ui-select-content>
  </ui-select>
</clay-select>
```

To register every element at once, `import "claymorph-ui"`.

## Components

Every element is named for the one thing it does.

| Verb | Component | Element | Entry |
| --- | --- | --- | --- |
| Press | Button | `<clay-button>` | `claymorph-ui/button` |
| Roll | Action button | `<clay-action-button>` | `claymorph-ui/action-button` |
| Latch | Toggle | `<clay-toggle>` | `claymorph-ui/toggle` |
| Fuse | Button group | `<clay-button-group>` | `claymorph-ui/button-group` |
| Drag | Slide to confirm | `<clay-slide-confirm>` | `claymorph-ui/slide-confirm` |
| Type | Input | `<clay-input>` | `claymorph-ui/input` |
| Slide | Segmented control | `<clay-segmented>` | `claymorph-ui/segmented` |
| Flip | Switch | `<clay-switch>` | `claymorph-ui/switch` |
| Tick | Checkbox | `<clay-checkbox>` | `claymorph-ui/checkbox` |
| Pick | Radio group | `<clay-radio>` | `claymorph-ui/radio` |
| Stretch | Slider | `<clay-slider>` | `claymorph-ui/slider` |
| Pour | Select | `<clay-select>` | `claymorph-ui/select` |
| Sift | Combobox | `<clay-combobox>` | `claymorph-ui/combobox` |
| Shift | Tabs | `<clay-tabs>` | `claymorph-ui/tabs` |
| Spill | Menu | `<clay-menu>` | `claymorph-ui/menu` |
| Unfold | Popover | `<clay-popover>` | `claymorph-ui/popover` |
| Lift | Dialog | `<clay-dialog>` | `claymorph-ui/dialog` |
| Summon | Command palette | `<clay-command>` | `claymorph-ui/command` |
| Pop | Tooltip | `<clay-tooltip>` | `claymorph-ui/tooltip` |
| Drop | Toast | `<clay-toast-region>` | `claymorph-ui/toast` |
| Hold | Card | `<clay-card>` | `claymorph-ui/card` |
| Stamp | Badge | `<clay-badge>` | `claymorph-ui/badge` |
| Frame | Avatar | `<clay-avatar>` | `claymorph-ui/avatar` |
| Fill | Progress | `<clay-progress>` | `claymorph-ui/progress` |
| Gauge | Meter | `<clay-meter>` | `claymorph-ui/meter` |

## Theming

Colour any element with the `color` attribute, a preset (`teal`, `lilac`, `sky`, `peach`, `mint`, `butter`, `rose`, `slate`, `ink`) or any CSS colour, or with the `--clay-*` custom properties. Light and dark follow `prefers-color-scheme`, or `data-theme` on `<html>`. The material itself, the clay's texture and form, light, sheen and shadows, lives in one `CLAY` object: tune it live in the [playground](https://claymorph-ui.lauroguedes.dev/playground) and apply the config it writes to your whole app with one call.

```ts
import { setClay } from "claymorph-ui"

setClay({ smears: 2, prints: 1, wall: 6 })
```

Every element looks like real modelling clay, with thumb smears, fingerprints and a hand-rolled edge. For the smooth clay of 0.5, add `smooth` to an element, or call `setClay({ texture: 0 })` for all of them.

## Browser support

Any browser with WebGL2, the Popover API and CSS nesting draws the clay: current Chrome, Edge, Firefox and Safari. Without WebGL2, the CSS fallback keeps every element usable and styled.

## Repository

| Path | What it is |
| --- | --- |
| `src/clay/` | The library: the WebGL2 engine, the components and one entry per element |
| `src/site/` | The docs site, prerendered for search engines and social previews |
| `src/showcase/` | Clay Tunes, a music app built only from the components |
| `packages/claymorph-ui/` | The npm package, built from `src/clay/` |
| `skills/clay-ui/` | An agent skill for building with Claymorph UI |

```bash
npm install
npm run dev         # docs site and showcase on localhost:5173
npm test            # unit tests
npm run build       # the docs site, prerendered, in dist/
npm run build:lib   # the npm package, in packages/claymorph-ui/dist/
```

Social cards and icons are drawn with the clay engine itself: with `npm run dev` running, open `/og.html?save` to redraw them into `public/`.

## Contributing

Issues, ideas and pull requests are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) for the setup, the rules the code follows and what a pull request needs, then pick a [good first issue](https://github.com/lauroguedes/claymorph-ui/contribute). Questions and things you built go to [Discussions](https://github.com/lauroguedes/claymorph-ui/discussions).

## Releasing

Add the release to `RELEASES` in `src/site/content.ts`, which sets the package version, then push a matching tag:

```bash
git tag v0.4.1
git push origin v0.4.1
```

The release workflow checks, tests and builds the package, publishes it to npm with provenance and opens a GitHub release with the changelog's notes.

## License

[MIT](LICENSE) © Lauro Guedes
