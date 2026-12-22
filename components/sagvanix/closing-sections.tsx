import { Phone, Trophy } from 'lucide-react'
import { CONTACT_LINKS, EVENT, FACULTY_COORDINATORS, STUDENT_COORDINATORS, initials } from '@/lib/site-data'
import { Panel, SectionHeading } from './primitives'

export function FacultyCoordinators() {
  return (
    <section id="faculty-coordinators" className="relative py-24 px-5">
      <SectionHeading kicker="Guidance & mentoring" title="Faculty Coordinators" />
      <div className="max-w-4xl mx-auto grid sm:grid-cols-2 gap-6">
        {FACULTY_COORDINATORS.map(({ name, phone }) => (
          <Panel key={phone} className="p-8 text-center">
            <div className="mx-auto w-20 h-20 rounded-full bg-gradient-to-br from-brand to-brand-soft flex items-center justify-center shadow-[0_0_24px_rgba(234,88,12,0.4)]">
              <span className="font-display font-extrabold text-xl text-void">{initials(name)}</span>
            </div>
            <p className="font-body text-xs tracking-[0.3em] uppercase text-brand mt-5">Faculty Coordinator</p>
            <h3 className="font-display text-xl font-bold tracking-wide text-ink uppercase mt-2">{name}</h3>
            <a
              href={`tel:+91${phone}`}
              className="inline-flex items-center gap-2 mt-4 font-body font-semibold text-lg text-brand hover:text-ink transition-colors"
            >
              <Phone className="w-4 h-4" aria-hidden="true" /> {phone}
            </a>
          </Panel>
        ))}
      </div>
    </section>
  )
}

export function StudentCoordinators() {
  return (
    <section id="student-coordinators" className="relative py-24 px-5">
      <SectionHeading kicker="Point of contact" title="Student Coordinators" />
      <div className="max-w-6xl mx-auto grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {STUDENT_COORDINATORS.map(({ name, phone }) => (
          <Panel key={phone} className="p-6 text-center">
            <div className="mx-auto w-16 h-16 rounded-full bg-gradient-to-br from-brand to-brand-soft flex items-center justify-center shadow-[0_0_20px_rgba(255,122,26,0.4)]">
              <span className="font-display font-extrabold text-base text-void">{initials(name)}</span>
            </div>
            <p className="font-body text-[11px] tracking-[0.3em] uppercase text-brand-soft mt-4">Student Coordinator</p>
            <h3 className="font-display text-sm md:text-base font-bold tracking-wide text-ink uppercase mt-2 leading-snug">
              {name}
            </h3>
            <a
              href={`tel:+91${phone}`}
              className="inline-flex items-center gap-2 mt-3 font-body font-semibold text-base text-brand hover:text-ink transition-colors"
            >
              <Phone className="w-4 h-4" aria-hidden="true" /> {phone}
            </a>
          </Panel>
        ))}
      </div>
    </section>
  )
}

export function Finale() {
  return (
    <section id="finale" className="relative py-28 px-5 overflow-hidden">
      <div
        className="absolute top-0 left-1/2 -translate-x-1/2 w-[36rem] h-[36rem] bg-brand-soft/15 rounded-full blur-[140px] animate-pulse-glow pointer-events-none"
        aria-hidden="true"
      />
      <div
        className="absolute bottom-0 left-1/4 w-72 h-72 bg-brand/15 rounded-full blur-[120px] animate-pulse-glow pointer-events-none"
        aria-hidden="true"
      />
      <div className="relative max-w-4xl mx-auto text-center">
        <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-wide uppercase leading-tight text-balance">
          <span className="block text-ink">THINK BEYOND LIMITS.</span>
          <span className="block mt-2 text-transparent bg-clip-text bg-gradient-to-r from-brand to-brand-soft">
            INNOVATE WITHOUT BOUNDARIES.
          </span>
        </h2>
        <p className="mt-8 font-body text-lg md:text-xl text-neutral-700 leading-relaxed max-w-3xl mx-auto text-pretty">
          {
            "Turn your ideas into impact, transform challenges into opportunities, and showcase your engineering creativity at SAGVANIX'27. Collaborate with brilliant minds, build innovative solutions, compete with the best, and make your mark."
          }
        </p>
        <div className="mt-10 mx-auto h-px w-48 bg-gradient-to-r from-transparent via-brand to-transparent" />
        <div className="mt-10 flex justify-center">
          <Trophy className="w-10 h-10 text-brand animate-float" aria-hidden="true" />
        </div>
        <p className="mt-5 font-display text-base md:text-lg font-bold tracking-[0.3em] uppercase text-ink">
          INNOVATE. COMPETE. CREATE.
        </p>
        <p className="mt-3 font-display text-2xl sm:text-3xl md:text-4xl font-black tracking-wide uppercase text-transparent bg-clip-text bg-gradient-to-r from-brand to-brand-soft">
          WIN EXCITING PRIZES!
        </p>
        <p className="mt-6 font-body text-lg md:text-xl text-neutral-700 leading-relaxed max-w-3xl mx-auto text-pretty">
          Your next big idea could be the beginning of something extraordinary. Are you ready to make it happen?
        </p>
      </div>
    </section>
  )
}

export function Footer({ onRegister }: { onRegister: () => void }) {
  return (
    <footer className="relative border-t border-brand/20 py-14 px-5 text-center">
      <p className="font-display font-extrabold text-2xl tracking-widest text-ink">
        SAGVANIX<span className="text-brand text-glow">{"'27"}</span>
      </p>
      <p className="font-body tracking-[0.25em] uppercase text-neutral-600 text-sm mt-3">
        {EVENT.type} • {EVENT.dates} • {EVENT.duration}
      </p>
      <p className="font-body text-neutral-500 text-sm mt-2">
        Department of ECE, CMR Technical Campus, Kandlakoya, Medchal – 501401, Telangana, India.
      </p>
      <nav aria-label="Contact" className="mt-6">
        <ul className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 font-body text-sm">
          {CONTACT_LINKS.map(({ label, href }) => {
            const external = href.startsWith('http')
            return (
              <li key={href}>
                <a
                  href={href}
                  {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                  className="text-brand hover:text-ink transition-colors"
                >
                  {label}
                </a>
              </li>
            )
          })}
        </ul>
      </nav>
      <button
        type="button"
        onClick={onRegister}
        className="clip-btn mt-8 font-display text-sm font-bold tracking-widest uppercase px-10 py-3.5 bg-gradient-to-r from-brand to-brand-soft text-void hover:shadow-[0_0_30px_rgba(234,88,12,0.55)] transition-shadow"
      >
        Claim Your Spot
      </button>
      <p className="font-body text-neutral-500 text-xs mt-10 tracking-wider">
        {"© 2027 SAGVANIX'27 • CMR Technical Campus. All rights reserved."}
      </p>
    </footer>
  )
}
