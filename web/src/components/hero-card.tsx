import { useId, type ReactNode } from "react"
import { cn } from "cn"
import { ArrowDown } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { brandUrl, BUILT_ON, PROJECT, TEAM } from "@/content"

const PEOPLE = [
  ...TEAM.map((m) => ({ name: m.name, role: "Student", id: m.id })),
  { name: PROJECT.supervisor, role: "Supervisor", id: undefined },
]

/** An EEG burst that settles into a straight trace; built once, in SVG units. */
const EEG = (() => {
  const w = 240
  let d = ""
  for (let x = 0; x <= w; x += 2) {
    const decay = Math.pow(1 - x / w, 1.5)
    const wave =
      Math.sin(x * 0.23) * 7.4 +
      Math.sin(x * 0.61 + 1.3) * 3.5 +
      Math.sin(x * 0.07 + 0.4) * 4.6
    d += `${x ? "L" : "M"}${x} ${(16 + decay * wave).toFixed(2)}`
  }
  return d
})()

/** Pixels that grow out of the line into a small field, as the image does in the poster. */
const PIXELS = Array.from({ length: 10 }, (_, i) => {
  const t = i / 9
  const size = 2 + t * 8
  const x = 4 + i * 13
  const cells = [{ y: 16, o: 0.35 + 0.65 * t }]
  if (i >= 5) cells.push({ y: 16 - 12, o: 0.15 + 0.5 * t }, { y: 16 + 12, o: 0.2 + 0.4 * t })
  return cells.map((c) => ({ x, y: c.y, size: c.y === 16 ? size : size * 0.75, o: c.o, mix: Math.round(100 * t) }))
}).flat()

/** Divider: signal in, a clean line, pixels out. */
function SignalRule() {
  const fade = useId()
  return (
    <div aria-hidden="true" className="flex h-8 items-center">
      <svg viewBox="0 0 240 32" className="h-8 w-36 shrink-0 overflow-visible sm:w-60">
        <defs>
          <linearGradient id={fade} x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" stopColor="var(--color-chart-1)" stopOpacity="0" />
            <stop offset="0.2" stopColor="var(--color-chart-1)" stopOpacity="0.9" />
            <stop offset="1" stopColor="var(--color-primary)" stopOpacity="0.2" />
          </linearGradient>
        </defs>
        <path d={EEG} fill="none" stroke={`url(#${fade})`} strokeWidth="1.4" strokeLinejoin="round" />
      </svg>
      <span className="h-px flex-1 bg-primary/15" />
      <svg viewBox="0 0 128 32" className="h-8 w-24 shrink-0 overflow-visible sm:w-32">
        {PIXELS.map((p, i) => (
          <rect
            key={i}
            x={p.x - p.size / 2}
            y={p.y - p.size / 2}
            width={p.size}
            height={p.size}
            rx={p.size * 0.12}
            style={{
              fill: `color-mix(in oklch, var(--color-chart-2) ${p.mix}%, var(--color-chart-1))`,
              opacity: p.o,
            }}
          />
        ))}
      </svg>
    </div>
  )
}

/** One labelled row of the credits table. */
function CreditRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid gap-4 lg:grid-cols-[10rem_minmax(0,1fr)] lg:gap-8">
      <dt className="text-xs font-bold tracking-[0.2em] text-muted-foreground uppercase lg:pt-1.5">
        {label}
      </dt>
      <dd>
        {/* Tablets: the later columns hold the longer names, so they get a little more room. */}
        <ul className="grid gap-5 sm:grid-cols-[1fr_1.15fr_1.2fr] sm:gap-6 lg:grid-cols-3 lg:gap-8">
          {children}
        </ul>
      </dd>
    </div>
  )
}

export function HeroCard() {
  return (
    <Card
      id="overview"
      className="scroll-mt-20 pt-0 [--card-spacing:--spacing(6)] sm:[--card-spacing:--spacing(10)]"
    >
      {/* The poster's design: EEG traces run into the logo and leave as the pixels of a
          generated image. Narrower screens crop the sides so the logo stays large. */}
      <h1>
        <img
          src={brandUrl("thaheen-hero.svg")}
          alt={`${PROJECT.name} ${PROJECT.arabicName}: EEG to Image Reconstruction`}
          width={1200}
          height={600}
          fetchPriority="high"
          className="block aspect-4/3 w-full object-cover sm:aspect-16/10 lg:aspect-2/1"
        />
      </h1>

      <CardContent className="flex flex-col gap-8 sm:gap-10">
        {/* Editorial opening: the headline large on one side; the college, the summary and
            the way in on the other. */}
        <div className="grid gap-6 lg:grid-cols-12 lg:gap-x-12 lg:gap-y-8">
          <img
            src={brandUrl("ccis-logo.webp")}
            alt={PROJECT.attribution}
            width={1440}
            height={304}
            className="h-auto w-full max-w-72 lg:col-span-5 lg:col-start-8 lg:row-start-1 lg:justify-self-end"
          />
          <p className="font-brand text-[2.5rem] leading-[1.04] font-black text-balance text-primary sm:text-6xl lg:col-span-7 lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:self-center 2xl:text-7xl">
            {PROJECT.tagline}
            {/* the logo's diamond, as the full stop */}
            <span
              aria-hidden="true"
              className="ms-[0.12em] inline-block size-[0.2em] rotate-45 rounded-[0.02em] bg-chart-2"
            />
          </p>
          <div className="flex flex-col gap-5 lg:col-span-5 lg:col-start-8 lg:row-start-2 lg:self-end">
            <p className="text-lg text-muted-foreground">{PROJECT.description}</p>
            <div className="flex flex-wrap gap-2">
              <a href="#demo" className={cn(buttonVariants(), "h-11 px-4 sm:px-5")}>
                Try the demo
                <ArrowDown data-icon="inline-end" />
              </a>
              <a
                href="#method"
                className={cn(
                  buttonVariants({ variant: "outline" }),
                  "h-11 px-4 sm:px-5"
                )}
              >
                How it works
              </a>
            </div>
          </div>
        </div>

        <SignalRule />

        {/* Credits, set like a table: who made it, and what it stands on. */}
        <dl className="flex flex-col gap-6 sm:gap-8">
          <CreditRow label="Team">
            {PEOPLE.map((person) => (
              <li key={person.name} className="flex min-w-0 items-start gap-3">
                <span
                  aria-hidden="true"
                  className={cn(
                    "mt-2 size-2.5 shrink-0 rotate-45 rounded-[1px] lg:mt-2.5",
                    person.id ? "bg-chart-1" : "bg-chart-2"
                  )}
                />
                <div className="min-w-0">
                  <p className="text-base font-bold lg:text-lg">{person.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {person.role}
                    {person.id && (
                      <>
                        {" · "}
                        <span className="font-mono">{person.id}</span>
                      </>
                    )}
                  </p>
                </div>
              </li>
            ))}
          </CreditRow>
          <div className="h-px bg-primary/15" />
          <CreditRow label="Built on">
            {BUILT_ON.map((item) => (
              <li key={item.name} className="min-w-0 ps-5.5">
                <p className="text-base font-bold lg:text-lg">{item.name}</p>
                {/* One line on desktop; the kind and the citation on lines of their own below it. */}
                <p className="text-sm text-muted-foreground">
                  <span className="max-lg:block">{item.kind}</span>
                  <span className="max-lg:hidden"> · </span>
                  <span className="max-lg:block">{item.source}</span>
                </p>
              </li>
            ))}
          </CreditRow>
        </dl>
      </CardContent>
    </Card>
  )
}
