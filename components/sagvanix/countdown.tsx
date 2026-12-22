'use client'

import { useEffect, useState } from 'react'
import { EVENT_START, REGISTRATION_OPEN, REGISTRATION_STATUS } from '@/lib/site-data'

function remaining(now: number) {
  const diff = Math.max(0, EVENT_START.getTime() - now)
  const s = Math.floor(diff / 1000)
  return {
    done: diff === 0,
    units: [
      { label: 'Days', value: Math.floor(s / 86400) },
      { label: 'Hours', value: Math.floor((s % 86400) / 3600) },
      { label: 'Minutes', value: Math.floor((s % 3600) / 60) },
      { label: 'Seconds', value: s % 60 },
    ],
  }
}

export function Countdown() {
  const [now, setNow] = useState<number | null>(null)

  useEffect(() => {
    setNow(Date.now())
    const id = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(id)
  }, [])

  const state = now === null ? null : remaining(now)

  if (state?.done) {
    return (
      <div className="clip-corner border border-brand-soft/50 bg-panel/70 px-6 py-5" role="status">
        <p className="font-display text-lg md:text-2xl font-bold tracking-[0.2em] uppercase text-transparent bg-clip-text bg-gradient-to-r from-brand to-brand-soft">
          {"SAGVANIX'27 Has Begun!"}
        </p>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-4 gap-2 sm:gap-4" aria-label="Countdown to January 29, 2027 (IST)" role="timer">
      {(state?.units ?? remaining(EVENT_START.getTime()).units.map((u) => ({ ...u, value: -1 }))).map((u) => (
        <div
          key={u.label}
          className="clip-corner border border-brand/30 bg-panel/70 px-2 py-3 sm:px-5 sm:py-4 min-w-0 sm:min-w-24"
        >
          <p className="font-display text-2xl sm:text-4xl font-black text-ink text-glow tabular-nums">
            {u.value < 0 ? '--' : String(u.value).padStart(2, '0')}
          </p>
          <p className="font-body text-[10px] sm:text-xs tracking-[0.25em] uppercase text-neutral-600 mt-1">{u.label}</p>
        </div>
      ))}
    </div>
  )
}

export function RegistrationStatus() {
  return (
    <span
      className={`clip-btn inline-flex items-center gap-2 border px-4 py-1.5 font-display text-xs md:text-sm font-bold tracking-[0.3em] uppercase ${
        REGISTRATION_OPEN
          ? 'border-brand/50 bg-brand/10 text-brand'
          : 'border-red-400/50 bg-red-400/10 text-red-400'
      }`}
    >
      <span
        className={`h-2 w-2 rounded-full ${REGISTRATION_OPEN ? 'bg-brand animate-pulse' : 'bg-red-400'}`}
        aria-hidden="true"
      />
      {REGISTRATION_STATUS}
    </span>
  )
}
