// The demo's EEG: the trial recorded in ImageNet-EEG where the site has it, otherwise the
// simulation in eeg.ts. Recorded trials live in public/eeg/ (index.json and one int16 file
// per sample), written by export_demo_eeg.py at the repository's root, run in Colab.

import { CHANNELS, simulateRecording, WINDOW_MS, type Recording } from "@/lib/eeg"
import type { Sample } from "@/lib/samples"

/** public/eeg/index.json: the parts the site reads. */
type Index = {
  unit: string
  /** Samples per second, and samples per recording, from `start_ms`. */
  rate: number
  samples: number
  start_ms: number
  /** Sensor names in the files' row order. */
  channels: string[]
  /** Median RMS over sensors, across the exported trials, in `unit`. */
  typical: number
  recordings: Record<string, { file: string; scale: number } | undefined>
}

const BASE = `${import.meta.env.BASE_URL}eeg/`

/** An index the viewer can draw from: every sensor it shows, over the window it shows. */
function usable(value: unknown): value is Index {
  if (typeof value !== "object" || value === null) return false
  const index = value as Partial<Index>
  return (
    typeof index.unit === "string" &&
    typeof index.rate === "number" &&
    index.rate > 0 &&
    typeof index.samples === "number" &&
    Number.isInteger(index.samples) &&
    index.samples > 1 &&
    index.start_ms === WINDOW_MS.start &&
    Math.abs(index.start_ms + (index.samples * 1000) / index.rate - WINDOW_MS.end) < 1e-6 &&
    Array.isArray(index.channels) &&
    CHANNELS.every((name) => index.channels?.includes(name)) &&
    typeof index.typical === "number" &&
    index.typical > 0 &&
    typeof index.recordings === "object" &&
    index.recordings !== null
  )
}

let index: Promise<Index | null> | undefined

/** The export's index, fetched once; null when the site has none. */
function loadIndex() {
  index ??= fetch(`${BASE}index.json`)
    .then((response) => (response.ok ? response.json() : null))
    .then((json: unknown) => (usable(json) ? json : null))
    .catch(() => null)
  return index
}

/** Whether the site has any recorded trials to show. */
export async function hasRecordings() {
  const found = await loadIndex()
  return found !== null && Object.keys(found.recordings).length > 0
}

async function loadRecorded(sample: Sample): Promise<Recording | null> {
  const found = await loadIndex()
  const entry = found?.recordings[sample.id]
  if (
    !found ||
    typeof entry?.file !== "string" ||
    !/^[\w.-]+\.bin$/.test(entry.file) ||
    !(entry.scale > 0)
  ) {
    return null
  }
  const response = await fetch(BASE + entry.file)
  if (!response.ok) return null
  const buffer = await response.arrayBuffer()
  const { channels, samples } = found
  // A missing file can come back as the page itself (the dev server does that): check the size.
  if (buffer.byteLength !== channels.length * samples * 2) return null
  const view = new DataView(buffer)
  const data = CHANNELS.map((name) => {
    const start = channels.indexOf(name) * samples * 2
    const trace = new Float32Array(samples)
    for (let i = 0; i < samples; i++) trace[i] = view.getInt16(start + i * 2, true) * entry.scale
    return trace
  })
  return { channels: CHANNELS, data, unit: found.unit, typical: found.typical, recorded: true }
}

const loaded = new Map<string, Promise<Recording>>()

/** A sample's EEG: its recorded trial where the site has it, otherwise a simulated one. */
export function loadRecording(sample: Sample) {
  let recording = loaded.get(sample.id)
  if (!recording) {
    recording = loadRecorded(sample)
      .catch(() => null)
      .then((found) => found ?? simulateRecording(sample))
    loaded.set(sample.id, recording)
  }
  return recording
}
