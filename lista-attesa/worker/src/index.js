import pagina from './lista.html';

// API della lista d'attesa di Calmami.
//   POST   /iscrizione   pubblica, usata dal form del sito
//   GET    /iscritti     privata: elenco (?formato=csv per scaricarlo)
//   DELETE /iscritti/:id privata: cancella una persona
//   GET    /             pagina per vedere la lista (chiede la chiave)
const SITI = ['https://calmami.it', 'https://www.calmami.it', 'https://calmami.astrakoon.it', 'https://esgesges.github.io'];
const MASSIMO = 5000;
// Inizia con lettera o numero: nel CSV non puo' diventare una formula
const EMAIL = /^[a-z0-9][a-z0-9._%+'-]*@[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}$/;

const json = (dati, status = 200, extra = {}) => Response.json(dati, { status, headers: { 'Cache-Control': 'no-store', ...extra } });

async function autorizzato(req, env) {
  const chiave = (req.headers.get('Authorization') || '').replace(/^Bearer /, '');
  if (!env.CHIAVE || !chiave) return false;
  const impronta = (s) => crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return crypto.subtle.timingSafeEqual(await impronta(chiave), await impronta(env.CHIAVE));
}

async function iscrivi(req, env, cors) {
  const ip = req.headers.get('CF-Connecting-IP') || 'locale';
  if (!(await env.LIMITE.limit({ key: 'iscrizione:' + ip })).success) return json({ ok: false, errore: 'riprova' }, 429, cors);
  if (Number(req.headers.get('Content-Length') || 0) > 4096) return json({ ok: false, errore: 'email' }, 413, cors);
  let campi;
  try { campi = await req.formData(); } catch { return json({ ok: false, errore: 'email' }, 400, cors); }
  const email = String(campi.get('email') || '').trim().toLowerCase();
  if (email.length > 254 || !EMAIL.test(email)) return json({ ok: false, errore: 'email' }, 400, cors);
  // Campo invisibile compilato: forse un bot, forse il completamento automatico. Si salva e si segnala.
  const sospetto = campi.get('sito') ? 1 : 0;
  const { n } = await env.DB.prepare('SELECT COUNT(*) AS n FROM iscritti').first();
  if (n >= MASSIMO) return json({ ok: false, errore: 'pieno' }, 503, cors);
  // Chi e' gia' in lista riceve la stessa risposta: nessuno puo' scoprire chi si e' iscritto
  await env.DB.prepare('INSERT INTO iscritti (email, sospetto) VALUES (?, ?) ON CONFLICT (email) DO NOTHING').bind(email, sospetto).run();
  return json({ ok: true }, 200, cors);
}

async function gestisci(req, env) {
  const { pathname, searchParams } = new URL(req.url);

  if (pathname === '/iscrizione') {
    const origine = req.headers.get('Origin');
    const cors = { Vary: 'Origin', ...(SITI.includes(origine) && { 'Access-Control-Allow-Origin': origine }) };
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: { ...cors, 'Access-Control-Allow-Methods': 'POST' } });
    if (req.method !== 'POST') return json({ ok: false, errore: 'metodo' }, 405, cors);
    try { return await iscrivi(req, env, cors); }
    catch (e) { console.error(e); return json({ ok: false, errore: 'riprova' }, 500, cors); }
  }

  if (pathname === '/' && req.method === 'GET') {
    return new Response(pagina, { headers: {
      'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex', 'Referrer-Policy': 'no-referrer',
      'Content-Security-Policy': "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'self'; form-action 'none'; frame-ancestors 'none'; base-uri 'none'",
    } });
  }

  if (pathname === '/iscritti' || pathname.startsWith('/iscritti/')) {
    const ip = req.headers.get('CF-Connecting-IP') || 'locale';
    if (!(await autorizzato(req, env))) {
      const { success } = await env.LIMITE.limit({ key: 'chiave:' + ip });
      return json({ ok: false, errore: 'chiave' }, success ? 401 : 429);
    }
    const id = pathname.match(/^\/iscritti\/(\d+)$/)?.[1];
    if (req.method === 'DELETE' && id) {
      const { meta } = await env.DB.prepare('DELETE FROM iscritti WHERE id = ?').bind(Number(id)).run();
      return json({ ok: meta.changes === 1 }, meta.changes === 1 ? 200 : 404);
    }
    if (req.method === 'GET' && !id) {
      const { results } = await env.DB.prepare('SELECT id, email, data, sospetto FROM iscritti ORDER BY id DESC').all();
      if (searchParams.get('formato') !== 'csv') return json({ ok: true, iscritti: results });
      const righe = ['Data,Email,Sospetto', ...results.map((r) => `${r.data},${r.email},${r.sospetto ? 'si' : ''}`)];
      return new Response('\ufeff' + righe.join('\r\n') + '\r\n', { headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Cache-Control': 'no-store' } });
    }
  }
  return json({ ok: false, errore: 'non trovato' }, 404);
}

export default { fetch: gestisci };
