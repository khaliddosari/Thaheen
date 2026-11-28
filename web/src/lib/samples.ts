import data from "@/data/samples.json"

export type Sample = (typeof data)[number]

export const SAMPLES: Sample[] = data

export const sampleUrl = (file: string) =>
  `${import.meta.env.BASE_URL}samples/${file}`

const STORAGE_KEY = "seen-samples"

/** Ids already shown to this visitor, kept across reloads where storage allows. */
export function loadSeen(): Set<string> {
  try {
    return new Set(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]"))
  } catch {
    return new Set()
  }
}

export function saveSeen(seen: Set<string>) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([...seen]))
  } catch {
    // Private windows can refuse storage; repeats are then only avoided until reload.
  }
}

/**
 * Random pick that does not repeat a sample until every one in `pool` has been
 * shown. Also avoids the same photo, then the same object, twice in a row.
 * Adds the pick to `seen`.
 */
export function pickSample(
  pool: Sample[],
  last: Sample | null,
  seen: Set<string>
): Sample {
  let fresh = pool.filter((s) => !seen.has(s.id))
  if (fresh.length === 0) {
    pool.forEach((s) => seen.delete(s.id))
    fresh = pool
  }
  const prefer = (list: Sample[], keep: (s: Sample) => boolean) => {
    const kept = list.filter(keep)
    return kept.length > 0 ? kept : list
  }
  let candidates = prefer(fresh, (s) => s.real !== last?.real)
  candidates = prefer(candidates, (s) => s.label !== last?.label)

  const choice = candidates[Math.floor(Math.random() * candidates.length)]
  seen.add(choice.id)
  return choice
}
