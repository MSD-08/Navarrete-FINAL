/**
 * NAVARRETE EVENTS — Conector de formulario a Google Sheets
 * ====================================================================
 * Este script recibe los datos del formulario "Iniciar Proyecto" del
 * sitio web y los guarda como una fila nueva en tu Google Sheet.
 *
 * Hoja destino:
 * https://docs.google.com/spreadsheets/d/1GYQ41mDKe0N_vwtyV7XqyGVx9J0XaTNHKe67roItie4/edit
 *
 * Instrucciones completas en: GOOGLE-SHEETS-SETUP.md
 * ====================================================================
 */

// ID de la hoja de cálculo (sale de la URL, entre /d/ y /edit)
var SHEET_ID = '1GYQ41mDKe0N_vwtyV7XqyGVx9J0XaTNHKe67roItie4';

// Nombre de la pestaña donde se guardan las solicitudes.
// Si no existe, el script la crea automáticamente.
var SHEET_NAME = 'Solicitudes';

// Opcional: pon aquí un correo para recibir aviso de cada solicitud nueva.
// Déjalo como '' si no quieres notificaciones por correo.
var NOTIFY_EMAIL = '';

// Orden de las columnas en la hoja.
var COLUMNS = [
  'Fecha de solicitud',
  'Nombre',
  'Email',
  'Teléfono / WhatsApp',
  'Tipo de evento',
  'Fecha del evento',
  'Lugar',
  'No. de invitados',
  'Esencia deseada',
  'Su idea',
  'Idioma',
  'Página de origen'
];

/**
 * Punto de entrada: recibe el POST del formulario del sitio.
 */
function doPost(e) {
  try {
    var data = JSON.parse(e.postData.contents);

    var sheet = getOrCreateSheet_();

    var fechaLocal = Utilities.formatDate(
      new Date(),
      Session.getScriptTimeZone(),
      'yyyy-MM-dd HH:mm:ss'
    );

    sheet.appendRow([
      fechaLocal,
      data.nombre || '',
      data.email || '',
      data.telefono || '',
      data.tipo || '',
      data.fecha || '',
      data.lugar || '',
      data.invitados || '',
      data.esencia || '',
      data.idea || '',
      data.language || '',
      data.source_page || ''
    ]);

    if (NOTIFY_EMAIL) {
      sendNotification_(data, fechaLocal);
    }

    return jsonResponse_({ result: 'success' });

  } catch (err) {
    // Se registra el error en Apps Script (Ver > Registros de ejecución)
    console.error('Error guardando la solicitud: ' + err);
    return jsonResponse_({ result: 'error', message: String(err) });
  }
}

/**
 * Permite abrir la URL en el navegador para comprobar que está publicada.
 */
function doGet() {
  return jsonResponse_({
    result: 'ok',
    message: 'Conector de Navarrete Events activo.'
  });
}

/**
 * Devuelve la pestaña de solicitudes; la crea con encabezados si no existe.
 */
function getOrCreateSheet_() {
  var ss = SpreadsheetApp.openById(SHEET_ID);
  var sheet = ss.getSheetByName(SHEET_NAME);

  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
  }

  // Si la hoja está vacía, escribe la fila de encabezados y le da formato.
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(COLUMNS);
    var header = sheet.getRange(1, 1, 1, COLUMNS.length);
    header.setFontWeight('bold');
    header.setBackground('#0b0a08');
    header.setFontColor('#cdb182');
    sheet.setFrozenRows(1);
    sheet.setColumnWidth(10, 400); // "Su idea" más ancha
  }

  return sheet;
}

/**
 * Envía un correo de aviso cuando llega una solicitud nueva.
 */
function sendNotification_(data, fechaLocal) {
  var asunto = 'Nueva solicitud — ' + (data.nombre || 'Sin nombre');
  var cuerpo =
    'Llegó una nueva solicitud desde el sitio web.\n\n' +
    'Recibida: ' + fechaLocal + '\n' +
    'Nombre: ' + (data.nombre || '-') + '\n' +
    'Email: ' + (data.email || '-') + '\n' +
    'Teléfono: ' + (data.telefono || '-') + '\n\n' +
    'Tipo de evento: ' + (data.tipo || '-') + '\n' +
    'Fecha del evento: ' + (data.fecha || '-') + '\n' +
    'Lugar: ' + (data.lugar || '-') + '\n' +
    'Invitados: ' + (data.invitados || '-') + '\n' +
    'Esencia: ' + (data.esencia || '-') + '\n\n' +
    'Su idea:\n' + (data.idea || '-') + '\n\n' +
    'Idioma: ' + (data.language || '-') + '\n' +
    'Página de origen: ' + (data.source_page || '-') + '\n\n' +
    'Ver todas las solicitudes:\n' +
    'https://docs.google.com/spreadsheets/d/' + SHEET_ID + '/edit';

  MailApp.sendEmail(NOTIFY_EMAIL, asunto, cuerpo);
}

/**
 * Helper: respuesta JSON.
 */
function jsonResponse_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
