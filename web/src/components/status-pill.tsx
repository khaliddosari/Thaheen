import { cn } from "cn"

import { Badge } from "@/components/ui/badge"

export type Tone = "idle" | "running" | "done"

const toneClass: Record<Tone, string> = {
  idle: "bg-slate-100 text-slate-700 border-slate-300",
  running: "bg-blue-100 text-blue-900 border-blue-300",
  done: "bg-green-100 text-green-900 border-green-300",
}

const dotClass: Record<Tone, string> = {
  idle: "bg-slate-400",
  running: "bg-blue-600",
  done: "bg-green-600",
}

export function StatusPill({
  label,
  tone,
  className,
}: {
  label: string
  tone: Tone
  className?: string
}) {
  return (
    <Badge
      variant="outline"
      className={cn(
        "shrink-0 gap-1.5 font-mono text-xs uppercase rtl:font-sans",
        toneClass[tone],
        className
      )}
    >
      <span aria-hidden="true" className="relative flex size-1.5">
        {tone === "running" && (
          <span
            className={cn(
              "absolute inline-flex size-full rounded-full opacity-60 motion-safe:animate-ping",
              dotClass[tone]
            )}
          />
        )}
        <span
          className={cn(
            "relative inline-flex size-1.5 rounded-full",
            dotClass[tone]
          )}
        />
      </span>
      {label}
    </Badge>
  )
}
