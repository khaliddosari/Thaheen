import { cn } from "cn"
import { ArrowUpRight } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { PROJECT, TEAM } from "@/content"

export function SiteFooter() {
  return (
    <footer className="border-t border-primary/10 bg-background/65 backdrop-blur-xl backdrop-saturate-150">
      <div className="mx-auto flex w-full max-w-5xl flex-col items-center gap-3 px-4 py-6 sm:flex-row sm:px-6">
        <p className="text-sm text-muted-foreground">
          {PROJECT.name} · <span lang="ar">{PROJECT.arabicName}</span>
        </p>
        <ul
          aria-label="Team on LinkedIn"
          className="flex flex-wrap justify-center gap-2 sm:ms-auto"
        >
          {TEAM.map((member) => (
            <li key={member.id}>
              <a
                href={member.linkedin}
                target="_blank"
                rel="noreferrer"
                className={cn(
                  buttonVariants({ variant: "outline" }),
                  "h-10 sm:h-9"
                )}
              >
                {member.name} on LinkedIn
                <ArrowUpRight data-icon="inline-end" />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  )
}
