import { useRef, useState } from "react"
import {
  Car,
  Coffee,
  Flower2,
  Image as ImageIcon,
  Monitor,
  Music,
  PawPrint,
  Shuffle,
  Sparkles,
  type LucideIcon,
} from "lucide-react"

import { SectionHeader } from "@/components/section-header"
import { StatusPill, type Tone } from "@/components/status-pill"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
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
  "Reading the EEG recording…",
  "Encoding it into 77 tokens…",
  "Generating the image…",
]

const INPUTS: { id: string; label: string; icon: LucideIcon }[] = [
  { id: "animals", label: "Animals", icon: PawPrint },
  { id: "vehicles", label: "Vehicles", icon: Car },
  { id: "nature", label: "Flowers & food", icon: Flower2 },
  { id: "leisure", label: "Sport & music", icon: Music },
  { id: "tech", label: "Technology", icon: Monitor },
  { id: "household", label: "Everyday objects", icon: Coffee },
  { id: "any", label: "Surprise me", icon: Shuffle },
]

const poolFor = (input: string) =>
  input === "any" ? SAMPLES : SAMPLES.filter((s) => s.group === input)

const STATUS: Record<Phase, { label: string; tone: Tone }> = {
  idle: { label: "Ready", tone: "idle" },
  running: { label: "Running", tone: "running" },
  done: { label: "Done", tone: "done" },
}

type Phase = "idle" | "running" | "done"

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

const preload = (src: string) =>
  new Promise<void>((resolve) => {
    const image = new Image()
    image.onload = image.onerror = () => resolve()
    image.src = src
  })

function Frame({
  caption,
  phase,
  src,
  alt,
  icon: Icon,
  placeholder,
}: {
  caption: string
  phase: Phase
  src?: string
  alt: string
  icon: LucideIcon
  placeholder: string
}) {
  return (
    <figure className="flex min-w-0 flex-col gap-2">
      <div className="aspect-square overflow-hidden rounded-xl bg-white/55 ring-1 ring-(--glass-edge)">
        {phase === "done" && src ? (
          <img src={src} alt={alt} className="size-full object-cover" />
        ) : phase === "running" ? (
          <Skeleton className="size-full rounded-none bg-chart-1/20" />
        ) : (
          <Empty className="size-full gap-2 p-3">
            <Icon aria-hidden="true" className="size-6 text-primary" />
            <EmptyDescription className="text-xs sm:text-sm">
              {placeholder}
            </EmptyDescription>
          </Empty>
        )}
      </div>
      <figcaption className="text-center text-sm font-medium text-balance">
        {caption}
      </figcaption>
    </figure>
  )
}

export function DemoCard({ className }: { className?: string }) {
  const [phase, setPhase] = useState<Phase>("idle")
  const [input, setInput] = useState<string | null>(null)
  const [stage, setStage] = useState(0)
  const [sample, setSample] = useState<Sample | null>(null)
  const [seen] = useState(loadSeen)
  const busy = useRef(false)
  const last = useRef<Sample | null>(null)
  const output = useRef<HTMLDivElement>(null)

  async function run(id: string) {
    if (busy.current) return
    busy.current = true

    const next = pickSample(poolFor(id), last.current, seen)
    last.current = next
    saveSeen(seen)

    setInput(id)
    setPhase("running")
    setStage(0)
    STAGES.slice(1).forEach((_, i) =>
      setTimeout(() => setStage(i + 1), ((i + 1) * WAIT_MS) / STAGES.length)
    )
    // On a phone the result sits below the buttons; bring it into view.
    output.current?.scrollIntoView({ block: "nearest" })

    // The result appears after the wait, and only once both images are ready.
    await Promise.all([
      wait(WAIT_MS),
      preload(sampleUrl(next.real)),
      preload(sampleUrl(next.generated)),
    ])
    setSample(next)
    setPhase("done")
    busy.current = false
  }

  return (
    <Card className={className}>
      <SectionHeader
        index="2"
        title="Testing"
        caption={`Pick a sample input. This is a replay: our model generated the images ahead of time, and these ${SAMPLES.length} are hand-picked successes from the test set.`}
        status={<StatusPill {...STATUS[phase]} />}
      />
      <CardContent className="grid gap-5 lg:grid-cols-[15rem_minmax(0,1fr)]">
        <div className="flex flex-col gap-2">
          <h3 id="inputs-heading" className="text-sm font-bold">
            Sample inputs (EEG recordings)
          </h3>
          <div
            role="group"
            aria-labelledby="inputs-heading"
            className="grid grid-cols-2 gap-2 lg:grid-cols-1"
          >
            {INPUTS.map(({ id, label, icon: Icon }) => (
              <Button
                key={id}
                variant={input === id ? "default" : "outline"}
                aria-pressed={input === id}
                aria-disabled={phase === "running"}
                onClick={() => run(id)}
                className="h-auto min-h-12 justify-start gap-2.5 px-3 py-2 text-start whitespace-normal last:col-span-2 aria-disabled:cursor-wait aria-disabled:opacity-60 lg:last:col-span-1"
              >
                <Icon aria-hidden="true" />
                <span className="flex min-w-0 flex-col leading-tight">
                  <span>{label}</span>
                  <span className="text-xs font-normal opacity-75">
                    {poolFor(id).length} recordings
                  </span>
                </span>
              </Button>
            ))}
          </div>
        </div>

        <div ref={output} className="flex scroll-mt-20 flex-col gap-3">
          <div className="grid grid-cols-2 gap-3">
            <Frame
              caption="What the participant saw"
              phase={phase}
              src={sample ? sampleUrl(sample.real) : undefined}
              alt={`Photo shown to the participant: ${sample?.label}`}
              icon={ImageIcon}
              placeholder="The photo appears here"
            />
            <Frame
              caption="Generated from their EEG"
              phase={phase}
              src={sample ? sampleUrl(sample.generated) : undefined}
              alt={`Image generated from the EEG: ${sample?.label}`}
              icon={Sparkles}
              placeholder="The result appears here"
            />
          </div>
          <div
            aria-live="polite"
            className="flex min-h-16 flex-wrap content-center items-center justify-center gap-2 text-center text-sm text-muted-foreground sm:min-h-8"
          >
            {phase === "idle" && <p>Choose a sample input to start.</p>}
            {phase === "running" && <p>{STAGES[stage]}</p>}
            {phase === "done" && sample && (
              <>
                <Badge variant="secondary" className="h-auto px-3 py-1 text-sm">
                  {sample.label}
                </Badge>
                <p>Participant {sample.participant} · test recording</p>
              </>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
