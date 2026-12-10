import type { Metadata } from "next"

const ZOKIE_URL = "https://zokie.dev"

export const metadata: Metadata = {
  title: "Zokie moved to zokie.dev",
  robots: { index: false, follow: true },
  alternates: { canonical: ZOKIE_URL },
}

/**
 * Zokie moved to its own site. This stub only keeps old /zokie/ links working:
 * a zero-second meta refresh sends visitors to zokie.dev, with a plain link as fallback.
 * Works without JavaScript, which GitHub Pages' static hosting needs (no server redirects).
 */
export default function ZokieRedirect() {
  return (
    <main>
      <meta httpEquiv="refresh" content={`0; url=${ZOKIE_URL}`} />
      <p>
        Zokie lives at <a href={ZOKIE_URL}>zokie.dev</a> now.
      </p>
    </main>
  )
}
