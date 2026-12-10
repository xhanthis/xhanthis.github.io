const REQUEST_TIMEOUT_MS = 10_000
const MAX_ATTEMPTS = 3

/**
 * GET a URL at build time, retrying 429s, 5xx and network errors with jittered backoff.
 * @param url - Full URL to fetch
 * @param headers - Request headers (secrets stay server-side; this only runs during the build)
 * @param read - Reads the body of an OK response, e.g. `(res) => res.json()`
 * @returns Whatever `read` returns
 * Handles: a per-request timeout that also covers reading the body (cleared afterwards, so Next can
 * cache the response), transient failures; throws on other 4xx or after the last attempt
 */
export async function fetchWithRetry<T>(
  url: string,
  headers: Record<string, string>,
  read: (res: Response) => Promise<T>,
): Promise<T> {
  let lastError: unknown = new Error("no attempt made")
  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    if (attempt > 0) {
      await new Promise((resolve) => setTimeout(resolve, 400 * 2 ** attempt + Math.random() * 300))
    }
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(new Error("request timed out")), REQUEST_TIMEOUT_MS)
    try {
      const res = await fetch(url, { headers, signal: controller.signal })
      if (res.ok) return await read(res)
      lastError = new Error(`HTTP ${res.status}`)
      if (res.status < 500 && res.status !== 429) break
    } catch (error) {
      lastError = error
    } finally {
      clearTimeout(timer)
    }
  }
  throw lastError
}
