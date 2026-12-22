import {
  BookOpen,
  CalendarClock,
  CalendarDays,
  ChartLine,
  CircuitBoard,
  Clock,
  Cpu,
  GraduationCap,
  IndianRupee,
  MapPin,
  Smartphone,
  Trophy,
  Users,
  Wifi,
  Navigation as NavigationIcon,
} from 'lucide-react'
import { ABOUT, DOMAINS, EVENT, IMPORTANT_NOTES, SCHEDULE } from '@/lib/site-data'
import { Panel, SectionHeading } from './primitives'

const ABOUT_ICONS = [Cpu, GraduationCap, BookOpen]
const DOMAIN_ICONS = [CircuitBoard, Wifi, ChartLine, Smartphone]

export function About() {
  return (
    <section id="about" className="relative py-24 px-5">
      <SectionHeading kicker="Who we are" title="About" />
      <div className="max-w-6xl mx-auto grid md:grid-cols-3 gap-6">
        {ABOUT.map(({ title, body }, i) => {
          const Icon = ABOUT_ICONS[i]
          return (
            <Panel key={title} className="p-7">
              <Icon className="w-9 h-9 text-brand mb-5" aria-hidden="true" />
              <h3 className="font-display text-lg font-bold tracking-wide text-ink uppercase mb-4">{title}</h3>
              <p className="font-body text-neutral-700 leading-relaxed">{body}</p>
            </Panel>
          )
        })}
      </div>
    </section>
  )
}

export function Domains() {
  return (
    <section id="domains" className="relative py-24 px-5">
      <SectionHeading kicker="Pick your battlefield" title="Hackathon Domains" />
      <div className="max-w-6xl mx-auto grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {DOMAINS.map(({ name, desc }, i) => {
          const Icon = DOMAIN_ICONS[i]
          return (
            <Panel key={name} className="p-7 text-center group">
              <div className="mx-auto w-16 h-16 flex items-center justify-center border border-brand/40 bg-brand/10 clip-corner group-hover:shadow-[0_0_24px_rgba(234,88,12,0.4)] transition-shadow">
                <Icon className="w-8 h-8 text-brand" aria-hidden="true" />
              </div>
              <p className="font-display text-xs text-brand-soft mt-5 tracking-[0.3em]">DOMAIN 0{i + 1}</p>
              <h3 className="font-display text-base md:text-lg font-bold tracking-wide text-ink uppercase mt-3 leading-snug">
                {name}
              </h3>
              <p className="font-body text-neutral-700 mt-4 leading-relaxed">{desc}</p>
            </Panel>
          )
        })}
      </div>
    </section>
  )
}

export function Schedule() {
  return (
    <section id="schedule" className="relative py-24 px-5">
      <SectionHeading kicker="January 29–30, 2027 • 24 hours" title="Event Schedule" />
      <div className="max-w-3xl mx-auto">
        {SCHEDULE.map((day) => (
          <div key={day.day} className="mb-12">
            <p className="font-display text-brand-soft tracking-[0.3em] text-sm mb-6 flex items-center gap-3">
              <CalendarClock className="w-5 h-5 text-brand" aria-hidden="true" /> {day.day}
            </p>
            <div className="relative border-l-2 border-brand/30 ml-3 flex flex-col gap-10">
              {day.items.map((item) => (
                <div key={item.title} className="relative pl-8">
                  <span
                    className="absolute -left-[9px] top-2 w-4 h-4 rotate-45 bg-void border-2 border-brand shadow-[0_0_12px_rgba(234,88,12,0.8)]"
                    aria-hidden="true"
                  />
                  <Panel className="p-5">
                    <h4 className="font-display text-base font-bold text-ink uppercase">{item.title}</h4>
                    {item.desc && <p className="font-body text-neutral-700 mt-2">{item.desc}</p>}
                  </Panel>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

const OVERVIEW = [
  { icon: CalendarDays, label: 'Date', value: EVENT.dates },
  { icon: Trophy, label: 'Event Name', value: EVENT.name },
  { icon: Clock, label: 'Duration', value: EVENT.duration },
  { icon: Users, label: 'Team Size', value: EVENT.teamSize },
  { icon: IndianRupee, label: 'Registration Fee', value: EVENT.fee },
]

export function Details() {
  return (
    <section id="details" className="relative py-24 px-5">
      <SectionHeading kicker="Everything at a glance" title="Event Details" />
      <div className="max-w-4xl mx-auto grid md:grid-cols-2 gap-6">
        <Panel className="p-8">
          <p className="font-display text-sm tracking-[0.3em] text-brand uppercase mb-6">Overview</p>
          <ul className="flex flex-col gap-5">
            {OVERVIEW.map(({ icon: Icon, label, value }) => (
              <li key={label} className="flex items-center gap-4">
                <Icon className="w-6 h-6 text-brand-soft shrink-0" aria-hidden="true" />
                <div>
                  <p className="font-body text-xs tracking-[0.2em] uppercase text-neutral-600">{label}</p>
                  <p className="font-display text-ink tracking-wide">{value}</p>
                </div>
              </li>
            ))}
          </ul>
        </Panel>
        <Panel className="p-8">
          <p className="font-display text-sm tracking-[0.3em] text-brand uppercase mb-6">Venue</p>
          <a
            href={EVENT.venueMapUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Open CMR Technical Campus, Hyderabad, Telangana in Google Maps (opens in a new tab)"
            className="group flex items-start gap-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
          >
            <MapPin className="w-6 h-6 text-brand-soft shrink-0 mt-1" aria-hidden="true" />
            <p className="font-body text-lg text-neutral-800 leading-relaxed transition-colors group-hover:text-brand">
              {EVENT.venueLines.map((line) => (
                <span key={line} className="block">
                  {line}
                </span>
              ))}
            </p>
          </a>
          <a
            href={EVENT.venueMapUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 inline-flex items-center gap-2 clip-corner border border-brand/50 bg-brand/10 px-5 py-3 font-display text-xs tracking-[0.25em] uppercase text-brand transition-colors hover:bg-brand/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
          >
            <NavigationIcon className="w-4 h-4" aria-hidden="true" />
            Navigate to Venue
            <span className="sr-only">(opens Google Maps in a new tab)</span>
          </a>
          <div className="mt-8 clip-corner border border-brand-soft/30 bg-brand-soft/10 p-5">
            <p className="font-display text-xs tracking-[0.25em] text-brand-soft uppercase">Format</p>
            <p className="font-body text-neutral-700 mt-2">
              A 24-hour offline National Hackathon — teams of 3–4 members compete across four domains at CMR Technical
              Campus.
            </p>
          </div>
          <div className="mt-5 clip-corner border border-brand/40 bg-gradient-to-br from-brand/15 via-panel to-brand-soft/15 p-5">
            <p className="font-display text-xs tracking-[0.25em] text-brand uppercase">Important Note</p>
            <ul className="mt-3 flex flex-col gap-2">
              {IMPORTANT_NOTES.map((note) => (
                <li key={note} className="flex items-start gap-3 font-body text-neutral-800 leading-relaxed">
                  <span className="mt-2 w-2 h-2 rotate-45 bg-brand shrink-0" aria-hidden="true" />
                  {note}
                </li>
              ))}
            </ul>
          </div>
        </Panel>
      </div>
    </section>
  )
}
