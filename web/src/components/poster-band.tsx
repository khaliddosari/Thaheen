import { Fragment } from "react"

import { Diamond } from "@/components/poster-card"
import { brandUrl, POSTER, TEAM } from "@/content"

/** Seeded random numbers, so the artwork is the same on every visit. */
function seeded(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// The poster's band: faint EEG traces drift in from the left edge; the pixels of an image
// gather at the right. Both are drawn in a 600 x 340 box pinned to their side.

const TRACES = (() => {
  const rand = seeded(7)
  return Array.from({ length: 15 }, (_, i) => {
    const y0 = 16 + i * 22
    const phase = rand() * 10
    const speed = 0.045 + rand() * 0.03
    let d = ""
    for (let x = 0; x <= 600; x += 4) {
      const fade = Math.pow(1 - x / 600, 1.4)
      // Lines bunch together towards the right, as the signal heads for the title.
      const y = y0 + (170 - y0) * (x / 600) * 0.55
      const wave =
        Math.sin(x * speed + phase) * 6 +
        Math.sin(x * speed * 3.1 + phase * 2) * 2.4 +
        Math.sin(x * 0.53 + i) * 1.1
      d += `${x ? "L" : "M"}${x} ${(y + wave * (0.35 + fade)).toFixed(1)}`
    }
    return { d, opacity: 0.1 + rand() * 0.16 }
  })
})()

const PIXELS = (() => {
  const rand = seeded(11)
  const levels = [0.07, 0.14, 0.24, 0.38].map((opacity) => ({ opacity, d: "" }))
  const size = 9
  const pitch = 11.5
  for (let row = 0; row < 30; row++) {
    for (let col = 0; col < 52; col++) {
      const x = col * pitch
      const y = row * pitch
      // Denser and brighter towards the right edge and the top, as on the poster.
      const pull = Math.pow(x / 600, 2.2) * (0.6 + 0.4 * (1 - y / 340))
      if (rand() > pull * 0.95) continue
      const level = Math.min(3, Math.floor(rand() * 4 * (0.35 + pull)))
      levels[level].d += `M${x.toFixed(1)} ${y.toFixed(1)}h${size}v${size}h-${size}z`
    }
  }
  return levels
})()

function BandArt() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
      <svg
        viewBox="0 0 600 340"
        preserveAspectRatio="xMinYMid slice"
        className="absolute inset-y-0 start-0 h-full w-3/5 lg:w-2/5"
      >
        {TRACES.map((t, i) => (
          <path
            key={i}
            d={t.d}
            fill="none"
            stroke="#9fc2ee"
            strokeWidth="1.1"
            strokeLinejoin="round"
            opacity={t.opacity}
          />
        ))}
      </svg>
      <svg
        viewBox="0 0 600 340"
        preserveAspectRatio="xMaxYMid slice"
        className="absolute inset-y-0 end-0 h-full w-3/5 opacity-70 lg:w-2/5 lg:opacity-100"
      >
        {PIXELS.map((p) => (
          <path key={p.opacity} d={p.d} fill="#6f9fe0" opacity={p.opacity} />
        ))}
      </svg>
    </div>
  )
}

/** The poster's title band: title and authors, the college and the supervisor. */
export function PosterBand() {
  return (
    <section
      id="overview"
      aria-labelledby="poster-title"
      className="relative isolate scroll-mt-20 overflow-hidden rounded-xl text-white shadow-(--glass-shadow)"
      style={{
        background:
          "radial-gradient(75% 130% at 52% 58%, #133777 0%, var(--poster-band) 46%, #061737 100%)",
      }}
    >
      <BandArt />
      <div className="grid gap-8 px-6 py-9 sm:px-10 sm:py-11 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center lg:gap-10 lg:px-14 lg:py-14">
        <div className="flex flex-col gap-5 sm:gap-7">
          <h1
            id="poster-title"
            className="text-[clamp(1.75rem,9vw,2.125rem)] leading-[1.06] font-bold tracking-[-0.01em] text-balance sm:text-[clamp(2.25rem,6vw,3rem)] lg:text-[clamp(2rem,3.25vw,3rem)]"
          >
            {POSTER.titleLines.map((line, i) => (
              <span key={line} className="sm:block">
                {line}
                {i < POSTER.titleLines.length - 1 && " "}
              </span>
            ))}
          </h1>
          <p className="flex flex-wrap items-center gap-x-3.5 gap-y-1 text-xl font-bold sm:text-[clamp(1.375rem,3.6vw,1.75rem)] lg:text-[clamp(1.125rem,1.9vw,1.75rem)]">
            {TEAM.map((member, i) => (
              <Fragment key={member.name}>
                {i > 0 && <Diamond className="size-2 bg-poster-sky sm:size-2.5" />}
                <span className="whitespace-nowrap">{member.name}</span>
              </Fragment>
            ))}
          </p>
        </div>
        <div className="flex flex-col gap-4 sm:gap-5 lg:items-end">
          <img
            src={brandUrl("ccis-logo-white.webp")}
            alt={`${POSTER.college}, ${POSTER.university}`}
            width={1440}
            height={304}
            fetchPriority="high"
            className="h-auto w-full max-w-76 sm:max-w-104 lg:w-[min(30rem,34vw)] lg:max-w-none"
          />
          <p className="text-xl font-bold sm:text-[clamp(1.375rem,3.6vw,1.75rem)] lg:text-[clamp(1.125rem,1.9vw,1.75rem)]">
            <span className="text-poster-sky-text">Supervised by</span>{" "}
            <span className="whitespace-nowrap">{POSTER.supervisor}</span>
          </p>
        </div>
      </div>
    </section>
  )
}
