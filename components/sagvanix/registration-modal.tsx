'use client'

import { useCallback, useEffect, useRef, useState, type ChangeEvent, type FormEvent, type ReactNode } from 'react'
import { CircleCheck, LoaderCircle, TriangleAlert, Upload, X } from 'lucide-react'
import {
  FEE_PER_HEAD,
  FULL_NAME_HINT,
  PAYMENT_INSTRUCTIONS,
  REGISTRATION_OPEN,
  YEARS,
  DOMAINS,
} from '@/lib/site-data'
import {
  ALLOWED_IMAGE_MIME_TYPES,
  MAX_SCREENSHOT_BYTES,
  memberLabel,
  validateRegistrationInput,
  type RegistrationMember,
} from '@/lib/registration'

const inputClass =
  'w-full clip-btn bg-void/70 border border-brand/30 px-4 py-2.5 font-body text-neutral-900 placeholder:text-neutral-500 focus:outline-none focus:border-brand focus:shadow-[0_0_14px_rgba(234,88,12,0.3)] transition-all'
const labelClass = 'font-body text-xs tracking-[0.2em] uppercase text-neutral-600 mb-1.5 block'
const legendClass = 'font-display text-sm tracking-[0.3em] text-brand uppercase mb-4'

type Member = RegistrationMember

const emptyMember = (): Member => ({ name: '', phone: '', email: '' })

const initialForm = {
  teamName: '',
  teamSize: '3' as '3' | '4',
  college: '',
  branch: '',
  year: '',
  domain: '',
  members: [emptyMember(), emptyMember(), emptyMember(), emptyMember()],
  utrId: '',
  confirm: false,
}

type FormState = typeof initialForm

function validate(form: FormState, screenshot: File | null): string | null {
  const result = validateRegistrationInput(form)
  if (!result.ok) return result.error
  if (!screenshot) return 'Upload the payment screenshot.'
  return null
}

function Field({ label, htmlFor, children, hint, className = '' }: {
  label: string
  htmlFor: string
  children: ReactNode
  hint?: string
  className?: string
}) {
  return (
    <div className={className}>
      <label className={labelClass} htmlFor={htmlFor}>
        {label}
      </label>
      {children}
      {hint && (
        <p id={`${htmlFor}-hint`} className="font-body text-xs text-neutral-500 mt-1">
          {hint}
        </p>
      )}
    </div>
  )
}

export function RegistrationModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [form, setForm] = useState<FormState>(initialForm)
  const [screenshot, setScreenshot] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [registrationId, setRegistrationId] = useState<string | null>(null)
  const [fileError, setFileError] = useState<string | null>(null)
  const [formError, setFormError] = useState<string | null>(null)
  const previewUrlRef = useRef<string | null>(null)
  const submittingRef = useRef(false)

  const teamCount = Number(form.teamSize)

  useEffect(() => {
    previewUrlRef.current = previewUrl
  }, [previewUrl])

  useEffect(() => {
    submittingRef.current = submitting
  }, [submitting])

  useEffect(() => {
    return () => {
      if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current)
    }
  }, [])

  const handleClose = useCallback(() => {
    if (submittingRef.current) return
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current)
      previewUrlRef.current = null
    }
    setForm(initialForm)
    setScreenshot(null)
    setPreviewUrl(null)
    setSubmitted(false)
    setRegistrationId(null)
    setFileError(null)
    setFormError(null)
    onClose()
  }, [onClose])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleClose()
    }
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKey)
    }
  }, [open, handleClose])

  const setField = (key: 'teamName' | 'college' | 'branch' | 'year' | 'domain' | 'teamSize') =>
    (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
      setForm((f) => ({ ...f, [key]: e.target.value }))
      setFormError(null)
    }

  const setMember = (index: number, key: keyof Member) => (e: ChangeEvent<HTMLInputElement>) => {
    const value = key === 'phone' ? e.target.value.replace(/\D/g, '').slice(0, 10) : e.target.value
    setForm((f) => ({
      ...f,
      members: f.members.map((m, i) => (i === index ? { ...m, [key]: value } : m)),
    }))
    setFormError(null)
  }

  function clearSelectedFile() {
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current)
      previewUrlRef.current = null
    }
    setScreenshot(null)
    setPreviewUrl(null)
  }

  function handleFile(e: ChangeEvent<HTMLInputElement>) {
    setFileError(null)
    const file = e.target.files?.[0] ?? null
    if (!file) {
      clearSelectedFile()
      return
    }
    const mime = file.type.toLowerCase()
    const hasAllowedMime = (ALLOWED_IMAGE_MIME_TYPES as readonly string[]).includes(mime)
    const hasAllowedExt = /\.(jpe?g|png)$/i.test(file.name)
    if (!hasAllowedMime && !(mime === '' && hasAllowedExt)) {
      clearSelectedFile()
      setFileError('Payment screenshot must be a JPG, JPEG or PNG image.')
      e.target.value = ''
      return
    }
    if (file.size > MAX_SCREENSHOT_BYTES) {
      clearSelectedFile()
      setFileError('Payment screenshot must be 4 MB or smaller.')
      e.target.value = ''
      return
    }
    clearSelectedFile()
    setScreenshot(file)
    setPreviewUrl(URL.createObjectURL(file))
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!REGISTRATION_OPEN) return
    const error = validate(form, screenshot)
    if (error) {
      setFormError(error)
      return
    }
    setSubmitting(true)
    submittingRef.current = true
    setFileError(null)
    setFormError(null)
    try {
      const formData = new FormData()
      formData.append('teamName', form.teamName)
      formData.append('teamSize', form.teamSize)
      formData.append('college', form.college)
      formData.append('branch', form.branch)
      formData.append('year', form.year)
      formData.append('domain', form.domain)
      formData.append('members', JSON.stringify(form.members.slice(0, teamCount)))
      formData.append('utrId', form.utrId)
      formData.append('confirm', String(form.confirm))
      formData.append('screenshot', screenshot!)

      const response = await fetch('/api/register', {
        method: 'POST',
        body: formData,
      })

      let payload: { ok?: boolean; registrationId?: string; error?: string } | null = null
      try {
        payload = (await response.json()) as { ok?: boolean; registrationId?: string; error?: string }
      } catch {
        payload = null
      }

      if (!response.ok || !payload?.ok) {
        setFormError(
          payload?.error ||
            'Something went wrong while submitting. Please check your details and try again, or contact a coordinator.',
        )
        return
      }

      setRegistrationId(payload.registrationId ?? null)
      setSubmitted(true)
    } catch (err) {
      console.error('registration failed', err)
      setFormError(
        'Unable to reach the registration server. Please check your connection and try again, or contact a coordinator.',
      )
    } finally {
      submittingRef.current = false
      setSubmitting(false)
    }
  }

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/40 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Registration"
      onClick={(e) => e.target === e.currentTarget && handleClose()}
    >
      <div className="relative w-full max-w-3xl max-h-[92vh] overflow-y-auto clip-corner border border-brand/40 bg-panel shadow-[0_0_60px_rgba(234,88,12,0.25)]">
        <button
          type="button"
          onClick={handleClose}
          disabled={submitting}
          aria-label="Close"
          className="absolute top-3 right-3 z-10 p-2 text-neutral-700 hover:text-ink hover:bg-brand/20 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <X className="w-5 h-5" />
        </button>

        {!REGISTRATION_OPEN ? (
          <div className="p-10 text-center">
            <TriangleAlert className="w-16 h-16 text-red-700 mx-auto" aria-hidden="true" />
            <h3 className="font-display text-2xl font-extrabold text-ink uppercase mt-6">Registrations Closed</h3>
            <p className="font-body text-neutral-700 mt-4 max-w-md mx-auto leading-relaxed">
              {"Registrations for SAGVANIX'27 are currently closed. Please contact a coordinator if you need assistance."}
            </p>
            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
              <a
                href="#faculty-coordinators"
                onClick={handleClose}
                className="clip-btn font-display text-sm font-bold tracking-widest uppercase px-8 py-3 border border-brand/50 text-brand hover:bg-brand/10 transition-colors"
              >
                Contact Coordinators
              </a>
              <button
                type="button"
                onClick={handleClose}
                className="clip-btn font-display text-sm font-bold tracking-widest uppercase px-8 py-3 bg-gradient-to-r from-brand to-brand-soft text-void hover:shadow-[0_0_26px_rgba(234,88,12,0.55)] transition-shadow"
              >
                Close
              </button>
            </div>
          </div>
        ) : submitted ? (
          <div className="p-10 text-center">
            <CircleCheck className="w-16 h-16 text-brand mx-auto" aria-hidden="true" />
            <h3 className="font-display text-2xl font-extrabold text-ink uppercase mt-6">Registration Received</h3>
            <p className="font-body text-neutral-700 mt-4 max-w-md mx-auto leading-relaxed">
              Your team <span className="text-brand font-semibold">{form.teamName}</span>
              {" has been registered for SAGVANIX'27. Our coordinators will verify your payment and reach out to you soon."}
            </p>
            {registrationId && (
              <p className="font-body text-sm text-neutral-600 mt-4">
                Registration ID:{' '}
                <span className="font-display tracking-wider text-ink font-semibold">{registrationId}</span>
              </p>
            )}
            <button
              type="button"
              onClick={handleClose}
              className="clip-btn mt-8 font-display text-sm font-bold tracking-widest uppercase px-8 py-3 bg-gradient-to-r from-brand to-brand-soft text-void hover:shadow-[0_0_26px_rgba(234,88,12,0.55)] transition-shadow"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="p-6 md:p-9">
            <h3 className="font-display text-2xl md:text-3xl font-extrabold tracking-wide text-ink uppercase text-center">
              Claim Your{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand to-brand-soft">Spot</span>
            </h3>
            <p className="font-body text-neutral-600 text-center mt-2 text-sm tracking-wide">
              Registration Fee: <span className="text-brand font-semibold">₹{FEE_PER_HEAD} per head</span> • Team of 3 or
              4 members
            </p>

            <fieldset className="mt-8">
              <legend className={legendClass}>Team Details</legend>
              <div className="grid sm:grid-cols-2 gap-4">
                <Field label="Team Name *" htmlFor="reg-team" className="sm:col-span-2">
                  <input
                    id="reg-team"
                    className={inputClass}
                    value={form.teamName}
                    onChange={setField('teamName')}
                    placeholder="e.g. Circuit Breakers"
                    required
                  />
                </Field>
                <Field label="College Name *" htmlFor="reg-college">
                  <input
                    id="reg-college"
                    className={inputClass}
                    value={form.college}
                    onChange={setField('college')}
                    placeholder="College name"
                    required
                  />
                </Field>
                <Field label="Branch *" htmlFor="reg-branch">
                  <input
                    id="reg-branch"
                    className={inputClass}
                    value={form.branch}
                    onChange={setField('branch')}
                    placeholder="e.g. ECE"
                    required
                  />
                </Field>
                <Field label="Year of Study (Optional)" htmlFor="reg-year">
                  <select id="reg-year" className={inputClass} value={form.year} onChange={setField('year')}>
                    <option value="">Select year</option>
                    {YEARS.map((y) => (
                      <option key={y} value={y}>
                        {y}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field label="Hackathon Domain *" htmlFor="reg-domain">
                  <select id="reg-domain" className={inputClass} value={form.domain} onChange={setField('domain')} required>
                    <option value="">Select domain</option>
                    {DOMAINS.map((d) => (
                      <option key={d.name} value={d.name}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field label="Team Size *" htmlFor="reg-team-size">
                  <select id="reg-team-size" className={inputClass} value={form.teamSize} onChange={setField('teamSize')}>
                    <option value="3">3 members</option>
                    <option value="4">4 members</option>
                  </select>
                </Field>
              </div>
            </fieldset>

            <fieldset className="mt-8">
              <legend className={legendClass}>
                Team Members{' '}
                <span className="text-neutral-500 normal-case tracking-normal font-body text-xs">
                  (3 or 4 members including the leader)
                </span>
              </legend>
              <div className="flex flex-col gap-6">
                {form.members.slice(0, teamCount).map((member, i) => {
                  const who = memberLabel(i)
                  const id = i === 0 ? 'reg-leader' : `reg-m${i + 1}`
                  return (
                    <div key={id} className="grid sm:grid-cols-2 gap-4">
                      <Field label={`${who} Full Name *`} htmlFor={`${id}-name`} hint={FULL_NAME_HINT}>
                        <input
                          id={`${id}-name`}
                          className={inputClass}
                          value={member.name}
                          onChange={setMember(i, 'name')}
                          placeholder="Full name"
                          autoComplete={i === 0 ? 'name' : 'off'}
                          aria-describedby={`${id}-name-hint`}
                          required
                        />
                      </Field>
                      <Field label={`${who} Phone *`} htmlFor={`${id}-phone`}>
                        <input
                          id={`${id}-phone`}
                          className={inputClass}
                          value={member.phone}
                          onChange={setMember(i, 'phone')}
                          placeholder={`e.g. 987654321${i}`}
                          inputMode="numeric"
                          pattern="\d{10}"
                          maxLength={10}
                          required
                        />
                      </Field>
                      <Field label={`${who} Email *`} htmlFor={`${id}-email`} className="sm:col-span-2">
                        <input
                          id={`${id}-email`}
                          type="email"
                          className={inputClass}
                          value={member.email}
                          onChange={setMember(i, 'email')}
                          placeholder={i === 0 ? 'leader@example.com' : `member${i + 1}@example.com`}
                          required
                        />
                      </Field>
                    </div>
                  )
                })}
              </div>
            </fieldset>

            <fieldset className="mt-8">
              <legend className={legendClass}>Payment Details</legend>
              <div className="clip-corner border border-brand-soft/30 bg-brand-soft/10 p-5">
                <p className="font-body text-neutral-800 leading-relaxed">
                  Registration Fee: <span className="font-bold text-brand">₹{FEE_PER_HEAD} per head</span>
                </p>
                <p className="font-body text-neutral-600 mt-3 text-sm leading-relaxed">{PAYMENT_INSTRUCTIONS}</p>
                <div className="mt-5 flex flex-col items-center">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/payment-qr.png"
                    alt="SAGVANIX'27 UPI Payment QR Code"
                    className="w-full max-w-[260px] h-auto rounded border border-brand/30 bg-white p-1.5 shadow-[0_0_20px_rgba(234,88,12,0.12)]"
                  />
                  <a
                    href="/payment-qr.png"
                    download="SAGVANIX27-Payment-QR.png"
                    className="font-body text-xs tracking-[0.15em] uppercase text-brand hover:text-brand-soft underline underline-offset-4 mt-2.5 transition-colors"
                  >
                    Download QR Code
                  </a>
                </div>
              </div>

              <div className="mt-5">
                <p className={labelClass}>Payment Screenshot * (JPG, JPEG or PNG, max 4 MB)</p>
                <p className="font-body text-sm font-semibold text-brand mb-2 flex items-start gap-2">
                  <TriangleAlert className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
                  <span>Note: Rename the payment screenshot file name with UTR ID and then upload.</span>
                </p>
                <label
                  htmlFor="reg-screenshot"
                  className="flex items-center justify-center gap-3 cursor-pointer clip-btn border border-dashed border-brand/40 bg-void/50 px-4 py-5 font-body text-neutral-700 hover:border-brand hover:bg-brand/5 transition-colors"
                >
                  <Upload className="w-5 h-5 text-brand" aria-hidden="true" />
                  {screenshot ? screenshot.name : 'Click to upload payment screenshot'}
                </label>
                <input
                  id="reg-screenshot"
                  type="file"
                  accept="image/jpeg,image/jpg,image/png"
                  className="sr-only"
                  onChange={handleFile}
                />
                {fileError && (
                  <p className="font-body text-sm font-medium text-red-700 mt-2 flex items-center gap-2" role="alert">
                    <TriangleAlert className="w-4 h-4" aria-hidden="true" /> {fileError}
                  </p>
                )}
                {previewUrl && (
                  <div className="mt-4">
                    <p className="font-body text-xs tracking-[0.2em] uppercase text-neutral-600 mb-2">Preview</p>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={previewUrl}
                      alt="Payment screenshot preview"
                      className="max-h-56 rounded border border-brand/30 shadow-[0_0_18px_rgba(234,88,12,0.2)]"
                    />
                  </div>
                )}
              </div>

              <Field label="UTR ID / Transaction Reference ID *" htmlFor="reg-utr" className="mt-5">
                <input
                  id="reg-utr"
                  className={inputClass}
                  value={form.utrId}
                  onChange={(e) => {
                    setForm((f) => ({
                      ...f,
                      utrId: e.target.value.replace(/[^A-Za-z0-9]/g, '').toUpperCase().slice(0, 22),
                    }))
                    setFormError(null)
                  }}
                  placeholder="e.g. 123456789012 or T2412..."
                  autoCapitalize="characters"
                  pattern="[A-Za-z0-9]{10,22}"
                  maxLength={22}
                  required
                />
              </Field>
            </fieldset>

            <div className="mt-8">
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.confirm}
                  onChange={(e) => {
                    setForm((f) => ({ ...f, confirm: e.target.checked }))
                    setFormError(null)
                  }}
                  className="mt-1 w-4 h-4 accent-[#ea580c]"
                />
                <span className="font-body text-neutral-700 leading-relaxed">
                  I confirm that the registration details and payment information provided by my team are correct.
                </span>
              </label>
            </div>

            {formError && (
              <p className="mt-5 font-body text-sm font-medium text-red-700 flex items-start gap-2" role="alert">
                <TriangleAlert className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" /> {formError}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting || !REGISTRATION_OPEN}
              className="clip-btn mt-7 w-full font-display text-base font-bold tracking-widest uppercase px-8 py-4 bg-gradient-to-r from-brand to-brand-soft text-void hover:shadow-[0_0_32px_rgba(234,88,12,0.55)] transition-all disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-3"
            >
              {submitting ? (
                <>
                  <LoaderCircle className="w-5 h-5 animate-spin" aria-hidden="true" /> Submitting…
                </>
              ) : (
                'Submit Registration'
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  )
}
