import { cn } from "cn"

import { buttonVariants } from "@/components/ui/button"
import { TEAM } from "@/content"
import { BRAND_ICONS } from "@/lib/brand-icons"

export function SiteFooter() {
  return (
    <footer className="border-t border-primary/10 bg-background/65 backdrop-blur-xl backdrop-saturate-150">
      {/* Phones: compact buttons, so both full names sit on one line. */}
      <ul
        aria-label="Team on LinkedIn"
        className="mx-auto flex w-full max-w-360 flex-wrap justify-center gap-2 px-3 py-5 sm:gap-3 sm:px-6"
      >
        {TEAM.map((member) => (
          <li key={member.name}>
            <a
              href={member.linkedin}
              target="_blank"
              rel="noreferrer"
              className={cn(
                buttonVariants({ variant: "outline" }),
                "h-10 gap-1.5 px-2.5 text-xs whitespace-nowrap text-primary sm:h-11 sm:gap-2.5 sm:px-3.5 sm:text-sm"
              )}
            >
              <svg
                viewBox="0 0 24 24"
                aria-hidden="true"
                className="size-4 shrink-0 fill-current sm:size-5"
              >
                <path d={BRAND_ICONS.linkedin} />
              </svg>
              {member.name}
              <span className="sr-only"> on LinkedIn</span>
            </a>
          </li>
        ))}
      </ul>
    </footer>
  )
}
