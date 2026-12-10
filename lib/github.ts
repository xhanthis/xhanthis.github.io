import { fetchWithRetry } from "./fetch-retry"

const GITHUB_USER = "xhanthis"

export interface ContributionDay {
  date: string
  level: number
}

export interface Contributions {
  total: number
  days: ContributionDay[]
}

/**
 * Read GitHub's public contribution calendar markup into a total and one level (0–4) per day.
 * @param html - The HTML fragment github.com serves at /users/<name>/contributions
 * @returns Total for the last year and days oldest first, or null when the markup has no days or no total
 * Handles: attribute order changes, duplicate dates (last one wins), unrelated table cells
 */
export function parseContributions(html: string): Contributions | null {
  const levelByDate = new Map<string, number>()
  for (const [tag] of html.matchAll(/<td\b[^>]*>/g)) {
    const date = /\bdata-date="(\d{4}-\d{2}-\d{2})"/.exec(tag)?.[1]
    const level = /\bdata-level="([0-4])"/.exec(tag)?.[1]
    if (date && level) levelByDate.set(date, Number(level))
  }
  const total = /([\d,]+)\s+contributions?\s+in the last year/.exec(html)?.[1]
  if (levelByDate.size === 0 || !total) return null

  return {
    total: Number(total.replace(/,/g, "")),
    days: [...levelByDate.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([date, level]) => ({ date, level })),
  }
}

/**
 * Fetch the public GitHub contribution calendar for the last year at build time. Uses the same
 * fragment the profile page draws, so no token is needed; the daily rebuild keeps it fresh.
 * @returns Parsed contributions, or null when GitHub can't be reached or its markup changed
 * Handles: network failures and timeouts (via fetchWithRetry), unexpected markup
 */
export async function getContributions(): Promise<Contributions | null> {
  try {
    const html = await fetchWithRetry(
      `https://github.com/users/${GITHUB_USER}/contributions`,
      { accept: "text/html" },
      (res) => res.text(),
    )
    const contributions = parseContributions(html)
    if (!contributions) console.warn("[github] contribution markup not recognised")
    return contributions
  } catch (error) {
    console.warn("[github] fetch failed:", error instanceof Error ? error.message : "unknown error")
    return null
  }
}
