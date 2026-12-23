"use client";

import { useEffect, useRef, useState } from "react";
import type {
  CSSProperties,
  PointerEvent as ReactPointerEvent,
  ReactNode,
  RefObject,
} from "react";

import { DitherShader, fillStyle } from "@/lib/dither";
import type { DitherColor } from "@/lib/dither";

/*
 * The monogram (two Ms, two accent colours), dithered, over a live field.
 * Five background styles are available from the temporary switcher:
 * ink/fluid, particle flow, contour terrain, glitch/CRT and horizon.
 * The temporary palette switcher drives html[data-palette] between the color
 * variants defined in global.css: ember, leaf, moss, rose and mono.
 *
 * mkScene returns (tone, colour key): key 0 = field, 0.5 = amber, 1 = coral,
 * read by colorField through paletteColor. The monogram has the same
 * top-to-bottom tone ramp as the StudentHost mark: solid at the top, fading
 * to 0.42 at the bottom. It breathes slowly, shimmers through the dither,
 * and shifts a little with the pointer.
 */

const MARK = `
// Signed distance to the capsule a-b, positive inside.
float mkSeg(vec2 p, vec2 a, vec2 b, float r) {
  vec2 pa = p - a;
  vec2 ba = b - a;
  float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
  return r - length(pa - ba * h);
}

// One M: two stems and two diagonals meeting low in the middle.
float mkLetterM(vec2 p) {
  float d = mkSeg(p, vec2(9.0, 6.0), vec2(9.0, 54.0), 3.6);
  d = max(d, mkSeg(p, vec2(39.0, 6.0), vec2(39.0, 54.0), 3.6));
  d = max(d, mkSeg(p, vec2(9.0, 6.0), vec2(24.0, 32.0), 3.6));
  d = max(d, mkSeg(p, vec2(24.0, 32.0), vec2(39.0, 6.0), 3.6));
  return d;
}

// (distance inside the monogram in mark units, colour key)
vec2 mkMark(vec2 p) {
  float first = mkLetterM(p);
  float second = mkLetterM(p - vec2(36.0, 0.0));
  float d = max(first, second);
  float key = first >= second ? 0.5 : 1.0;
  return vec2(d, key);
}

// Mark space plus the page-space cell coordinates, in one pass.
vec4 mkSpace(vec2 uv, vec2 res, float t) {
  vec2 q = vec2(uv.x * res.x, (1.0 - uv.y) * res.y);
  float breathe = 1.0 + 0.014 * sin(t * 0.55);
  float cellsPerUnit = markPlace.z * res.y / 55.2 * breathe;
  vec2 centre = vec2(markPlace.x * res.x, (1.0 - markPlace.y) * res.y);
  vec2 drift = vec2(sin(t * 0.37), cos(t * 0.29)) * 0.6;
  vec2 parallax = (pointer - vec2(0.5)) * vec2(2.8, 1.8);
  return vec4((q - centre) / cellsPerUnit + vec2(42.0, 30.0) + drift + parallax, q);
}

// Clear a soft halo around the mark only.
float mkHaloMark(vec2 uv, vec2 res, vec2 mark, float shown) {
  float cellsPerUnit = markPlace.z * res.y / 55.2;
  float halo = smoothstep(markHalo - 2.0, markHalo, -mark.x * cellsPerUnit);
  return mix(1.0, halo, shown);
}

// Gather the field on the mark's side, away from the headline copy.
float mkHalo(vec2 uv, vec2 res, vec2 mark, float shown) {
  float side = smoothstep(0.15, 0.6, uv.x);
  return mkHaloMark(uv, res, mark, shown) * mix(1.0, side, shown);
}

// Clear the headline box. mkClear also dissolves towards the bottom.
float mkClearBox(vec2 uv, vec2 res) {
  vec2 d = abs((uv - heroBox.xy) * res) - heroBox.zw * res + heroRadius;
  float dist = length(max(d, 0.0)) + min(max(d.x, d.y), 0.0) - heroRadius;
  return smoothstep(0.0, heroFeather, dist);
}

float mkClear(vec2 uv, vec2 res) {
  return mkClearBox(uv, res) * smoothstep(0.0, 0.45, uv.y);
}

// The mark, or (-1, key) when there is no mark at this pixel.
vec2 mkMarkLayer(vec2 p, vec2 mark, float shown, float t) {
  if (shown > 0.5 && mark.x > 0.0) {
    float ny = (p.y - 2.4) / 55.2;
    float ramp = clamp((ny - 0.35) / 0.65, 0.0, 1.0);
    float shimmer = 0.03 * sin(t * 1.15 + p.y * 0.22 + p.x * 0.16);
    return vec2(clamp(mix(1.0, 0.42, ramp) + shimmer, 0.0, 1.0), mark.y);
  }
  return vec2(-1.0, mark.y);
}
`;

/* Ink / fluid: domain-warped smoke with metaball-like density. */
const FLUID = `${MARK}
vec2 mkScene(vec2 uv, vec2 res, float t) {
  vec4 space = mkSpace(uv, res, t);
  vec2 p = space.xy;
  vec2 q = space.zw;
  vec2 mark = mkMark(p);
  float shown = step(0.5, markPlace.w);
  vec2 layer = mkMarkLayer(p, mark, shown, t);
  if (layer.x >= 0.0) return layer;

  vec2 rel = (uv - pointer) * vec2(res.x / res.y, 1.0);
  float pd = length(rel);
  vec2 fq = q / res.y * 2.4;
  fq += vec2(rel.y, -rel.x) * exp(-pd * 3.0) * 0.35;

  float n1 = fbm(fq * 1.6 + vec2(t * 0.04, -t * 0.03));
  float n2 = fbm(fq * 3.1 - vec2(t * 0.06, t * 0.02) + n1 * 1.4);
  float body = smoothstep(0.44, 0.86, n1 * 0.6 + n2 * 0.4);
  float wisp = smoothstep(0.52, 0.78, fbm(fq * 4.2 + vec2(-t * 0.05, t * 0.03)));
  float tone = max(body, wisp * 0.7) * fieldIntensity;
  float key = smoothstep(0.66, 0.92, n2) * 0.5;

  return vec2(tone * mkHalo(uv, res, mark, shown) * mkClear(uv, res), key);
}
`;

/* Particle flow: dots and streaks advected by a slow noise current. */
const PARTICLES = `${MARK}
vec2 mkScene(vec2 uv, vec2 res, float t) {
  vec4 space = mkSpace(uv, res, t);
  vec2 p = space.xy;
  vec2 q = space.zw;
  vec2 mark = mkMark(p);
  float shown = step(0.5, markPlace.w);
  vec2 layer = mkMarkLayer(p, mark, shown, t);
  if (layer.x >= 0.0) return layer;

  // q is in cells (about 360 x 195 at a 1440px hero), so sizes below are
  // cells too and stay above the dither grid.
  vec2 flow = vec2(
    snoise(q * 0.018 + vec2(t * 0.06, 0.0)),
    snoise(q * 0.018 + vec2(0.0, -t * 0.05) + 3.7)
  );
  vec2 rel = (uv - pointer) * vec2(res.x / res.y, 1.0);
  float pd = length(rel);
  vec2 repel = normalize(rel + vec2(0.0001)) * exp(-pd * 5.0) * 14.0;
  vec2 pq = q + flow * 18.0 + repel;
  vec2 dir = normalize(flow + vec2(0.001));

  // Bright specks on a 9-cell grid, stretched along the current.
  vec2 grid = vec2(9.0, 9.0);
  vec2 id = floor(pq / grid);
  vec2 gv = (fract(pq / grid) - 0.5) * grid;
  gv -= (vec2(hash21(id + 1.7), hash21(id + 8.3)) - 0.5) * grid * 0.6;
  vec2 sgv = vec2(dot(gv, vec2(-dir.y, dir.x)), dot(gv, dir));
  float rnd = hash21(id + 3.1);
  float size = mix(0.55, 1.05, rnd);
  float star = (1.0 - smoothstep(size * 0.3, size, length(vec2(sgv.x, sgv.y * 0.5))))
    * (0.45 + 0.55 * rnd);

  // Fine dust on a denser grid, mostly single-cell specks.
  vec2 grid2 = vec2(5.5, 5.5);
  vec2 id2 = floor(pq / grid2 + vec2(3.7, 1.3));
  vec2 gv2 = (fract(pq / grid2 + vec2(3.7, 1.3)) - 0.5) * grid2;
  gv2 -= (vec2(hash21(id2 + 2.1), hash21(id2 + 4.9)) - 0.5) * grid2 * 0.7;
  float rnd2 = hash21(id2 + 7.7);
  float size2 = mix(0.3, 0.55, rnd2);
  float star2 = (1.0 - smoothstep(size2 * 0.3, size2, length(gv2))) * (0.2 + 0.45 * rnd2);

  float tone = max(star, star2 * 0.65) * fieldIntensity;
  float key = max(step(0.88, rnd), step(0.94, rnd2)) * 0.5;

  return vec2(tone * mkHalo(uv, res, mark, shown) * mkClear(uv, res), key);
}
`;

/* Contour terrain: scrolling topographic lines over a soft elevation map. */
const CONTOUR = `${MARK}
vec2 mkScene(vec2 uv, vec2 res, float t) {
  vec4 space = mkSpace(uv, res, t);
  vec2 p = space.xy;
  vec2 q = space.zw;
  vec2 mark = mkMark(p);
  float shown = step(0.5, markPlace.w);
  vec2 layer = mkMarkLayer(p, mark, shown, t);
  if (layer.x >= 0.0) return layer;

  vec2 rel = (uv - pointer) * vec2(res.x / res.y, 1.0);
  float pd = length(rel);
  vec2 cq = q / res.y * 4.0;
  cq += vec2(t * 0.015, sin(t * 0.07) * 0.15);

  // A few smooth noise octaves, not fbm: the higher fbm octaves are smaller
  // than a dither cell and turn contour lines into speckle.
  float h = 1.05 * snoise(cq * 1.15 + vec2(0.0, t * 0.02));
  h += 0.42 * snoise(cq * 2.6 - vec2(t * 0.025, 0.0) + 4.1);
  h += 0.12 * snoise(cq * 5.1 + vec2(3.7, -t * 0.03));
  h += dot(cq - 2.0, vec2(0.22, 0.3));
  h += exp(-pd * 5.0) * 0.45;

  // Contour lines every 0.5 in h, major lines every 2, dithered band shading
  // between them. Thin bands alias at one sample per cell, so lines are kept
  // about two cells wide.
  float bands = h * 2.0;
  float minor = smoothstep(0.32, 0.5, abs(fract(bands) - 0.5)) * 0.7;
  float major = smoothstep(0.42, 0.5, abs(fract(bands * 0.25) - 0.5));
  float fill = fract(bands * 0.25) * 0.18;
  float tone = max(max(minor, major), fill) * fieldIntensity;
  float key = step(0.68, fract(bands * 0.25)) * 0.5;

  return vec2(tone * mkHalo(uv, res, mark, shown) * mkClear(uv, res), key);
}
`;

/* Glitch / CRT: scanlines, signal noise and horizontal glitch bands. */
const GLITCH = `${MARK}
vec2 mkScene(vec2 uv, vec2 res, float t) {
  vec4 space = mkSpace(uv, res, t);
  vec2 p = space.xy;
  vec2 q = space.zw;
  vec2 mark = mkMark(p);
  float shown = step(0.5, markPlace.w);
  vec2 layer = mkMarkLayer(p, mark, shown, t);
  if (layer.x >= 0.0) return layer;

  vec2 rel = (uv - pointer) * vec2(res.x / res.y, 1.0);
  float pd = length(rel);
  float band = floor(uv.y * 26.0 + t * 0.7);
  float bandRand = hash21(vec2(band, floor(t * 1.3)));
  float glitch = step(0.88, bandRand);
  float shift = (hash21(vec2(band, floor(t * 2.0))) - 0.5) * 0.09 * glitch;
  vec2 gq = q + vec2(shift * res.x, 0.0);

  float scan = 0.5 + 0.5 * sin(gq.y * 0.9 - t * 5.0);
  float scanline = smoothstep(0.82, 1.0, scan) * 0.4;
  float grain = step(0.86, hash21(floor(gq) + floor(t * 9.0))) * 0.35;
  vec2 block = floor(gq / vec2(8.0, 2.0));
  float blockRand = hash21(block + floor(t * 3.0));
  float blockGlitch = step(0.94, blockRand) * glitch;
  float signal = exp(-pd * 4.0) * 0.22;

  float tone = (scanline + grain * (0.4 + glitch * 0.6) + blockGlitch * 0.9 + signal) * fieldIntensity;
  float key = max(step(0.7, bandRand), blockGlitch) * 0.5;

  return vec2(tone * mkHalo(uv, res, mark, shown) * mkClear(uv, res), key);
}
`;

/* Horizon: starfield over layered dotted dunes, after the dithercn landing hero. */
const HORIZON = `${MARK}
vec2 mkScene(vec2 uv, vec2 res, float t) {
  vec4 space = mkSpace(uv, res, t);
  vec2 p = space.xy;
  vec2 mark = mkMark(p);
  float shown = step(0.5, markPlace.w);
  vec2 layer = mkMarkLayer(p, mark, shown, t);
  if (layer.x >= 0.0) return layer;

  vec2 rel = (uv - pointer) * vec2(res.x / res.y, 1.0);
  float near = exp(-dot(rel, rel) * 20.0);
  vec2 c = vec2(uv.x * res.x, uv.y * res.y);   // cells, y up
  float drift = t * 0.035;

  // Dune ridge: a wavy crest with a taller dotted silhouette above it.
  float crest = 0.105
    + 0.032 * snoise(vec2(uv.x * 2.6 + drift, 1.7 + t * 0.015))
    + 0.012 * snoise(vec2(uv.x * 5.2 - drift * 1.6, 4.3));
  float amp = 0.078
    + 0.032 * snoise(vec2(uv.x * 1.9 - drift * 0.8, 6.4))
    + 0.012 * snoise(vec2(uv.x * 11.0 + drift * 2.2, 8.1));
  amp = max(amp, 0.035);
  crest += near * 0.07;                        // pointer raises a local hill
  amp += near * 0.03;
  float top = crest + amp;
  float skyMask = step(top, uv.y);

  // Sparse single-cell stars, twinkling independently.
  vec2 cid = floor(c);
  float sr = hash21(cid + 17.3);
  float twinkle = 0.7 + 0.3 * sin(t * (0.6 + sr * 1.7) + sr * 41.0);
  float star = step(0.9975, sr) * twinkle;

  // A few larger stars: jittered points on a 3-cell grid.
  vec2 sg = c / 3.0;
  vec2 sid = floor(sg);
  vec2 sp = (fract(sg) - 0.5) * 3.0;
  sp -= (vec2(hash21(sid + 4.7), hash21(sid + 9.1)) - 0.5) * 1.6;
  float br = hash21(sid + 2.3);
  float big = (1.0 - smoothstep(0.35, 0.95, length(sp))) * step(0.9968, br);
  float starTone = clamp(max(star, big) * (1.0 + near * 0.9), 0.0, 1.0) * skyMask;
  float starKey = mix(0.48 + 0.22 * sr, 0.72 + 0.22 * br, step(0.5, big));

  float duneTone = 0.0;
  float duneKey = 0.55;
  if (uv.y < top) {
    float above = clamp((top - uv.y) / max(top - crest, 0.001), 0.0, 1.0);
    float fringe = (0.035 + 0.32 * pow(above, 2.2)) * step(crest, uv.y);
    float d = crest - uv.y;                    // distance below the crest
    float strata = 0.65 + 0.35 * snoise(vec2(uv.x * 3.0 + drift * 0.6, uv.y * 19.0 - t * 0.04));
    float cd = (d - 0.012) / 0.036;
    float core = exp(-cd * cd);                // luminous crest band
    float body = 0.14 + 0.2 * strata;
    float trough = smoothstep(0.055, 0.11, d) * (1.0 - smoothstep(0.11, 0.2, d)) * 0.12;
    float floorDense = smoothstep(0.075, 0.0, uv.y) * (0.28 + 0.16 * strata);
    duneTone = (fringe + core * 0.95 + body + floorDense - trough) * (0.72 + 0.28 * strata);
    duneTone += near * 0.22;
    duneKey = mix(0.5, 0.86, clamp(core + near * 0.5, 0.0, 1.0));
  }

  float tone = clamp(max(starTone, duneTone), 0.0, 1.0) * fieldIntensity;
  float key = duneTone > starTone ? duneKey : starKey;
  // Horizon is full-bleed across the whole hero, so no left-side gather.
  return vec2(tone * mkHaloMark(uv, res, mark, shown) * mkClearBox(uv, res), key);
}
`;

const HERO_VARIANTS = [
  { id: "fluid", label: "Ink", speed: 1 },
  { id: "particles", label: "Particles", speed: 1.15 },
  { id: "contour", label: "Contour", speed: 0.9 },
  { id: "glitch", label: "Glitch", speed: 1.25 },
  { id: "horizon", label: "Horizon", speed: 0.85 },
] as const;

type HeroVariant = (typeof HERO_VARIANTS)[number]["id"];

const PALETTES = [
  { id: "ember", label: "Ember", swatch: ["#ff9f1c", "#ff5e5b"] },
  { id: "leaf", label: "Leaf", swatch: ["#a3e635", "#34d399"] },
  { id: "moss", label: "Moss", swatch: ["#c9e265", "#3fbf7f"] },
  { id: "rose", label: "Rose", swatch: ["#f472b6", "#fb7185"] },
  { id: "mono", label: "Mono", swatch: ["#e5e5e5", "#a3a3a3"] },
] as const;

type PaletteId = (typeof PALETTES)[number]["id"];

const SCENES: Record<HeroVariant, string> = {
  fluid: FLUID,
  particles: PARTICLES,
  contour: CONTOUR,
  glitch: GLITCH,
  horizon: HORIZON,
};

const fieldFor = (scene: string) => `${scene}
float field(vec2 uv, vec2 res, float t) {
  return mkScene(uv, res, t).x;
}
`;

const colorFor = (scene: string) => `${scene}
vec3 colorField(vec2 uv, vec2 res, float t) {
  return paletteColor(mkScene(uv, res, t).y).rgb;
}
`;

/** Monogram aspect: visual width / visual height. */
const MARK_ASPECT = 73.2 / 55.2;
/** Height of the fixed site header in CSS pixels. */
const HEADER = 64;
/** Mark height as a share of the hero's height. */
const MARK_HEIGHT = 0.42;
/** Temporary default while the styles are being compared. */
const DEFAULT_VARIANT: HeroVariant = "fluid";

type Vec4 = readonly [number, number, number, number];

type Layout = { box: Vec4; place: Vec4 };

/**
 * Measures the text block (as the box the field clears) and decides where the
 * mark goes: centred in the space right of the text, or hidden when that space
 * is too narrow (tablets and phones).
 */
const useHeroLayout = (
  section: RefObject<HTMLElement | null>,
  text: RefObject<HTMLElement | null>,
  pad = 28
): Layout => {
  const [layout, setLayout] = useState<Layout>({
    box: [0.3, 0.5, 0, 0],
    place: [0.76, 0.5, MARK_HEIGHT, 0],
  });
  useEffect(() => {
    const host = section.current;
    const block = text.current;
    if (!(host && block)) return;
    const measure = () => {
      const s = host.getBoundingClientRect();
      const r = block.getBoundingClientRect();
      if (s.width === 0 || s.height === 0) return;
      const box: Vec4 = [
        (r.left - s.left + r.width / 2) / s.width,
        1 - (r.top - s.top + r.height / 2) / s.height,
        (r.width / 2 + pad) / s.width,
        (r.height / 2 + pad) / s.height,
      ];
      // Beside the headline when there is room. On narrower screens the mark
      // would be too few cells tall to read, so only the field shows.
      const textRight = box[0] + box[2];
      const markWidth = MARK_HEIGHT * s.height * MARK_ASPECT;
      const room = (1 - textRight) * s.width;
      const shown = s.width >= 768 && room >= markWidth + 64 ? 1 : 0;
      const centreY = 1 - (s.height / 2 + HEADER / 2) / s.height;
      setLayout({ box, place: [(textRight + 1) / 2 - 0.01, centreY, MARK_HEIGHT, shown] });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(host);
    observer.observe(block);
    return () => observer.disconnect();
  }, [section, text, pad]);
  return layout;
};

type HeroUniforms = {
  heroBox: Vec4;
  heroFeather: number;
  heroRadius: number;
  markPlace: Vec4;
  markHalo: number;
  fieldIntensity: number;
  pointer: [number, number];
};

export type MonogramHeroProps = {
  children: ReactNode;
  /** Colour of the drifting field. Default --hero-field. */
  fieldColor?: DitherColor;
  /** Peak tone of the field, 0 to 1. Default 0.9. */
  fieldIntensity?: number;
  /** Clear ring around the mark, in cells. Default 7. */
  halo?: number;
  /** One cell in CSS pixels. Default 4. */
  cell?: number;
  /** Motion speed multiplier. Default 1. */
  speed?: number;
};

export const MonogramHero = ({
  children,
  fieldColor = "--hero-field",
  fieldIntensity = 0.9,
  halo = 7,
  cell = 4,
  speed = 1,
}: MonogramHeroProps) => {
  const section = useRef<HTMLElement>(null);
  const text = useRef<HTMLDivElement>(null);
  const { box, place } = useHeroLayout(section, text);
  const [variant, setVariant] = useState<HeroVariant>(DEFAULT_VARIANT);
  const [palette, setPalette] = useState<PaletteId>("ember");

  // Pointer state is mutated in place so moving the mouse never re-renders
  // the hero; the shader's draw loop reads the same uniform object.
  const pointerRef = useRef<[number, number]>([0.5, 0.5]);
  const uniforms = useRef<HeroUniforms>({
    heroBox: box,
    heroFeather: 10,
    heroRadius: 6,
    markPlace: place,
    markHalo: halo,
    fieldIntensity,
    pointer: [0.5, 0.5],
  });
  uniforms.current.heroBox = box;
  uniforms.current.markPlace = place;
  uniforms.current.markHalo = halo;
  uniforms.current.fieldIntensity = fieldIntensity;

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("portfolio.hero-bg");
      const next = saved === "dunes" ? "horizon" : saved;
      if (next && Object.hasOwn(SCENES, next)) {
        setVariant(next as HeroVariant);
      }
      const savedPalette = window.localStorage.getItem("portfolio.palette");
      if (savedPalette && PALETTES.some((entry) => entry.id === savedPalette)) {
        setPalette(savedPalette as PaletteId);
        document.documentElement.dataset.palette = savedPalette;
      }
    } catch {
      // Storage can be unavailable in private contexts; the default is fine.
    }
  }, []);

  const chooseVariant = (next: HeroVariant) => {
    setVariant(next);
    try {
      window.localStorage.setItem("portfolio.hero-bg", next);
    } catch {
      // Ignore storage failures; the choice still applies for this visit.
    }
  };

  const choosePalette = (next: PaletteId) => {
    setPalette(next);
    document.documentElement.dataset.palette = next;
    try {
      window.localStorage.setItem("portfolio.palette", next);
    } catch {
      // Ignore storage failures; the choice still applies for this visit.
    }
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLElement>) => {
    if (event.pointerType === "touch") return;
    const rect = event.currentTarget.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    const next: [number, number] = [
      (event.clientX - rect.left) / rect.width,
      1 - (event.clientY - rect.top) / rect.height,
    ];
    pointerRef.current = next;
    uniforms.current.pointer = next;
  };

  const handlePointerLeave = () => {
    pointerRef.current = [0.5, 0.5];
    uniforms.current.pointer = [0.5, 0.5];
  };

  const active = HERO_VARIANTS.find((entry) => entry.id === variant) ?? HERO_VARIANTS[0];

  return (
    <section
      ref={section}
      aria-labelledby="hero-title"
      data-hero-bg={variant}
      className="relative isolate flex min-h-[min(100svh,920px)] items-center overflow-hidden pt-16"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      <DitherShader
        className="absolute inset-0 -z-10"
        field={fieldFor(SCENES[variant])}
        colorField={colorFor(SCENES[variant])}
        palette={["--dither-paper", fieldColor, "--brand-amber", "--brand-coral"]}
        cell={cell}
        speed={speed * active.speed}
        fps={12}
        stillTime={0}
        uniforms={uniforms.current}
        fallback={
          <div
            className="absolute inset-0 opacity-40"
            style={{ maskImage: "linear-gradient(to right, transparent 45%, black 85%)" }}
          >
            <div className="absolute inset-0" style={fillStyle("dotted", { color: fieldColor }) as CSSProperties} />
          </div>
        }
      />
      <div className="mx-auto w-full max-w-6xl px-4 py-24 sm:px-6">
        <div ref={text} className="w-fit max-w-2xl">
          {children}
        </div>
      </div>

      {/* TEMP: remove this switcher once a background and a palette are chosen. */}
      <div className="absolute inset-x-4 bottom-4 z-20 flex flex-col gap-1 border border-border bg-background/85 p-1.5 backdrop-blur-sm sm:inset-x-auto sm:right-6 sm:bottom-6">
        <div
          className="flex flex-wrap items-center justify-center gap-1 sm:justify-start"
          role="group"
          aria-label="Hero background style (temporary)"
        >
          <span className="px-1.5 font-mono text-[10px] tracking-widest text-muted-foreground uppercase">
            hero bg
          </span>
          {HERO_VARIANTS.map((entry) => (
            <button
              key={entry.id}
              type="button"
              aria-pressed={entry.id === variant}
              onClick={() => chooseVariant(entry.id)}
              className={`px-2 py-1 font-mono text-[11px] transition-colors ${
                entry.id === variant
                  ? "bg-foreground text-background"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {entry.label}
            </button>
          ))}
        </div>
        <div
          className="flex flex-wrap items-center justify-center gap-1 sm:justify-start"
          role="group"
          aria-label="Color palette (temporary)"
        >
          <span className="px-1.5 font-mono text-[10px] tracking-widest text-muted-foreground uppercase">
            palette
          </span>
          {PALETTES.map((entry) => (
            <button
              key={entry.id}
              type="button"
              aria-pressed={entry.id === palette}
              onClick={() => choosePalette(entry.id)}
              className={`inline-flex items-center gap-1.5 px-2 py-1 font-mono text-[11px] transition-colors ${
                entry.id === palette
                  ? "bg-foreground text-background"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <span
                aria-hidden="true"
                className="inline-block size-2"
                style={{
                  background: `linear-gradient(135deg, ${entry.swatch[0]}, ${entry.swatch[1]})`,
                }}
              />
              {entry.label}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
};

export default MonogramHero;
