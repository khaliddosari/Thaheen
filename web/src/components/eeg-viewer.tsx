import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type PointerEvent as ReactPointerEvent,
} from "react"
import { cn } from "cn"
import { Info } from "lucide-react"

import {
  CHANNELS,
  CHANNELS_20,
  frontToBack,
  rowOf,
  WINDOW_MS,
  type Recording,
} from "@/lib/eeg"
import { hasRecordings, loadRecording } from "@/lib/recordings"
import type { Sample } from "@/lib/samples"

type Mode = "128" | "20"

const ORDER: Record<Mode, string[]> = {
  "128": frontToBack(CHANNELS),
  "20": frontToBack(CHANNELS_20),
}
const IN_20 = new Set(CHANNELS_20)
const ROW_OF_CHANNEL = new Map(CHANNELS.map((name, i) => [name, i]))

/** Display sensitivity, in typical amplitudes between neighbouring baselines (7 and 30 µV for
 *  the simulation). Dense lanes overlap, as on a cap of 128. */
const LANE: Record<Mode, number> = { "128": 1.3, "20": 5.5 }
/** The scale bar spans about this many typical amplitudes (50 µV for the simulation). */
const BAR = 9
const TICKS = [100, 200, 300, 400]
const SPAN_MS = WINDOW_MS.end - WINDOW_MS.start
const SWEEP_MS = 1100

/** Lanes grouped by region, for the labels beside the 128-channel view. */
const REGIONS = (() => {
  const bands = [
    { label: "Frontal", until: 35 },
    { label: "Central", until: 60 },
    { label: "Parietal", until: 75 },
    { label: "Occipital", until: 100 },
  ]
  return bands.map((band, b) => {
    const from = b ? bands[b - 1].until : -1
    const lanes = ORDER["128"].flatMap((name, i) => {
      const row = rowOf(name)
      return row > from && row <= band.until ? [i] : []
    })
    return { label: band.label, start: lanes[0], end: lanes[lanes.length - 1] + 1 }
  })
})()

const MODES: { id: Mode; label: string }[] = [
  { id: "128", label: "128 sensors" },
  { id: "20", label: "20 sensors" },
]

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)"

function subscribeToMotion(onChange: () => void) {
  const query = window.matchMedia(REDUCED_MOTION)
  query.addEventListener("change", onChange)
  return () => query.removeEventListener("change", onChange)
}

/** Whether the visitor asked for less motion: then a recording appears without the sweep. */
function usePrefersReducedMotion() {
  return useSyncExternalStore(
    subscribeToMotion,
    () => window.matchMedia(REDUCED_MOTION).matches,
    () => false
  )
}

/** `x` rounded to 1, 2 or 5 times a power of ten, for the scale bar. */
function roundScale(x: number) {
  const power = 10 ** Math.floor(Math.log10(x))
  const m = x / power
  return Number(((m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * power).toPrecision(1))
}

/** The sample's EEG once it has loaded, recorded or simulated; null until then. */
function useRecording(sample: Sample | null) {
  const [loaded, setLoaded] = useState<{ sample: Sample; recording: Recording } | null>(null)
  useEffect(() => {
    if (!sample) return
    let current = true
    loadRecording(sample).then((recording) => {
      if (current) setLoaded({ sample, recording })
    })
    return () => {
      current = false
    }
  }, [sample])
  return sample && loaded?.sample === sample ? loaded.recording : null
}

/** Whether the site has recorded trials, for the note shown before a sample is picked. */
function useHasRecordings() {
  const [has, setHas] = useState(false)
  useEffect(() => {
    let current = true
    hasRecordings().then((yes) => {
      if (current) setHas(yes)
    })
    return () => {
      current = false
    }
  }, [])
  return has
}

function cssColour(el: Element, name: string) {
  return getComputedStyle(el).getPropertyValue(name).trim() || "#0d2b61"
}

function paint(
  canvas: HTMLCanvasElement,
  recording: Recording | null,
  mode: Mode,
  progress: number
) {
  const ctx = canvas.getContext("2d")
  if (!ctx) return
  const dpr = window.devicePixelRatio || 1
  const w = canvas.clientWidth
  const h = canvas.clientHeight
  if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
    canvas.width = Math.round(w * dpr)
    canvas.height = Math.round(h * dpr)
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  ctx.clearRect(0, 0, w, h)

  const navy = cssColour(canvas, "--poster-navy")
  const blue = cssColour(canvas, "--poster-blue")
  const sky = cssColour(canvas, "--poster-sky")
  const order = ORDER[mode]
  const lanes = order.length
  const laneH = h / lanes

  // Lane stripes for the labelled view, a faint line every 100 ms.
  if (mode === "20") {
    ctx.fillStyle = "rgba(13, 43, 97, 0.035)"
    for (let i = 1; i < lanes; i += 2) ctx.fillRect(0, i * laneH, w, laneH)
  }
  ctx.strokeStyle = "rgba(13, 43, 97, 0.12)"
  ctx.lineWidth = 1
  ctx.setLineDash([2, 3])
  for (const t of TICKS) {
    const x = Math.round(((t - WINDOW_MS.start) / SPAN_MS) * w) + 0.5
    ctx.beginPath()
    ctx.moveTo(x, 0)
    ctx.lineTo(x, h)
    ctx.stroke()
  }
  ctx.setLineDash([])

  if (!recording) {
    // No recording yet: flat baselines, like an amplifier waiting for a signal.
    ctx.strokeStyle = "rgba(13, 43, 97, 0.18)"
    for (let i = 0; i < lanes; i += mode === "128" ? 4 : 1) {
      const y = Math.round((i + 0.5) * laneH) + 0.5
      ctx.beginPath()
      ctx.moveTo(0, y)
      ctx.lineTo(w, y)
      ctx.stroke()
    }
    return
  }

  const samples = recording.data[0].length
  const last = Math.max(1, Math.round(progress * (samples - 1)))
  const step = w / (samples - 1)
  const gain = laneH / (LANE[mode] * recording.typical)
  ctx.lineJoin = "round"
  ctx.lineCap = "round"
  // In the 128 view the 20 sensors of the smaller model are drawn last, in blue.
  const drawOrder = order
    .map((name, lane) => ({ name, lane }))
    .sort((a, b) => Number(IN_20.has(a.name)) - Number(IN_20.has(b.name)))
  for (const { name, lane } of mode === "128" ? drawOrder : order.map((n, l) => ({ name: n, lane: l }))) {
    const trace = recording.data[ROW_OF_CHANNEL.get(name)!]
    const y0 = (lane + 0.5) * laneH
    const highlight = mode === "128" && IN_20.has(name)
    ctx.strokeStyle = highlight ? blue : navy
    ctx.globalAlpha = mode === "20" ? 1 : highlight ? 0.95 : 0.62
    ctx.lineWidth = mode === "20" ? 1.2 : 0.75
    ctx.beginPath()
    for (let k = 0; k <= last; k++) {
      const y = y0 - trace[k] * gain
      if (k) ctx.lineTo(k * step, y)
      else ctx.moveTo(0, y)
    }
    ctx.stroke()
  }
  ctx.globalAlpha = 1

  if (progress < 1) {
    const x = last * step
    const glow = ctx.createLinearGradient(x - 28, 0, x, 0)
    glow.addColorStop(0, "rgba(77, 170, 222, 0)")
    glow.addColorStop(1, "rgba(77, 170, 222, 0.22)")
    ctx.fillStyle = glow
    ctx.fillRect(x - 28, 0, 28, h)
    ctx.strokeStyle = sky
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(x, 0)
    ctx.lineTo(x, h)
    ctx.stroke()
  }
}

/**
 * A multichannel EEG display for one demo sample: every sensor's trace over the 20-460 ms
 * the model reads, sorted from the front of the head to the back. Traces sweep in when a
 * recording arrives; hovering reads out a sensor's value.
 */
export function EegViewer({
  sample,
  className,
}: {
  sample: Sample | null
  className?: string
}) {
  const [mode, setMode] = useState<Mode>("128")
  const [cursor, setCursor] = useState<{ x: number; lane: number } | null>(null)
  // The last recording whose sweep has finished: the readout waits for it.
  const [swept, setSwept] = useState<Recording | null>(null)
  const reduceMotion = usePrefersReducedMotion()
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const sweep = useRef<{ recording: Recording | null; start: number; progress: number }>({
    recording: null,
    start: 0,
    progress: 1,
  })
  const recording = useRecording(sample)
  const siteHasRecordings = useHasRecordings()
  const recorded = recording ? recording.recorded : siteHasRecordings

  // Draw, and sweep a new recording in from the left. Switching views mid-sweep carries on
  // where the sweep was; resizing redraws at once.
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const state = sweep.current
    if (state.recording !== recording) {
      state.recording = recording
      state.start = performance.now()
      state.progress = recording && !reduceMotion ? 0 : 1
    }
    const draw = () => paint(canvas, recording, mode, state.progress)
    let frame = 0
    const tick = (now: number) => {
      state.progress = Math.min(1, (now - state.start) / SWEEP_MS)
      draw()
      if (state.progress < 1) frame = requestAnimationFrame(tick)
      else setSwept(recording)
    }
    if (state.progress < 1) frame = requestAnimationFrame(tick)
    else draw()
    const observer = new ResizeObserver(draw)
    observer.observe(canvas)
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
    }
  }, [recording, mode, reduceMotion])

  const settled = reduceMotion || swept === recording
  const order = ORDER[mode]
  const readout =
    cursor && recording && settled
      ? (() => {
          const name = order[cursor.lane]
          const data = recording.data[ROW_OF_CHANNEL.get(name)!]
          const k = Math.round(cursor.x * (data.length - 1))
          const ms = WINDOW_MS.start + (k * SPAN_MS) / (data.length - 1)
          const digits = recording.typical < 2 ? 2 : 1
          return { name, ms: Math.round(ms), value: `${data[k].toFixed(digits)} ${recording.unit}` }
        })()
      : null

  function track(event: ReactPointerEvent<HTMLDivElement>) {
    const box = event.currentTarget.getBoundingClientRect()
    const x = Math.min(1, Math.max(0, (event.clientX - box.left) / box.width))
    const lane = Math.min(
      order.length - 1,
      Math.max(0, Math.floor(((event.clientY - box.top) / box.height) * order.length))
    )
    setCursor({ x, lane })
  }

  const scale = recording && {
    label: `${roundScale(BAR * recording.typical)} ${recording.unit}`,
    height: `${(roundScale(BAR * recording.typical) / (LANE[mode] * recording.typical) / order.length) * 100}%`,
  }
  const view =
    mode === "128" ? "all 128 sensors" : "the 20 sensors at the back of the head"

  return (
    <figure
      className={cn(
        "flex min-w-0 flex-col gap-2 rounded-xl bg-white/70 p-3 ring-1 ring-(--glass-edge) sm:p-4",
        className
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <figcaption className="text-sm font-bold text-primary">
          {sample ? (
            <>
              Participant {sample.participant}
              <span className="font-normal text-muted-foreground"> · test recording</span>
            </>
          ) : (
            <span className="font-normal text-muted-foreground">Waiting for a recording</span>
          )}
        </figcaption>
        <div
          role="group"
          aria-label="Sensors shown"
          className="flex rounded-full bg-poster-mist/70 p-0.5 text-xs font-bold"
        >
          {MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              aria-pressed={mode === m.id}
              onClick={() => setMode(m.id)}
              className="rounded-full px-2.5 py-1 text-muted-foreground transition-colors aria-pressed:bg-white aria-pressed:text-primary aria-pressed:shadow-sm"
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-[3.25rem_minmax(0,1fr)_1.75rem] grid-rows-[auto_auto] gap-x-1.5">
        {/* Sensor names, or regions of the head when all 128 are shown. */}
        <div aria-hidden="true" className="relative h-56 sm:h-64 xl:h-72">
          {mode === "20"
            ? order.map((name, lane) => (
                <span
                  key={name}
                  className={cn(
                    "absolute end-1 -translate-y-1/2 font-mono text-[10px] leading-none text-muted-foreground sm:text-[11px]",
                    readout?.name === name && "font-bold text-primary"
                  )}
                  style={{ top: `${((lane + 0.5) / order.length) * 100}%` }}
                >
                  {name}
                </span>
              ))
            : REGIONS.map((region) => (
                <span
                  key={region.label}
                  className="absolute inset-x-0 flex items-center justify-end gap-1 border-e-2 border-poster-mist pe-1.5"
                  style={{
                    top: `calc(${(region.start / order.length) * 100}% + 2px)`,
                    height: `calc(${((region.end - region.start) / order.length) * 100}% - 4px)`,
                  }}
                >
                  <span className="text-[10px] leading-none font-medium text-muted-foreground sm:text-[11px]">
                    {region.label}
                  </span>
                </span>
              ))}
        </div>

        <div
          className="relative h-56 touch-pan-y overflow-hidden rounded-md bg-white ring-1 ring-poster-mist sm:h-64 xl:h-72"
          onPointerMove={track}
          onPointerDown={track}
          onPointerLeave={() => setCursor(null)}
        >
          <canvas
            ref={canvasRef}
            role="img"
            aria-label={
              sample
                ? `${recorded ? "EEG recorded from" : "Simulated EEG for"} participant ${sample.participant}: ${view}, ${WINDOW_MS.start} to ${WINDOW_MS.end} ms after the photo appears`
                : "EEG display, waiting for a recording"
            }
            className="block size-full"
          />
          {readout && (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 w-px bg-poster-sky"
              style={{ left: `${cursor!.x * 100}%` }}
            />
          )}
        </div>

        {/* Amplitude scale, beside the traces, once there is a recording to measure. */}
        <div aria-hidden="true" className="relative">
          {scale && (
            <>
              <span
                className="absolute bottom-1 start-1 w-1 rounded-full bg-primary"
                style={{ height: scale.height }}
              />
              <span className="absolute start-3 bottom-1 font-mono text-[10px] leading-none whitespace-nowrap text-muted-foreground [writing-mode:vertical-rl] rotate-180">
                {scale.label}
              </span>
            </>
          )}
        </div>

        {/* Time axis. */}
        <div aria-hidden="true" className="relative col-start-2 h-5">
          {TICKS.map((t) => (
            <span
              key={t}
              className="absolute top-1 -translate-x-1/2 font-mono text-[10px] text-muted-foreground sm:text-[11px]"
              style={{ left: `${((t - WINDOW_MS.start) / SPAN_MS) * 100}%` }}
            >
              {t}
            </span>
          ))}
        </div>
      </div>

      <div className="flex min-h-5 flex-wrap items-center justify-between gap-x-4 gap-y-1 ps-14 text-xs text-muted-foreground">
        <span>ms after the photo appears</span>
        {readout ? (
          <span className="font-mono text-primary">
            {readout.name} · {readout.ms} ms · {readout.value}
          </span>
        ) : (
          mode === "128" && (
            <span className="flex items-center gap-1.5">
              <span aria-hidden="true" className="h-0.5 w-3 rounded-full bg-poster-blue" />
              the 20 sensors of our 20-sensor model
            </span>
          )
        )}
      </div>
      <p className="flex items-start gap-1.5 border-t border-poster-mist pt-2 text-xs text-muted-foreground">
        <Info aria-hidden="true" className="mt-px size-3.5 shrink-0" />
        <span>
          {!recorded ? (
            <>
              Simulated trace for illustration, laid out like ImageNet-EEG&rsquo;s 128-sensor cap.
              The image was generated from the real recording.
            </>
          ) : sample ? (
            <>
              Recorded EEG from ImageNet-EEG: participant {sample.participant}&rsquo;s trial for
              this photo, the one the image was generated from. Mains hum removed
              {recording?.unit === "SD" && "; values in standard deviations (SD), as published"}.
            </>
          ) : (
            <>
              Each sample shows the participant&rsquo;s recorded trial from ImageNet-EEG, the one
              its image was generated from.
            </>
          )}
        </span>
      </p>
    </figure>
  )
}
