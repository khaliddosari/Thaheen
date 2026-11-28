import { cn } from "cn"
import { ArrowDown } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { brandUrl, CREDITS, PROJECT, TEAM } from "@/content"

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
          className="block aspect-[4/3] w-full object-cover sm:aspect-[16/10] lg:aspect-[2/1]"
        />
      </h1>
      <CardContent className="flex flex-col items-center gap-5 text-center">
        <div className="flex w-full justify-center border-b border-primary/15 pb-5">
          <img
            src={brandUrl("ccis-logo.webp")}
            alt={PROJECT.attribution}
            width={1440}
            height={304}
            className="h-auto w-full max-w-md"
          />
        </div>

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
