/**
 * Verifies Google Sheets (service account) + Google Drive (Apps Script Web App
 * or Shared Drive service account) configuration in .env.local.
 *
 * Usage:
 *   node scripts/verify-google-setup.mjs
 *   node scripts/verify-google-setup.mjs --init-headers
 *   node scripts/verify-google-setup.mjs --test-upload
 */
import { createSign, randomUUID } from 'node:crypto'
import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'

const TOKEN_URL = 'https://oauth2.googleapis.com/token'
const SHEETS_BASE_URL = 'https://sheets.googleapis.com/v4/spreadsheets'
const DRIVE_API_BASE_URL = 'https://www.googleapis.com/drive/v3/files'
const DRIVE_UPLOAD_URL = 'https://www.googleapis.com/upload/drive/v3/files'

const SHEET_HEADERS = [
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
]

// Tiny 1x1 transparent PNG used only when --test-upload is explicitly passed.
const TINY_PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
  'base64',
)

function loadEnvLocal() {
  const envPath = resolve(process.cwd(), '.env.local')
  if (!existsSync(envPath)) {
    throw new Error('.env.local not found. Copy .env.example to .env.local and fill in your values.')
  }
  const content = readFileSync(envPath, 'utf8')
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim()
    if (!line || line.startsWith('#')) continue
    const eqIndex = line.indexOf('=')
    if (eqIndex <= 0) continue
    const key = line.slice(0, eqIndex).trim()
    let val = line.slice(eqIndex + 1).trim()
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1)
    }
    if (!process.env[key]) {
      process.env[key] = val
    }
  }
}

function normalizePrivateKey(raw) {
  return raw.replace(/\\r\\n/g, '\n').replace(/\\n/g, '\n').replace(/\r\n/g, '\n').trim()
}

function extractSpreadsheetId(raw) {
  const match = raw.trim().match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/)
  return match ? match[1] : raw.trim()
}

function extractDriveFolderId(raw) {
  const match = raw.trim().match(/\/folders\/([a-zA-Z0-9-_]+)/)
  return match ? match[1] : raw.trim()
}

function base64UrlEncode(input) {
  return Buffer.from(input)
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/g, '')
}

function quoteSheetTitle(title) {
  return `'${title.replace(/'/g, "''")}'`
}

async function getAccessToken({ clientEmail, privateKey, impersonateEmail }) {
  const now = Math.floor(Date.now() / 1000)
  const header = base64UrlEncode(JSON.stringify({ alg: 'RS256', typ: 'JWT' }))
  const claims = {
    iss: clientEmail,
    scope: 'https://www.googleapis.com/auth/spreadsheets https://www.googleapis.com/auth/drive',
    aud: TOKEN_URL,
    iat: now,
    exp: now + 3600,
  }
  if (impersonateEmail) claims.sub = impersonateEmail

  const signingInput = `${header}.${base64UrlEncode(JSON.stringify(claims))}`
  const signer = createSign('RSA-SHA256')
  signer.update(signingInput)
  signer.end()
  const assertion = `${signingInput}.${base64UrlEncode(signer.sign(privateKey))}`

  const res = await fetch(TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion,
    }),
  })
  const data = await res.json()
  if (!res.ok || !data.access_token) {
    throw new Error(`OAuth token exchange failed (${res.status}): ${JSON.stringify(data)}`)
  }
  return data.access_token
}

async function callAppsScript(url, secret, payload) {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...payload, secret }),
    redirect: 'follow',
  })
  const text = await res.text()
  let data
  try {
    data = JSON.parse(text)
  } catch {
    throw new Error(
      `Apps Script returned non-JSON (HTTP ${res.status}). Check that Web App access is set to "Anyone" and URL ends with /exec.`,
    )
  }
  if (!res.ok || !data.ok) {
    throw new Error(`Apps Script error: ${data.error || `HTTP ${res.status}`}`)
  }
  return data
}

async function main() {
  const args = new Set(process.argv.slice(2))
  const initHeaders = args.has('--init-headers')
  const testUpload = args.has('--test-upload')

  loadEnvLocal()

  let clientEmail = ''
  let privateKey = ''
  if (process.env.GOOGLE_SERVICE_ACCOUNT_JSON?.trim()) {
    const parsed = JSON.parse(process.env.GOOGLE_SERVICE_ACCOUNT_JSON)
    clientEmail = (parsed.client_email || '').trim()
    privateKey = normalizePrivateKey(parsed.private_key || '')
  } else {
    clientEmail = (process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL || '').trim()
    privateKey = normalizePrivateKey(process.env.GOOGLE_PRIVATE_KEY || '')
  }

  const spreadsheetId = extractSpreadsheetId(process.env.GOOGLE_SPREADSHEET_ID || '')
  const appsScriptUrl = (process.env.GOOGLE_APPS_SCRIPT_URL || '').trim()
  const appsScriptSecret = (process.env.GOOGLE_APPS_SCRIPT_SECRET || '').trim()
  const driveFolderId = extractDriveFolderId(process.env.GOOGLE_DRIVE_FOLDER_ID || '')
  const requestedSheet = process.env.GOOGLE_SHEET_NAME?.trim() || ''
  const impersonateEmail = process.env.GOOGLE_DRIVE_IMPERSONATE_EMAIL?.trim() || ''

  if (!clientEmail || !privateKey || !spreadsheetId) {
    throw new Error(
      'Missing required Sheets env vars: GOOGLE_SERVICE_ACCOUNT_EMAIL/GOOGLE_PRIVATE_KEY (or GOOGLE_SERVICE_ACCOUNT_JSON), GOOGLE_SPREADSHEET_ID',
    )
  }
  if (appsScriptUrl && !appsScriptSecret) {
    throw new Error('GOOGLE_APPS_SCRIPT_URL is set, but GOOGLE_APPS_SCRIPT_SECRET is missing.')
  }
  if (!appsScriptUrl && !driveFolderId) {
    throw new Error(
      'Missing Drive upload config: set GOOGLE_APPS_SCRIPT_URL + GOOGLE_APPS_SCRIPT_SECRET (for My Drive) or GOOGLE_DRIVE_FOLDER_ID (for Shared Drive).',
    )
  }

  console.log(`Service account: ${clientEmail}`)
  if (impersonateEmail) console.log(`Impersonating:   ${impersonateEmail}`)

  const accessToken = await getAccessToken({ clientEmail, privateKey, impersonateEmail })
  console.log('[OK] Obtained Google OAuth access token.')

  // 1. Check spreadsheet
  const metaRes = await fetch(
    `${SHEETS_BASE_URL}/${encodeURIComponent(spreadsheetId)}?fields=properties.title,sheets.properties.title`,
    { headers: { Authorization: `Bearer ${accessToken}` } },
  )
  const metaData = await metaRes.json()
  if (!metaRes.ok) {
    throw new Error(`Google Sheet access failed (${metaRes.status}): ${JSON.stringify(metaData)}`)
  }
  const tabTitles = (metaData.sheets || []).map((s) => s.properties?.title).filter(Boolean)
  const targetTab = requestedSheet || tabTitles[0]
  if (!targetTab || !tabTitles.includes(targetTab)) {
    throw new Error(`Sheet tab "${targetTab}" not found. Available tabs: ${tabTitles.join(', ')}`)
  }
  console.log(`[OK] Sheet: "${metaData.properties?.title}" (tabs: ${tabTitles.join(', ')}; target: "${targetTab}")`)

  const headerRange = `${quoteSheetTitle(targetTab)}!A1:Y1`
  const headerRes = await fetch(
    `${SHEETS_BASE_URL}/${encodeURIComponent(spreadsheetId)}/values/${encodeURIComponent(headerRange)}`,
    { headers: { Authorization: `Bearer ${accessToken}` } },
  )
  const headerData = await headerRes.json()
  if (!headerRes.ok) {
    throw new Error(`Failed reading header row (${headerRes.status}): ${JSON.stringify(headerData)}`)
  }
  const existing = headerData.values?.[0] || []
  if (existing.some((cell) => String(cell).trim() !== '')) {
    console.log(`[OK] Row 1 already has ${existing.length} column(s).`)
  } else if (initHeaders) {
    const putRes = await fetch(
      `${SHEETS_BASE_URL}/${encodeURIComponent(spreadsheetId)}/values/${encodeURIComponent(headerRange)}?valueInputOption=RAW`,
      {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ values: [SHEET_HEADERS] }),
      },
    )
    if (!putRes.ok) {
      throw new Error(`Failed initializing headers (${putRes.status}): ${await putRes.text()}`)
    }
    console.log('[OK] Initialized 25 column headers in row 1.')
  } else {
    console.log('[INFO] Row 1 is empty (auto-initializes on first registration, or run with --init-headers).')
  }

  // 2. Check Drive upload backend
  if (appsScriptUrl) {
    console.log('Drive backend:   Google Apps Script Web App (My Drive)')
    const ping = await callAppsScript(appsScriptUrl, appsScriptSecret, { action: 'ping' })
    console.log(`[OK] Apps Script connected to folder: "${ping.folderName}" (${ping.folderId})`)

    if (testUpload) {
      const uploaded = await callAppsScript(appsScriptUrl, appsScriptSecret, {
        action: 'upload',
        fileName: `sagvanix_verify_${Date.now()}.png`,
        mimeType: 'image/png',
        base64: TINY_PNG.toString('base64'),
        description: 'Temporary verification image (safe to delete)',
      })
      console.log(`[OK] Test Apps Script upload succeeded (${uploaded.fileId}). Trashing...`)
      await callAppsScript(appsScriptUrl, appsScriptSecret, { action: 'delete', fileId: uploaded.fileId })
      console.log('[OK] Trashed test Drive file.')
    }
    return
  }

  // Direct Shared Drive / DWD fallback
  console.log('Drive backend:   Google Drive API (Service Account)')
  const folderRes = await fetch(
    `${DRIVE_API_BASE_URL}/${encodeURIComponent(driveFolderId)}?supportsAllDrives=true&fields=id,name,mimeType,driveId`,
    { headers: { Authorization: `Bearer ${accessToken}` } },
  )
  const folderData = await folderRes.json()
  if (!folderRes.ok) {
    throw new Error(`Google Drive folder access failed (${folderRes.status}): ${JSON.stringify(folderData)}`)
  }
  if (folderData.mimeType !== 'application/vnd.google-apps.folder') {
    throw new Error(`Target Drive ID (${driveFolderId}) is not a folder (mimeType=${folderData.mimeType}).`)
  }
  console.log(`[OK] Drive folder: "${folderData.name}" (${folderData.id})`)
  if (folderData.driveId) {
    console.log(`[OK] Folder is inside a Shared Drive (driveId=${folderData.driveId}).`)
  } else if (!impersonateEmail) {
    console.log(
      '[WARN] Folder is in a personal "My Drive" and GOOGLE_APPS_SCRIPT_URL is unset.\n' +
        '       Service account uploads will fail with storageQuotaExceeded. Set up scripts/google-apps-script.gs instead.',
    )
  }

  if (testUpload) {
    const boundary = `sagvanix-verify-${randomUUID()}`
    const metadata = JSON.stringify({
      name: `sagvanix_verify_${Date.now()}.png`,
      parents: [driveFolderId],
    })
    const body = Buffer.concat([
      Buffer.from(
        `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${metadata}\r\n` +
          `--${boundary}\r\nContent-Type: image/png\r\n\r\n`,
        'utf8',
      ),
      TINY_PNG,
      Buffer.from(`\r\n--${boundary}--`, 'utf8'),
    ])

    const uploadRes = await fetch(
      `${DRIVE_UPLOAD_URL}?uploadType=multipart&supportsAllDrives=true&fields=id,name`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': `multipart/related; boundary=${boundary}`,
        },
        body,
      },
    )
    const uploadData = await uploadRes.json()
    if (!uploadRes.ok) {
      throw new Error(`Test upload failed (${uploadRes.status}): ${JSON.stringify(uploadData)}`)
    }
    console.log(`[OK] Test Drive upload succeeded (${uploadData.id}). Cleaning up...`)

    const delRes = await fetch(
      `${DRIVE_API_BASE_URL}/${encodeURIComponent(uploadData.id)}?supportsAllDrives=true`,
      {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${accessToken}` },
      },
    )
    if (!delRes.ok && delRes.status !== 404) {
      console.log(`[WARN] Test file ${uploadData.id} could not be deleted (${delRes.status}); remove manually.`)
    } else {
      console.log('[OK] Cleaned up test Drive file.')
    }
  }
}

main().catch((err) => {
  console.error('\n[FAIL]', err.message)
  process.exit(1)
})
