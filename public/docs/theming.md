# Theming

Colour with CSS variables, tune the material with one config object.

Every colour the shader uses is read from CSS custom properties on the element, so presets, themes and your own colours all go through CSS. Light and dark follow `prefers-color-scheme`, or `data-theme` on `<html>`.

Tokens: `--clay-color`, `--clay-surface`, `--clay-knob`, `--clay-popup`, `--clay-success`, `--clay-danger`, the presets `--clay-teal` … `--clay-ink`, `--clay-text`, `--clay-ring` and the `--clay-spring` easing.

Each element wears its own `--clay-color`, so a coloured card doesn't recolour the controls inside it. The other tokens come from where a part sits: set `--clay-surface` or `--clay-text` on a dark card and the grooves and labels of the controls in it follow.

## Your own colour

```html
<clay-button color="oklch(0.72 0.12 30)">
  <ui-button><button>Coral</button></ui-button>
</clay-button>
```

## The material

`CLAY` holds the material and light every element is drawn with: the clay's texture (smears, fingerprints, pores, mottling and their size), its form (wobble, lumps, wall and the dent a press leaves), the pillow and steepness of the edges, wrap, subsurface, sheen, shadows and the light direction. Tune it live in the [Playground](/playground), copy the config it writes, and run it once at startup: `setClay` changes every element in the app at once, with only the values you pass.

```ts
import { setClay } from "claymorph-ui"

setClay({ smears: 2, prints: 1, wall: 6 })
```

## Smooth clay

Since 0.6 the clay looks like real modelling clay. For the smooth clay of before, give one element `smooth`, which its popups follow, or turn the texture off everywhere with `setClay({ texture: 0 })`. Between `0` and `1`, `texture` fades the texture in; past `1` it presses deeper.

```html
<clay-button smooth>
  <ui-button><button>Smooth</button></ui-button>
</clay-button>
```
