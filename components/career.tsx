import Image from "next/image"
import type { ReactNode } from "react"

interface Entry {
  name: string
  role: string
  logo: string
  logoFillsTile?: boolean
  start: string
  end?: string
  note?: string
  points: ReactNode[]
}

const EXPERIENCE: Entry[] = [
  {
    name: "SaffronStays",
    role: "Senior Product Manager",
    logo: "/saffronstays-logo.jpg",
    logoFillsTile: true,
    start: "2022-12",
    points: [
      <>Built the D2C consumer app from zero: <b>100K users</b>, <b>25% of revenue</b>, <b>100% organic</b> growth.</>,
      <>Drove <b>3 straight years of profitability</b> with new revenue streams, distribution, ML and automation, saving <b>₹1.8Cr a year</b>.</>,
      <>Built a lead prioritization engine: sales turnaround <b>down 90%</b>, conversion <b>up ~2%</b>.</>,
      <>Launched B2B distribution: partner API portal, Cleartrip and Yatra, HO app subscriptions and a PMS.</>,
      <>Built Insights Studio, the in-house analytics platform (<b>45+ metrics</b>), <b>~85% self-coded</b>.</>,
      <>Shipped the SAM chatbot and Airbnb auto-replies (<b>8% YoY growth</b>).</>,
      <>Lead teams of <b>10+</b> while writing <b>~33% of the company&rsquo;s code</b>; villas per employee doubled from <b>2 to 4</b>.</>,
    ],
  },
  {
    name: "Revidd (Inflolabs)",
    role: "Associate Product Manager",
    logo: "/logos/revidd.svg",
    start: "2022-07",
    end: "2022-12",
    points: [
      <>Shipped support automations that cut client turnaround by <b>20%</b>.</>,
      <>Led teams across engineering, design and marketing.</>,
    ],
  },
  {
    name: "Cognizant",
    role: "Analyst",
    logo: "/logos/cognizant.png",
    start: "2021-06",
    end: "2022-06",
    points: [<>Moved data on AWS (S3, Athena, Redshift) for <b>Kellogg&rsquo;s, Mars and Apple</b>.</>],
  },
  {
    name: "Navineo",
    role: "Founder",
    logo: "/logos/navineo.png",
    logoFillsTile: true,
    start: "2020-04",
    end: "2021-06",
    points: [
      <>Ticket and merch store for college clubs: <b>30+ colleges</b>, <b>15K+ orders</b>, <b>50K users</b>, <b>35% repeat buyers</b>.</>,
      <>Owned strategy, product and growth end to end.</>,
    ],
  },
]

const SKILLS: [string, string][] = [
  ["Product", "Roadmapping, OKRs, A/B testing, market research, journey mapping, Agile"],
  ["AI & tech", "AI agents, LLM apps, Claude Code, Python, SQL, Go, React Native, Next.js, AWS"],
  ["Analytics", "Mixpanel, CleverTap, Google Analytics, Amplitude"],
  ["Design", "Figma, wireframes, prototypes, user research"],
]

const EDUCATION: Entry[] = [
  {
    name: "IIT Kanpur",
    role: "Masters",
    logo: "/logos/iitk.png",
    start: "2024",
    end: "2025",
    points: [],
  },
  {
    name: "Vishwakarma Institute of Information Technology",
    role: "Bachelors",
    logo: "/logos/viit.png",
    start: "2017",
    end: "2021",
    points: [],
  },
]

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]

/**
 * Turn "YYYY-MM" into "Mon YYYY"; a bare "YYYY" stays a year.
 * @param yearMonth - "YYYY-MM" or "YYYY"
 * @returns Display label such as "Dec 2022" or "2024"
 */
function monthLabel(yearMonth: string): string {
  const [year, month] = yearMonth.split("-").map(Number)
  return month ? `${MONTHS[month - 1]} ${year}` : String(year)
}

/**
 * LinkedIn-style tenure, counting both the first and last month.
 * @param start - "YYYY-MM"
 * @param end - "YYYY-MM", or undefined for a current role (measured to the build date)
 * @returns e.g. "4 yrs 1 mo", "6 mos"
 */
function tenure(start: string, end?: string): string {
  const [startYear, startMonth] = start.split("-").map(Number)
  const now = new Date()
  const [endYear, endMonth] = end ? end.split("-").map(Number) : [now.getUTCFullYear(), now.getUTCMonth() + 1]
  const months = Math.max(1, (endYear - startYear) * 12 + (endMonth - startMonth) + 1)
  const years = Math.floor(months / 12)
  const rest = months % 12
  const yearText = years ? `${years} yr${years > 1 ? "s" : ""}` : ""
  const monthText = rest ? `${rest} mo${rest > 1 ? "s" : ""}` : ""
  return [yearText, monthText].filter(Boolean).join(" ")
}

/**
 * One resume row: logo tile, name and role, dates, and optionally the highlight bullets.
 * @param entry - Job or school to render
 * @param showTenure - Show the computed length next to the dates (jobs only)
 * @param showPoints - Show the highlight bullets (full resume only)
 */
function EntryRow({ entry, showTenure, showPoints }: { entry: Entry; showTenure: boolean; showPoints: boolean }) {
  const dates = `${monthLabel(entry.start)} – ${entry.end ? monthLabel(entry.end) : "Present"}`
  return (
    <article className="job">
      <Image
        className={entry.logoFillsTile ? "logo fill" : "logo"}
        src={entry.logo}
        alt={`${entry.name} logo`}
        width={40}
        height={40}
      />
      <div>
        <div className="job-head">
          <b>{entry.name}</b>
          <span className="when">
            {dates}
            {showTenure && <span className="len"> · {tenure(entry.start, entry.end)}</span>}
          </span>
        </div>
        <div className="role">
          {entry.role}
          {entry.note && <span className="note"> · {entry.note}</span>}
        </div>
        {showPoints && entry.points.length > 0 && (
          <ul className="pts">
            {entry.points.map((point, index) => (
              <li key={index}>{point}</li>
            ))}
          </ul>
        )}
      </div>
    </article>
  )
}

/**
 * Full resume for the Work tab on the home page, in three segments: Experience, Education and Skills.
 */
export default function Career() {
  return (
    <>
      <h2>Experience</h2>
      {EXPERIENCE.map((entry) => (
        <EntryRow key={entry.name} entry={entry} showTenure showPoints />
      ))}
      <h2>Education</h2>
      {EDUCATION.map((entry) => (
        <EntryRow key={entry.name} entry={entry} showTenure={false} showPoints />
      ))}
      <h2>Skills</h2>
      <ul className="skills">
        {SKILLS.map(([area, list]) => (
          <li key={area}>
            <span className="d">{area}</span>
            <span className="s">{list}</span>
          </li>
        ))}
      </ul>
    </>
  )
}
