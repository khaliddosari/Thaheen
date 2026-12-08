import { bodyText, Cited, PosterCard } from "@/components/poster-card"
import { METHODOLOGY } from "@/content"

// The poster's two heads, traced from the printed PDF in a 626 x 658 box: a head in profile
// facing right, with the sensors on the side that faces us. Both heads share the outline
// and the sensor positions; only the colours differ.

const HEAD =
  "M422 27 378 11 369 10 361 7 339 3 324 3 301 0 274 1 238 5 196 16 158 32 123 54 97 75 " +
  "76 96 57 119 31 159 22 178 18 192 14 200 3 243 0 272 0 317 3 343 10 376 31 429 47 456 " +
  "62 477 66 480 74 492 94 511 97 516 98 635 101 644 111 654 122 657 369 657 380 654 388 " +
  "647 392 639 393 597 396 592 489 590 507 580 517 568 525 547 525 430 527 427 604 426 618 " +
  "420 624 412 625 398 620 375 617 370 615 354 601 305 596 278 585 241 578 209 567 176 556 " +
  "153 533 116 521 103 516 95 501 80 460 48Z"

type Point = [x: number, y: number]

/** The 20 sensors at the back of the head that the 20-sensor model keeps. */
const KEPT: Point[] = [
  [150, 65], [113, 91], [78, 123], [161, 118], [122, 143], [86, 173], [170, 171],
  [54, 207], [130, 194], [91, 222], [178, 223], [31, 247], [134, 245], [92, 271],
  [152, 287], [31, 294], [109, 305], [68, 327], [177, 329], [128, 340],
]

/** The rest of the cap. */
const DROPPED: Point[] = [
  [238, 32], [285, 26], [331, 27], [379, 35], [194, 45], [422, 49], [250, 87], [296, 81],
  [343, 80], [389, 87], [204, 99], [433, 99], [308, 134], [355, 133], [476, 120],
  [214, 152], [261, 141], [403, 138], [449, 149], [516, 145], [322, 187], [371, 184],
  [422, 187], [225, 206], [273, 194], [469, 194], [533, 188], [378, 235], [423, 232],
  [470, 230], [517, 231], [241, 259], [286, 249], [332, 240], [195, 272], [370, 287],
  [417, 277], [467, 266], [272, 308], [321, 298], [225, 318],
]

const SENSOR_R = 13
const UNUSED_R = 7.6

function Head({
  label,
  description,
  only20 = false,
}: {
  label: string
  description: string
  only20?: boolean
}) {
  return (
    <figure className="flex min-w-0 flex-col items-center gap-3">
      <svg
        viewBox="0 0 626 658"
        role="img"
        aria-label={description}
        className="h-auto w-full max-w-44"
      >
        <path d={HEAD} fill="var(--poster-mist)" />
        {DROPPED.map(([x, y]) => (
          <circle
            key={`${x}-${y}`}
            cx={x}
            cy={y}
            r={only20 ? UNUSED_R : SENSOR_R}
            fill={only20 ? "var(--poster-pale-dot)" : "var(--poster-navy)"}
          />
        ))}
        {KEPT.map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r={SENSOR_R} fill="var(--poster-navy)" />
        ))}
      </svg>
      <figcaption className="text-lg font-bold text-primary sm:text-xl">{label}</figcaption>
    </figure>
  )
}

export function MethodologyCard({ className }: { className?: string }) {
  return (
    <PosterCard title="Methodology" className={className}>
      <p className={bodyText}>
        <Cited text={METHODOLOGY} />
      </p>
      <div className="mt-auto grid grid-cols-2 gap-4 pt-3 sm:gap-8">
        <Head
          label="128 sensors"
          description="A head in profile with sensors spread over the whole scalp"
        />
        <Head
          only20
          label="20 sensors"
          description="The same head with only the 20 sensors at the back of the head in use; the rest are greyed out"
        />
      </div>
    </PosterCard>
  )
}
