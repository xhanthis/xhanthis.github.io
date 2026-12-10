import Link from "next/link"
import type { Contributions } from "@/lib/github"

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
const PROFILE_URL = "https://github.com/xhanthis"

/**
 * GitHub contribution map: one square per day for the last year, columns are weeks starting Sunday,
 * shaded by GitHub's own 0–4 level, with month names under the week each month starts in.
 * @param contributions - Parsed calendar from the build, or null when GitHub could not be reached
 * Handles: GitHub unavailable (note plus profile link), a year that does not start on a Sunday
 * (leading blank squares), month labels that would collide at the left edge
 */
export default function ContributionMap({ contributions }: { contributions: Contributions | null }) {
  const profileLink = (
    <Link href={PROFILE_URL} target="_blank" rel="noopener noreferrer">
      github.com/xhanthis
    </Link>
  )
  if (!contributions || contributions.days.length === 0) {
    return <p className="muted-note">GitHub activity couldn&rsquo;t load this time. It refreshes daily. See {profileLink}.</p>
  }

  const leadingBlanks = new Date(`${contributions.days[0].date}T00:00:00Z`).getUTCDay()
  const cells = [...Array<null>(leadingBlanks).fill(null), ...contributions.days]
  const weekCount = Math.ceil(cells.length / 7)

  const labels: { week: number; month: string }[] = []
  for (let week = 0; week < weekCount; week++) {
    const firstDay = cells.slice(week * 7, week * 7 + 7).find((cell) => cell !== null)
    if (!firstDay) continue
    const month = Number(firstDay.date.slice(5, 7)) - 1
    const previous = labels[labels.length - 1]
    if (previous && MONTHS.indexOf(previous.month) === month) continue
    if (previous && week - previous.week < 3) labels.pop()
    labels.push({ week, month: MONTHS[month] })
  }

  const total = contributions.total.toLocaleString("en-US")

  return (
    <>
      <p className="gh-sum">
        <b>{total}</b> contribution{contributions.total === 1 ? "" : "s"} on GitHub in the last year
      </p>
      <div className="gh" style={{ ["--weeks" as string]: weekCount }}>
        <div className="gh-grid" role="img" aria-label={`GitHub contribution map: ${total} contributions in the last year`}>
          {cells.map((cell, index) => (
            <i key={cell?.date ?? `blank-${index}`} className={cell ? `l${cell.level}` : "x"} />
          ))}
        </div>
        <div className="gh-months" aria-hidden="true">
          {labels.map((label, index) => (
            <span key={label.week} className={index % 2 ? "alt" : undefined} style={{ gridColumn: label.week + 1 }}>
              {label.month}
            </span>
          ))}
        </div>
      </div>
      <div className="gh-key" aria-hidden="true">
        Less <i className="l0" /> <i className="l1" /> <i className="l2" /> <i className="l3" /> <i className="l4" /> More
      </div>
      <p className="more">{profileLink}</p>
    </>
  )
}
