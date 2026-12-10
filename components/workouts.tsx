import Link from "next/link"
import type { LoggedWorkout } from "@/lib/hevy"

const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000
const DAY_MS = 24 * 60 * 60 * 1000
const WEEK_MS = 7 * DAY_MS
const WEEKS_SHOWN = 13
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
const MONTHS_LONG = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]

interface WeekBucket {
  start: number
  strength: number
  cardio: number
}

/**
 * Shift a UTC timestamp so its UTC getters read India time.
 * @param iso - ISO timestamp
 * @returns Date whose getUTC* methods return IST wall-clock values
 */
function toIst(iso: string | number): Date {
  return new Date(new Date(iso).getTime() + IST_OFFSET_MS)
}

/**
 * Monday 00:00 IST of the week holding a moment, in IST-shifted milliseconds.
 * @param istMs - Moment already shifted by IST_OFFSET_MS
 */
function mondayOf(istMs: number): number {
  const day = new Date(istMs)
  const midnight = Date.UTC(day.getUTCFullYear(), day.getUTCMonth(), day.getUTCDate())
  return midnight - ((day.getUTCDay() + 6) % 7) * DAY_MS
}

/**
 * Minutes as "45 min" or "1 h 20 min".
 * @param minutes - Whole minutes
 */
function formatMinutes(minutes: number): string {
  if (minutes < 60) return `${minutes} min`
  const rest = minutes % 60
  return rest ? `${Math.floor(minutes / 60)} h ${rest} min` : `${minutes / 60} h`
}

/**
 * Bucket workouts into the last WEEKS_SHOWN IST weeks (Monday start), split into strength and cardio minutes.
 * @param workouts - All logged workouts
 * @param nowMs - Reference "now" (the build time)
 * @returns Oldest-first weekly buckets; weeks with no workouts are zero
 */
function weeklyMinutes(workouts: LoggedWorkout[], nowMs: number): WeekBucket[] {
  const firstWeek = mondayOf(nowMs + IST_OFFSET_MS) - (WEEKS_SHOWN - 1) * WEEK_MS
  const weeks: WeekBucket[] = Array.from({ length: WEEKS_SHOWN }, (_, index) => ({
    start: firstWeek + index * WEEK_MS,
    strength: 0,
    cardio: 0,
  }))
  for (const workout of workouts) {
    const index = Math.floor((mondayOf(toIst(workout.startedAt).getTime()) - firstWeek) / WEEK_MS)
    if (index < 0 || index >= WEEKS_SHOWN) continue
    weeks[index].cardio += workout.cardioMinutes
    weeks[index].strength += workout.minutes - workout.cardioMinutes
  }
  return weeks
}

/**
 * Stacked weekly bar chart of minutes trained (strength + cardio) over roughly three months.
 * Plain HTML bars so labels stay readable at phone widths; each bar's title gives exact numbers.
 * @param weeks - Oldest-first weekly buckets
 */
function WeeklyChart({ weeks }: { weeks: WeekBucket[] }) {
  const busiest = Math.max(...weeks.map((week) => week.strength + week.cardio))
  const scaleMax = Math.max(60, Math.ceil(busiest / 30) * 30)
  const weekLabel = (start: number) => {
    const date = new Date(start)
    return `${date.getUTCDate()} ${MONTHS[date.getUTCMonth()]}`
  }
  const total = weeks.reduce((sum, week) => sum + week.strength + week.cardio, 0)

  return (
    <figure className="wk">
      <div
        className="wk-plot"
        role="img"
        aria-label={`Minutes trained per week over the last ${WEEKS_SHOWN} weeks, ${formatMinutes(total)} in total.`}
      >
        <span className="wk-grid" style={{ bottom: "100%" }}>
          <i>{formatMinutes(scaleMax)}</i>
        </span>
        <span className="wk-grid" style={{ bottom: "50%" }}>
          <i>{formatMinutes(scaleMax / 2)}</i>
        </span>
        <div className="wk-cols">
          {weeks.map((week) => {
            const weekTotal = week.strength + week.cardio
            const tip = weekTotal
              ? `Week of ${weekLabel(week.start)}: ${formatMinutes(weekTotal)} (strength ${week.strength} min, cardio ${week.cardio} min)`
              : `Week of ${weekLabel(week.start)}: rest week`
            return (
              <div className="wk-col" key={week.start} title={tip}>
                {week.cardio > 0 && (
                  <span className="wk-bar cardio" style={{ height: `${(week.cardio / scaleMax) * 100}%` }} />
                )}
                {week.strength > 0 && (
                  <span className="wk-bar strength" style={{ height: `${(week.strength / scaleMax) * 100}%` }} />
                )}
              </div>
            )
          })}
        </div>
      </div>
      <div className="wk-x" aria-hidden="true">
        {weeks.map((week, index) => (
          <span key={week.start}>{(WEEKS_SHOWN - 1 - index) % 3 === 0 ? weekLabel(week.start) : ""}</span>
        ))}
      </div>
      <figcaption className="wk-key">
        <span>
          <i className="sw strength" />
          Strength
        </span>
        <span>
          <i className="sw cardio" />
          Cardio
        </span>
        <span className="wk-unit">minutes per week</span>
      </figcaption>
    </figure>
  )
}

/**
 * Workouts inside the chart's window (the last WEEKS_SHOWN weeks before the build).
 * @param workouts - All logged workouts
 * @param builtAt - Build timestamp in ms
 * @returns The subset started within the window
 */
export function recentWorkouts(workouts: LoggedWorkout[], builtAt: number): LoggedWorkout[] {
  return workouts.filter((workout) => builtAt - Date.parse(workout.startedAt) < WEEKS_SHOWN * WEEK_MS)
}

/**
 * One-line summary of a session without naming exercises: body areas by volume, set count, cardio time.
 * @param workout - Logged workout
 * @returns e.g. "Legs, core · 14 sets · 10 min cardio", or "Nothing logged" for an empty session
 */
function daySummary(workout: LoggedWorkout): string {
  const parts: string[] = []
  if (workout.areas.length > 0) {
    const areas = workout.areas.join(", ")
    parts.push(areas.charAt(0).toUpperCase() + areas.slice(1))
  }
  if (workout.strengthSets > 0) parts.push(`${workout.strengthSets}\u00a0set${workout.strengthSets === 1 ? "" : "s"}`)
  if (workout.cardioMinutes > 0) parts.push(`${workout.cardioMinutes}\u00a0min\u00a0cardio`)
  return parts.join(" · ") || "Nothing logged"
}

/**
 * Health tab: training time over the last three months as a stacked bar chart, then every Hevy session
 * grouped by month as a one-line day summary (no exercise names), all shown at once.
 * Data is fetched from Hevy at build time; the site is rebuilt daily so new sessions show up.
 * @param workouts - Newest-first workouts, or null when Hevy could not be reached at build time
 * @param builtAt - Build timestamp in ms, the "now" for the three-month window
 * Handles: Hevy unavailable (null), no workouts at all, rest weeks, workouts with no exercises
 */
export default function Workouts({
  workouts,
  builtAt,
}: {
  workouts: LoggedWorkout[] | null
  builtAt: number
}) {
  if (!workouts) {
    return <p className="muted-note">The workout log couldn&rsquo;t load from Hevy this time. It refreshes daily.</p>
  }
  if (workouts.length === 0) {
    return <p className="muted-note">No workouts logged yet.</p>
  }

  const weeks = weeklyMinutes(workouts, builtAt)
  const recent = recentWorkouts(workouts, builtAt)
  const recentMinutes = recent.reduce((sum, workout) => sum + workout.minutes, 0)

  const months: { key: string; label: string; items: LoggedWorkout[] }[] = []
  for (const workout of workouts) {
    const date = toIst(workout.startedAt)
    const key = `${date.getUTCFullYear()}-${date.getUTCMonth()}`
    const last = months[months.length - 1]
    if (last?.key === key) last.items.push(workout)
    else months.push({ key, label: `${MONTHS_LONG[date.getUTCMonth()]} ${date.getUTCFullYear()}`, items: [workout] })
  }

  return (
    <>
      <p className="wk-sum">
        <b>{recent.length}</b> workout{recent.length === 1 ? "" : "s"} · <b>{formatMinutes(recentMinutes)}</b> trained in
        the last 3 months
      </p>
      <WeeklyChart weeks={weeks} />

      <h2>Every workout</h2>
      <p className="wk-sum">
        {workouts.length} session{workouts.length === 1 ? "" : "s"}, logged on{" "}
        <Link href="https://www.hevyapp.com/" target="_blank" rel="noopener noreferrer">
          Hevy
        </Link>
        .
      </p>
      {months.map((month) => (
        <section className="log-month" key={month.key}>
          <h3>{month.label}</h3>
          {month.items.map((workout) => {
            const date = toIst(workout.startedAt)
            return (
              <div className="log" key={workout.id}>
                <span className="d">
                  {DAYS[date.getUTCDay()]} {date.getUTCDate()}
                </span>
                <span className="t">
                  {workout.title}
                  <span className="sum">{daySummary(workout)}</span>
                </span>
                <span className="m">{formatMinutes(workout.minutes)}</span>
              </div>
            )
          })}
        </section>
      ))}
    </>
  )
}
