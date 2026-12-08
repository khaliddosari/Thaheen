import { DemoCard } from "@/components/demo-card"
import { DreamDiffusionCard } from "@/components/dreamdiffusion-card"
import { MethodologyCard } from "@/components/methodology-card"
import { LinksCard, PipelineCard } from "@/components/pipeline-card"
import { PosterBand } from "@/components/poster-band"
import { ReferencesBand } from "@/components/references-band"
import { ResultsCard } from "@/components/results-card"
import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"
import { ClosingCards, IntroCards } from "@/components/text-cards"

// The page is the poster, row by row, with the live demo the poster's QR code points to
// added after the pipeline.
export default function App() {
  return (
    <div className="flex min-h-svh flex-col">
      <SiteHeader />
      <main className="mx-auto flex w-full max-w-360 flex-1 flex-col gap-5 px-4 py-6 sm:px-6 lg:py-10">
        <PosterBand />
        <IntroCards />
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(20rem,24%)]">
          <PipelineCard />
          <LinksCard />
        </div>
        <DemoCard />
        <DreamDiffusionCard />
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
          <MethodologyCard />
          <ResultsCard />
        </div>
        <ClosingCards />
        <ReferencesBand />
      </main>
      <SiteFooter />
    </div>
  )
}
