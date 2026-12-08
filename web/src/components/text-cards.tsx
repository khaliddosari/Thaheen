import { cn } from "cn"

import { bodyText, Cited, Diamond, PosterCard } from "@/components/poster-card"
import {
  CONCLUSION,
  FUTURE_WORK,
  INTRODUCTION,
  OBJECTIVES,
  PROBLEM,
} from "@/content"

/** The poster's first row: Introduction, Problem Statement and Objectives. */
export function IntroCards() {
  return (
    <div className="grid gap-5 lg:grid-cols-3">
      <PosterCard title="Introduction">
        <p className={bodyText}>{INTRODUCTION}</p>
      </PosterCard>
      <PosterCard title="Problem Statement">
        <p className={bodyText}>{PROBLEM}</p>
      </PosterCard>
      <PosterCard title="Objectives">
        <ul className={cn(bodyText, "flex flex-col gap-2")}>
          {OBJECTIVES.map((objective) => (
            <li key={objective} className="flex gap-3">
              <Diamond className="mt-[0.66em] size-[0.36em] bg-poster-sky" />
              <span>
                <Cited text={objective} />
              </span>
            </li>
          ))}
        </ul>
      </PosterCard>
    </div>
  )
}

/** The poster's last row: Conclusion and Future Work. */
export function ClosingCards() {
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <PosterCard id="conclusion" title="Conclusion">
        <p className={bodyText}>{CONCLUSION}</p>
      </PosterCard>
      <PosterCard title="Future Work">
        <p className={bodyText}>{FUTURE_WORK}</p>
      </PosterCard>
    </div>
  )
}
