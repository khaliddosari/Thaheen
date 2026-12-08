import type { ReactNode } from "react"
import { cn } from "cn"
import { ArrowDown, ArrowRight } from "lucide-react"

import { PosterCard } from "@/components/poster-card"
import { Card } from "@/components/ui/card"
import { PIPELINE, REPORT_URL, SITE_URL } from "@/content"
import { SAMPLES, sampleUrl } from "@/lib/samples"

const NAVY = "var(--poster-navy)"
const BLUE = "var(--poster-blue)"
const SKY = "var(--poster-sky)"

/** Electrode dots on a cap, in rows that follow the dome. */
function capDots(rows: { y: number; x0: number; x1: number; n: number; lift: number }[]) {
  return rows.flatMap((row) =>
    Array.from({ length: row.n }, (_, i) => {
      const t = row.n === 1 ? 0.5 : i / (row.n - 1)
      return { x: row.x0 + (row.x1 - row.x0) * t, y: row.y - Math.sin(t * Math.PI) * row.lift }
    })
  )
}

function Electrodes({ dots }: { dots: { x: number; y: number }[] }) {
  return dots.map((d, i) => (
    <circle key={i} cx={d.x} cy={d.y} r="4.6" fill="#7cc3f0" stroke="#d6ecfc" strokeWidth="1.4" />
  ))
}

const HEADSET_DOTS = capDots([
  { y: 34, x0: 66, x1: 112, n: 4, lift: 6 },
  { y: 50, x0: 46, x1: 132, n: 6, lift: 10 },
  { y: 67, x0: 34, x1: 140, n: 7, lift: 9 },
  { y: 81, x0: 30, x1: 126, n: 5, lift: 3 },
])

function HeadsetIcon() {
  return (
    <svg viewBox="0 0 160 150" className="h-full w-auto max-w-full">
      <path d="M44 99 C28 108 30 120 34 126" fill="none" stroke={NAVY} strokeWidth="3.2" strokeLinecap="round" />
      <rect x="10" y="121" width="50" height="24" rx="5" fill={NAVY} />
      <path d="M18 129h20M18 136h13" stroke={SKY} strokeWidth="2.6" strokeLinecap="round" />
      <circle cx="51" cy="133" r="2.8" fill="#d6ecfc" />
      {/* The cap: a dome, tilted a little, with a blue rim. */}
      <path d="M22 98 C14 52 44 16 88 15 C128 15 152 46 152 78 C118 92 64 100 22 98 Z" fill={NAVY} />
      <path d="M22 98 C64 100 118 92 152 78" fill="none" stroke={BLUE} strokeWidth="3.4" strokeLinecap="round" />
      <Electrodes dots={HEADSET_DOTS} />
    </svg>
  )
}

const PERSON_DOTS = capDots([
  { y: 27, x0: 72, x1: 110, n: 3, lift: 4 },
  { y: 42, x0: 50, x1: 126, n: 5, lift: 8 },
  { y: 57, x0: 38, x1: 132, n: 6, lift: 8 },
  { y: 71, x0: 34, x1: 106, n: 4, lift: 2 },
])

function PersonIcon() {
  return (
    <svg viewBox="0 0 160 150" className="h-full w-auto max-w-full">
      <path d="M22 150 C26 128 48 118 82 117 C116 118 138 128 142 150 Z" fill={BLUE} />
      {/* Head in profile, facing right. */}
      <path
        d="M36 74 C32 40 56 16 88 15 C118 15 136 36 136 58 L144 76 L136 80 L136 92 C136 99 130 104 122 104 L108 104 L108 124 L64 124 L64 102 C48 96 38 87 36 74 Z"
        fill="#c9d4e6"
      />
      <path d="M38 76 C26 92 24 120 26 150" fill="none" stroke={NAVY} strokeWidth="3.2" strokeLinecap="round" />
      <path d="M32 78 C26 40 54 10 90 11 C122 12 140 34 141 60 C108 74 70 80 32 78 Z" fill={NAVY} />
      <Electrodes dots={PERSON_DOTS} />
    </svg>
  )
}

/** Five overlapping traces, light on navy. */
const SIGNAL_WAVES = (() => {
  let seed = 3
  const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646
  const colours = ["#ffffff", SKY, "#ffffff", "#8fd3f7", "#ffffff"]
  return colours.map((colour, row) => {
    const phase = rand() * 6
    let d = ""
    for (let x = 18; x <= 142; x += 2.5) {
      const y =
        38 + row * 15 +
        Math.sin(x * 0.13 + phase) * 6 +
        Math.sin(x * 0.37 + phase * 2) * 3 +
        (rand() - 0.5) * 3.4
      d += `${x === 18 ? "M" : "L"}${x} ${y.toFixed(1)}`
    }
    return { d, colour }
  })
})()

function SignalIcon() {
  return (
    <svg viewBox="0 0 160 150" className="h-full w-auto max-w-full">
      <rect x="4" y="22" width="152" height="106" rx="12" fill={NAVY} />
      {SIGNAL_WAVES.map((w, i) => (
        <path key={i} d={w.d} fill="none" stroke={w.colour} strokeWidth="2" strokeLinejoin="round" />
      ))}
    </svg>
  )
}

function Sparkle({ x, y, r }: { x: number; y: number; r: number }) {
  const k = r * 0.28
  return (
    <path
      d={`M${x} ${y - r}Q${x + k} ${y - k} ${x + r} ${y}Q${x + k} ${y + k} ${x} ${y + r}Q${x - k} ${y + k} ${x - r} ${y}Q${x - k} ${y - k} ${x} ${y - r}Z`}
      fill="#ffffff"
    />
  )
}

export function ModelIcon() {
  const left = [44, 64, 84, 104].map((y) => ({ x: 52, y }))
  const middle = [34, 54, 74, 94, 114].map((y) => ({ x: 80, y }))
  const right = [44, 64, 84, 104].map((y) => ({ x: 108, y }))
  return (
    <svg viewBox="0 0 160 150" className="h-full w-auto max-w-full">
      <rect x="14" y="8" width="132" height="132" rx="20" fill={BLUE} />
      <g stroke="#cfe3fb" strokeWidth="1.1" opacity="0.55">
        {middle.flatMap((m) =>
          [...left, ...right].map((o, i) => (
            <line key={`${m.y}-${i}`} x1={m.x} y1={m.y} x2={o.x} y2={o.y} />
          ))
        )}
      </g>
      {left.map((p) => <circle key={`l${p.y}`} cx={p.x} cy={p.y} r="6.5" fill="#a9dbfa" />)}
      {middle.map((p) => <circle key={`m${p.y}`} cx={p.x} cy={p.y} r="6.5" fill="#ffffff" />)}
      {right.map((p) => <circle key={`r${p.y}`} cx={p.x} cy={p.y} r="6.5" fill="#43c0f0" />)}
      <Sparkle x={124} y={33} r={8} />
      <Sparkle x={134} y={49} r={4} />
    </svg>
  )
}

const EXAMPLE = SAMPLES.find((s) => s.id === PIPELINE.sample) ?? SAMPLES[0]

function GeneratedImage() {
  return (
    <img
      src={sampleUrl(EXAMPLE.generated)}
      alt={`Image our model generated from the EEG of a person viewing a ${EXAMPLE.label.toLowerCase()}`}
      width={512}
      height={512}
      className="aspect-square h-full w-auto max-w-full rounded-xl object-cover ring-3 ring-poster-blue"
    />
  )
}

/** The INPUT and OUTPUT tags above the signal and the image. */
export function StageTag({ tone, children }: { tone: "input" | "output"; children: ReactNode }) {
  return (
    <span
      className={cn(
        "inline-flex h-6 items-center rounded-full px-3 text-xs font-bold tracking-[0.18em] text-white uppercase sm:h-7 sm:px-3.5",
        tone === "input" ? "bg-poster-navy" : "bg-poster-blue"
      )}
    >
      {children}
    </span>
  )
}

const STEPS: { visual: ReactNode; tag?: "input" | "output"; caption?: string }[] = [
  { visual: <HeadsetIcon /> },
  { visual: <PersonIcon /> },
  { visual: <SignalIcon />, tag: "input" },
  { visual: <ModelIcon /> },
  { visual: <GeneratedImage />, tag: "output", caption: PIPELINE.caption },
]

export function PipelineCard({ className }: { className?: string }) {
  const steps = STEPS.map((step, i) => ({ ...step, label: PIPELINE.steps[i] }))
  return (
    <PosterCard title="From Brain Signal to Image" className={className}>
      {/* Wide screens: one row, as on the poster. */}
      <ol className="hidden grid-cols-5 gap-7 pt-1 sm:grid lg:gap-10">
        {steps.map((step, i) => (
          <li key={step.label} className="flex min-w-0 flex-col items-center gap-3 text-center">
            <div className="flex h-7 items-end">
              {step.tag && <StageTag tone={step.tag}>{step.tag}</StageTag>}
            </div>
            <div className="relative flex h-28 w-full items-center justify-center md:h-32 xl:h-40">
              {step.visual}
              {i > 0 && (
                <ArrowRight
                  aria-hidden="true"
                  className="absolute top-1/2 -left-6 size-5 -translate-y-1/2 text-poster-blue lg:-left-8"
                />
              )}
            </div>
            <div className="flex flex-col">
              <span className="text-base font-bold text-primary lg:text-lg">{step.label}</span>
              {step.caption && (
                <span className="text-sm text-muted-foreground lg:text-base">{step.caption}</span>
              )}
            </div>
          </li>
        ))}
      </ol>
      {/* Phones: top to bottom. */}
      <ol className="flex flex-col sm:hidden">
        {steps.map((step, i) => (
          <li key={step.label} className="flex flex-col">
            <div className="flex items-center gap-4">
              <div className="flex h-20 w-24 shrink-0 items-center justify-center">{step.visual}</div>
              <div className="flex min-w-0 flex-col items-start gap-1">
                {step.tag && <StageTag tone={step.tag}>{step.tag}</StageTag>}
                <span className="text-base font-bold text-primary">{step.label}</span>
                {step.caption && <span className="text-sm text-muted-foreground">{step.caption}</span>}
              </div>
            </div>
            {i < steps.length - 1 && (
              <ArrowDown aria-hidden="true" className="my-1 ms-10 size-4 text-poster-blue" />
            )}
          </li>
        ))}
      </ol>
    </PosterCard>
  )
}

// The poster's QR code, module for module (29 x 29). It opens https://thaheen.khalid-ai.dev.
const QR_ROWS = [
  "11111110000100101010001111111",
  "10000010000010100011101000001",
  "10111010111001100110101011101",
  "10111010000001010010001011101",
  "10111010101010111010001011101",
  "10000010100011010001101000001",
  "11111110101010101010101111111",
  "00000000000001111110000000000",
  "01001010110010100100110110100",
  "11111101110100110100001011011",
  "11110110011101001100010100001",
  "00001100011111110101110001011",
  "10010110100010011100100101001",
  "10111100111111000010001010101",
  "10110111010010100010000010001",
  "10100001000100101100101101000",
  "11110011000101101011110000001",
  "11111101101011000010101111101",
  "00000111001000010110100001001",
  "00000000001011111110000111001",
  "11010010111000100100111111011",
  "00000000101111110010100010101",
  "11111110011010111101101010001",
  "10000010011001100101100011010",
  "10111010110110010011111110011",
  "10111010010011001010000100010",
  "10111010011010001111110000011",
  "10000010101110000110111101011",
  "11111110010011010100110011010",
]
const QR_PATH = QR_ROWS.flatMap((row, y) =>
  [...row].map((bit, x) => (bit === "1" ? `M${x} ${y}h1v1h-1z` : ""))
).join("")

function QrCode({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 29 29"
      role="img"
      aria-label={`QR code for ${SITE_URL}`}
      shapeRendering="crispEdges"
      className={className}
    >
      <path d={QR_PATH} fill={NAVY} />
    </svg>
  )
}

const tileLabel =
  "text-xs font-bold tracking-[0.14em] whitespace-nowrap text-primary uppercase sm:text-sm"
const tile =
  "flex aspect-square w-full max-w-40 items-center justify-center rounded-2xl bg-white p-3 ring-4 ring-poster-mist"

/** LIVE DEMO and FULL REPORT, as on the poster. */
export function LinksCard({ className }: { className?: string }) {
  return (
    <Card className={cn("justify-center gap-5 px-5 py-6 sm:px-7", className)}>
      <div className="mx-auto grid w-full max-w-sm grid-cols-2 gap-4 sm:gap-5">
        <a href="#demo" className="group flex flex-col items-center gap-3 rounded-2xl">
          <span className={tileLabel}>Live demo</span>
          <span className={cn(tile, "transition-shadow group-hover:ring-poster-sky")}>
            <QrCode className="size-full" />
          </span>
        </a>
        {REPORT_URL ? (
          <a href={REPORT_URL} className="group flex flex-col items-center gap-3 rounded-2xl">
            <span className={tileLabel}>Full report</span>
            <span className={cn(tile, "flex-col gap-1 text-center group-hover:ring-poster-sky")}>
              <span className="text-base font-bold text-primary">Open the report</span>
            </span>
          </a>
        ) : (
          <div className="flex flex-col items-center gap-3">
            <span className={tileLabel}>Full report</span>
            <span className={cn(tile, "flex-col gap-1 text-center")}>
              <span className="text-base font-bold text-primary">Report</span>
              <span className="text-sm text-muted-foreground">coming soon</span>
            </span>
          </div>
        )}
      </div>
      <a
        href={SITE_URL}
        className="self-center rounded-sm text-center text-lg font-bold text-primary hover:underline"
      >
        {SITE_URL.replace(/^https?:\/\//, "")}
      </a>
    </Card>
  )
}
