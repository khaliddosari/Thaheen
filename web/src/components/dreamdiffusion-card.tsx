import { useId, type ReactNode } from "react"

import { PosterCard } from "@/components/poster-card"
import { DREAMDIFFUSION } from "@/content"

const NAVY = "var(--poster-navy)"
const BLUE = "var(--poster-blue)"
const SKY = "var(--poster-sky)"
const TILE = "#e9f0fa"
const BOX = "var(--poster-ice)"
const BOX_EDGE = "#c9dcf3"
const MUTED = "#414b60"

/** Wavy traces for the small EEG tiles, the same on every render. */
function traces(width: number, rows: number[], amp: number, seed: number) {
  return rows.map((y, r) => {
    let d = ""
    for (let x = 0; x <= width; x += 2) {
      const v =
        Math.sin(x * 0.23 + seed + r * 1.7) * amp +
        Math.sin(x * 0.61 + r * 2.9 + seed * 2) * amp * 0.45 +
        Math.sin(x * 1.37 + r) * amp * 0.18
      d += `${x ? "L" : "M"}${x} ${(y + v).toFixed(1)}`
    }
    return d
  })
}
const TRACE_COLOURS = [NAVY, BLUE, SKY, BLUE]

/** A small tile of EEG traces at (x, y). */
function EegTile({ x, y, w, h, rows = 4 }: { x: number; y: number; w: number; h: number; rows?: number }) {
  const gap = (h - 16) / rows
  const lines = traces(w - 16, Array.from({ length: rows }, (_, i) => 8 + gap * (i + 0.5)), gap * 0.42, 1.3)
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect width={w} height={h} rx="8" fill={TILE} />
      <g transform="translate(8 0)" fill="none" strokeWidth="1.6" strokeLinejoin="round">
        {lines.map((d, i) => <path key={i} d={d} stroke={TRACE_COLOURS[i % 4]} />)}
      </g>
    </g>
  )
}

/** The picture icon: a sun over two hills. */
function ImageTile({ x, y, s }: { x: number; y: number; s: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s / 60})`}>
      <rect width="60" height="60" rx="8" fill="#d6e7f8" />
      <circle cx="41" cy="18" r="6.5" fill={SKY} />
      <path d="M0 52 L19 29 L33 44 L42 36 L60 52 L60 52 Q60 60 52 60 L8 60 Q0 60 0 52 Z" fill={BLUE} />
      <path d="M0 52 L14 42 L30 54 L44 46 L60 56 Q60 60 52 60 L8 60 Q0 60 0 56 Z" fill={NAVY} />
    </g>
  )
}

/** The noise Stable Diffusion starts from: a few grey-blue squares. */
function NoiseTile({ x, y, s }: { x: number; y: number; s: number }) {
  const shades = [0.55, 0.25, 0.4, 0.2, 0.6, 0.3, 0.45, 0.35, 0.15]
  const c = s / 3
  return (
    <g transform={`translate(${x} ${y})`}>
      {shades.map((o, i) => (
        <rect key={i} x={(i % 3) * c} y={Math.floor(i / 3) * c} width={c} height={c} fill="#7f93b8" opacity={o} />
      ))}
    </g>
  )
}

function Box({
  x, y, w, h, fill, edge, children, colour = "#fff", size = 17,
}: {
  x: number; y: number; w: number; h: number; fill: string; edge?: string
  children: string | string[]; colour?: string; size?: number
}) {
  const lines = Array.isArray(children) ? children : [children]
  const lead = size * 1.2
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx="9" fill={fill} stroke={edge} strokeWidth={edge ? 1.2 : 0} />
      <text
        x={x + w / 2}
        textAnchor="middle"
        fontSize={size}
        fontWeight="700"
        fill={colour}
      >
        {lines.map((line, i) => (
          <tspan key={line} x={x + w / 2} y={y + h / 2 + size * 0.36 + (i - (lines.length - 1) / 2) * lead}>
            {line}
          </tspan>
        ))}
      </text>
    </g>
  )
}

function Label({ x, y, children, anchor = "middle", size = 15 }: { x: number; y: number; children: string; anchor?: "start" | "middle" | "end"; size?: number }) {
  return (
    <text x={x} y={y} textAnchor={anchor} fontSize={size} fontWeight="500" fill={MUTED}>
      {children}
    </text>
  )
}

/** Arrowhead marker shared by one diagram's lines. */
function useArrow() {
  const id = useId()
  const marker = (
    <marker id={id} viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M1 1 L9 5 L1 9" fill="none" stroke={BLUE} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </marker>
  )
  return { marker, url: `url(#${id})` }
}

const line = { fill: "none", stroke: BLUE, strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" } as const

/** Step 1: parts of a recording are hidden; the encoder fills them in. */
function MaskDiagram() {
  const { marker, url } = useArrow()
  const masks = [26, 76]
  return (
    <svg viewBox="0 0 440 136" role="img" aria-label="An EEG recording with 75% hidden goes into the EEG encoder, which fills in the hidden parts" className="h-auto w-full">
      <defs>{marker}</defs>
      <EegTile x={2} y={8} w={128} h={84} />
      {masks.map((x) => <rect key={x} x={x} y={12} width={24} height={76} rx={5} fill="#c4d0e2" />)}
      <Label x={66} y={122} size={17}>75% hidden</Label>
      <path d="M138 50 H166" {...line} markerEnd={url} />
      <Box x={172} y={22} w={96} h={56} fill={NAVY}>{["EEG", "encoder"]}</Box>
      <path d="M274 50 H302" {...line} markerEnd={url} />
      {masks.map((x) => <rect key={x} x={308 + x} y={12} width={24} height={76} rx={5} fill="#d2e4f8" />)}
      <g>
        <rect x={308} y={8} width={128} height={84} rx={8} fill={TILE} opacity="0.55" />
        {masks.map((x) => <rect key={x} x={308 + x} y={12} width={24} height={76} rx={5} fill="#cfe2f7" />)}
        <EegTile x={308} y={8} w={128} h={84} />
        {masks.map((x) => <rect key={`h${x}`} x={308 + x} y={12} width={24} height={76} rx={5} fill="#9cc8f0" opacity="0.28" />)}
      </g>
      <Label x={372} y={122} size={17}>filled in</Label>
    </svg>
  )
}

const LABEL_2 = "The EEG encoder feeds two projections. One steers Stable Diffusion through cross-attention as it turns noise into an image. The other is matched to the CLIP image encoder's view of the photo, during training only."

/** Step 2, wide: the poster's layout. */
function FinetuneDiagramWide() {
  const { marker, url } = useArrow()
  return (
    <svg viewBox="0 -4 900 198" role="img" aria-label={LABEL_2} className="h-auto w-full">
      <defs>{marker}</defs>
      <EegTile x={0} y={58} w={94} h={74} rows={3} />
      <path d="M98 95 H126" {...line} markerEnd={url} />
      <Box x={131} y={66} w={110} h={58} fill={NAVY}>{["EEG", "encoder"]}</Box>
      {/* Branch to the two projections. */}
      <path d="M241 95 H259 M259 30 V159" {...line} />
      <path d="M259 30 H290" {...line} markerEnd={url} />
      <path d="M259 159 H290" {...line} markerEnd={url} />
      <Box x={296} y={1} w={132} h={58} fill={BOX} edge={BOX_EDGE} colour={NAVY}>Projection</Box>
      <Box x={296} y={130} w={132} h={58} fill={BOX} edge={BOX_EDGE} colour={NAVY}>Projection</Box>
      {/* Top: cross-attention into Stable Diffusion, which turns noise into the image. */}
      <path d="M430 30 H659 V60" {...line} markerEnd={url} />
      <Label x={540} y={52}>cross-attention</Label>
      <Label x={483} y={100} anchor="end">noise</Label>
      <NoiseTile x={489} y={80} s={30} />
      <path d="M523 95 H559" {...line} markerEnd={url} />
      <Box x={565} y={66} w={188} h={58} fill={BLUE}>Stable Diffusion</Box>
      <path d="M755 95 H784" {...line} markerEnd={url} />
      <ImageTile x={790} y={60} s={72} />
      {/* Bottom: matched to CLIP's view of the photo, in training only. */}
      <path d="M436 159 H497" {...line} markerStart={url} markerEnd={url} />
      <Label x={467} y={148}>match</Label>
      <Box x={503} y={130} w={150} h={58} fill={BOX} edge={BOX_EDGE} colour={NAVY}>{["CLIP image", "encoder"]}</Box>
      <path d="M684 159 H659" {...line} markerEnd={url} />
      <ImageTile x={688} y={130} s={58} />
      <rect x={760} y={144} width={136} height={30} rx={15} fill="#edf1fa" stroke="#d5deec" />
      <Label x={828} y={164}>training only</Label>
    </svg>
  )
}

/** Step 2 on a phone: the same parts, top to bottom. */
function FinetuneDiagramTall() {
  const { marker, url } = useArrow()
  return (
    <svg viewBox="0 0 360 384" role="img" aria-label={LABEL_2} className="mx-auto h-auto w-full max-w-sm">
      <defs>{marker}</defs>
      <EegTile x={46} y={2} w={70} h={50} rows={3} />
      <path d="M120 27 H134" {...line} markerEnd={url} />
      <Box x={138} y={0} w={92} h={54} fill={NAVY} size={16}>{["EEG", "encoder"]}</Box>
      <path d="M184 54 V68 M96 68 H264" {...line} />
      <path d="M96 68 V84" {...line} markerEnd={url} />
      <path d="M264 68 V84" {...line} markerEnd={url} />
      <Box x={26} y={88} w={140} h={42} fill={BOX} edge={BOX_EDGE} colour={NAVY} size={16}>Projection</Box>
      <Box x={194} y={88} w={140} h={42} fill={BOX} edge={BOX_EDGE} colour={NAVY} size={16}>Projection</Box>
      {/* Left: into Stable Diffusion, with the noise it starts from. */}
      <path d="M96 130 V200" {...line} markerEnd={url} />
      <Label x={104} y={168} anchor="start" size={14}>cross-attention</Label>
      <NoiseTile x={20} y={146} s={24} />
      <Label x={32} y={140} size={13}>noise</Label>
      <path d="M32 172 V200" {...line} markerEnd={url} />
      <Box x={14} y={204} w={164} h={46} fill={BLUE} size={16}>Stable Diffusion</Box>
      <path d="M96 250 V272" {...line} markerEnd={url} />
      <ImageTile x={66} y={276} s={60} />
      {/* Right: matched to CLIP, in training only. */}
      <path d="M264 136 V196" {...line} markerStart={url} markerEnd={url} />
      <Label x={272} y={170} anchor="start" size={14}>match</Label>
      <Box x={194} y={202} w={140} h={50} fill={BOX} edge={BOX_EDGE} colour={NAVY} size={16}>{["CLIP image", "encoder"]}</Box>
      <path d="M264 282 V258" {...line} markerEnd={url} />
      <ImageTile x={234} y={286} s={60} />
      <rect x={210} y={352} width={108} height={28} rx={14} fill="#edf1fa" stroke="#d5deec" />
      <Label x={264} y={371} size={14}>training only</Label>
    </svg>
  )
}

function Step({
  n,
  title,
  subtitle,
  caption,
  className,
  children,
}: {
  n: number
  title: string
  subtitle: string
  caption: string
  className?: string
  children: ReactNode
}) {
  return (
    <section aria-labelledby={`dd-step-${n}`} className={className}>
      <div className="flex h-full flex-col gap-5">
        <div className="flex items-start gap-3">
          <span aria-hidden="true" className="relative mt-0.5 flex size-10 shrink-0 items-center justify-center">
            <span className="absolute inset-1.5 rotate-45 rounded-[3px] bg-poster-navy" />
            <span className="relative text-base font-bold text-white">{n}</span>
          </span>
          <div className="flex flex-col">
            <h3 id={`dd-step-${n}`} className="text-lg font-bold text-primary sm:text-xl">
              <span className="sr-only">Step {n}: </span>
              {title}
            </h3>
            <p className="font-medium text-muted-foreground">{subtitle}</p>
          </div>
        </div>
        <div className="flex flex-1 items-center">{children}</div>
        <p className="text-muted-foreground sm:text-[1.0625rem]">{caption}</p>
      </div>
    </section>
  )
}

export function DreamDiffusionCard() {
  const [learn, generate] = DREAMDIFFUSION
  return (
    <PosterCard id="method" title="How DreamDiffusion Works">
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-0">
        <Step n={1} {...learn} className="lg:pe-8 xl:pe-10">
          <div className="mx-auto w-full max-w-md">
            <MaskDiagram />
          </div>
        </Step>
        <Step
          n={2}
          {...generate}
          className="border-t border-poster-mist pt-8 lg:border-t-0 lg:border-s lg:ps-8 lg:pt-0 xl:ps-10"
        >
          <div className="hidden w-full sm:block">
            <FinetuneDiagramWide />
          </div>
          <div className="w-full sm:hidden">
            <FinetuneDiagramTall />
          </div>
        </Step>
      </div>
    </PosterCard>
  )
}
