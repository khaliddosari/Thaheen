import { useEffect, useState } from "react"

const NAV = [
  { id: "overview", label: "Overview", short: "Home" },
  { id: "demo", label: "Live demo", short: "Demo" },
  { id: "method", label: "How it works", short: "Method" },
  { id: "results", label: "Results", short: "Results" },
  { id: "conclusion", label: "Conclusion", short: "Recap" },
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
      {/* Only the section tabs, centred. Phones get short labels so all five fit on one line. */}
      <nav
        aria-label="Page sections"
        className="mx-auto flex h-14 w-full max-w-360 items-center justify-center gap-0.5 px-2 sm:gap-1 sm:px-6"
      >
        {NAV.map((item) => (
          <a
            key={item.id}
            href={`#${item.id}`}
            aria-current={active === item.id ? "location" : undefined}
            className="rounded-full px-2.5 py-1.5 text-sm font-medium whitespace-nowrap text-muted-foreground transition-colors hover:text-foreground aria-[current=location]:bg-primary/8 aria-[current=location]:text-primary max-[359px]:px-1.5 sm:px-3.5"
          >
            <span className="sm:hidden">{item.short}</span>
            <span className="hidden sm:inline">{item.label}</span>
          </a>
        ))}
      </nav>
    </header>
  )
}
