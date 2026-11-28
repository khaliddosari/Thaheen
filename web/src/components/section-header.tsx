import type { ReactNode } from "react"

import { CardHeader } from "@/components/ui/card"

/** Numbered panel header: step number, title, optional status at the far end. */
export function SectionHeader({
  index,
  title,
  caption,
  status,
}: {
  index: string
  title: string
  caption: string
  status?: ReactNode
}) {
  return (
    <CardHeader className="border-b border-primary/15">
      <div className="flex items-center gap-2">
        <span className="font-mono text-xl leading-none font-bold text-primary tabular-nums">
          {index}
        </span>
        <h2 className="text-xl font-bold">{title}</h2>
        {status && <div className="ms-auto">{status}</div>}
      </div>
      <p className="text-sm text-muted-foreground">{caption}</p>
    </CardHeader>
  )
}
