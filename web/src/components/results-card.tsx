import { cn } from "cn"

import { SectionHeader } from "@/components/section-header"
import { Card, CardContent } from "@/components/ui/card"
import { RESULTS, RESULTS_CAVEAT } from "@/content"

export function ResultsCard({ className }: { className?: string }) {
  return (
    <Card id="results" className={cn("scroll-mt-20", className)}>
      <SectionHeader
        index="3"
        title="Results"
        caption="Our best model (128 channels) on the held-out recordings of its best test participant."
      />
      <CardContent className="flex flex-col gap-4">
        <dl className="grid gap-3 sm:grid-cols-3">
          {RESULTS.map((metric) => (
            <div
              key={metric.label}
              className="flex min-w-0 flex-col gap-2 rounded-xl bg-white/55 p-4 ring-1 ring-(--glass-edge)"
            >
              <dt className="text-sm font-medium">{metric.label}</dt>
              <dd className="text-4xl font-bold">{metric.value}</dd>
              {metric.percent !== undefined && (
                <dd className="flex flex-col gap-1">
                  {/* Meter on a 0–100% scale, with a tick where guessing lands. */}
                  <span
                    aria-hidden="true"
                    className="relative h-2 rounded-full bg-chart-1/15"
                  >
                    <span
                      className="absolute inset-y-0 start-0 rounded-full bg-chart-1"
                      style={{ width: `${metric.percent}%` }}
                    />
                    <span
                      className="absolute -inset-y-1 w-0.5 bg-foreground"
                      style={{ insetInlineStart: `${metric.chance}%` }}
                    />
                  </span>
                  <span className="text-xs text-muted-foreground">
                    Random guessing: {metric.chance}% (marker)
                  </span>
                </dd>
              )}
              <dd className="text-xs text-muted-foreground">{metric.note}</dd>
            </div>
          ))}
        </dl>
        <p className="border-t border-primary/15 pt-3 text-sm text-muted-foreground">
          {RESULTS_CAVEAT}
        </p>
      </CardContent>
    </Card>
  )
}
