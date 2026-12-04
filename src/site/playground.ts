import type { ClayActionButton } from "claymorph-ui/action-button"
// The config and engine modules themselves, not the package: the markup is also rendered at build time,
// where the elements can't load.
import { CLAY, CLAY_DEFAULTS, type ClayConfig } from "../clay/config"
import { setClay } from "../clay/engine"
import { escape } from "./code"
import { demoHtml } from "./demos"

interface Knob {
  key: keyof ClayConfig
  label: string
  min: number
  max: number
  step: number
  hint: string
}

const GROUPS: Array<{ title: string; knobs: Knob[] }> = [
  {
    title: "Clay",
    knobs: [
      { key: "texture", label: "Texture", min: 0, max: 2, step: 0.05, hint: "0 draws everything smooth, as before 0.6" },
      { key: "smears", label: "Smears", min: 0, max: 3, step: 0.05, hint: "Thumb smears and the lips they leave" },
      { key: "prints", label: "Fingerprints", min: 0, max: 2, step: 0.05, hint: "Ridges inside the smears" },
      { key: "pores", label: "Pores", min: 0, max: 2, step: 0.05, hint: "Fine grain and the odd pit" },
      { key: "mottle", label: "Mottling", min: 0, max: 0.3, step: 0.01, hint: "Colour variation and specks" },
      { key: "detailSize", label: "Detail size", min: 0.4, max: 3, step: 0.05, hint: "Bigger spreads the texture wider" },
      { key: "ridge", label: "Ridge spacing", min: 0.8, max: 4, step: 0.1, hint: "Between fingerprint ridges, in px" },
      { key: "cavity", label: "Cavities", min: 0, max: 1, step: 0.02, hint: "Shade inside smears and pits" },
    ],
  },
  {
    title: "Form",
    knobs: [
      { key: "wobble", label: "Wobble", min: 0, max: 4, step: 0.1, hint: "How far an outline wanders, in px" },
      { key: "lumps", label: "Lumps", min: 0, max: 3, step: 0.1, hint: "Low bumps across the surface, in px" },
      { key: "wall", label: "Wall", min: 0, max: 12, step: 0.5, hint: "Thickness seen below raised clay, in px" },
      { key: "dent", label: "Press dent", min: 0, max: 2, step: 0.05, hint: "How deep a press dents the clay" },
    ],
  },
  {
    title: "Shape",
    knobs: [
      { key: "pillow", label: "Pillow", min: 0.2, max: 1, step: 0.01, hint: "How much of the shape is rounded edge" },
      { key: "steep", label: "Steepness", min: 0.2, max: 2, step: 0.01, hint: "How sharply the edges fall away" },
    ],
  },
  {
    title: "Light",
    knobs: [
      { key: "lightX", label: "Light from left", min: -1, max: 1, step: 0.01, hint: "Negative is from the left" },
      { key: "lightY", label: "Light from top", min: -1, max: 1, step: 0.01, hint: "Negative is from the top" },
      { key: "lightZ", label: "Light height", min: 0.3, max: 2, step: 0.01, hint: "Lower rakes across the surface" },
      { key: "ambient", label: "Ambient", min: 0, max: 1, step: 0.01, hint: "Light in the shade" },
      { key: "wrap", label: "Wrap", min: 0, max: 1, step: 0.01, hint: "How far light wraps past the edge" },
      { key: "subsurface", label: "Subsurface", min: 0, max: 1, step: 0.01, hint: "Saturated glow at the terminator" },
    ],
  },
  {
    title: "Surface",
    knobs: [
      { key: "sheen", label: "Sheen", min: 0, max: 0.6, step: 0.01, hint: "Broad matte highlight" },
      { key: "sheenPower", label: "Sheen tightness", min: 2, max: 40, step: 1, hint: "Higher is a smaller highlight" },
      { key: "rim", label: "Rim", min: 0, max: 0.6, step: 0.01, hint: "Cool light on the lit edge" },
      { key: "grain", label: "Grain", min: 0, max: 0.3, step: 0.005, hint: "Fingerprint noise, smooth clay only" },
    ],
  },
  {
    title: "Shadow",
    knobs: [
      { key: "shadow", label: "Shadow", min: 0, max: 0.8, step: 0.01, hint: "Strength of the cast shadow" },
      { key: "shadowBlur", label: "Softness", min: 2, max: 40, step: 1, hint: "Blur radius in px" },
      { key: "shadowOffset", label: "Distance", min: 0, max: 30, step: 1, hint: "How far it falls, in px" },
      { key: "contact", label: "Contact", min: 0, max: 0.8, step: 0.01, hint: "Dark line where clay meets the ground" },
    ],
  },
  {
    title: "Touch",
    knobs: [
      { key: "hoverSwell", label: "Hover swell", min: 0, max: 0.1, step: 0.005, hint: "Growth under the pointer" },
      { key: "pressSquash", label: "Press squash", min: 0, max: 0.2, step: 0.005, hint: "Flattening when pressed" },
      { key: "glow", label: "Press glow", min: 0, max: 0.8, step: 0.01, hint: "Brightening when pressed" },
      { key: "pointerLean", label: "Light lean", min: 0, max: 1, step: 0.01, hint: "Light leaning toward the pointer" },
      { key: "pointerSheen", label: "Pointer sheen", min: 0, max: 1.5, step: 0.01, hint: "Glow under the pointer" },
    ],
  },
]

// v1 held the whole config from before the clay material: its values would hide the new defaults.
const STORE = "clay-playground-v2"

function load() {
  // Rendering ahead of time, there's nothing saved to load.
  if (typeof document === "undefined") return
  try {
    const saved = JSON.parse(localStorage.getItem(STORE) ?? "{}") as Partial<ClayConfig>
    for (const key of Object.keys(CLAY) as Array<keyof ClayConfig>) {
      if (typeof saved[key] === "number") CLAY[key] = saved[key]!
    }
  } catch {
    // Storage can be unavailable; the defaults stand.
  }
}

function save() {
  try {
    localStorage.setItem(STORE, JSON.stringify(CLAY))
  } catch {
    // Not persisting is fine.
  }
}

const knob = (k: Knob) => `
  <div class="knob" data-key="${k.key}">
    <clay-slider>
      <ui-field>
        <ui-slider default-value="${CLAY[k.key]}" min="${k.min}" max="${k.max}" step="${k.step}" data-knob="${k.key}" aria-label="${escape(k.label)}">
          <div class="clay-slider-head">
            <ui-field-label>${escape(k.label)}</ui-field-label>
            <ui-slider-value></ui-slider-value>
          </div>
          <ui-slider-control>
            <ui-slider-track>
              <ui-slider-indicator></ui-slider-indicator>
              <ui-slider-thumb></ui-slider-thumb>
            </ui-slider-track>
          </ui-slider-control>
        </ui-slider>
      </ui-field>
    </clay-slider>
    <p class="knob-hint">${escape(k.hint)}</p>
  </div>`

/** The changed values as one call that applies them to every element in an app. */
function snippet() {
  const changed = (Object.keys(CLAY) as Array<keyof ClayConfig>).filter((key) => CLAY[key] !== CLAY_DEFAULTS[key])
  if (!changed.length) return `// Nothing changed yet: these are the defaults.\nimport { setClay } from "claymorph-ui"\n\nsetClay({})`
  const lines = changed.map((key) => `  ${key}: ${+CLAY[key].toFixed(4)},`)
  return `import { setClay } from "claymorph-ui"\n\nsetClay({\n${lines.join("\n")}\n})`
}

function playground() {
  load()
  return `
    <div class="playground">
      <header class="doc-head">
        <p class="eyebrow">Playground</p>
        <h1>Tune the clay</h1>
        <p class="lead">Every knob changes the material live, for every component on the page. Press, drag and open them while you tune. Then copy the config: one <code>setClay</code> call applies it to your whole app.</p>
      </header>
      <div class="playground-body">
        <div class="playground-stage stage">
          <div class="playground-material">
            <span>Material</span>
            <clay-segmented>
              <ui-segmented-control aria-label="Material" default-value="clay" data-material>
                <ui-segmented-control-indicator></ui-segmented-control-indicator>
                <ui-segmented-control-item value="clay">Clay</ui-segmented-control-item>
                <ui-segmented-control-item value="smooth">Smooth</ui-segmented-control-item>
              </ui-segmented-control>
            </clay-segmented>
          </div>
          <div class="playground-sample demo-stack" data-sample>
            <div class="demo-row">
              <clay-button color="teal" size="xl" shape="rounded"><ui-button><button>Press me</button></ui-button></clay-button>
              <clay-button><ui-button><button>Or me</button></ui-button></clay-button>
              <clay-action-button color="lilac" pending-label="Saving…" success-label="Saved">
                <ui-button><button>Save</button></ui-button>
              </clay-action-button>
            </div>
            <div class="demo-row">
              ${demoHtml("select-attached") ?? ""}
              ${demoHtml("menu-attached") ?? ""}
            </div>
            <div class="demo-row">
              <clay-switch><ui-switch default-checked aria-label="Sample switch"><ui-switch-thumb></ui-switch-thumb></ui-switch></clay-switch>
              <clay-checkbox color="peach">
                <ui-checkbox default-checked aria-label="Sample checkbox">
                  <ui-checkbox-indicator aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7" /></svg></ui-checkbox-indicator>
                </ui-checkbox>
              </clay-checkbox>
              <clay-segmented>
                <ui-segmented-control aria-label="Sample range" default-value="b">
                  <ui-segmented-control-indicator></ui-segmented-control-indicator>
                  <ui-segmented-control-item value="a">Day</ui-segmented-control-item>
                  <ui-segmented-control-item value="b">Week</ui-segmented-control-item>
                  <ui-segmented-control-item value="c">Month</ui-segmented-control-item>
                </ui-segmented-control>
              </clay-segmented>
            </div>
            <div class="demo-row">
              <clay-card color="mint" class="demo-card"><h3>Hold</h3><p class="demo-stat">34.6</p></clay-card>
              <clay-card color="butter" class="demo-card"><h3>Stamp</h3><p><clay-badge color="rose">New</clay-badge></p></clay-card>
            </div>
          </div>
        </div>
        <div class="knobs">
          ${GROUPS.map((group) => `<fieldset><legend>${group.title}</legend>${group.knobs.map(knob).join("")}</fieldset>`).join("")}
          <div class="knob-actions">
            <clay-button color="teal" size="sm"><ui-button><button data-action="copy">Copy config</button></ui-button></clay-button>
            <clay-button size="sm"><ui-button><button data-action="reset">Reset all</button></ui-button></clay-button>
          </div>
          <p class="knob-hint">Only what you changed. Run it once at startup, before or after the elements load. With the CDN build, import <code>setClay</code> from the same URL.</p>
          <pre class="values"><code data-config>${escape(snippet())}</code></pre>
        </div>
      </div>
    </div>`
}

function mountPlayground(root: HTMLElement) {
  const config = root.querySelector<HTMLElement>("[data-config]")!
  const show = () => (config.textContent = snippet())
  show()
  const apply = (values: Partial<ClayConfig>) => {
    setClay(values)
    save()
    show()
  }
  let bake = 0
  for (const slider of root.querySelectorAll<HTMLElement & { value: number }>("ui-slider[data-knob]")) {
    const key = slider.dataset.knob as keyof ClayConfig
    slider.addEventListener("valuechange", (event) => {
      const value = (event as CustomEvent<{ value: number }>).detail.value
      // A new ridge spacing bakes the texture again: once the slider rests, not on every step.
      if (key === "ridge") {
        clearTimeout(bake)
        bake = window.setTimeout(() => apply({ ridge: value }), 150)
      } else apply({ [key]: value })
    })
  }
  const sample = root.querySelector<HTMLElement>("[data-sample]")!
  root.querySelector("[data-material]")!.addEventListener("valuechange", (event) => {
    const smooth = (event as CustomEvent<{ value: string }>).detail.value === "smooth"
    for (const element of sample.querySelectorAll("*")) {
      if (element.tagName.startsWith("CLAY-")) element.toggleAttribute("smooth", smooth)
    }
  })
  const action = root.querySelector<ClayActionButton>("clay-action-button")
  if (action) action.action = () => new Promise((resolve) => setTimeout(resolve, 1400))
  root.querySelector('[data-action="copy"]')!.closest("ui-button")!.addEventListener("action", async () => {
    try {
      await navigator.clipboard.writeText(snippet())
    } catch {
      // The config stays visible below to copy by hand.
    }
  })
  root.querySelector('[data-action="reset"]')!.closest("ui-button")!.addEventListener("action", () => {
    for (const slider of root.querySelectorAll<HTMLElement & { value: number }>("ui-slider[data-knob]")) {
      slider.value = CLAY_DEFAULTS[slider.dataset.knob as keyof ClayConfig]
    }
    apply(CLAY_DEFAULTS)
  })
}

export { mountPlayground, playground }
