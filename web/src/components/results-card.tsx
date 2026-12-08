import { cn } from "cn"

import { PosterCard } from "@/components/poster-card"
import { RESULTS } from "@/content"

type Tone = "ours" | "theirs" | "guess"

const TONE: Record<Tone, { bar: string; text: string }> = {
  ours: { bar: "bg-poster-blue", text: "text-primary" },
  theirs: { bar: "bg-poster-gray", text: "text-poster-gray-text" },
  guess: { bar: "bg-poster-faint", text: "text-poster-slate" },
}

const toneOf = (who: string): Tone => (who === "Ours" ? "ours" : "theirs")

/** All bars share one linear scale; the best score runs the full length. */
const TOP = Math.max(
  ...RESULTS.groups.flatMap((group) => group.rows.map((row) => row.value ?? 0))
)

/** Label above the bar on phones, beside it from sm up, so every bar starts at one line. */
const ROWS =
  "grid grid-cols-1 gap-y-1 sm:grid-cols-[10.5rem_minmax(0,1fr)] sm:items-center sm:gap-x-5 sm:gap-y-3"

function Legend() {
  const items = [
    { label: RESULTS.legend.ours, swatch: TONE.ours.bar },
    { label: RESULTS.legend.theirs, swatch: TONE.theirs.bar },
  ]
  return (
    <ul
      aria-label="Legend"
      className="flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-poster-slate sm:text-base"
    >
      {items.map((item) => (
        <li key={item.label} className="flex items-center gap-2">
          <span
            aria-hidden="true"
            className={cn("size-3.5 shrink-0 rounded-[3px] sm:size-4", item.swatch)}
          />
          {item.label}
        </li>
      ))}
    </ul>
  )
}

function Row({ who, value, tone }: { who: string; value: number | null; tone: Tone }) {
  return (
    <>
      <dt className={cn("text-base font-bold sm:text-lg", TONE[tone].text)}>{who}</dt>
      <dd className="mb-2 flex min-w-0 items-center gap-3 sm:mb-0">
        {value === null ? (
          <span className="text-base text-poster-slate sm:text-lg">{RESULTS.notReported}</span>
        ) : (
          <>
            <span
              aria-hidden="true"
              className={cn("h-4 shrink-0 rounded-[3px] sm:h-5", TONE[tone].bar)}
              style={{ width: `calc((100% - 5.5rem) * ${value / TOP})` }}
            />
            <span className={cn("text-xl font-bold tabular-nums sm:text-2xl", TONE[tone].text)}>
              {value}%
            </span>
          </>
        )}
      </dd>
    </>
  )
}

export function ResultsCard({ className }: { className?: string }) {
  const [ours, theirs] = RESULTS.headline
  return (
    <PosterCard id="results" title="Results" aside={<Legend />} className={className}>
      <div className="grid flex-1 items-center gap-8 md:grid-cols-[auto_minmax(0,1fr)] md:gap-12 xl:gap-16">
        {/* The headline: our score and DreamDiffusion's, large. */}
        <dl className="flex flex-wrap items-end gap-x-10 gap-y-5 md:flex-col md:items-start md:gap-8">
          <div className="flex flex-col gap-1">
            <dt className="text-xl font-bold text-primary sm:text-2xl">{ours.who}</dt>
            <dd className="text-6xl leading-none font-bold tracking-tight text-primary tabular-nums lg:text-7xl">
              {ours.value}%
            </dd>
          </div>
          <div className="flex flex-col gap-1">
            <dt className="text-xl font-bold text-poster-gray-text sm:text-2xl">{theirs.who}</dt>
            <dd className="text-5xl leading-none font-bold tracking-tight text-poster-gray-text tabular-nums lg:text-[3.25rem]">
              {theirs.value}%
            </dd>
          </div>
        </dl>

        <div className="flex min-w-0 flex-col gap-6">
          {RESULTS.groups.map((group) => (
            <div key={group.label} className="flex flex-col gap-3">
              <h3 className="text-sm font-bold tracking-[0.16em] text-poster-slate uppercase sm:text-[0.9375rem]">
                {group.label}
              </h3>
              <dl className={ROWS}>
                {group.rows.map((row) => (
                  <Row key={row.who} who={row.who} value={row.value} tone={toneOf(row.who)} />
                ))}
              </dl>
            </div>
          ))}
          <dl className={cn(ROWS, "pt-1")}>
            <Row who={RESULTS.guessing.who} value={RESULTS.guessing.value} tone="guess" />
          </dl>
        </div>
      </div>
    </PosterCard>
  )
}
