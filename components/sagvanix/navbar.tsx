'use client'

import { useEffect, useState } from 'react'
import { Menu, X } from 'lucide-react'
import { NAV_LINKS } from '@/lib/site-data'

export function Navbar({ onRegister }: { onRegister: () => void }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header
      className={`fixed top-0 inset-x-0 z-40 transition-colors duration-300 ${
        scrolled ? 'bg-void/90 backdrop-blur-md border-b border-brand/25' : 'bg-transparent'
      }`}
    >
      <nav className="max-w-7xl mx-auto flex items-center justify-between px-5 py-4">
        <a href="#home" className="font-display font-extrabold text-lg md:text-xl tracking-widest text-ink">
          SAGVANIX<span className="text-brand text-glow">{"'27"}</span>
        </a>
        <div className="hidden md:flex items-center gap-7">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="font-body font-semibold text-sm tracking-[0.18em] uppercase text-neutral-700 hover:text-brand transition-colors"
            >
              {link.label}
            </a>
          ))}
          <button
            type="button"
            onClick={onRegister}
            className="clip-btn font-display text-xs md:text-sm font-bold tracking-widest uppercase px-5 py-2.5 bg-gradient-to-r from-brand to-brand-soft text-void hover:shadow-[0_0_26px_rgba(234,88,12,0.55)] transition-shadow"
          >
            Claim Your Spot
          </button>
        </div>
        <button
          type="button"
          className="md:hidden text-neutral-800 hover:text-brand"
          onClick={() => setMenuOpen((v) => !v)}
          aria-label="Toggle menu"
          aria-expanded={menuOpen}
        >
          {menuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </nav>
      {menuOpen && (
        <div className="md:hidden bg-void/95 backdrop-blur-md border-t border-brand/20 px-5 pb-5 pt-2 flex flex-col gap-3">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setMenuOpen(false)}
              className="font-body font-semibold tracking-[0.18em] uppercase text-neutral-800 hover:text-brand py-1.5"
            >
              {link.label}
            </a>
          ))}
          <button
            type="button"
            onClick={() => {
              setMenuOpen(false)
              onRegister()
            }}
            className="clip-btn font-display text-sm font-bold tracking-widest uppercase px-5 py-3 bg-gradient-to-r from-brand to-brand-soft text-void"
          >
            Claim Your Spot
          </button>
        </div>
      )}
    </header>
  )
}
