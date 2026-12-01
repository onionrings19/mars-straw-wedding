const RSVP_HEADERS = ['code', 'name', 'attending', 'contact', 'notes', 'responded_at']
const RESPONSE_TAB_ID = 0

function setupRsvp() {
  const spreadsheet = SpreadsheetApp.getActiveSpreadsheet()
  const sheet = spreadsheet.getSheetById(RESPONSE_TAB_ID)
  const headers = readHeaders_(sheet)
  const properties = PropertiesService.getScriptProperties()
  properties.setProperty('RSVP_SPREADSHEET_ID', spreadsheet.getId())
  if (!properties.getProperty('RSVP_SCRIPT_SECRET')) {
    properties.setProperty('RSVP_SCRIPT_SECRET', Utilities.getUuid() + Utilities.getUuid())
  }

  const column = String.fromCharCode(65 + headers.indexOf('attending'))
  const range = sheet.getRange(column + '2:' + column)
  const colors = { yes: '#b7e1cd', no: '#f4c7c3' }
  const rules = sheet.getConditionalFormatRules().filter(rule => {
    const condition = rule.getBooleanCondition()
    const ranges = rule.getRanges()
    return !(
      condition &&
      condition.getCriteriaType() === SpreadsheetApp.BooleanCriteria.TEXT_EQUAL_TO &&
      Object.prototype.hasOwnProperty.call(colors, condition.getCriteriaValues()[0]) &&
      ranges.length === 1 &&
      ranges[0].getA1Notation() === range.getA1Notation()
    )
  })
  const attendanceRules = Object.entries(colors).map(([value, color]) =>
    SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo(value)
      .setBackground(color)
      .setRanges([range])
      .build(),
  )
  sheet.setConditionalFormatRules([...attendanceRules, ...rules])
}

function doPost(event) {
  let lock
  try {
    const entry = JSON.parse(event.postData.contents)
    const properties = PropertiesService.getScriptProperties()
    const secret = properties.getProperty('RSVP_SCRIPT_SECRET')
    if (!secret || entry.secret !== secret ||
        typeof entry.name !== 'string' || !entry.name.trim() || entry.name.length > 120 ||
        !['yes', 'no'].includes(entry.attending) ||
        typeof entry.contact !== 'string' || !entry.contact.trim() || entry.contact.length > 160 ||
        typeof entry.notes !== 'string' || entry.notes.length > 1000) {
      return reply_(false)
    }

    lock = LockService.getScriptLock()
    lock.waitLock(5000)
    const spreadsheet = SpreadsheetApp.openById(properties.getProperty('RSVP_SPREADSHEET_ID'))
    const sheet = spreadsheet.getSheetById(RESPONSE_TAB_ID)
    const headers = readHeaders_(sheet)
    const lastRow = sheet.getLastRow()
    const nameColumn = headers.indexOf('name') + 1
    const codeColumn = headers.indexOf('code') + 1
    const name = normalizeName_(entry.name)
    const match = lastRow > 1
      ? sheet.getRange(2, nameColumn, lastRow - 1, 1).getDisplayValues()
          .findIndex(([existingName]) => normalizeName_(existingName) === name)
      : -1
    const row = match === -1 ? lastRow + 1 : match + 2
    const existingCode = match === -1 ? '' : sheet.getRange(row, codeColumn).getDisplayValue()
    if (row > sheet.getMaxRows()) sheet.insertRowsAfter(sheet.getMaxRows(), 1)

    const values = {
      code: sheetText_(existingCode || Utilities.getUuid()),
      name: sheetText_(entry.name.trim()),
      attending: entry.attending,
      contact: sheetText_(entry.contact.trim()),
      notes: sheetText_(entry.notes.trim()),
      responded_at: new Date(),
    }
    const rowRange = sheet.getRange(row, 1, 1, headers.length)
    rowRange.setNumberFormats([headers.map(header => header === 'responded_at' ? 'yyyy-mm-dd hh:mm:ss' : '@')])
    rowRange.setValues([headers.map(header => values[header])])
    SpreadsheetApp.flush()
    return reply_(true)
  } catch {
    return reply_(false)
  } finally {
    if (lock?.hasLock()) lock.releaseLock()
  }
}

function readHeaders_(sheet) {
  const headers = sheet.getRange(1, 1, 1, RSVP_HEADERS.length).getDisplayValues()[0]
    .map(header => header.trim().toLowerCase())
  if (!RSVP_HEADERS.every(header => headers.includes(header))) {
    throw new Error('Row 1, columns A–F, must contain: ' + RSVP_HEADERS.join(', '))
  }
  return headers
}

function normalizeName_(name) {
  return name.normalize('NFC').trim().replace(/\s+/g, ' ').toLowerCase()
}

function sheetText_(value) {
  // A leading apostrophe keeps user input literal if Sheets would interpret it.
  return /^[=+@'-]/.test(value) ? "'" + value : value
}

function reply_(ok) {
  return ContentService.createTextOutput(JSON.stringify({ ok }))
    .setMimeType(ContentService.MimeType.JSON)
}
