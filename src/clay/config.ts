/**
 * The material and light every clay element is drawn with, one object for the whole page. Change it
 * with `setClay`, or assign to it and call `getClayEngine()?.invalidateAll()`.
 */
const CLAY = {
  /**
   * The clay material: 1 is real modelling clay, with its texture, wobble and wall; lower fades the
   * texture; 0 draws every element smooth, as before 0.6. One element goes smooth with `smooth`.
   */
  texture: 1,
  /** Thumb smears pressed into the clay and the lips they leave, px of depth. */
  smears: 1.4,
  /** Fingerprint ridges inside the smears. */
  prints: 0.7,
  /** Fine grain and the odd pit. */
  pores: 0.7,
  /** Colour variation and specks across the clay. */
  mottle: 0.07,
  /** Size of the texture: 1 is one tile per 256 CSS px. */
  detailSize: 1,
  /** Fingerprint ridge spacing at `detailSize` 1, CSS px. Changing it bakes the texture again. */
  ridge: 1.7,
  /** How far an outline wanders, px: a hand-rolled edge. */
  wobble: 0.7,
  /** Low bumps across the surface, px. */
  lumps: 1,
  /** The wall seen below raised clay, px. */
  wall: 4,
  /** How deep a press dents the clay where it's pressed, 0 for none. */
  dent: 1,
  /** Darkening in smears and pits, per px of depth. */
  cavity: 0.28,
  pillow: 0.9,
  steep: 0.85,
  wrap: 0.45,
  subsurface: 0.42,
  ambient: 0.36,
  sheen: 0.14,
  sheenPower: 12,
  rim: 0.16,
  /** Fingerprint noise on the smooth material. */
  grain: 0.05,
  shadow: 0.32,
  shadowBlur: 16,
  shadowOffset: 9,
  contact: 0.3,
  lightX: -0.45,
  lightY: -0.7,
  lightZ: 0.95,
  pointerLean: 0.4,
  pointerSheen: 0.7,
  glow: 0.22,
  hoverSwell: 0.03,
  pressSquash: 0.07,
}

const SPRINGS = {
  hover: { omega: 17, zeta: 0.42 },
  press: { omega: 16, zeta: 0.55 },
  travel: { omega: 15, zeta: 0.6 },
  morph: { omega: 13, zeta: 0.62 },
  settle: { omega: 9, zeta: 0.75 },
}

type ClayConfig = typeof CLAY

const CLAY_DEFAULTS: ClayConfig = { ...CLAY }

export { CLAY, CLAY_DEFAULTS, SPRINGS, type ClayConfig }
