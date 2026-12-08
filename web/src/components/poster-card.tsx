import type { ReactNode } from "react"
import { cn } from "cn"

import { Card } from "@/components/ui/card"

/** A small rotated square: the poster's bullet and heading mark. */
export function Diamond({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn("inline-block shrink-0 rotate-45 rounded-[1px]", className)}
    />
  )
}

/** The poster's section heading: a blue diamond, then the title in navy. */
export function PosterTitle({
  id,
  children,
  className,
}: {
  id?: string
  children: ReactNode
  className?: string
}) {
  return (
    <h2
      id={id}
      className={cn(
        "flex items-start gap-3 text-2xl leading-tight font-bold text-primary sm:text-[1.75rem] lg:text-[clamp(1.5rem,2.2vw,1.75rem)]",
        className
      )}
    >
      {/* Centred on the first line, so a heading that wraps keeps its mark beside line one. */}
      <Diamond className="mt-[calc(0.625em-5px)] size-2.5 bg-poster-blue sm:mt-[calc(0.625em-6px)] sm:size-3" />
      {children}
    </h2>
  )
}

/** One poster panel: a white glass card with a diamond heading. */
export function PosterCard({
  id,
  title,
  aside,
  className,
  children,
}: {
  id?: string
  title: string
  /** Shown at the far end of the heading row, such as a legend or a status. */
  aside?: ReactNode
  className?: string
  children: ReactNode
}) {
  return (
    <Card
      id={id}
      className={cn(
        "scroll-mt-20 gap-4 px-5 py-6 text-base sm:gap-5 sm:px-7 sm:py-7",
        className
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <PosterTitle>{title}</PosterTitle>
        {aside}
      </div>
      {children}
    </Card>
  )
}

/** Poster text, with its [1] and [2] turned into links to the references. */
export function Cited({ text }: { text: string }) {
  return text.split(/(\[\d\])/).map((part, i) => {
    const ref = /^\[(\d)\]$/.exec(part)?.[1]
    return ref ? (
      <a
        key={i}
        href={`#ref-${ref}`}
        aria-label={`reference ${ref}`}
        className="rounded-sm font-medium text-poster-blue underline-offset-2 hover:underline"
      >
        {part}
      </a>
    ) : (
      part
    )
  })
}

/** Body text set as on the poster's panels. */
export const bodyText = "text-[1.0625rem] leading-relaxed text-foreground/90 sm:text-lg"
