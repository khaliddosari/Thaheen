import { cn } from "cn"
import { ArrowDown, Database, Sparkles, Waypoints } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { brandUrl, BUILT_ON, PROJECT, TEAM } from "@/content"

const BUILT_ON_ICONS = [Database, Waypoints, Sparkles]

const PEOPLE = [
  ...TEAM.map((m) => ({ name: m.name, role: "Student", id: m.id })),
  { name: PROJECT.supervisor, role: "Supervisor", id: undefined },
]

/** Three nodes on one link: the logo's network, as an ornament. */
function NodesOrnament() {
  const diamond = (x: number) =>
    `M${x} 1L${x + 6} 7L${x} 13L${x - 6} 7Z`
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 78 14"
      className="h-3.5 w-19.5 text-chart-1"
    >
      <path d="M13 7H65" stroke="currentColor" strokeOpacity="0.35" />
      <path d={diamond(7)} className="fill-chart-1" />
      <path d={diamond(39)} className="fill-chart-3" />
      <path d={diamond(71)} className="fill-chart-2" />
    </svg>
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

      <CardContent className="grid gap-8 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:gap-14">
        {/* What it is */}
        <div className="flex min-w-0 flex-col items-start gap-5 lg:justify-center">
          <NodesOrnament />
          <p className="font-brand text-4xl leading-[1.1] font-black text-balance text-primary sm:text-5xl 2xl:text-6xl">
            {PROJECT.tagline}
          </p>
          <p className="max-w-2xl text-lg text-muted-foreground">
            {PROJECT.description}
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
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

        {/* Who made it: the college, then the team as nodes on one link, like the logo.
            Tablets set the two side by side; the desktop column stacks them again. */}
        <section
          aria-label="Team"
          className="flex min-w-0 flex-col gap-5 rounded-2xl bg-white/55 p-5 ring-1 ring-(--glass-edge) sm:grid sm:grid-cols-2 sm:items-center sm:gap-6 sm:p-6 lg:flex lg:items-stretch lg:gap-5 lg:self-center"
        >
          <img
            src={brandUrl("ccis-logo.webp")}
            alt={PROJECT.attribution}
            width={1440}
            height={304}
            className="h-auto w-full max-w-80"
          />
          <ul className="flex flex-col gap-5 border-t border-primary/15 pt-5 sm:border-s sm:border-t-0 sm:ps-6 sm:pt-0 lg:border-s-0 lg:border-t lg:ps-0 lg:pt-5">
            {PEOPLE.map((person) => (
              <li
                key={person.name}
                className="relative flex items-start gap-4 not-last:before:absolute not-last:before:inset-s-[5.5px] not-last:before:top-6 not-last:before:-bottom-5 not-last:before:w-px not-last:before:bg-linear-to-b not-last:before:from-chart-1/60 not-last:before:to-chart-2/60"
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "mt-1.5 size-3 shrink-0 rotate-45 rounded-xs",
                    person.id ? "bg-chart-1" : "bg-chart-2"
                  )}
                />
                <div className="min-w-0">
                  <p className="text-base font-bold">{person.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {person.role}
                    {person.id && (
                      <>
                        {" · "}
                        <span className="font-mono">ID {person.id}</span>
                      </>
                    )}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        {/* What it stands on */}
        <div className="flex min-w-0 flex-col gap-3 border-t border-primary/15 pt-6 lg:col-span-2">
          <p className="text-sm font-bold">Built on</p>
          <ul className="grid gap-3 lg:grid-cols-3">
            {BUILT_ON.map((item, i) => {
              const Icon = BUILT_ON_ICONS[i]
              return (
                <li
                  key={item.name}
                  className="flex min-w-0 items-center gap-3 rounded-xl bg-white/55 p-3.5 ring-1 ring-(--glass-edge)"
                >
                  <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-primary/8 text-primary">
                    <Icon aria-hidden="true" className="size-5" />
                  </span>
                  <span className="flex min-w-0 flex-col">
                    <span className="text-xs text-muted-foreground">
                      {item.kind}
                    </span>
                    <span className="text-sm font-bold">{item.name}</span>
                    <span className="text-xs text-muted-foreground">
                      {item.source}
                    </span>
                  </span>
                </li>
              )
            })}
          </ul>
        </div>
      </CardContent>
    </Card>
  )
}
