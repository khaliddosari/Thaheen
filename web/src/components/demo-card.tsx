import { useRef, useState } from "react"
import { cn } from "cn"
import {
  ArrowDown,
  ArrowRight,
  Image as ImageIcon,
  Play,
  Sparkles,
  type LucideIcon,
} from "lucide-react"

import { EegViewer } from "@/components/eeg-viewer"
import { ModelIcon, StageTag } from "@/components/pipeline-card"
import { PosterCard } from "@/components/poster-card"
import { StatusPill, type Tone } from "@/components/status-pill"
import { Button } from "@/components/ui/button"
import { Empty, EmptyDescription } from "@/components/ui/empty"
import { Skeleton } from "@/components/ui/skeleton"
import {
  loadSeen,
  pickSample,
  SAMPLES,
  sampleUrl,
  saveSeen,
  type Sample,
} from "@/lib/samples"

const WAIT_MS = 3000

const STAGES = [
  "Reading the brain signal…",
  "Encoding it with the EEG encoder…",
  "Stable Diffusion is turning noise into an image…",
]

type Phase = "idle" | "running" | "done"

const STATUS: Record<Phase, { label: string; tone: Tone }> = {
  idle: { label: "Ready", tone: "idle" },
  running: { label: "Running", tone: "running" },
  done: { label: "Done", tone: "done" },
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

const preload = (src: string) =>
  new Promise<void>((resolve) => {
    const image = new Image()
    image.onload = image.onerror = () => resolve()
    image.src = src
  })

/** Labels that start with a word which keeps its capital mid-sentence. */
const PROPER = /^(African|Egyptian|German)\b/

/** "a sorrel horse", "an African elephant". */
const withArticle = (label: string) => {
  const noun = PROPER.test(label) ? label : label.charAt(0).toLowerCase() + label.slice(1)
  return `${/^[aeiou]/i.test(noun) ? "an" : "a"} ${noun}`
}

function Frame({
  caption,
  phase,
  src,
  alt,
  icon: Icon,
  placeholder,
  output,
}: {
  caption: string
  phase: Phase
  src?: string
  alt: string
  icon: LucideIcon
  placeholder: string
  output?: boolean
}) {
  return (
    <figure className="flex min-w-0 flex-col gap-2">
      <div
        className={cn(
          "aspect-square overflow-hidden rounded-xl bg-white/60",
          output && phase === "done" ? "ring-3 ring-poster-blue" : "ring-1 ring-(--glass-edge)"
        )}
      >
        {phase === "done" && src ? (
          <img src={src} alt={alt} className="size-full object-cover" />
        ) : phase === "running" ? (
          <Skeleton className="size-full rounded-none bg-poster-blue/15" />
        ) : (
          <Empty className="size-full gap-2 p-3">
            <Icon aria-hidden="true" className="size-6 text-primary" />
            <EmptyDescription className="text-xs sm:text-sm">{placeholder}</EmptyDescription>
          </Empty>
        )}
      </div>
      <figcaption className="text-center text-sm font-bold text-balance text-primary">
        {caption}
      </figcaption>
    </figure>
  )
}

/** "Our model", between the signal and the image; busy while a sample runs. */
function ModelStep({ busy }: { busy: boolean }) {
  return (
    <div className="flex items-center justify-center gap-3 lg:flex-col lg:self-center lg:pt-8">
      <ArrowDown aria-hidden="true" className="size-5 text-poster-blue lg:hidden" />
      <ArrowRight aria-hidden="true" className="hidden size-5 text-poster-blue lg:block" />
      <div className={cn("h-16 lg:h-20", busy && "motion-safe:animate-pulse")}>
        <ModelIcon />
      </div>
      <span className="text-sm font-bold text-primary">Our model</span>
      <ArrowDown aria-hidden="true" className="size-5 text-poster-blue lg:hidden" />
      <ArrowRight aria-hidden="true" className="hidden size-5 text-poster-blue lg:block" />
    </div>
  )
}

export function DemoCard({ className }: { className?: string }) {
  const [phase, setPhase] = useState<Phase>("idle")
  const [stage, setStage] = useState(0)
  const [sample, setSample] = useState<Sample | null>(null)
  const [seen] = useState(loadSeen)
  const busy = useRef(false)
  const last = useRef<Sample | null>(null)
  const output = useRef<HTMLDivElement>(null)

  async function run() {
    if (busy.current) return
    busy.current = true

    const next = pickSample(SAMPLES, last.current, seen)
    last.current = next
    saveSeen(seen)

    // The recording shows at once and sweeps in; the images wait for the model.
    setSample(next)
    setPhase("running")
    setStage(0)
    STAGES.slice(1).forEach((_, i) =>
      setTimeout(() => setStage(i + 1), ((i + 1) * WAIT_MS) / STAGES.length)
    )
    // On a phone the result sits below the buttons; bring it into view.
    output.current?.scrollIntoView({ block: "nearest" })

    await Promise.all([
      wait(WAIT_MS),
      preload(sampleUrl(next.real)),
      preload(sampleUrl(next.generated)),
    ])
    setPhase("done")
    busy.current = false
  }

  return (
    <PosterCard
      id="demo"
      title="Live Demo"
      aside={<StatusPill {...STATUS[phase]} />}
      className={className}
    >
      <p className="max-w-3xl text-muted-foreground">
        Run the pipeline to replay one of {SAMPLES.length} test recordings, picked at random.
        Our model generated these images ahead of time; they are hand-picked successes, not
        typical output.
      </p>

      <Button
        aria-disabled={phase === "running"}
        onClick={run}
        className="h-12 gap-2.5 self-start px-5 text-base aria-disabled:cursor-wait aria-disabled:opacity-60 max-sm:self-stretch"
      >
        <Play aria-hidden="true" className="fill-current" />
        Run pipeline
      </Button>

      <div
        ref={output}
        className="grid scroll-mt-20 gap-3 lg:grid-cols-[minmax(0,1.25fr)_auto_minmax(0,1fr)] lg:gap-5"
      >
        <div className="flex min-w-0 flex-col gap-2">
          <div className="flex items-center gap-2.5">
            <StageTag tone="input">Input</StageTag>
            <span className="text-base font-bold text-primary">Brain signal</span>
          </div>
          <EegViewer sample={sample} />
        </div>

        <ModelStep busy={phase === "running"} />

        <div className="flex min-w-0 flex-col gap-2">
          <div className="flex items-center gap-2.5">
            <StageTag tone="output">Output</StageTag>
            <span className="text-base font-bold text-primary">Generated image</span>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Frame
              caption="Generated from their EEG"
              phase={phase}
              src={sample ? sampleUrl(sample.generated) : undefined}
              alt={`Image generated from the EEG: ${sample?.label}`}
              icon={Sparkles}
              placeholder="The result appears here"
              output
            />
            <Frame
              caption="What they viewed"
              phase={phase}
              src={sample ? sampleUrl(sample.real) : undefined}
              alt={`Photo shown to the participant: ${sample?.label}`}
              icon={ImageIcon}
              placeholder="The photo appears here"
            />
          </div>
          <div
            aria-live="polite"
            className="flex min-h-12 flex-col items-center justify-center gap-0.5 text-center text-sm text-muted-foreground"
          >
            {phase === "idle" && <p>Press Run pipeline to start.</p>}
            {phase === "running" && <p>{STAGES[stage]}</p>}
            {phase === "done" && sample && (
              <>
                <p className="text-base">
                  they viewed{" "}
                  <span className="font-bold text-primary">{withArticle(sample.label)}</span>
                </p>
                <p>Participant {sample.participant} · test recording</p>
              </>
            )}
          </div>
        </div>
      </div>
    </PosterCard>
  )
}
