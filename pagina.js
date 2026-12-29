const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];

// ---- Mascotte: quella scelta compare in tutta la pagina
let scelta = 0, giri = 0;
const tele = $$('canvas.mascot'), visibili = new Set(), parola = $('#word');
const fermo = matchMedia('(prefers-reduced-motion: reduce)');
const FASE = 5;                                   // secondi: 5 inspira, 5 espira (respiro risonante)

function disegna(cv, t) {
  const guida = 'breath' in cv.dataset;
  let b;
  if (fermo.matches) { b = .6; t = 1; }
  else if (guida) { const k = t % FASE / FASE, m = k * k * (3 - 2 * k); b = t % (2 * FASE) < FASE ? m : 1 - m; }
  else b = (1 - Math.cos(t * 2 * Math.PI / FASE)) / 2;
  Mascotte.disegna(cv, scelta, b, guida ? .45 : .2, t);
}
let inizio = null, ultimo = 0;
function ciclo(ms) {
  if (fermo.matches) { parola.textContent = 'Respira con me'; return; }
  requestAnimationFrame(ciclo);
  if (ms - ultimo < 30) return;
  ultimo = ms; inizio ??= ms;
  const t = (ms - inizio) / 1000, testo = t % (2 * FASE) < FASE ? 'Inspira' : 'Espira';
  if (parola.textContent !== testo) parola.textContent = testo;
  visibili.forEach((cv) => disegna(cv, t));
}
const ridisegna = () => tele.forEach((cv) => disegna(cv, 1));
const osserva = new IntersectionObserver((v) => v.forEach((x) => x.isIntersecting ? visibili.add(x.target) : visibili.delete(x.target)));
tele.forEach((cv) => osserva.observe(cv));
ridisegna(); requestAnimationFrame(ciclo);
addEventListener('resize', () => { if (fermo.matches) ridisegna(); });
fermo.addEventListener('change', () => { ridisegna(); inizio = null; requestAnimationFrame(ciclo); });

function cambia(d) {
  const n = Mascotte.nomi.length;
  scelta = (scelta + d + n) % n; giri++;
  $('#hi').textContent = `Ciao, sono ${Mascotte.nomi[scelta]}!`;
  $('#phrase').textContent = Mascotte.frasi[scelta][giri % 3];
  if (fermo.matches) ridisegna();
}
$('#prev').onclick = () => cambia(-1);
$('#next').onclick = () => cambia(1);

// ---- Modalità: scelta a schede (senza JavaScript si vedono tutte)
const schede = $$('[role=tab]'), pannelli = schede.map((s) => document.getElementById(s.getAttribute('aria-controls')));
function apri(i, fuoco) {
  schede.forEach((s, k) => { s.setAttribute('aria-selected', k === i); s.tabIndex = k === i ? 0 : -1; pannelli[k].hidden = k !== i; });
  if (fuoco) schede[i].focus();
}
pannelli.forEach((p, i) => { p.setAttribute('role', 'tabpanel'); p.setAttribute('aria-labelledby', schede[i].id); });
schede.forEach((s, i) => {
  s.onclick = () => apri(i);
  s.onkeydown = (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); apri((i + d + schede.length) % schede.length, true); } };
});
$('.seg').hidden = false; apri(0);

// ---- Barra: evidenzia la sezione in vista
const voci = $$('.bar a'), sezioni = voci.map((a) => $(a.getAttribute('href')));
function evidenzia() {
  let k = 0;
  sezioni.forEach((s, i) => { if (s.getBoundingClientRect().top < innerHeight * .4) k = i; });
  voci.forEach((a, i) => { a.classList.toggle('on', i === k); i === k ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); });
}
addEventListener('scroll', evidenzia, { passive: true }); evidenzia();
