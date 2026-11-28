import { DemoCard } from "@/components/demo-card"
import { HeroCard } from "@/components/hero-card"
import { MethodCard } from "@/components/method-card"
import { ResultsCard } from "@/components/results-card"
import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"
import { StackCard } from "@/components/stack-card"

export default function App() {
  return (
    <div className="flex min-h-svh flex-col">
      <SiteHeader />
      <main className="mx-auto flex w-full max-w-360 flex-1 flex-col gap-5 px-4 py-6 sm:px-6 lg:py-10">
        <HeroCard />
        <MethodCard />
        {/* The demo and its results read as one joined unit. */}
        <div id="demo" className="flex scroll-mt-20 flex-col gap-1">
          <DemoCard className="rounded-b-sm" />
          <ResultsCard className="rounded-t-sm" />
        </div>
        <StackCard />
      </main>
      <SiteFooter />
    </div>
  )
}
