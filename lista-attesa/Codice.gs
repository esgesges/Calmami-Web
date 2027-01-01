/**
 * Lista d'attesa di Calmami: salva data ed email nel Foglio Google a cui e' collegato questo script.
 * Installazione: vedi ISTRUZIONI.md. Il permesso richiesto riguarda solo questo foglio:
 * @OnlyCurrentDoc
 */
const NOME_FOGLIO = 'Lista d\'attesa';
const MASSIMO = 5000;                               // oltre questo numero non accetta altre righe (protezione dagli abusi)

function doPost(e) {
  const p = (e && e.parameter) || {};
  if (p.sito) return rispondi({ ok: true });        // campo invisibile: lo compilano solo i bot
  const email = String(p.email || '').trim().toLowerCase();
  // Deve iniziare con una lettera o un numero: cosi' non puo' diventare una formula del foglio
  if (email.length > 254 || !/^[a-z0-9][a-z0-9._%+'-]*@[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}$/.test(email)) return rispondi({ ok: false, errore: 'email' });

  const lucchetto = LockService.getScriptLock();    // due iscrizioni nello stesso istante non si sovrascrivono
  if (!lucchetto.tryLock(10000)) return rispondi({ ok: false, errore: 'riprova' });
  try {
    const f = foglio();
    const n = f.getLastRow() - 1;
    const presenti = n > 0 ? f.getRange(2, 2, n, 1).getValues().map((r) => String(r[0]).toLowerCase()) : [];
    // Chi e' gia' in lista riceve la stessa risposta: nessuno puo' scoprire chi si e' iscritto
    if (presenti.indexOf(email) >= 0) return rispondi({ ok: true });
    if (n >= MASSIMO) return rispondi({ ok: false, errore: 'pieno' });
    f.appendRow([new Date(), email]);
    SpreadsheetApp.flush();
    return rispondi({ ok: true });
  } finally { lucchetto.releaseLock(); }
}

function foglio() {
  const doc = SpreadsheetApp.getActiveSpreadsheet();
  let f = doc.getSheetByName(NOME_FOGLIO);
  if (!f) {
    f = doc.insertSheet(NOME_FOGLIO);
    f.appendRow(['Data', 'Email']);
    f.getRange('A1:B1').setFontWeight('bold');
    f.getRange('A2:A').setNumberFormat('dd/MM/yyyy HH:mm');
    f.setFrozenRows(1);
    f.setColumnWidth(1, 150); f.setColumnWidth(2, 300);
  }
  return f;
}

function rispondi(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

/** Da eseguire una volta a mano: crea il foglio e fa comparire la richiesta di permesso. */
function prepara() { foglio(); }
