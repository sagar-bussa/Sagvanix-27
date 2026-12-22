'use client'

import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { FAQS } from '@/lib/site-data'
import { SectionHeading } from './primitives'
import { MoreFaqs } from './more-faqs'

export function Faq() {
  const [openIndex, setOpenIndex] = useState<number | null>(0)

  return (
    <section id="faq" className="relative px-5 py-20 md:py-28">
      <div className="max-w-3xl mx-auto">
        <SectionHeading kicker="Got Questions?" title="Frequently Asked Questions" />
        <div className="flex flex-col gap-3">
          {FAQS.map((item, i) => {
            const open = openIndex === i
            const panelId = `faq-panel-${i}`
            const buttonId = `faq-button-${i}`
            return (
              <div
                key={item.q}
                className={`clip-corner bg-panel/80 border backdrop-blur-sm transition-all duration-300 ${
                  open
                    ? 'border-brand/70 shadow-[0_0_28px_rgba(234,88,12,0.22)]'
                    : 'border-brand/25 hover:border-brand/50'
                }`}
              >
                <h3>
                  <button
                    id={buttonId}
                    type="button"
                    aria-expanded={open}
                    aria-controls={panelId}
                    onClick={() => setOpenIndex(open ? null : i)}
                    className="w-full flex items-center justify-between gap-4 text-left px-5 py-4 md:px-6 md:py-5"
                  >
                    <span className="font-display text-sm md:text-base font-bold tracking-wider uppercase text-ink">
                      {item.q}
                    </span>
                    <ChevronDown
                      className={`w-5 h-5 shrink-0 text-brand transition-transform duration-300 ${open ? 'rotate-180' : ''}`}
                      aria-hidden="true"
                    />
                  </button>
                </h3>
                <div
                  id={panelId}
                  role="region"
                  aria-labelledby={buttonId}
                  className={`grid transition-[grid-template-rows] duration-300 ease-out ${
                    open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
                  }`}
                >
                  <div className="overflow-hidden" inert={!open}>
                    <div className="px-5 pb-5 md:px-6 font-body text-neutral-700 leading-relaxed">
                      <p>{item.a}</p>
                      {item.link && (
                        <a
                          href={item.link.href}
                          className="inline-block mt-2 text-brand hover:underline underline-offset-4"
                        >
                          {item.link.label}
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
        <MoreFaqs />
      </div>
    </section>
  )
}
