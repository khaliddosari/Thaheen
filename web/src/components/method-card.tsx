import type { ReactNode } from "react"
import { ArrowDown, ArrowRight, GraduationCap } from "lucide-react"

import { SectionHeader } from "@/components/section-header"
import { Card, CardContent } from "@/components/ui/card"
import { SAMPLES, sampleUrl } from "@/lib/samples"

// One real example frames the diagram: the same photo goes in, its result comes out.
const EXAMPLE =
  SAMPLES.find((s) => s.id === "n03452741_2982_p2") ?? SAMPLES[0]

/** Decorative traces, not a real recording. */
function EegTraces() {
  const rows = [0, 1, 2, 3, 4, 5, 6]
  const points = (row: number) =>
    Array.from({ length: 51 }, (_, i) => {
      const y =
        14 +
        row * 12 +
        2.6 * Math.sin(i * (0.55 + row * 0.07) + row * 2) +
        1.8 * Math.sin(i * 1.7 + row * 5)
      return `${i * 2},${y.toFixed(1)}`
    }).join(" ")
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true" className="size-full">
      {rows.map((row) => (
        <polyline
          key={row}
          points={points(row)}
          fill="none"
          strokeWidth="1"
          strokeLinejoin="round"
          className="stroke-chart-1"
        />
      ))}
    </svg>
  )
}

/** 11 × 7 = the 77 tokens that stand in for a text prompt. */
function TokenGrid() {
  return (
    <svg viewBox="-5 -25 120 120" aria-hidden="true" className="size-full">
      {Array.from({ length: 77 }, (_, i) => (
        <rect
          key={i}
          x={(i % 11) * 10 + 1}
          y={Math.floor(i / 11) * 10 + 1}
          width="8"
          height="8"
          rx="1.5"
          className="fill-chart-1"
          opacity={0.18 + 0.82 * Math.abs(Math.sin(i * 12.9898))}
        />
      ))}
    </svg>
  )
}

/** The random noise that diffusion starts from. */
function Noise() {
  return (
    <svg aria-hidden="true" className="size-full">
      <filter id="noise" x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.55" numOctaves="3" />
        {/* Paint the noise navy: fixed colour, opacity taken from the noise. */}
        <feColorMatrix values="0 0 0 0 0.11  0 0 0 0 0.2  0 0 0 0 0.45  3.5 0 0 0 -1.3" />
      </filter>
      <rect width="100%" height="100%" filter="url(#noise)" />
    </svg>
  )
}

const photo = (file: string, alt: string) => (
  <img src={sampleUrl(file)} alt={alt} className="size-full object-cover" />
)

const STEPS: { title: string; text: string; visual: ReactNode }[] = [
  {
    title: "See",
    text: "A participant looks at a photo.",
    visual: photo(EXAMPLE.real, `Photo shown to the participant: ${EXAMPLE.label}`),
  },
  {
    title: "Record",
    text: "128-channel EEG, from 20 to 460 ms after the photo appears.",
    visual: <EegTraces />,
  },
  {
    title: "Encode",
    text: "A transformer turns the signal into 77 tokens, the shape of a text prompt.",
    visual: <TokenGrid />,
  },
  {
    title: "Diffuse",
    text: "Stable Diffusion 1.5 starts from noise, guided by those tokens instead of text.",
    visual: <Noise />,
  },
  {
    title: "Image",
    text: "A new picture. The model is given the EEG and noise, never the photo.",
    visual: photo(EXAMPLE.generated, `Generated image: ${EXAMPLE.label}`),
  },
]

const FACTS = [
  { label: "Participants", value: "6" },
  { label: "Object categories", value: "40" },
  { label: "EEG channels", value: "128" },
]

export function MethodCard() {
  return (
    <Card id="method" className="scroll-mt-20">
      <SectionHeader
        index="1"
        title="How it works"
        caption="From a photo, to a brain signal, to a new image."
      />
      <CardContent className="flex flex-col gap-5">
        <ol className="grid gap-2 lg:grid-cols-5 lg:gap-6">
          {STEPS.map((step, i) => (
            <li key={step.title} className="flex min-w-0 flex-col gap-2">
              <div className="flex min-w-0 items-center gap-3 lg:flex-col lg:items-stretch lg:gap-2">
                <div className="relative w-24 shrink-0 lg:w-full">
                  <div className="aspect-square overflow-hidden rounded-xl bg-white/55 ring-1 ring-(--glass-edge)">
                    {step.visual}
                  </div>
                  {i > 0 && (
                    <ArrowRight
                      aria-hidden="true"
                      className="absolute -inset-s-5 top-1/2 hidden size-4 -translate-y-1/2 text-primary lg:block rtl:rotate-180"
                    />
                  )}
                </div>
                <div className="min-w-0">
                  <h3 className="text-base font-bold">
                    <span className="font-mono text-primary">{i + 1}</span>{" "}
                    {step.title}
                  </h3>
                  <p className="text-sm text-muted-foreground">{step.text}</p>
                </div>
              </div>
              {i < STEPS.length - 1 && (
                <ArrowDown
                  aria-hidden="true"
                  className="ms-10 size-4 text-primary lg:hidden"
                />
              )}
            </li>
          ))}
        </ol>

        <div className="flex gap-3 rounded-xl bg-accent/60 p-4">
          <GraduationCap
            aria-hidden="true"
            className="mt-0.5 size-5 shrink-0 text-primary"
          />
          <p className="text-sm">
            <span className="font-bold">During training only:</span> the encoder
            also learns to place each EEG signal close to its photo in CLIP, a
            shared image and text space. The encoder, the new conditioning layers
            and Stable Diffusion's cross-attention are trained; the rest stays
            frozen.
          </p>
        </div>

        <dl className="grid grid-cols-3 gap-3 text-center">
          {FACTS.map((fact) => (
            <div
              key={fact.label}
              className="min-w-0 rounded-xl bg-white/55 p-3 ring-1 ring-(--glass-edge)"
            >
              <dt className="text-xs text-muted-foreground">{fact.label}</dt>
              <dd className="text-2xl font-bold">{fact.value}</dd>
            </div>
          ))}
        </dl>
      </CardContent>
    </Card>
  )
}
