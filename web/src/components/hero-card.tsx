import { cn } from "cn"
import { ArrowDown } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { brandUrl, CREDITS, PROJECT, TEAM } from "@/content"

export function HeroCard() {
  return (
    <Card
      id="overview"
      className="scroll-mt-20 [--card-spacing:--spacing(6)] sm:[--card-spacing:--spacing(10)]"
    >
      <CardContent className="flex flex-col items-center gap-5 text-center">
        <div className="flex w-full flex-col items-center gap-3 border-b border-primary/15 pb-5">
          <img
            src={brandUrl("ccis-logo.webp")}
            alt="College of Computer and Information Sciences, Imam Mohammad Ibn Saud Islamic University"
            width={1440}
            height={304}
            className="h-auto w-full max-w-md"
          />
          <p className="max-w-xl text-sm font-medium text-balance text-muted-foreground">
            {PROJECT.attribution}
          </p>
        </div>

        <h1>
          <img
            src={brandUrl("thaheen-logo.svg")}
            alt={`${PROJECT.name} ${PROJECT.arabicName}`}
            width={2849}
            height={1651}
            className="h-auto w-64 sm:w-96"
          />
        </h1>
        <p className="text-xl font-medium text-balance text-primary">
          {PROJECT.tagline}
        </p>
        <p className="max-w-2xl text-base text-balance text-muted-foreground">
          {PROJECT.description}
        </p>

        <ul
          aria-label="Team"
          className="grid w-full max-w-xl gap-3 sm:grid-cols-2"
        >
          {TEAM.map((member) => (
            <li
              key={member.id}
              className="min-w-0 rounded-xl bg-white/55 p-3 ring-1 ring-(--glass-edge)"
            >
              <p className="text-base font-bold">{member.name}</p>
              <p className="font-mono text-sm text-muted-foreground">
                ID {member.id}
              </p>
            </li>
          ))}
        </ul>
        <p className="text-sm text-muted-foreground">
          Supervised by{" "}
          <span className="font-bold text-foreground">
            {PROJECT.supervisor}
          </span>
        </p>

        <div className="flex flex-wrap justify-center gap-2">
          <a href="#demo" className={cn(buttonVariants(), "h-10 px-4")}>
            Try the demo
            <ArrowDown data-icon="inline-end" />
          </a>
          <a
            href="#method"
            className={cn(buttonVariants({ variant: "outline" }), "h-10 px-4")}
          >
            How it works
          </a>
        </div>
        <p className="max-w-2xl border-t border-primary/15 pt-4 text-xs text-muted-foreground">
          {CREDITS}
        </p>
      </CardContent>
    </Card>
  )
}
