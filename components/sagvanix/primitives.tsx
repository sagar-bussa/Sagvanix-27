import type { ReactNode } from 'react'

export function BackgroundFx() {
  return (
    <>
      <div className="fixed inset-0 grid-bg animate-grid-scroll pointer-events-none opacity-70" aria-hidden="true" />
      <div
        className="fixed inset-0 pointer-events-none bg-[radial-gradient(ellipse_at_top,rgba(234,88,12,0.12),transparent_55%)]"
        aria-hidden="true"
      />
      <div
        className="fixed inset-0 pointer-events-none bg-[radial-gradient(ellipse_at_bottom,rgba(255,122,26,0.10),transparent_55%)]"
        aria-hidden="true"
      />
      <div className="fixed inset-0 pcb-bg pointer-events-none opacity-60" aria-hidden="true" />
      <MicrochipMark className="fixed -left-10 top-1/3 w-44 h-44 text-brand-soft/15" />
      <MicrochipMark className="fixed -right-12 bottom-16 w-52 h-52 text-brand/15" />
      <svg
        className="fixed inset-x-0 bottom-0 w-full h-16 pointer-events-none text-brand-soft/20"
        viewBox="0 0 1200 60"
        preserveAspectRatio="none"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M0 30 H120 L140 10 L160 50 L180 30 H360 V12 H420 V48 H480 V30 H660 L680 10 L700 50 L720 30 H900 V12 H960 V48 H1020 V30 H1200"
          stroke="currentColor"
          strokeWidth="1.5"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      <div
        className="fixed inset-x-0 top-0 h-24 pointer-events-none bg-gradient-to-b from-brand/10 to-transparent animate-scan"
        aria-hidden="true"
      />
    </>
  )
}

function MicrochipMark({ className }: { className: string }) {
  const pins = [22, 38, 54, 70]
  return (
    <svg className={`pointer-events-none ${className}`} viewBox="0 0 96 96" fill="none" aria-hidden="true">
      <rect x="22" y="22" width="52" height="52" rx="3" stroke="currentColor" strokeWidth="1.5" />
      <rect x="34" y="34" width="28" height="28" stroke="currentColor" strokeWidth="1" />
      {pins.map((p) => (
        <g key={p} stroke="currentColor" strokeWidth="1.5">
          <path d={`M${p + 4} 22 V8 M${p + 4} 74 V88 M22 ${p + 4} H8 M74 ${p + 4} H88`} />
        </g>
      ))}
    </svg>
  )
}

export function SectionHeading({ kicker, title }: { kicker?: string; title: string }) {
  return (
    <div className="text-center mb-12">
      {kicker && (
        <p className="font-body tracking-[0.35em] text-brand text-xs md:text-sm uppercase mb-3">{kicker}</p>
      )}
      <h2 className="font-display text-3xl md:text-5xl font-extrabold tracking-wide text-ink uppercase text-balance">
        {title.split(' ').map((word, i) =>
          i % 2 === 1 ? (
            <span key={i} className="text-transparent bg-clip-text bg-gradient-to-r from-brand to-brand-soft">
              {word}{' '}
            </span>
          ) : (
            <span key={i}>{word} </span>
          ),
        )}
      </h2>
      <div className="mt-5 mx-auto h-px w-40 bg-gradient-to-r from-transparent via-brand to-transparent" />
    </div>
  )
}

export function Panel({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={`clip-corner relative bg-panel/80 border border-brand/25 backdrop-blur-sm transition-all duration-300 hover:border-brand/70 hover:shadow-[0_0_28px_rgba(234,88,12,0.22)] ${className}`}
    >
      {children}
    </div>
  )
}
