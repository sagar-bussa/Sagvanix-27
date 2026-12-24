'use client'

import { useState, type FormEvent } from 'react'
import { CONTACT_EMAIL } from '@/lib/site-data'

const MAX_LENGTH = 1000

export function MoreFaqs() {
  const [question, setQuestion] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const text = question.trim()
    if (!text) {
      setError('Please type your question before submitting.')
      return
    }
    setError('')
    const subject = encodeURIComponent("SAGVANIX'27 – Question")
    const body = encodeURIComponent(text)
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`
  }

  return (
    <div className="mt-10 clip-corner bg-panel/80 border border-brand/25 backdrop-blur-sm px-5 py-5 md:px-6 md:py-6">
      <h3 className="font-display text-sm md:text-base font-bold tracking-wider uppercase text-ink">MORE FAQs</h3>
      <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-3" noValidate>
        <label htmlFor="more-faqs-question" className="sr-only">
          Your question
        </label>
        <textarea
          id="more-faqs-question"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Have another question? Type it here..."
          rows={4}
          maxLength={MAX_LENGTH}
          aria-invalid={error ? true : undefined}
          aria-describedby="more-faqs-help"
          className="w-full bg-void/60 border border-brand/25 focus:border-brand/70 focus:outline-none px-4 py-3 font-body text-neutral-800 placeholder:text-neutral-500 leading-relaxed resize-y"
        />
        <p id="more-faqs-help" className="font-body text-sm text-neutral-600 leading-relaxed">
          {error ? (
            <span className="text-red-700 font-medium" role="alert">
              {error}
            </span>
          ) : (
            <>Submitting opens your email app with your question addressed to {CONTACT_EMAIL}.</>
          )}
        </p>
        <div>
          <button
            type="submit"
            className="clip-btn font-display text-sm font-bold tracking-widest uppercase px-10 py-3.5 bg-gradient-to-r from-brand to-brand-soft text-void hover:shadow-[0_0_30px_rgba(234,88,12,0.55)] transition-shadow"
          >
            Submit
          </button>
        </div>
      </form>
    </div>
  )
}
