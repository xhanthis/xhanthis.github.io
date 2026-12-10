import { fetchWithRetry } from "./fetch-retry"

const HEVY_API = "https://api.hevyapp.com/v1"
const MAX_PAGES = 200

interface HevySet {
  duration_seconds: number | null
}

interface HevyExercise {
  exercise_template_id: string
  sets: HevySet[]
}

interface HevyWorkout {
  id: string
  title: string
  start_time: string
  end_time: string
  exercises: HevyExercise[]
}

interface HevyExerciseTemplate {
  id: string
  primary_muscle_group: string
}

export interface LoggedWorkout {
  id: string
  title: string
  startedAt: string
  minutes: number
  cardioMinutes: number
  areas: string[]
  strengthSets: number
}

const AREA_BY_MUSCLE_GROUP: Record<string, string> = {
  chest: "chest",
  lats: "back",
  upper_back: "back",
  lower_back: "back",
  traps: "back",
  shoulders: "shoulders",
  biceps: "arms",
  triceps: "arms",
  forearms: "arms",
  quadriceps: "legs",
  hamstrings: "legs",
  glutes: "legs",
  calves: "legs",
  abductors: "legs",
  adductors: "legs",
  abdominals: "core",
  full_body: "full body",
}

/**
 * GET one Hevy API path through the shared retrying fetch.
 * @param path - API path including query string, e.g. "/workouts?page=1&pageSize=10"
 * @param apiKey - Hevy API key (build-time secret, never shipped to the browser)
 * @returns Parsed JSON body
 * Handles: timeouts and transient failures via fetchWithRetry; throws on 4xx (bad key) or after the last attempt
 */
function hevyGet<T>(path: string, apiKey: string): Promise<T> {
  return fetchWithRetry(`${HEVY_API}${path}`, { "api-key": apiKey, accept: "application/json" }, (res) => res.json() as Promise<T>)
}

/**
 * Walk every page of a paginated Hevy list endpoint.
 * @param path - List path without query, e.g. "/workouts"
 * @param field - Response field that holds the items
 * @param pageSize - Items per page (Hevy caps workouts at 10, templates at 100)
 * @param apiKey - Hevy API key
 * @returns All items across pages, in API order
 * Handles: empty lists (page_count 0), runaway pagination via MAX_PAGES
 */
async function hevyGetAll<T>(path: string, field: string, pageSize: number, apiKey: string): Promise<T[]> {
  const items: T[] = []
  for (let page = 1; page <= MAX_PAGES; page++) {
    const body = await hevyGet<Record<string, unknown>>(`${path}?page=${page}&pageSize=${pageSize}`, apiKey)
    const pageItems = body[field]
    if (Array.isArray(pageItems)) items.push(...(pageItems as T[]))
    if (page >= Number(body.page_count ?? 0)) break
  }
  return items
}

/**
 * Fetch every logged Hevy workout at build time and reduce each one to a day summary:
 * duration, cardio minutes, body areas trained and strength set count. Exercise names
 * and set details are dropped here so they never reach the page.
 * Cardio minutes come from sets on exercises whose Hevy muscle group is "cardio";
 * a workout made only of cardio counts its whole duration as cardio. Areas are ordered by sets.
 * @returns Workouts newest first, or null when HEVY_API_KEY is unset or Hevy cannot be reached
 * Handles: missing key (local builds, forks), API failures, sets with no values, bad timestamps
 */
export async function getWorkouts(): Promise<LoggedWorkout[] | null> {
  const apiKey = process.env.HEVY_API_KEY?.trim()
  if (!apiKey) {
    console.warn("[hevy] HEVY_API_KEY is not set; the Health tab will render without data")
    return null
  }

  let workouts: HevyWorkout[]
  let templates: HevyExerciseTemplate[]
  try {
    ;[workouts, templates] = await Promise.all([
      hevyGetAll<HevyWorkout>("/workouts", "workouts", 10, apiKey),
      hevyGetAll<HevyExerciseTemplate>("/exercise_templates", "exercise_templates", 100, apiKey),
    ])
  } catch (error) {
    console.warn("[hevy] fetch failed:", error instanceof Error ? error.message : "unknown error")
    return null
  }

  const muscleGroupByTemplate = new Map(templates.map((template) => [template.id, template.primary_muscle_group]))

  return workouts
    .filter((workout) => !Number.isNaN(Date.parse(workout.start_time)))
    .map((workout) => {
      const durationMs = Date.parse(workout.end_time) - Date.parse(workout.start_time)
      const minutes = Number.isFinite(durationMs) ? Math.max(0, Math.round(durationMs / 60_000)) : 0
      const exercises = Array.isArray(workout.exercises) ? workout.exercises : []
      const cardioExercises = exercises.filter((exercise) => muscleGroupByTemplate.get(exercise.exercise_template_id) === "cardio")
      const cardioSeconds = cardioExercises.reduce(
        (total, exercise) => total + (exercise.sets ?? []).reduce((sum, set) => sum + (set.duration_seconds ?? 0), 0),
        0,
      )
      const onlyCardio = cardioExercises.length > 0 && cardioExercises.length === exercises.length
      const cardioMinutes = onlyCardio ? minutes : Math.min(minutes, Math.round(cardioSeconds / 60))

      const setsByArea = new Map<string, number>()
      for (const exercise of exercises) {
        const area = AREA_BY_MUSCLE_GROUP[muscleGroupByTemplate.get(exercise.exercise_template_id) ?? ""]
        if (area) setsByArea.set(area, (setsByArea.get(area) ?? 0) + Math.max(1, (exercise.sets ?? []).length))
      }

      return {
        id: workout.id,
        title: workout.title || "Workout",
        startedAt: workout.start_time,
        minutes,
        cardioMinutes,
        areas: [...setsByArea.entries()].sort((a, b) => b[1] - a[1]).map(([area]) => area),
        strengthSets: exercises
          .filter((exercise) => !cardioExercises.includes(exercise))
          .reduce((total, exercise) => total + (exercise.sets ?? []).length, 0),
      }
    })
    .sort((a, b) => Date.parse(b.startedAt) - Date.parse(a.startedAt))
}
