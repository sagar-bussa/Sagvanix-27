'use client'

import { useState } from 'react'
import { BackgroundFx } from './primitives'
import { Navbar } from './navbar'
import { Hero } from './hero'
import { About, Details, Domains, Schedule } from './info-sections'
import { FacultyCoordinators, Finale, Footer, StudentCoordinators } from './closing-sections'
import { RegistrationModal } from './registration-modal'
import { Faq } from './faq'

export function SiteShell() {
  const [registerOpen, setRegisterOpen] = useState(false)
  const openRegister = () => setRegisterOpen(true)

  return (
    <div className="relative min-h-screen bg-void text-neutral-800 overflow-x-hidden">
      <BackgroundFx />
      <Navbar onRegister={openRegister} />
      <main className="relative">
        <Hero onRegister={openRegister} />
        <About />
        <Domains />
        <Schedule />
        <Details />
        <FacultyCoordinators />
        <StudentCoordinators />
        <Faq />
        <Finale />
      </main>
      <Footer onRegister={openRegister} />
      <RegistrationModal open={registerOpen} onClose={() => setRegisterOpen(false)} />
    </div>
  )
}
