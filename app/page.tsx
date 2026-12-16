import Link from "next/link"
import Image from "next/image"
import MediumArticles from "@/components/medium-articles"
import ScrubNumber from "@/components/scrub-number"
import HomeDock, { type DockPanel } from "@/components/home-dock"
import ContributionMap from "@/components/contribution-map"
import Career from "@/components/career"
import Workouts from "@/components/workouts"
import { ICONS } from "@/components/icons"
import { getWorkouts } from "@/lib/hevy"
import { getContributions } from "@/lib/github"
import { CALL_URL } from "@/lib/site"

export const dynamic = "force-static"

interface Showcase {
  name: string
  href: string
  blurb: string
  shot: string
  width: number
  height: number
  wide?: boolean
}

const SHOWCASE: Showcase[] = [
  { name: "Zokie", href: "https://zokie.dev", blurb: "A light agent IDE for macOS. Agents write the code, you review the diff.", shot: "/shots/zokie.jpg", width: 1280, height: 800, wide: true },
  { name: "God Skills", href: "/god-skills/", blurb: "Seven Claude Code skills that behave like one company, and learn from every run.", shot: "/shots/god-skills.jpg", width: 1280, height: 721 },
  { name: "SaffronStays App", href: "https://www.saffronstays.com/app", blurb: "SaffronStays, now mobile: 10× better experiences, everywhere.", shot: "/shots/saffronstays-app.jpg", width: 960, height: 600 },
  { name: "HireDM", href: "https://hiredm.com", blurb: "Hiring simplified for founders and startups.", shot: "/shots/hiredm.jpg", width: 1280, height: 800 },
  { name: "ownspce.com", href: "https://ownspce.com", blurb: "A productivity ecosystem for solos and small teams.", shot: "/shots/ownspce.jpg", width: 1280, height: 800 },
]

const SOCIAL = [
  { id: "linkedin", label: "LinkedIn", href: "https://www.linkedin.com/in/merahulkulkarni" },
  { id: "x", label: "X", href: "https://twitter.com/xhanthis" },
  { id: "github", label: "GitHub", href: "https://github.com/xhanthis" },
  { id: "medium", label: "Medium", href: "https://medium.com/@xhanthis" },
]

const external = { target: "_blank", rel: "noopener noreferrer" } as const

/**
 * Home page: four panels (home, building, work, health) switched from an icon dock at the bottom of the
 * screen. Home carries the intro, socials, latest writing and a plain "book a call" line at the bottom;
 * Building shows the products plus the GitHub contribution map; Work is the full resume; Health is the
 * three-month gym chart and every Hevy session. Hevy and GitHub data load at build time and the deploy workflow rebuilds daily.
 */
export default async function Home() {
  const [workouts, contributions] = await Promise.all([getWorkouts(), getContributions()])
  const builtAt = Date.now()

  const panels: DockPanel[] = [
    {
      id: "home",
      label: "Home",
      content: (
        <>
          <div className="hero">
            <p className="hero-kicker">Product, engineering, ML</p>
            <h1 className="hero-title">Product manager who codes, and builds with ML</h1>
            <p className="hero-sub">I take products from a rough idea to shipped — the spec, the code and the model behind it</p>
          </div>
          <p className="greet">
            Hi, I am <b>Rahul</b>
          </p>
          <ScrubNumber />
          <div className="social">
            {SOCIAL.map((link) => (
              <Link key={link.id} href={link.href} {...external} aria-label={link.label} title={link.label}>
                {ICONS[link.id]}
              </Link>
            ))}
          </div>
          <h2>Writing</h2>
          <div className="writing">
            <MediumArticles showLatest={3} />
          </div>
          <p className="more">
            <Link href="https://medium.com/@xhanthis" {...external}>
              More on Medium
            </Link>
          </p>
          <p className="call-line">
            Want to talk?{" "}
            <Link href={CALL_URL} {...external}>
              Book a call
            </Link>
            .
          </p>
          <footer>
            <span>Rahul Kulkarni · 2026</span>
            <Link href="https://github.com/xhanthis/xhanthis.github.io" {...external}>
              source
            </Link>
          </footer>
        </>
      ),
    },
    {
      id: "building",
      label: "Building",
      content: (
        <>
          <div className="shots">
            {SHOWCASE.map((project) => (
              <Link
                key={project.name}
                href={project.href}
                className={project.wide ? "shot wide" : "shot"}
                {...(project.href.startsWith("http") ? external : {})}
              >
                <span className="pic">
                  <Image src={project.shot} alt={`${project.name} screenshot`} width={project.width} height={project.height} />
                </span>
                <b>{project.name}</b>
                <span className="s">{project.blurb}</span>
              </Link>
            ))}
          </div>
          <p className="more">
            Also inside SaffronStays:{" "}
            <Link href="https://host.saffronstays.com/insights-app" {...external}>
              Insights Studio
            </Link>{" "}
            (100+ metrics, tracked in realtime) and the Staff App.
          </p>
          <h2>On GitHub</h2>
          <ContributionMap contributions={contributions} />
        </>
      ),
    },
    {
      id: "work",
      label: "Work",
      content: <Career />,
    },
    {
      id: "health",
      label: "Health",
      content: <Workouts workouts={workouts} builtAt={builtAt} />,
    },
  ]

  return <HomeDock panels={panels} />
}
