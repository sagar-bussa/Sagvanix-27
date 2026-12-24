import { DOMAINS, FEE_PER_HEAD, YEARS } from '@/lib/site-data'

export const MAX_SCREENSHOT_BYTES = 4 * 1024 * 1024
export const ALLOWED_IMAGE_MIME_TYPES = ['image/jpeg', 'image/jpg', 'image/png'] as const
export const PHONE_RE = /^\d{10}$/
export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
export const UTR_RE = /^[A-Za-z0-9]{10,22}$/

const DOMAIN_NAMES: ReadonlySet<string> = new Set(DOMAINS.map((d) => d.name))
const YEAR_OPTIONS: ReadonlySet<string> = new Set(YEARS)

export type RegistrationMember = {
  name: string
  phone: string
  email: string
}

export type RegistrationInput = {
  teamName: string
  teamSize: '3' | '4' | string
  college: string
  branch: string
  year: string
  domain: string
  members: RegistrationMember[]
  utrId: string
  confirm: boolean
}

export type ValidatedRegistration = {
  teamName: string
  teamSize: 3 | 4
  college: string
  branch: string
  year: string
  domain: string
  members: [
    RegistrationMember,
    RegistrationMember,
    RegistrationMember,
    RegistrationMember | null,
  ]
  utrId: string
  totalFee: number
}

export const memberLabel = (i: number) => (i === 0 ? 'Team Leader' : `Member ${i + 1}`)

function normalizeSingleLine(value: unknown): string {
  return typeof value === 'string' ? value.trim().replace(/\s+/g, ' ') : ''
}

export function validateRegistrationInput(
  input: RegistrationInput,
): { ok: true; data: ValidatedRegistration } | { ok: false; error: string } {
  const teamName = normalizeSingleLine(input.teamName)
  const college = normalizeSingleLine(input.college)
  const branch = normalizeSingleLine(input.branch)
  const year = typeof input.year === 'string' ? input.year.trim() : ''
  const domain = typeof input.domain === 'string' ? input.domain.trim() : ''
  const utrId = typeof input.utrId === 'string' ? input.utrId.trim().toUpperCase() : ''

  if (!teamName) return { ok: false, error: 'Team name is required.' }
  if (teamName.length > 120) return { ok: false, error: 'Team name must be 120 characters or fewer.' }

  if (!college) return { ok: false, error: 'College name is required.' }
  if (college.length > 200) return { ok: false, error: 'College name must be 200 characters or fewer.' }

  if (!branch) return { ok: false, error: 'Branch is required.' }
  if (branch.length > 120) return { ok: false, error: 'Branch must be 120 characters or fewer.' }

  if (year !== '' && !YEAR_OPTIONS.has(year)) {
    return { ok: false, error: 'Please select a valid year of study.' }
  }

  if (!domain) return { ok: false, error: 'Hackathon domain is required.' }
  if (!DOMAIN_NAMES.has(domain)) {
    return { ok: false, error: 'Please select a valid hackathon domain.' }
  }

  if (input.teamSize !== '3' && input.teamSize !== '4') {
    return { ok: false, error: 'Team size must be 3 or 4 members.' }
  }
  const teamSize: 3 | 4 = input.teamSize === '4' ? 4 : 3

  if (!Array.isArray(input.members) || input.members.length < teamSize) {
    return { ok: false, error: `Details for all ${teamSize} team members are required.` }
  }

  const normalizedMembers: RegistrationMember[] = []
  for (let i = 0; i < teamSize; i++) {
    const raw = input.members[i]
    const who = memberLabel(i)
    const name = normalizeSingleLine(raw?.name)
    const phone = typeof raw?.phone === 'string' ? raw.phone.trim() : ''
    const email = typeof raw?.email === 'string' ? raw.email.trim().toLowerCase() : ''

    if (!name) return { ok: false, error: `${who} full name is required.` }
    if (name.length > 120) return { ok: false, error: `${who} full name must be 120 characters or fewer.` }
    if (!PHONE_RE.test(phone)) return { ok: false, error: `${who} phone number must be exactly 10 digits.` }
    if (!EMAIL_RE.test(email)) {
      return { ok: false, error: `${who} email must be a valid email address.` }
    }
    if (email.length > 254) return { ok: false, error: `${who} email is too long.` }

    normalizedMembers.push({ name, phone, email })
  }

  if (!UTR_RE.test(utrId)) {
    return { ok: false, error: 'UTR / Transaction ID must be 10–22 letters or digits.' }
  }
  if (!input.confirm) {
    return { ok: false, error: 'Please confirm that the registration details are correct.' }
  }

  return {
    ok: true,
    data: {
      teamName,
      teamSize,
      college,
      branch,
      year,
      domain,
      members: [
        normalizedMembers[0],
        normalizedMembers[1],
        normalizedMembers[2],
        teamSize === 4 ? normalizedMembers[3] : null,
      ],
      utrId,
      totalFee: teamSize * FEE_PER_HEAD,
    },
  }
}

export function detectImageFormat(
  bytes: Uint8Array,
): { mimeType: 'image/jpeg' | 'image/png'; ext: 'jpg' | 'png' } | null {
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return { mimeType: 'image/jpeg', ext: 'jpg' }
  }
  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return { mimeType: 'image/png', ext: 'png' }
  }
  return null
}
