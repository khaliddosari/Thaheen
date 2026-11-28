import { cn } from "cn"

import { buttonVariants } from "@/components/ui/button"
import { TEAM } from "@/content"
import { BRAND_ICONS } from "@/lib/brand-icons"

export function SiteFooter() {
  return (
    <footer className="border-t border-primary/10 bg-background/65 backdrop-blur-xl backdrop-saturate-150">
      <ul
        aria-label="Team on LinkedIn"
        className="mx-auto flex w-full max-w-360 justify-center gap-3 px-4 py-5 sm:px-6"
      >
        {TEAM.map((member) => (
          <li key={member.id}>
            <a
              href={member.linkedin}
              target="_blank"
              rel="noreferrer"
              aria-label={`${member.name} on LinkedIn`}
              title={member.name}
              className={cn(
                buttonVariants({ variant: "outline", size: "icon" }),
                "size-11 text-primary"
              )}
            >
              <svg
                viewBox="0 0 24 24"
                aria-hidden="true"
                className="size-5 fill-current"
              >
                <path d={BRAND_ICONS.linkedin} />
              </svg>
            </a>
          </li>
        ))}
      </ul>
    </footer>
  )
}
