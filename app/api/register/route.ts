import { NextResponse } from 'next/server'
import {
  DuplicateRegistrationError,
  GoogleApiError,
  GoogleConfigError,
  saveRegistrationToGoogle,
} from '@/lib/google'
import {
  ALLOWED_IMAGE_MIME_TYPES,
  MAX_SCREENSHOT_BYTES,
  detectImageFormat,
  validateRegistrationInput,
  type RegistrationMember,
} from '@/lib/registration'
import { REGISTRATION_OPEN } from '@/lib/site-data'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'
export const maxDuration = 60

function getStringField(formData: FormData, key: string): string {
  const value = formData.get(key)
  return typeof value === 'string' ? value : ''
}

export async function POST(request: Request) {
  if (!REGISTRATION_OPEN) {
    return NextResponse.json({ error: 'Registrations are currently closed.' }, { status: 403 })
  }

  let formData: FormData
  try {
    formData = await request.formData()
  } catch {
    return NextResponse.json({ error: 'Invalid registration submission.' }, { status: 400 })
  }

  const screenshotEntry = formData.get('screenshot')
  if (!(screenshotEntry instanceof File) || screenshotEntry.size === 0) {
    return NextResponse.json({ error: 'Upload the payment screenshot.' }, { status: 400 })
  }
  if (screenshotEntry.size > MAX_SCREENSHOT_BYTES) {
    return NextResponse.json({ error: 'Payment screenshot must be 4 MB or smaller.' }, { status: 400 })
  }
  if (
    screenshotEntry.type &&
    !(ALLOWED_IMAGE_MIME_TYPES as readonly string[]).includes(screenshotEntry.type.toLowerCase())
  ) {
    return NextResponse.json(
      { error: 'Payment screenshot must be a JPG, JPEG or PNG image.' },
      { status: 400 },
    )
  }

  const screenshotBytes = Buffer.from(await screenshotEntry.arrayBuffer())
  const detectedFormat = detectImageFormat(screenshotBytes)
  if (!detectedFormat) {
    return NextResponse.json(
      { error: 'Payment screenshot must be a valid JPG, JPEG or PNG image.' },
      { status: 400 },
    )
  }

  let members: RegistrationMember[] = []
  const rawMembers = getStringField(formData, 'members')
  try {
    const parsed = JSON.parse(rawMembers)
    if (Array.isArray(parsed)) members = parsed as RegistrationMember[]
  } catch {
    return NextResponse.json({ error: 'Invalid team members payload.' }, { status: 400 })
  }

  const validation = validateRegistrationInput({
    teamName: getStringField(formData, 'teamName'),
    teamSize: getStringField(formData, 'teamSize'),
    college: getStringField(formData, 'college'),
    branch: getStringField(formData, 'branch'),
    year: getStringField(formData, 'year'),
    domain: getStringField(formData, 'domain'),
    members,
    utrId: getStringField(formData, 'utrId'),
    confirm: getStringField(formData, 'confirm') === 'true',
  })

  if (!validation.ok) {
    return NextResponse.json({ error: validation.error }, { status: 400 })
  }

  try {
    const result = await saveRegistrationToGoogle(validation.data, {
      bytes: screenshotBytes,
      mimeType: detectedFormat.mimeType,
      ext: detectedFormat.ext,
    })

    return NextResponse.json(
      {
        ok: true,
        registrationId: result.registrationId,
        teamName: validation.data.teamName,
        paymentStatus: result.paymentStatus,
      },
      { status: 201 },
    )
  } catch (err) {
    if (err instanceof DuplicateRegistrationError) {
      return NextResponse.json({ error: err.message }, { status: 409 })
    }
    if (err instanceof GoogleConfigError) {
      console.error('Google backend configuration error:', err.message)
      return NextResponse.json(
        { error: 'Registration backend is not configured yet. Please contact a coordinator.' },
        { status: 503 },
      )
    }
    if (err instanceof GoogleApiError) {
      if (err.reason === 'storageQuotaExceeded') {
        console.error(
          'Google Drive storageQuotaExceeded: Service accounts have 0 bytes of personal Drive quota. ' +
            'Use a Google Workspace Shared Drive folder (recommended, add service account as Content manager) ' +
            'or set GOOGLE_DRIVE_IMPERSONATE_EMAIL with Domain-Wide Delegation.',
          err.message,
        )
      } else {
        console.error('Google API error:', err.status, err.reason ?? '', err.message)
      }
      return NextResponse.json(
        {
          error:
            'Something went wrong while saving your registration. Please try again later, or contact a coordinator.',
        },
        { status: 502 },
      )
    }
    console.error('Unexpected registration error:', err)
    return NextResponse.json(
      { error: 'Something went wrong while submitting. Please try again, or contact a coordinator.' },
      { status: 500 },
    )
  }
}
