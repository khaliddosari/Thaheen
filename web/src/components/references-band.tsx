import { REFERENCES } from "@/content"

/** An arXiv id in a reference becomes a link to the paper. */
function Reference({ text }: { text: string }) {
  return text.split(/(arXiv:\d{4}\.\d{4,5})/).map((part, i) =>
    part.startsWith("arXiv:") ? (
      <a
        key={i}
        href={`https://arxiv.org/abs/${part.slice(6)}`}
        target="_blank"
        rel="noreferrer"
        className="rounded-sm underline decoration-white/35 underline-offset-2 hover:decoration-white"
      >
        {part}
      </a>
    ) : (
      part
    )
  )
}

/** The poster's navy footer band: its two references, which [1] and [2] link to. */
export function ReferencesBand() {
  return (
    <section
      aria-labelledby="references-title"
      className="rounded-xl bg-poster-navy px-6 py-6 text-poster-ink shadow-(--glass-shadow) sm:px-10 sm:py-7 lg:px-14"
    >
      <div className="grid gap-3 sm:grid-cols-[auto_minmax(0,1fr)] sm:items-center sm:gap-10">
        <h2
          id="references-title"
          className="text-sm font-bold tracking-[0.14em] text-poster-sky-text uppercase sm:text-base"
        >
          References
        </h2>
        <ol className="flex flex-col gap-1.5 text-sm leading-relaxed sm:text-base">
          {REFERENCES.map((reference, i) => (
            <li
              key={reference}
              id={`ref-${i + 1}`}
              className="-mx-2 scroll-mt-24 rounded-md px-2 transition-colors target:bg-white/12"
            >
              [{i + 1}] <Reference text={reference} />
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
