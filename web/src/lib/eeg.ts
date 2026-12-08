// EEG for the live demo: ImageNet-EEG's electrode layout, and a simulated recording for each
// demo sample, made to match the dataset's: 1 kHz, 5-95 Hz, referenced to FCz, 20-460 ms after
// the photo appears. The viewer shows the recorded trial instead where the site has it
// (src/lib/recordings.ts).
// No imports, so Node can run this file directly for checks.

/** ImageNet-EEG's 128 rows in recording order (LAYOUT_128 in the fine-tuning notebook). */
export const CHANNELS = (
  "Fp1 Fp2 F7 F3 Fz F4 F8 FC5 FC1 FC2 FC6 T7 C3 Cz C4 T8 TP9 CP5 CP1 CP2 CP6 TP10 P7 P3 Pz P4 P8 " +
  "PO9 O1 Oz O2 PO10 AF7 AF3 AF4 AF8 F5 F1 F2 F6 FT9 FT7 FC3 FC4 FT8 FT10 C5 C1 C2 C6 TP7 CP3 " +
  "CPz CP4 TP8 P5 P1 P2 P6 PO7 PO3 POz PO4 PO8 AFp1 AFp2 FFT9h FFT7h FFC5h FFC3h FFC1h FFC2h " +
  "FFC4h FFC6h FFT8h FFT10h TTP7h CCP5h CCP3h CCP1h CCP2h CCP4h CCP6h TTP8h P9 PPO9h PPO5h " +
  "PPO1h PPO2h PPO6h PPO10h P10 I1 OI1h OI2h I2 Fpz F9 AFF5h AFF1h AFF2h AFF6h F10 FTT9h FTT7h " +
  "FCC5h FCC3h FCC1h FCC2h FCC4h FCC6h FTT8h FTT10h TPP9h TPP7h CPP5h CPP3h CPP1h CPP2h CPP4h " +
  "CPP6h TPP8h TPP10h POO9h POO1 POO2 POO10h Iz"
).split(" ")

/** The 20 posterior sensors our 20-sensor model reads (config B in the notebooks). */
export const CHANNELS_20 = [
  "O1", "Oz", "O2", "PO7", "PO3", "POz", "PO4", "PO8", "P7", "P5", "P3", "P1", "Pz", "P2", "P4",
  "P6", "P8", "CP1", "CPz", "CP2",
]

/** The window the model reads, in ms after the photo appears. */
export const WINDOW_MS = { start: 20, end: 460 }

// ----------------------------------------------------------------------------- electrode positions
// 10-5 names place an electrode by row (front to back, as % of the nasion-inion arc) and by
// lateral step (odd = left, even = right, z = midline, h = half step). On a spherical head that
// gives a position; topographic maps then flatten it with Cz at the centre and the ring
// through Fpz, T7, Oz and T8 at radius 1.

const ROW_PCT: Record<string, number> = {
  Fp: 10, AFp: 15, AF: 20, AFF: 25, F: 30, FFC: 35, FFT: 35, FC: 40, FT: 40, FCC: 45, FTT: 45,
  C: 50, T: 50, CCP: 55, TTP: 55, CP: 60, TP: 60, CPP: 65, TPP: 65, P: 70, PPO: 75, PO: 80,
  POO: 85, O: 90, OI: 95, I: 100,
}

type Vec3 = [number, number, number]
const RAD = Math.PI / 180

/** Unit vector from the angle to the vertex and the azimuth from the nose towards the left ear.
 *  x points to the right ear, y to the nose, z up. */
function sphere(theta: number, azimuth: number): Vec3 {
  const s = Math.sin(theta * RAD)
  return [-s * Math.sin(azimuth * RAD), s * Math.cos(azimuth * RAD), Math.cos(theta * RAD)]
}

function slerp(a: Vec3, b: Vec3, t: number): Vec3 {
  const dot = Math.min(1, Math.max(-1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]))
  const omega = Math.acos(dot)
  if (omega < 1e-9) return a
  const wa = Math.sin((1 - t) * omega) / Math.sin(omega)
  const wb = Math.sin(t * omega) / Math.sin(omega)
  return [a[0] * wa + b[0] * wb, a[1] * wa + b[1] * wb, a[2] * wa + b[2] * wb]
}

function parse(name: string) {
  const match = /^([A-Z][A-Za-z]*?)(z|\d+)(h?)$/.exec(name)
  const pct = match ? ROW_PCT[match[1]] : undefined
  if (!match || pct === undefined) throw new Error(`Unknown electrode ${name}`)
  return { pct, number: match[2], half: match[3] === "h" }
}

/** Front-to-back row of an electrode, as % of the nasion-inion arc. */
export const rowOf = (name: string) => parse(name).pct

/** Position on a unit sphere: x to the right ear, y to the nose, z up. */
export function position3d(name: string): Vec3 {
  const { pct, number, half } = parse(name)
  const midTheta = Math.abs(pct - 50) * 1.8
  const mid = sphere(midTheta, pct < 50 ? 0 : 180)
  if (number === "z") return mid
  const n = Number(number)
  const left = n % 2 === 1
  const step = (left ? (n + 1) / 2 : n / 2) - (half ? 0.5 : 0)
  // Rows end on the ring at step 4 (F7, T7, P7...); the short rows at the poles at step 1.
  const polar = pct <= 10 || pct >= 90
  const rim = sphere(pct > 90 ? midTheta : 72, pct > 90 ? 162 : 1.8 * pct)
  const p = slerp(mid, rim, step / (polar ? 1 : 4))
  return left ? p : [-p[0], p[1], p[2]]
}

/** Flattened position for a top view, nose up: Cz at (0, 0), the Fpz-T7-Oz-T8 ring at radius 1. */
export function position2d(name: string) {
  const [x, y, z] = position3d(name)
  const r = Math.acos(Math.max(-1, Math.min(1, z))) / (72 * RAD)
  const flat = Math.hypot(x, y) || 1
  return { x: (r * x) / flat, y: (r * y) / flat }
}

/** Channels from front to back, each row from left to right. */
export function frontToBack(names: readonly string[]) {
  return [...names].sort(
    (a, b) => rowOf(a) - rowOf(b) || position2d(a).x - position2d(b).x
  )
}

// ----------------------------------------------------------------------------- randomness

function hash(text: string) {
  let h = 2166136261
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

type Random = () => number

/** Seeded uniform generator (mulberry32). */
function random(seed: string): Random {
  let a = hash(seed)
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function gauss(rand: Random) {
  const u = Math.max(rand(), 1e-12)
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rand())
}

const between = (rand: Random, lo: number, hi: number) => lo + (hi - lo) * rand()

// ----------------------------------------------------------------------------- signal tools

const FS = 1000 // Hz, as recorded
const N = 1024 // samples simulated; the window is cut from the middle, away from the edges
const T0 = -280 // ms at sample 0
const TIME = Float64Array.from({ length: N }, (_, i) => T0 + (i * 1000) / FS)

/** In-place radix-2 FFT. */
function fft(re: Float64Array, im: Float64Array, inverse = false) {
  const n = re.length
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1
    for (; j & bit; bit >>= 1) j ^= bit
    j ^= bit
    if (i < j) {
      ;[re[i], re[j]] = [re[j], re[i]]
      ;[im[i], im[j]] = [im[j], im[i]]
    }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const angle = ((inverse ? 2 : -2) * Math.PI) / len
    const wr = Math.cos(angle)
    const wi = Math.sin(angle)
    for (let i = 0; i < n; i += len) {
      let cr = 1
      let ci = 0
      for (let k = 0; k < len / 2; k++) {
        const a = i + k
        const b = a + len / 2
        const tr = re[b] * cr - im[b] * ci
        const ti = re[b] * ci + im[b] * cr
        re[b] = re[a] - tr
        im[b] = im[a] - ti
        re[a] += tr
        im[a] += ti
        const next = cr * wr - ci * wi
        ci = cr * wi + ci * wr
        cr = next
      }
    }
  }
  if (inverse) {
    for (let i = 0; i < n; i++) {
      re[i] /= n
      im[i] /= n
    }
  }
}

/** The dataset's 5-95 Hz band, with soft edges. */
function band(f: number) {
  if (f <= 4 || f >= 100) return 0
  if (f < 7) return 0.5 - 0.5 * Math.cos(((f - 4) / 3) * Math.PI)
  if (f > 90) return 0.5 + 0.5 * Math.cos(((f - 90) / 10) * Math.PI)
  return 1
}

const hz = (k: number) => (Math.min(k, N - k) * FS) / N

/** Random noise with the given amplitude spectrum, band-limited, scaled to unit RMS. */
function noise(rand: Random, spectrum: (f: number) => number) {
  const re = new Float64Array(N)
  const im = new Float64Array(N)
  for (let k = 1; k < N / 2; k++) {
    const a = spectrum(hz(k)) * band(hz(k))
    if (a === 0) continue
    const x = gauss(rand) * a
    const y = gauss(rand) * a
    re[k] = x
    im[k] = y
    re[N - k] = x
    im[N - k] = -y
  }
  fft(re, im, true)
  let sum = 0
  for (let i = 0; i < N; i++) sum += re[i] * re[i]
  const rms = Math.sqrt(sum / N) || 1
  for (let i = 0; i < N; i++) re[i] /= rms
  return re
}

/** A waveform passed through the dataset's 5-95 Hz filter. */
function filtered(wave: Float64Array) {
  const re = Float64Array.from(wave)
  const im = new Float64Array(N)
  fft(re, im)
  for (let k = 0; k < N; k++) {
    const h = band(hz(k))
    re[k] *= h
    im[k] *= h
  }
  fft(re, im, true)
  return re
}

const bump = (t: number, at: number, width: number) =>
  Math.exp(-((t - at) ** 2) / (2 * width * width))

const sigmoid = (x: number) => 1 / (1 + Math.exp(-x))

// ----------------------------------------------------------------------------- the head

type Point = { x: number; y: number }
/** A smooth patch of scalp potential: centre, spread and signed weight. */
type Lobe = Point & { spread: number; weight: number }
/** A generator inside the head: where it shows on the scalp, and its time course in µV. */
type Source = { lobes: Lobe[]; wave: Float64Array; scale: number }

const SITES = CHANNELS.map(position2d)
const REFERENCE = position2d("FCz") // ImageNet-EEG is referenced to FCz, which is not a row

function potential(lobes: Lobe[], p: Point) {
  let v = 0
  for (const l of lobes) {
    const d2 = (p.x - l.x) ** 2 + (p.y - l.y) ** 2
    v += l.weight * Math.exp(-d2 / (2 * l.spread * l.spread))
  }
  return v
}

/** A dipole-like source: a positive patch with a weaker negative one beside it. */
function dipole(rand: Random, at: Point, spread: number): Lobe[] {
  const angle = rand() * 2 * Math.PI
  const gap = between(rand, 0.5, 0.95)
  return [
    { ...at, spread, weight: 1 },
    {
      x: at.x + gap * Math.cos(angle),
      y: at.y + gap * Math.sin(angle),
      spread: spread * between(rand, 0.9, 1.3),
      weight: -between(rand, 0.35, 0.8),
    },
  ]
}

const pair = (x: number, y: number, spread: number, weight = 1): Lobe[] => [
  { x: -x, y, spread, weight },
  { x, y, spread, weight },
]

/** Traits that stay the same across one participant's recordings. */
function participantTraits(participant: number) {
  const rand = random(`participant-${participant}`)
  const background = Array.from({ length: 14 }, () => {
    const r = Math.sqrt(rand()) * 1.1
    const a = rand() * 2 * Math.PI
    return {
      lobes: dipole(rand, { x: r * Math.cos(a), y: r * Math.sin(a) }, between(rand, 0.28, 0.55)),
      slope: between(rand, 0.75, 1.15),
      scale: between(rand, 2.5, 5.5),
    }
  })
  const noisy = new Set([Math.floor(rand() * CHANNELS.length), Math.floor(rand() * CHANNELS.length)])
  return {
    background,
    alphaHz: between(rand, 9.2, 11.3),
    alpha: between(rand, 4, 9),
    beta: between(rand, 0.8, 1.8),
    latency: between(rand, -8, 12),
    evoked: between(rand, 0.75, 1.3),
    shift: { x: between(rand, -0.06, 0.06), y: between(rand, -0.06, 0.06) },
    channelNoise: between(rand, 0.6, 1.1),
    gains: CHANNELS.map(() => 1 + 0.08 * gauss(rand)),
    noisy,
    blinkRate: between(rand, 0.1, 0.3),
    muscleRate: between(rand, 0.1, 0.3),
  }
}

/** Visual evoked components: when they peak (ms), how wide, how large (µV) and where. */
const EVOKED: { at: number; width: number; uv: number; lobes: Lobe[] }[] = [
  { at: 105, width: 14, uv: 4.5, lobes: pair(0.3, -0.9, 0.3) }, // P1, occipital
  {
    at: 168, width: 19, uv: -6, // N1, occipito-temporal, positive at the front
    lobes: [...pair(0.62, -0.66, 0.32), { x: 0, y: 0.45, spread: 0.45, weight: -0.45 }],
  },
  { at: 235, width: 27, uv: 3.5, lobes: [{ x: 0, y: -0.28, spread: 0.45, weight: 1 }] }, // P2
  { at: 292, width: 24, uv: -2.4, lobes: [{ x: 0, y: 0.3, spread: 0.45, weight: 1 }] }, // N2
  { at: 385, width: 58, uv: 4, lobes: [{ x: 0, y: -0.48, spread: 0.5, weight: 1 }] }, // P3
]

export type Recording = {
  /** Channel names, in the dataset's row order. */
  channels: readonly string[]
  /** One trace per channel in `unit`, at 1 kHz from WINDOW_MS.start. */
  data: Float32Array[]
  unit: string
  /** Typical size of the signal, in `unit`: the median RMS over sensors, across all of the
   *  demo's recordings of this kind. The viewer sets its sensitivity from it. */
  typical: number
  /** True for a trial recorded in ImageNet-EEG, false for a simulated one. */
  recorded: boolean
}

/** Median RMS over sensors of the simulated recordings, measured over the demo's samples. */
const SIMULATED_TYPICAL_UV = 5.4

const cache = new Map<string, Recording>()

/**
 * A simulated recording for one demo sample: the participant's traits (alpha rhythm, head
 * size, noisy channels) plus, for this trial, fresh background activity, the response to the
 * photo (partly shared by everyone who saw that photo, partly by its category) and, sometimes,
 * a blink or muscle artefact. Deterministic: the same sample always gives the same traces.
 */
export function simulateRecording(sample: {
  id: string
  participant: number
  real: string
}): Recording {
  const hit = cache.get(sample.id)
  if (hit) return hit

  const person = participantTraits(sample.participant)
  const image = sample.real.replace(/\.\w+$/, "")
  const trial = random(`trial-${sample.id}`)
  const photo = random(`image-${image}`)
  const category = random(`category-${image.split("_")[0]}`)
  const sources: Source[] = []

  // Background activity: broadband, roughly 1/f, from all over the head.
  for (const b of person.background) {
    sources.push({ lobes: b.lobes, wave: noise(trial, (f) => f ** -b.slope), scale: b.scale })
  }

  // Alpha over the back of the head, weaker once the photo is being processed.
  const alphaSpectrum = (f: number) => Math.exp(-((f - person.alphaHz) ** 2) / (2 * 0.8 ** 2))
  for (const side of [-1, 1]) {
    const wave = noise(trial, alphaSpectrum)
    for (let i = 0; i < N; i++) wave[i] *= 1 - 0.4 * sigmoid((TIME[i] - 230) / 40)
    sources.push({
      lobes: [{ x: side * 0.32, y: -0.8, spread: 0.38, weight: 1 }],
      wave,
      scale: person.alpha * between(trial, 0.6, 1.2),
    })
  }

  // Mu and beta over the motor strips, theta at the front.
  const mu = (f: number) => Math.exp(-((f - person.alphaHz - 1.2) ** 2) / (2 * 0.7 ** 2))
  for (const side of [-1, 1]) {
    sources.push({ lobes: [{ x: side * 0.45, y: 0, spread: 0.3, weight: 1 }], wave: noise(trial, mu), scale: 2 })
  }
  sources.push({
    lobes: pair(0.4, 0.05, 0.4),
    wave: noise(trial, (f) => Math.exp(-((f - 21) ** 2) / (2 * 3.5 ** 2))),
    scale: person.beta,
  })
  sources.push({
    lobes: [{ x: 0, y: 0.6, spread: 0.4, weight: 1 }],
    wave: noise(trial, (f) => Math.exp(-((f - 6) ** 2) / (2 * 0.9 ** 2))),
    scale: 1.5,
  })

  // The response to the photo. Latency and size vary a little from trial to trial.
  const shiftLobes = (lobes: Lobe[]) =>
    lobes.map((l) => ({ ...l, x: l.x + person.shift.x, y: l.y + person.shift.y }))
  for (const c of EVOKED) {
    const at = c.at + person.latency + 6 * gauss(trial)
    const size = c.uv * person.evoked * (1 + 0.25 * gauss(trial))
    const wave = filtered(TIME.map((t) => bump(t, at, c.width)))
    sources.push({ lobes: shiftLobes(c.lobes), wave, scale: size })
  }
  // What is specific to this photo, and to its category: the signal the model learns from.
  for (const [rand, count, uv] of [[photo, 3, 2.2], [category, 2, 1.8]] as const) {
    for (let k = 0; k < count; k++) {
      const at = between(rand, 120, 420)
      const width = between(rand, 14, 40)
      const where = { x: between(rand, -0.8, 0.8), y: between(rand, -1, 0) }
      const sign = rand() < 0.5 ? -1 : 1
      sources.push({
        lobes: shiftLobes([{ ...where, spread: 0.35, weight: 1 }]),
        wave: filtered(TIME.map((t) => bump(t, at + person.latency, width))),
        scale: sign * uv * between(rand, 0.6, 1.2),
      })
    }
  }

  // Artefacts, now and then: a blink at the front, a jaw clench at one temple.
  if (trial() < person.blinkRate) {
    const at = between(trial, -120, 380)
    sources.push({
      lobes: [{ x: 0, y: 1.15, spread: 0.45, weight: 1 }],
      wave: filtered(TIME.map((t) => bump(t, at, between(trial, 45, 70)))),
      scale: between(trial, 70, 140),
    })
  }
  if (trial() < person.muscleRate) {
    // Many motor units fire at once: the burst swells and fades together, but its fast
    // wiggles differ from one electrode to the next, so each unit is its own small source.
    const at = between(trial, 40, 440)
    const width = between(trial, 40, 90)
    const side = trial() < 0.5 ? -1 : 1
    const size = between(trial, 8, 16)
    for (let unit = 0; unit < 8; unit++) {
      const wave = noise(trial, (f) => (f > 25 ? 1 : 0))
      for (let i = 0; i < N; i++) wave[i] *= bump(TIME[i], at, width)
      sources.push({
        lobes: [
          { x: side * between(trial, 0.85, 1.1), y: between(trial, -0.35, 0.5), spread: 0.12, weight: 1 },
        ],
        wave,
        scale: size * between(trial, 0.5, 1),
      })
    }
  }

  // Mix onto the cap, subtract the reference, add each electrode's own noise, cut the window.
  const first = Math.round(((WINDOW_MS.start - T0) * FS) / 1000)
  const length = Math.round(((WINDOW_MS.end - WINDOW_MS.start) * FS) / 1000)
  const weights = sources.map((s) => {
    const ref = potential(s.lobes, REFERENCE)
    return SITES.map((p) => (potential(s.lobes, p) - ref) * s.scale)
  })
  const data = CHANNELS.map((_, ch) => {
    const out = new Float32Array(length)
    const own = noise(trial, () => 1)
    const level = person.channelNoise * (person.noisy.has(ch) ? 3 : 1)
    for (let i = 0; i < length; i++) {
      const k = first + i
      let v = own[k] * level
      for (let s = 0; s < sources.length; s++) v += weights[s][ch] * sources[s].wave[k]
      out[i] = v * person.gains[ch]
    }
    return out
  })

  const recording = {
    channels: CHANNELS,
    data,
    unit: "µV",
    typical: SIMULATED_TYPICAL_UV,
    recorded: false,
  }
  cache.set(sample.id, recording)
  return recording
}
