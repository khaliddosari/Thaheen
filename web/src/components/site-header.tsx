import { useEffect, useState } from "react"
import { Menu as MenuPrimitive } from "@base-ui/react/menu"
import { cn } from "cn"
import { ArrowRight, Menu as MenuIcon } from "lucide-react"

import { Button, buttonVariants } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { PROJECT } from "@/content"

const NAV = [
  { id: "overview", label: "Overview" },
  { id: "method", label: "How it works" },
  { id: "demo", label: "Demo" },
  { id: "results", label: "Results" },
  { id: "stack", label: "Tech stack" },
]
const IDS = NAV.map((item) => item.id)

/**
 * The section being read: the last one whose top has passed a line 30% down the
 * window, or the last section once the page reaches its bottom. Also reports
 * whether the page has scrolled at all.
 */
function useScrollState() {
  const [state, setState] = useState({ active: IDS[0], scrolled: false })
  useEffect(() => {
    let frame = 0
    const update = () => {
      frame = 0
      let active = IDS[0]
      for (const id of IDS) {
        const top = document.getElementById(id)?.getBoundingClientRect().top
        if (top !== undefined && top <= window.innerHeight * 0.3) active = id
      }
      const bottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 2
      const next = {
        active: bottom ? IDS[IDS.length - 1] : active,
        scrolled: window.scrollY > 4,
      }
      setState((prev) =>
        prev.active === next.active && prev.scrolled === next.scrolled
          ? prev
          : next
      )
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener("scroll", schedule, { passive: true })
    window.addEventListener("resize", schedule)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener("scroll", schedule)
      window.removeEventListener("resize", schedule)
    }
  }, [])
  return state
}

export function SiteHeader() {
  const { active, scrolled } = useScrollState()

  return (
    <header
      data-scrolled={scrolled}
      className="sticky top-0 z-30 border-b border-primary/10 bg-background/60 backdrop-blur-xl backdrop-saturate-150 transition-[background-color,box-shadow] duration-200 data-[scrolled=true]:bg-background/75 data-[scrolled=true]:shadow-(--glass-shadow)"
    >
      <div className="mx-auto flex h-16 w-full max-w-5xl items-center gap-6 px-4 sm:px-6">
        <a
          href="#overview"
          aria-label={`${PROJECT.name}, back to top`}
          className="flex shrink-0 items-center gap-3 rounded-lg"
        >
          <img
            src={`${import.meta.env.BASE_URL}favicon.svg`}
            alt=""
            width={36}
            height={36}
            className="size-9 rounded-[10px] shadow-sm"
          />
          <span className="flex flex-col">
            <span className="font-brand text-[1.0625rem] leading-none font-black tracking-[0.16em] text-primary uppercase">
              {PROJECT.name}
            </span>
            <span className="mt-1.5 text-xs leading-none text-muted-foreground">
              Brain signals to images
            </span>
          </span>
        </a>

        <nav
          aria-label="Page sections"
          className="ms-auto hidden items-center gap-1 md:flex"
        >
          {NAV.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              aria-current={active === item.id ? "location" : undefined}
              className="rounded-full px-3.5 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground aria-[current=location]:bg-primary/8 aria-[current=location]:text-primary"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <a
          href="#demo"
          className={cn(buttonVariants(), "hidden h-9 px-3.5 lg:inline-flex")}
        >
          Try the demo
          <ArrowRight data-icon="inline-end" className="rtl:rotate-180" />
        </a>

        {/* Phones: one menu instead of four cramped links. Not modal, so the jump to a section is not undone by a scroll lock. */}
        <DropdownMenu modal={false}>
          <DropdownMenuTrigger
            render={
              <Button
                variant="outline"
                size="icon"
                aria-label="Sections"
                className="ms-auto size-10 md:hidden"
              />
            }
          >
            <MenuIcon />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" sideOffset={8} className="w-56 p-1.5">
            {NAV.map((item) => (
              <MenuPrimitive.LinkItem
                key={item.id}
                href={`#${item.id}`}
                closeOnClick
                aria-current={active === item.id ? "location" : undefined}
                data-slot="dropdown-menu-item"
                className="flex min-h-10 items-center rounded-md px-3 text-base text-foreground outline-hidden select-none data-highlighted:bg-accent data-highlighted:text-accent-foreground aria-[current=location]:font-bold aria-[current=location]:text-primary"
              >
                {item.label}
              </MenuPrimitive.LinkItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}
