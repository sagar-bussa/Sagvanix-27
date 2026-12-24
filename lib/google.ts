import { createHash, createSign, randomBytes, randomUUID } from 'node:crypto'
import type { ValidatedRegistration } from '@/lib/registration'

const TOKEN_URL = 'https://oauth2.googleapis.com/token'
const SHEETS_BASE_URL = 'https://sheets.googleapis.com/v4/spreadsheets'
const DRIVE_API_BASE_URL = 'https://www.googleapis.com/drive/v3/files'
const DRIVE_UPLOAD_URL = 'https://www.googleapis.com/upload/drive/v3/files'
const REQUEST_TIMEOUT_MS = 15_000
const APPS_SCRIPT_TIMEOUT_MS = 30_000

const SCOPES = [
  'https://www.googleapis.com/auth/spreadsheets',
  'https://www.googleapis.com/auth/drive',
].join(' ')

export const SHEET_HEADERS = [
  'Registration ID',
  'Submitted At (IST)',
  'Team Name',
  'Team Size',
  'College',
  'Branch',
  'Year of Study',
  'Domain',
  'Leader Name',
  'Leader Phone',
  'Leader Email',
  'Member 2 Name',
  'Member 2 Phone',
  'Member 2 Email',
  'Member 3 Name',
  'Member 3 Phone',
  'Member 3 Email',
  'Member 4 Name',
  'Member 4 Phone',
  'Member 4 Email',
  'UTR ID',
  'Total Fee (INR)',
  'Payment Status',
  'Payment Proof Link',
  'Drive File ID',
] as const

export class GoogleConfigError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'GoogleConfigError'
  }
}

export class GoogleApiError extends Error {
  status: number
  reason?: string

  constructor(message: string, status: number, reason?: string) {
    super(message)
    this.name = 'GoogleApiError'
    this.status = status
    this.reason = reason
  }
}

export class DuplicateRegistrationError extends Error {
  field: 'leader_email' | 'utr_id'

  constructor(field: 'leader_email' | 'utr_id') {
    super(
      field === 'leader_email'
        ? 'This team leader email has already been registered. Contact a coordinator if you need to change your registration.'
        : 'This UTR ID has already been submitted. Contact a coordinator if you believe this is a mistake.',
    )
    this.name = 'DuplicateRegistrationError'
    this.field = field
  }
}

type GoogleConfig = {
  clientEmail: string
  privateKey: string
  impersonateEmail?: string
  spreadsheetId: string
  sheetName?: string
  driveFolderId?: string
  appsScriptUrl?: string
  appsScriptSecret?: string
}

type CachedToken = {
  cacheKey: string
  accessToken: string
  expiresAtMs: number
}

let cachedToken: CachedToken | null = null
let cachedSheetTitle: { cacheKey: string; title: string } | null = null
let registrationQueue: Promise<void> = Promise.resolve()

function unquote(value: string): string {
  const trimmed = value.trim()
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1)
  }
  return trimmed
}

function normalizePrivateKey(raw: string): string {
  return unquote(raw).replace(/\\r\\n/g, '\n').replace(/\\n/g, '\n').replace(/\r\n/g, '\n').trim()
}

function extractSpreadsheetId(raw: string): string {
  const trimmed = raw.trim()
  const match = trimmed.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/)
  return match ? match[1] : trimmed
}

function extractDriveFolderId(raw: string): string {
  const trimmed = raw.trim()
  const match = trimmed.match(/\/folders\/([a-zA-Z0-9-_]+)/)
  return match ? match[1] : trimmed
}

function getGoogleConfig(): GoogleConfig {
  let clientEmail = ''
  let privateKey = ''

  const rawJson = process.env.GOOGLE_SERVICE_ACCOUNT_JSON?.trim()
  if (rawJson) {
    let parsed: { client_email?: unknown; private_key?: unknown }
    try {
      parsed = JSON.parse(rawJson) as { client_email?: unknown; private_key?: unknown }
    } catch {
      throw new GoogleConfigError('GOOGLE_SERVICE_ACCOUNT_JSON is not valid JSON.')
    }
    if (typeof parsed.client_email === 'string') clientEmail = parsed.client_email.trim()
    if (typeof parsed.private_key === 'string') privateKey = normalizePrivateKey(parsed.private_key)
  } else {
    clientEmail = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL?.trim() ?? ''
    privateKey = process.env.GOOGLE_PRIVATE_KEY ? normalizePrivateKey(process.env.GOOGLE_PRIVATE_KEY) : ''
  }

  const spreadsheetId = process.env.GOOGLE_SPREADSHEET_ID
    ? extractSpreadsheetId(process.env.GOOGLE_SPREADSHEET_ID)
    : ''
  const driveFolderId = process.env.GOOGLE_DRIVE_FOLDER_ID
    ? extractDriveFolderId(process.env.GOOGLE_DRIVE_FOLDER_ID)
    : undefined
  const appsScriptUrl = process.env.GOOGLE_APPS_SCRIPT_URL?.trim() || undefined
  const appsScriptSecret = process.env.GOOGLE_APPS_SCRIPT_SECRET?.trim() || undefined
  const sheetName = process.env.GOOGLE_SHEET_NAME?.trim() || undefined
  const impersonateEmail = process.env.GOOGLE_DRIVE_IMPERSONATE_EMAIL?.trim() || undefined

  const missing: string[] = []
  if (!clientEmail) missing.push('GOOGLE_SERVICE_ACCOUNT_EMAIL (or GOOGLE_SERVICE_ACCOUNT_JSON)')
  if (!privateKey) missing.push('GOOGLE_PRIVATE_KEY (or GOOGLE_SERVICE_ACCOUNT_JSON)')
  if (!spreadsheetId) missing.push('GOOGLE_SPREADSHEET_ID')

  if (appsScriptUrl) {
    if (!appsScriptSecret) missing.push('GOOGLE_APPS_SCRIPT_SECRET')
  } else if (!driveFolderId) {
    missing.push('GOOGLE_APPS_SCRIPT_URL + GOOGLE_APPS_SCRIPT_SECRET (for My Drive) or GOOGLE_DRIVE_FOLDER_ID (for Shared Drive)')
  }

  if (missing.length > 0) {
    throw new GoogleConfigError(`Missing required environment variables: ${missing.join(', ')}`)
  }

  if (appsScriptUrl) {
    let parsedUrl: URL
    try {
      parsedUrl = new URL(appsScriptUrl)
    } catch {
      throw new GoogleConfigError('GOOGLE_APPS_SCRIPT_URL is not a valid URL.')
    }
    if (parsedUrl.protocol !== 'https:') {
      throw new GoogleConfigError('GOOGLE_APPS_SCRIPT_URL must use https://.')
    }
  }

  if (!privateKey.includes('BEGIN PRIVATE KEY') && !privateKey.includes('BEGIN RSA PRIVATE KEY')) {
    throw new GoogleConfigError('GOOGLE_PRIVATE_KEY does not appear to be a valid PEM private key.')
  }

  return {
    clientEmail,
    privateKey,
    impersonateEmail,
    spreadsheetId,
    sheetName,
    driveFolderId,
    appsScriptUrl,
    appsScriptSecret,
  }
}

function base64UrlEncode(input: string | Buffer): string {
  return Buffer.from(input)
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/g, '')
}

async function parseGoogleError(res: Response, fallback: string): Promise<GoogleApiError> {
  let message = fallback
  let reason: string | undefined
  try {
    const body = (await res.json()) as {
      error?:
        | string
        | {
            message?: string
            errors?: Array<{ reason?: string; message?: string }>
          }
      error_description?: string
    }
    if (typeof body.error === 'string') {
      message = body.error_description || body.error || fallback
      reason = body.error
    } else if (body.error && typeof body.error === 'object') {
      message = body.error.message || fallback
      reason = body.error.errors?.[0]?.reason
    }
  } catch {
    // Keep fallback error message when response body is not JSON.
  }
  return new GoogleApiError(message, res.status, reason)
}

async function getAccessToken(config: GoogleConfig): Promise<string> {
  const keyFingerprint = createHash('sha256').update(config.privateKey).digest('hex').slice(0, 12)
  const cacheKey = `${config.clientEmail}|${config.impersonateEmail ?? ''}|${keyFingerprint}`
  if (cachedToken && cachedToken.cacheKey === cacheKey && Date.now() < cachedToken.expiresAtMs - 60_000) {
    return cachedToken.accessToken
  }

  const now = Math.floor(Date.now() / 1000)
  const header = base64UrlEncode(JSON.stringify({ alg: 'RS256', typ: 'JWT' }))
  const claims: Record<string, string | number> = {
    iss: config.clientEmail,
    scope: SCOPES,
    aud: TOKEN_URL,
    iat: now,
    exp: now + 3600,
  }
  if (config.impersonateEmail) {
    claims.sub = config.impersonateEmail
  }
  const payload = base64UrlEncode(JSON.stringify(claims))
  const signingInput = `${header}.${payload}`

  let signature: Buffer
  try {
    const signer = createSign('RSA-SHA256')
    signer.update(signingInput)
    signer.end()
    signature = signer.sign(config.privateKey)
  } catch (err) {
    throw new GoogleConfigError(
      `Failed to sign service account JWT. Check GOOGLE_PRIVATE_KEY formatting. (${err instanceof Error ? err.message : 'unknown error'})`,
    )
  }

  const assertion = `${signingInput}.${base64UrlEncode(signature)}`
  const body = new URLSearchParams({
    grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
    assertion,
  })

  const res = await fetch(TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body,
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    cache: 'no-store',
  })

  if (!res.ok) {
    throw await parseGoogleError(res, `Failed to obtain Google access token (HTTP ${res.status}).`)
  }

  const data = (await res.json()) as { access_token?: string; expires_in?: number }
  if (!data.access_token) {
    throw new GoogleApiError('Google token response did not include an access_token.', 502)
  }

  cachedToken = {
    cacheKey,
    accessToken: data.access_token,
    expiresAtMs: Date.now() + (data.expires_in ?? 3600) * 1000,
  }
  return data.access_token
}

function quoteSheetTitle(title: string): string {
  return `'${title.replace(/'/g, "''")}'`
}

async function resolveSheetTitle(accessToken: string, config: GoogleConfig): Promise<string> {
  if (config.sheetName) return config.sheetName

  const cacheKey = config.spreadsheetId
  if (cachedSheetTitle && cachedSheetTitle.cacheKey === cacheKey) {
    return cachedSheetTitle.title
  }

  const url = `${SHEETS_BASE_URL}/${encodeURIComponent(config.spreadsheetId)}?fields=sheets.properties.title`
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${accessToken}` },
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    cache: 'no-store',
  })
  if (!res.ok) {
    throw await parseGoogleError(res, `Failed to read spreadsheet metadata (HTTP ${res.status}).`)
  }
  const data = (await res.json()) as { sheets?: Array<{ properties?: { title?: string } }> }
  const firstTitle = data.sheets?.[0]?.properties?.title
  if (!firstTitle) {
    throw new GoogleApiError('Target spreadsheet does not contain any sheet tabs.', 502)
  }

  cachedSheetTitle = { cacheKey, title: firstTitle }
  return firstTitle
}

async function ensureHeaders(accessToken: string, spreadsheetId: string, sheetTitle: string): Promise<void> {
  const headerRange = `${quoteSheetTitle(sheetTitle)}!A1:Y1`
  const getUrl = `${SHEETS_BASE_URL}/${encodeURIComponent(spreadsheetId)}/values/${encodeURIComponent(headerRange)}`
  const getRes = await fetch(getUrl, {
    headers: { Authorization: `Bearer ${accessToken}` },
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    cache: 'no-store',
  })
  if (!getRes.ok) {
    throw await parseGoogleError(getRes, `Failed to read header row (HTTP ${getRes.status}).`)
  }
  const getData = (await getRes.json()) as { values?: string[][] }
  const existingRow = getData.values?.[0] ?? []
  const hasAnyHeader = existingRow.some((cell) => cell.trim() !== '')
  if (hasAnyHeader) return

  const putUrl = `${SHEETS_BASE_URL}/${encodeURIComponent(spreadsheetId)}/values/${encodeURIComponent(headerRange)}?valueInputOption=RAW`
  const putRes = await fetch(putUrl, {
    method: 'PUT',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ values: [SHEET_HEADERS] }),
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    cache: 'no-store',
  })
  if (!putRes.ok) {
    throw await parseGoogleError(putRes, `Failed to initialize sheet headers (HTTP ${putRes.status}).`)
  }
}

async function findDuplicate(
  accessToken: string,
  spreadsheetId: string,
  sheetTitle: string,
  leaderEmail: string,
  utrId: string,
): Promise<'leader_email' | 'utr_id' | null> {
  const quoted = quoteSheetTitle(sheetTitle)
  const params = new URLSearchParams()
  params.append('ranges', `${quoted}!K2:K`)
  params.append('ranges', `${quoted}!U2:U`)
  params.append('valueRenderOption', 'UNFORMATTED_VALUE')

  const url = `${SHEETS_BASE_URL}/${encodeURIComponent(spreadsheetId)}/values:batchGet?${params.toString()}`
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${accessToken}` },
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    cache: 'no-store',
  })
  if (!res.ok) {
    throw await parseGoogleError(res, `Failed to check existing registrations (HTTP ${res.status}).`)
  }

  const data = (await res.json()) as {
    valueRanges?: Array<{ values?: Array<Array<string | number | boolean>> }>
  }
  const leaderEmails = data.valueRanges?.[0]?.values ?? []
  const targetEmail = leaderEmail.trim().toLowerCase()
  for (const row of leaderEmails) {
    if (String(row[0] ?? '').trim().toLowerCase() === targetEmail) {
      return 'leader_email'
    }
  }

  const utrIds = data.valueRanges?.[1]?.values ?? []
  const targetUtr = utrId.trim().toUpperCase()
  for (const row of utrIds) {
    if (String(row[0] ?? '').trim().toUpperCase() === targetUtr) {
      return 'utr_id'
    }
  }

  return null
}

function sanitizeFileSegment(value: string): string {
  const cleaned = value
    .replace(/[^A-Za-z0-9_-]+/g, '_')
    .replace(/_+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 40)
  return cleaned || 'team'
}

async function callAppsScript<T extends { ok?: boolean; error?: string }>(
  config: GoogleConfig,
  payload: Record<string, unknown>,
): Promise<T> {
  const res = await fetch(config.appsScriptUrl!, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      ...payload,
      secret: config.appsScriptSecret,
    }),
    redirect: 'follow',
    signal: AbortSignal.timeout(APPS_SCRIPT_TIMEOUT_MS),
    cache: 'no-store',
  })

  const rawText = await res.text()
  let data: T
  try {
    data = JSON.parse(rawText) as T
  } catch {
    throw new GoogleApiError(
      `Apps Script returned a non-JSON response (HTTP ${res.status}). Ensure the Web App is deployed with "Who has access: Anyone" and GOOGLE_APPS_SCRIPT_URL ends with /exec.`,
      res.status >= 400 ? res.status : 502,
      'appsScriptInvalidResponse',
    )
  }

  if (!res.ok || !data.ok) {
    throw new GoogleApiError(
      data.error || `Apps Script request failed (HTTP ${res.status}).`,
      res.status >= 400 ? res.status : 502,
      'appsScriptError',
    )
  }

  return data
}

async function uploadPaymentProof(
  accessToken: string,
  config: GoogleConfig,
  params: {
    registrationId: string
    teamName: string
    utrId: string
    bytes: Buffer
    mimeType: 'image/jpeg' | 'image/png'
    ext: 'jpg' | 'png'
  },
): Promise<{ fileId: string; webViewLink: string }> {
  const fileName = `${params.registrationId}_${sanitizeFileSegment(params.teamName)}_${params.utrId}.${params.ext}`
  const description = `SAGVANIX'27 payment proof | Reg ID: ${params.registrationId} | Team: ${params.teamName} | UTR: ${params.utrId}`

  if (config.appsScriptUrl) {
    const data = await callAppsScript<{
      ok: boolean
      fileId?: string
      webViewLink?: string
      error?: string
    }>(config, {
      action: 'upload',
      fileName,
      mimeType: params.mimeType,
      base64: params.bytes.toString('base64'),
      description,
    })

    if (!data.fileId) {
      throw new GoogleApiError('Apps Script upload response did not include a fileId.', 502)
    }

    return {
      fileId: data.fileId,
      webViewLink: data.webViewLink || `https://drive.google.com/file/d/${data.fileId}/view`,
    }
  }

  const boundary = `sagvanix-${randomUUID()}`
  const metadata = JSON.stringify({
    name: fileName,
    parents: [config.driveFolderId!],
    description,
  })

  const preamble = Buffer.from(
    `--${boundary}\r\n` +
      'Content-Type: application/json; charset=UTF-8\r\n\r\n' +
      `${metadata}\r\n` +
      `--${boundary}\r\n` +
      `Content-Type: ${params.mimeType}\r\n\r\n`,
    'utf8',
  )
  const closing = Buffer.from(`\r\n--${boundary}--`, 'utf8')
  const multipartBody = Buffer.concat([preamble, params.bytes, closing])

  const url = `${DRIVE_UPLOAD_URL}?uploadType=multipart&supportsAllDrives=true&fields=id,name,webViewLink`
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': `multipart/related; boundary=${boundary}`,
    },
    body: new Uint8Array(multipartBody),
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    cache: 'no-store',
  })

  if (!res.ok) {
    throw await parseGoogleError(res, `Failed to upload payment proof to Drive (HTTP ${res.status}).`)
  }

  const data = (await res.json()) as { id?: string; webViewLink?: string }
  if (!data.id) {
    throw new GoogleApiError('Google Drive upload response did not include a file ID.', 502)
  }

  return {
    fileId: data.id,
    webViewLink: data.webViewLink || `https://drive.google.com/file/d/${data.id}/view`,
  }
}

async function deleteDriveFile(accessToken: string, config: GoogleConfig, fileId: string): Promise<void> {
  if (config.appsScriptUrl) {
    try {
      await callAppsScript(config, { action: 'delete', fileId })
    } catch (err) {
      console.error('Error while rolling back orphaned Drive file via Apps Script', fileId, err)
    }
    return
  }

  const url = `${DRIVE_API_BASE_URL}/${encodeURIComponent(fileId)}?supportsAllDrives=true`
  try {
    const res = await fetch(url, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${accessToken}` },
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      cache: 'no-store',
    })
    if (!res.ok && res.status !== 404) {
      console.error('Failed to rollback orphaned Drive file', fileId, res.status)
    }
  } catch (err) {
    console.error('Error while rolling back orphaned Drive file', fileId, err)
  }
}

async function appendRegistrationRow(
  accessToken: string,
  spreadsheetId: string,
  sheetTitle: string,
  row: (string | number)[],
): Promise<void> {
  const range = `${quoteSheetTitle(sheetTitle)}!A:Y`
  const url = `${SHEETS_BASE_URL}/${encodeURIComponent(spreadsheetId)}/values/${encodeURIComponent(range)}:append?valueInputOption=RAW&insertDataOption=INSERT_ROWS`
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ values: [row] }),
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    cache: 'no-store',
  })

  if (!res.ok) {
    throw await parseGoogleError(res, `Failed to append registration to Google Sheet (HTTP ${res.status}).`)
  }
}

function formatIstTimestamp(date: Date): string {
  const formatted = new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  }).format(date)
  return `${formatted} IST`
}

function createRegistrationId(): string {
  return `SGX27-${randomBytes(4).toString('hex').toUpperCase()}`
}

function withLock<T>(fn: () => Promise<T>): Promise<T> {
  const next = registrationQueue.then(fn, fn)
  registrationQueue = next.then(
    () => undefined,
    () => undefined,
  )
  return next
}

export async function saveRegistrationToGoogle(
  data: ValidatedRegistration,
  screenshot: { bytes: Buffer; mimeType: 'image/jpeg' | 'image/png'; ext: 'jpg' | 'png' },
): Promise<{ registrationId: string; paymentStatus: 'PENDING' }> {
  const config = getGoogleConfig()
  const accessToken = await getAccessToken(config)
  const sheetTitle = await resolveSheetTitle(accessToken, config)

  await ensureHeaders(accessToken, config.spreadsheetId, sheetTitle)

  const leaderEmail = data.members[0].email
  const preUploadDuplicate = await findDuplicate(accessToken, config.spreadsheetId, sheetTitle, leaderEmail, data.utrId)
  if (preUploadDuplicate) {
    throw new DuplicateRegistrationError(preUploadDuplicate)
  }

  const registrationId = createRegistrationId()
  const uploaded = await uploadPaymentProof(accessToken, config, {
    registrationId,
    teamName: data.teamName,
    utrId: data.utrId,
    bytes: screenshot.bytes,
    mimeType: screenshot.mimeType,
    ext: screenshot.ext,
  })

  try {
    await withLock(async () => {
      const duplicate = await findDuplicate(accessToken, config.spreadsheetId, sheetTitle, leaderEmail, data.utrId)
      if (duplicate) {
        throw new DuplicateRegistrationError(duplicate)
      }

      const [leader, member2, member3, member4] = data.members
      const row: (string | number)[] = [
        registrationId,
        formatIstTimestamp(new Date()),
        data.teamName,
        data.teamSize,
        data.college,
        data.branch,
        data.year,
        data.domain,
        leader.name,
        leader.phone,
        leader.email,
        member2.name,
        member2.phone,
        member2.email,
        member3.name,
        member3.phone,
        member3.email,
        member4?.name ?? '',
        member4?.phone ?? '',
        member4?.email ?? '',
        data.utrId,
        data.totalFee,
        'PENDING',
        uploaded.webViewLink,
        uploaded.fileId,
      ]

      await appendRegistrationRow(accessToken, config.spreadsheetId, sheetTitle, row)
    })
  } catch (err) {
    await deleteDriveFile(accessToken, config, uploaded.fileId)
    throw err
  }

  return { registrationId, paymentStatus: 'PENDING' }
}
