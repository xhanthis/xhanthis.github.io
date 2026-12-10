import type { ReactNode } from "react"

const line = { fill: "none", stroke: "currentColor", strokeWidth: 1.7, strokeLinecap: "round", strokeLinejoin: "round" } as const

/**
 * Line and brand icons shared by the home dock and the social row, drawn on a 24×24 grid
 * in the current text colour so they follow light and dark mode.
 */
export const ICONS: Record<string, ReactNode> = {
  home: (
    <svg viewBox="0 0 24 24" {...line}>
      <path d="M4 11 12 4l8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z" />
    </svg>
  ),
  building: (
    <svg viewBox="0 0 24 24" {...line}>
      <path d="M4.5 15a7.5 7.5 0 0 1 15 0" />
      <path d="M10.6 15V7a1.1 1.1 0 0 1 1.1-1.1h.6A1.1 1.1 0 0 1 13.4 7v8" />
      <rect x="2" y="15" width="20" height="3.6" rx="1.5" />
    </svg>
  ),
  work: (
    <svg viewBox="0 0 24 24" {...line}>
      <rect x="3" y="7" width="18" height="13" rx="2.5" />
      <path d="M9 7V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7M3 13h18" />
    </svg>
  ),
  health: (
    <svg viewBox="0 0 24 24" {...line}>
      <path d="M7 7v10M17 7v10M3.5 9.5v5M20.5 9.5v5M7 12h10" />
    </svg>
  ),
  linkedin: (
    <svg viewBox="0 0 24 24" fill="currentColor">
      <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9.75h4V21H3zM9.5 9.75h3.8v1.6h.06c.53-1 1.83-1.9 3.76-1.9 4 0 4.88 2.5 4.88 5.9V21h-4v-4.9c0-1.3-.03-3-1.85-3s-2.15 1.4-2.15 2.9V21h-4z" />
    </svg>
  ),
  x: (
    <svg viewBox="0 0 24 24" fill="currentColor">
      <path d="M17.5 3h3.2l-7 8 8.3 10h-6.5l-5-6.2L4.6 21H1.4l7.5-8.6L1 3h6.6l4.6 5.7zM16.4 19.2h1.8L6.7 4.7H4.8z" />
    </svg>
  ),
  github: (
    <svg viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.61.07-.61 1 .07 1.53 1.03 1.53 1.03.9 1.53 2.34 1.09 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.02a9.5 9.5 0 0 1 5 0c1.91-1.29 2.75-1.02 2.75-1.02.55 1.38.2 2.4.1 2.65.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.69-4.57 4.94.36.31.68.92.68 1.85v2.75c0 .27.18.58.69.48A10 10 0 0 0 12 2z" />
    </svg>
  ),
  medium: (
    <svg viewBox="0 0 24 24" fill="currentColor">
      <ellipse cx="6.8" cy="12" rx="5.3" ry="5.5" />
      <ellipse cx="16.5" cy="12" rx="2.7" ry="5.1" />
      <ellipse cx="21.7" cy="12" rx="1" ry="4.5" />
    </svg>
  ),
}
