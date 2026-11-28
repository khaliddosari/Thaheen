import { SectionHeader } from "@/components/section-header"
import { Card, CardContent } from "@/components/ui/card"
import { PRETRAINED, STACK } from "@/content"
import { BRAND_ICONS } from "@/lib/brand-icons"

export function StackCard() {
  return (
    <Card id="stack" className="scroll-mt-20">
      <SectionHeader
        index="4"
        title="Tech stack"
        caption="The tools behind the model and this site."
      />
      <CardContent className="flex flex-col gap-5">
        <div className="grid gap-5 lg:grid-cols-2 lg:gap-6">
          {STACK.map((group) => (
            <section
              key={group.group}
              aria-labelledby={`stack-${group.group}`}
              className="flex min-w-0 flex-col gap-3"
            >
              <h3 id={`stack-${group.group}`} className="text-base font-bold">
                {group.group}
              </h3>
              <ul className="grid auto-rows-fr grid-cols-2 gap-3 sm:grid-cols-3">
                {group.tools.map((tool) => (
                  <li
                    key={tool.name}
                    className="flex min-w-0 flex-col items-center gap-2.5 rounded-xl bg-white/55 px-2 py-4 text-center ring-1 ring-(--glass-edge)"
                  >
                    {/* Decorative: the name below says what it is. */}
                    <svg
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                      className="size-8 fill-current text-primary"
                    >
                      <path d={BRAND_ICONS[tool.icon]} />
                    </svg>
                    <span className="flex min-w-0 flex-col">
                      <span className="text-sm font-bold">{tool.name}</span>
                      <span className="text-xs text-balance text-muted-foreground">
                        {tool.role}
                      </span>
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
        <p className="border-t border-primary/15 pt-3 text-sm text-muted-foreground">
          <span className="font-bold text-foreground">Pretrained models: </span>
          {PRETRAINED}
        </p>
      </CardContent>
    </Card>
  )
}
