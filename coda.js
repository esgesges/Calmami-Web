// Lista d'attesa. Finche' mancano questi due valori il form resta nascosto.
const INDIRIZZO = 'https://script.google.com/macros/s/AKfycbzz5Uog-5kC0NuWybpsLtiWjHY3uWPu41wJ7rDB8-ylNu48lpJeQmv1LajYAVpKrWX3cQ/exec';                             // indirizzo /exec dell'app web (lista-attesa/ISTRUZIONI.md)
const CONTATTO = 'calmamiattesa@gmail.com';                              // email pubblica per chiedere la cancellazione

(() => {
  if (!INDIRIZZO || !CONTATTO) return;
  const el = (id) => document.getElementById(id);
  const form = el('form-coda'), campo = el('email'), invia = el('invia'), esito = el('esito');
  document.querySelectorAll('[data-coda]').forEach((x) => { x.hidden = false; });
  el('contatto').textContent = CONTATTO; el('contatto').href = 'mailto:' + CONTATTO;

  function errore(testo, nelCampo) {
    esito.textContent = testo;
    if (nelCampo) { campo.setAttribute('aria-invalid', 'true'); campo.focus(); }
  }
  campo.addEventListener('input', () => { campo.removeAttribute('aria-invalid'); esito.textContent = ''; });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (invia.disabled) return;
    if (!campo.value.trim() || !campo.checkValidity()) { errore('Scrivi un indirizzo email valido, per esempio nome@esempio.it.', true); return; }
    invia.disabled = true; invia.textContent = 'Un attimo…'; esito.textContent = '';
    const stop = new AbortController(), timer = setTimeout(() => stop.abort(), 20000);
    try {
      const r = await (await fetch(INDIRIZZO, { method: 'POST', body: new URLSearchParams(new FormData(form)), signal: stop.signal })).json();
      if (r.ok) { form.hidden = true; el('fatto').hidden = false; el('fatto').focus(); }
      else if (r.errore === 'email') errore('Questo indirizzo non sembra valido. Controllalo e riprova.', true);
      else if (r.errore === 'pieno') errore('Per ora la lista è piena. Scrivi a ' + CONTATTO + '.');
      else errore('Non sono riuscito ad aggiungerti. Riprova tra poco.');
    } catch { errore('Non sono riuscito ad aggiungerti. Controlla la connessione e riprova.'); }
    finally { clearTimeout(timer); invia.disabled = false; invia.textContent = 'Mettiti in coda'; }
  });
})();
