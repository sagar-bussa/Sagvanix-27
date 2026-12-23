import { EVENT, FEE_LABEL, TAGLINE, TAGLINE_SUPPORT } from '@/lib/site-data'
import { Countdown, RegistrationStatus } from './countdown'

function StatChip({ label, value }: { label: string; value: string }) {
  return (
    <div className="clip-corner border border-brand/30 bg-panel/70 px-6 py-3">
      <p className="font-body text-xs tracking-[0.25em] uppercase text-neutral-600">{label}</p>
      <p className="font-display text-lg font-bold text-ink mt-1">{value}</p>
    </div>
  )
}

export function Hero({ onRegister }: { onRegister: () => void }) {
  return (
    <section id="home" className="relative min-h-screen flex items-center justify-center px-5 pt-24 pb-16">
      <div
        className="absolute top-1/4 left-1/4 w-72 h-72 bg-brand/20 rounded-full blur-[120px] animate-pulse-glow pointer-events-none"
        aria-hidden="true"
      />
      <div
        className="absolute bottom-1/4 right-1/4 w-72 h-72 bg-brand-soft/20 rounded-full blur-[120px] animate-pulse-glow pointer-events-none"
        aria-hidden="true"
      />
      <div className="relative max-w-4xl text-center">
        <p className="font-body tracking-[0.5em] text-brand text-xs md:text-sm uppercase mb-6 animate-float">
          {EVENT.type}
        </p>
        <h1 className="flex justify-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/sagvanix-title.webp"
            alt="SAGVANIX'27"
            width={1640}
            height={318}
            className="w-full max-w-[820px] h-auto select-none drop-shadow-[0_0_24px_rgba(234,88,12,0.18)]"
          />
        </h1>
        <p className="mt-5 font-display text-base md:text-xl font-bold tracking-[0.2em] uppercase text-transparent bg-clip-text bg-gradient-to-r from-brand to-brand-soft text-balance">
          {TAGLINE}
        </p>
        <p className="mt-3 font-body text-neutral-600 text-sm md:text-lg tracking-wide text-pretty">{TAGLINE_SUPPORT}</p>
        <p className="mt-6 font-body text-lg md:text-2xl text-neutral-700 tracking-wide">
          {EVENT.dates} • {EVENT.duration}
        </p>
        <div className="mt-8 flex justify-center">
          <Countdown />
        </div>
        <div className="mt-8 flex justify-center">
          <RegistrationStatus />
        </div>
        <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-5">
          <button
            type="button"
            onClick={onRegister}
            className="clip-btn font-display text-sm md:text-base font-bold tracking-widest uppercase px-10 py-4 bg-gradient-to-r from-brand to-brand-soft text-void hover:shadow-[0_0_36px_rgba(234,88,12,0.6)] hover:scale-105 transition-all"
          >
            Claim Your Spot
          </button>
          <a
            href="#about"
            className="clip-btn font-display text-sm md:text-base font-bold tracking-widest uppercase px-10 py-4 border border-brand/50 text-brand hover:bg-brand/10 hover:shadow-[0_0_26px_rgba(234,88,12,0.35)] transition-all"
          >
            Explore
          </a>
        </div>
        <div className="mt-12 flex flex-wrap justify-center gap-4">
          <StatChip label="Team Size" value="3–4" />
          <StatChip label="Registration Fee" value={FEE_LABEL} />
        </div>
      </div>
    </section>
  )
}
