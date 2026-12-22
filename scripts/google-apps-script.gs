/**
 * SAGVANIX'27 — Google Apps Script Web App for My Drive payment proof uploads.
 *
 * Setup (run once in https://script.google.com while signed into the Google account
 * that owns your target My Drive folder):
 *
 * 1. Create a new project and paste this entire file into Code.gs (replacing any starter code).
 * 2. Open Project Settings (gear icon) -> Script Properties and add two properties:
 *      - DRIVE_FOLDER_ID : The ID of your My Drive folder (from the folder URL)
 *      - UPLOAD_SECRET   : A long random secret string (paste the exact same value into
 *                          GOOGLE_APPS_SCRIPT_SECRET in your app's .env.local)
 * 3. Click Deploy -> New deployment -> Select type: Web app
 *      - Execute as      : Me (your Gmail account)
 *      - Who has access  : Anyone
 * 4. Click Deploy, authorize Drive access when prompted, and copy the Web App URL
 *    (ends with /exec) into GOOGLE_APPS_SCRIPT_URL in your app's .env.local.
 *
 * Note: If you ever edit this code later, use Deploy -> Manage deployments -> Edit ->
 *       Version: New version -> Deploy so the /exec URL runs the updated code.
 */

var ALLOWED_MIME_TYPES = {
  'image/jpeg': true,
  'image/png': true,
}

function jsonResponse(payload) {
  return ContentService.createTextOutput(JSON.stringify(payload)).setMimeType(
    ContentService.MimeType.JSON,
  )
}

function secretsMatch(provided, expected) {
  if (typeof provided !== 'string' || typeof expected !== 'string' || expected.length === 0) {
    return false
  }
  if (provided.length !== expected.length) {
    return false
  }
  var diff = 0
  for (var i = 0; i < expected.length; i++) {
    diff |= provided.charCodeAt(i) ^ expected.charCodeAt(i)
  }
  return diff === 0
}

function getConfig() {
  var props = PropertiesService.getScriptProperties()
  var folderId = (props.getProperty('DRIVE_FOLDER_ID') || '').trim()
  var match = folderId.match(/\/folders\/([a-zA-Z0-9-_]+)/)
  if (match) folderId = match[1]
  var secret = (props.getProperty('UPLOAD_SECRET') || '').trim()
  return { folderId: folderId, secret: secret }
}

function isFileInsideFolder(file, folderId) {
  var parents = file.getParents()
  while (parents.hasNext()) {
    if (parents.next().getId() === folderId) {
      return true
    }
  }
  return false
}

function doPost(e) {
  try {
    if (!e || !e.postData || !e.postData.contents) {
      return jsonResponse({ ok: false, error: 'Empty request body.' })
    }

    var config = getConfig()
    if (!config.folderId || !config.secret) {
      return jsonResponse({
        ok: false,
        error: 'Apps Script Script Properties DRIVE_FOLDER_ID and UPLOAD_SECRET must be set.',
      })
    }

    var body = JSON.parse(e.postData.contents)
    if (!secretsMatch(body.secret, config.secret)) {
      return jsonResponse({ ok: false, error: 'Unauthorized.' })
    }

    var action = body.action || 'upload'
    var folder = DriveApp.getFolderById(config.folderId)

    if (action === 'ping') {
      return jsonResponse({
        ok: true,
        folderId: folder.getId(),
        folderName: folder.getName(),
      })
    }

    if (action === 'upload') {
      var fileName = String(body.fileName || '').replace(/[^\w.-]/g, '_').slice(0, 120)
      var mimeType = String(body.mimeType || '')
      var base64Data = String(body.base64 || '')
      var description = String(body.description || '').slice(0, 500)

      if (!fileName) return jsonResponse({ ok: false, error: 'Missing fileName.' })
      if (!ALLOWED_MIME_TYPES[mimeType]) {
        return jsonResponse({ ok: false, error: 'Unsupported mimeType.' })
      }
      if (!base64Data) return jsonResponse({ ok: false, error: 'Missing file data.' })

      var bytes = Utilities.base64Decode(base64Data)
      var blob = Utilities.newBlob(bytes, mimeType, fileName)
      var file = folder.createFile(blob)
      if (description) {
        file.setDescription(description)
      }

      return jsonResponse({
        ok: true,
        fileId: file.getId(),
        fileName: file.getName(),
        webViewLink: file.getUrl(),
      })
    }

    if (action === 'delete') {
      var fileId = String(body.fileId || '').trim()
      if (!fileId) return jsonResponse({ ok: false, error: 'Missing fileId.' })
      var target = DriveApp.getFileById(fileId)
      if (!isFileInsideFolder(target, config.folderId)) {
        return jsonResponse({ ok: false, error: 'File is not inside the configured folder.' })
      }
      target.setTrashed(true)
      return jsonResponse({ ok: true, deleted: fileId })
    }

    return jsonResponse({ ok: false, error: 'Unknown action.' })
  } catch (err) {
    return jsonResponse({
      ok: false,
      error: err && err.message ? String(err.message) : 'Unexpected Apps Script error.',
    })
  }
}
