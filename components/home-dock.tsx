"use client"

import Image from "next/image"
import { useEffect, useState, type KeyboardEvent, type MouseEvent, type ReactNode } from "react"
import ThemeToggle from "@/components/theme-toggle"
import { ICONS } from "@/components/icons"

export interface DockPanel {
  id: string
  label: string
  content: ReactNode
}

const STEP_BY_KEY: Record<string, number> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }

/**
 * Home page shell: one panel at a time, picked from an icon-only dock fixed to the bottom of the screen,
 * with a slim name bar on top.
 * Every panel has its own address (/#health), so a shared link opens straight to it. Without JavaScript all
 * panels show in order and each dock icon jumps to its panel.
 * @param panels - Panels in dock order; the first one is the default and has no hash
 * Handles: unknown or empty hash (first panel), back/forward and hand-edited hashes, arrow keys between
 * icons, scroll reset when switching
 */
export default function HomeDock({ panels }: { panels: DockPanel[] }) {
  const [active, setActive] = useState(panels[0].id)

  useEffect(() => {
    const fromHash = () => {
      const id = window.location.hash.slice(1)
      setActive(panels.some((panel) => panel.id === id) ? id : panels[0].id)
    }
    fromHash()
    window.addEventListener("hashchange", fromHash)
    return () => window.removeEventListener("hashchange", fromHash)
  }, [panels])

  const open = (id: string, focus = false) => {
    setActive(id)
    const { pathname, search } = window.location
    window.history.replaceState(null, "", id === panels[0].id ? `${pathname}${search}` : `#${id}`)
    window.scrollTo({ top: 0 })
    if (focus) document.getElementById(`tab-${id}`)?.focus()
  }

  const onClick = (event: MouseEvent<HTMLAnchorElement>, id: string) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return
    event.preventDefault()
    open(id)
  }

  const onKeyDown = (event: KeyboardEvent<HTMLAnchorElement>, index: number) => {
    const step = STEP_BY_KEY[event.key]
    if (!step) return
    event.preventDefault()
    open(panels[(index + step + panels.length) % panels.length].id, true)
  }

  const current = panels.find((panel) => panel.id === active) ?? panels[0]

  return (
    <>
      <main className="home">
        <div className="top">
          <Image src="/avatar.jpeg" alt="" width={44} height={44} suppressHydrationWarning />
          <div>
            <b>Rahul Kulkarni</b>
            <span>{current.id === panels[0].id ? "Builder" : current.label}</span>
          </div>
          <ThemeToggle />
        </div>

        {panels.map((panel) => (
          <section
            key={panel.id}
            id={panel.id}
            className="panel"
            role="tabpanel"
            aria-labelledby={`tab-${panel.id}`}
            hidden={panel.id !== active}
          >
            {panel.content}
          </section>
        ))}
      </main>

      <noscript>
        <style>{".panel[hidden]{display:block}"}</style>
      </noscript>

      <nav className="dock" aria-label="Site">
        <div className="dock-tabs" role="tablist" aria-label="Sections">
          {panels.map((panel, index) => {
            const selected = panel.id === active
            return (
              <a
                key={panel.id}
                id={`tab-${panel.id}`}
                href={`#${panel.id}`}
                role="tab"
                aria-selected={selected}
                aria-controls={panel.id}
                aria-label={panel.label}
                data-label={panel.label}
                tabIndex={selected ? 0 : -1}
                onClick={(event) => onClick(event, panel.id)}
                onKeyDown={(event) => onKeyDown(event, index)}
              >
                {ICONS[panel.id]}
              </a>
            )
          })}
        </div>
      </nav>
    </>
  )
}
