# Contributing to Claymorph UI

Thanks for helping. Claymorph UI is a small project, so every issue, idea, fix and component counts. This page covers how to get set up, the rules the code follows, and what a pull request needs before it's merged.

## Ways to help

- **Report a bug.** [Open an issue](https://github.com/lauroguedes/claymorph-ui/issues/new/choose) with the bug template. A minimal reproduction helps the most: fork the [CDN Pen](https://codepen.io/lauroguedes/pen/QwvzKLO) and cut it down to the problem.
- **Ask or share.** Questions go to [Q&A](https://github.com/lauroguedes/claymorph-ui/discussions/categories/q-a), ideas to [Ideas](https://github.com/lauroguedes/claymorph-ui/discussions/categories/ideas), and things you built to [Show and tell](https://github.com/lauroguedes/claymorph-ui/discussions/categories/show-and-tell).
- **Pick an issue.** Start with a [good first issue](https://github.com/lauroguedes/claymorph-ui/contribute) or one marked [help wanted](https://github.com/lauroguedes/claymorph-ui/labels/help%20wanted). Comment on it before you start, so two people don't do the same work.
- **Propose something bigger.** For a new component or a change to how an element looks or behaves, open an issue or an idea first. Agreeing on the markup and the look before the code saves everyone a rewrite.

## Setup

You need Node 24, the version CI uses, and npm.

```bash
git clone https://github.com/lauroguedes/claymorph-ui && cd claymorph-ui
npm install
npm run dev         # the docs site and the showcase, at http://localhost:5173
npm test            # unit tests, with Vitest
npm run build       # the docs site, prerendered, in dist/
npm run build:lib   # the npm package, in packages/claymorph-ui/dist/
```

## How the repo is laid out

| Path | What it is |
| --- | --- |
| `src/clay/engine.ts` | The one WebGL2 engine that draws all the clay on a page |
| `src/clay/components/` | The element classes, with no side effects |
| `src/clay/entries/` | One entry per element: it registers the element and imports the ui-sdk parts it wraps |
| `src/clay/clay.css` | The styles, the CSS fallback, reduced motion and forced colors |
| `src/site/` | The docs site. `content.ts` is the single source for its pages |
| `src/site/demos/` | One demo per example, shown as both the preview and the code |
| `src/showcase/` | Clay Tunes, a music app built only from the components |
| `packages/claymorph-ui/` | The npm package, built from `src/clay/` |

[`AGENTS.md`](AGENTS.md) has the rest of the map, including how the site is prerendered and deployed.

## Rules the code follows

- **Behavior comes from ui-sdk.** Each `clay-*` element wraps a ui-sdk part and adds only the material and the motion. Keyboard, focus, ARIA and forms stay ui-sdk's job, so don't re-implement them, and don't write a `role` that a ui-sdk component already ships.
- **One engine draws everything.** New shapes go through the shared engine as `ClayShape`s, never through a canvas or a WebGL context of their own.
- **Every element works without the clay.** Without WebGL2, the CSS fallback keeps it usable and styled. With `prefers-reduced-motion`, it doesn't spring or wobble. In forced colors, its shape and state still show.
- **Light and dark.** Colors come from the `--clay-*` variables, so both themes work without extra code.
- **No side effects in `src/clay/components/`.** Only the entries register elements, which keeps the package tree-shakable.
- **The site renders without a DOM.** `shell.ts`, `pages.ts`, `seo.ts`, `demos.ts` and `playground.ts` also run at build time, so they don't touch the DOM or import elements. Browser-only code goes in `main.ts`, `demo-scripts.ts` and `logo.ts`.
- **Edit the content, not the output.** `public/llms*.txt`, `public/docs/*.md` and `skills/clay-ui/references/components.md` are generated from `src/site/content.ts` whenever `npm run dev` or `npm run build` runs. Commit the regenerated files along with your change.
- **No new runtime dependencies** without an issue first. The package depends only on ui-sdk.
- **Comments are rare.** Write one only when a reader would get the code wrong without it, like a browser quirk or a trade-off.

## Adding a component

Every element is named for one verb on the site, like Press, Roll, Pour, Sift or Lift, so suggest one in your issue. Then it follows the same path as the others:

- [ ] The class in `src/clay/components/`.
- [ ] An entry in `src/clay/entries/<name>.ts`, plus the export in `src/clay/index.ts`.
- [ ] A docs page in `src/site/content.ts`, with a basic demo in `src/site/demos/<name>-basic.html` and an attached one if the element has popups.
- [ ] A row in both READMEs (`README.md` and `packages/claymorph-ui/README.md`) and in `skills/clay-ui/SKILL.md`, with its verb in the skill's description too.
- [ ] Its social card. With `npm run dev` running, open `/og.html?save` to draw `public/og/docs-<name>.jpg`. A test fails until the card exists.
- [ ] Tests in `src/clay/components.test.ts`.

## Before you open a pull request

Run what CI runs:

```bash
npx tsc --noEmit -p .
npm test
npm run build
npm run build:lib
node scripts/smoke-test.ts   # installs the packed package in a fresh app
```

For anything you can see, also check it by hand:

- in light and dark;
- with the keyboard alone;
- with reduced motion on (DevTools → Rendering → `prefers-reduced-motion`);
- in forced colors (DevTools → Rendering → `forced-colors`);
- without WebGL2, to see the CSS fallback: start Chrome with `--disable-webgl`, or set `webgl.disabled` in Firefox's `about:config`.

Then add a screenshot or a short video of the change to the pull request.

## Pull requests

- Branch from `main`, keep one change per pull request, and link its issue (`Closes #2`).
- Write commit subjects the way the history does: the element or area, then what changed, like `Sift: an attached combobox whose list resizes as you type`.
- CI typechecks, tests and builds every pull request, and installs the packed package in a fresh app.
- Don't bump the version or edit `RELEASES` in `content.ts`. Releases are cut by the maintainer, from a tag.

## License

Claymorph UI is [MIT](LICENSE) licensed. By contributing, you agree that your contributions are licensed under the same terms.
