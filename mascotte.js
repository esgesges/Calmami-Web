// Le sei mascotte dell'app (Mascots.kt), ridisegnate su canvas con la stessa griglia 120x120.
// b = respiro 0..1, s = agitazione 0..1 (0 = serena), t = secondi.
const Mascotte = (() => {
  const INK = '#141A2C', PINK = '#F9A8C0', SHADOW = 'rgba(0,0,0,.13)', PI = Math.PI, { sin, cos, max } = Math;
  const nomi = ['Nuvoletta', 'Goccia', 'Pesce palla', 'Medusa', 'Fiammella', 'Fantasmino'];
  const frasi = [
    ['Anche le nuvole passano', 'Che tempo fa lì dentro?', 'Oggi volo bassa bassa'],
    ['Una goccia alla volta', 'Mi adatto a tutto', 'Plic!'],
    ['Mi gonfio, poi mi sgonfio', 'Niente spine, promesso', 'Blub blub'],
    ['Segui la corrente', 'Fluttuo qui con te', 'Senza fretta, come il mare'],
    ['Basta una piccola luce', "Ti scaldo un po'?", 'Resto accesa per te'],
    ['Io, far paura? Macché!', 'Ci sono, anche in silenzio', 'Fluttuare rilassa molto']];
  let c;
  const e = (x, y, rx, ry, col) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 2 * PI); c.fill(); };
  const o = (x, y, r, col) => e(x, y, r, r, col);
  const tri = (a, b, d, f, g, h, col) => { c.fillStyle = col; c.beginPath(); c.moveTo(a, b); c.lineTo(d, f); c.lineTo(g, h); c.fill(); };
  const rr = (x, y, w, h, r, col) => { c.fillStyle = col; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };
  const arc = (x, y, r, a0, a1, w, col) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.arc(x, y, r, a0 * PI, a1 * PI); c.stroke(); };
  const mix = (a, b, k) => 'rgb(' + a.map((v, i) => Math.round(v + (b[i] - v) * k)) + ')';

  function viso(x, y, d, s, t, guance) {
    if (s < .35 || t % 3.7 < .14) { arc(x - d, y, 4, .1, .9, 2.2, INK); arc(x + d, y, 4, .1, .9, 2.2, INK); }
    else for (const q of [-d, d]) { o(x + q, y, 3 + s * 1.5, INK); o(x + q + 1.2, y - 1.4, 1.3, '#fff'); }
    arc(x, y + 5, 4.5, .15, .85, 2.2, INK);
    e(x - d - 6, y + 6, 3.5, 2.2, guance); e(x + d + 6, y + 6, 3.5, 2.2, guance);
  }
  const disegni = [
    (b, s, t) => {
      const k = .82 + .2 * b, col = mix([195, 214, 245], [131, 144, 178], s);
      if (s < .35) ['#F87171', '#FBBF24', '#34D399', '#60A5FA'].forEach((q, i) => arc(60, 74, 52 - i * 4, 1, 2, 4, q));
      o(60 - 25 * k, 64, 16 * k, col); o(60 + 25 * k, 64, 16 * k, col); o(60 - 9 * k, 52, 20 * k, col); o(60 + 13 * k, 54, 17 * k, col);
      rr(60 - 38 * k, 60, 76 * k, 21 * k, 10 * k, col); viso(60, 62, 10, s, t, PINK);
    },
    (b, s, t) => {
      const w = 36 - 7 * b + (1 - s) * 4, h = 22 + 13 * b, y = 100 - h, col = '#2DD4BF';
      e(60, 102, w + 3, 4, SHADOW); e(60, y, w, h, col); tri(48, y - h + 5, 60, y - h - 13, 72, y - h + 5, col); o(60, y - h - 10, 3, col);
      e(60 - w * .5, y - h * .45, 5, 3.5, '#B8FFF2'); viso(60, y - 2, 11, s, t, PINK);
    },
    (b, s, t) => {
      const r = 23 + 13 * b, sp = 3 + 9 * s;
      tri(56 + r, 60, 73 + r, 48, 73 + r, 74, '#F59E0B');
      for (let i = 0; i < 14; i++) { const a = i / 14 * 2 * PI + .2; tri(60 + cos(a - .12) * r, 60 + sin(a - .12) * r, 60 + cos(a) * (r + sp), 60 + sin(a) * (r + sp), 60 + cos(a + .12) * r, 60 + sin(a + .12) * r, '#D97706'); }
      o(60, 60, r, '#FBBF24'); e(60, 60 + r * .55, r * .72, r * .4, '#FFF3D1'); viso(56, 56, 10, s, t, '#FB923C');
      for (let i = 0; i < 3; i++) arc(30 - i * 3, 44 - (t * 9 + i * 11) % 33, 1.6 + i * .8, 0, 2, 1.3, '#38BDF8');
    },
    (b, s, t) => {
      const w = 25 + 9 * b, v = 1.5 + s * 5, col = mix([196, 181, 253], [139, 123, 216], s);
      for (let i = 0; i < 5; i++) {
        c.strokeStyle = i % 2 ? '#F0ABFC' : '#A78BFA'; c.lineWidth = 3.4; c.beginPath();
        for (let q = 0; q < 8; q++) c.lineTo(60 + (i - 2) * w * .38 + sin(t * v + q * .7 + i) * (1 + q * .55), 60 + q * (5 + b));
        c.stroke();
      }
      c.save(); c.beginPath(); c.rect(0, 0, 120, 62); c.clip(); e(60, 60, w, 32, col); c.restore();
      for (let i = 0; i < 5; i++) o(60 + (i - 2) * w * .4, 61, w * .2, col);
      e(60 - w * .45, 41, 5, 3, '#F1ECFF'); viso(60, 49, 9, s, t, '#F0ABFC');
    },
    (b, s, t) => {
      const h = .8 + .28 * b, f = sin(t * (3 + s * 12)) * (1 + s * 5), y = 102;
      for (const [k, col] of [[1, '#F97316'], [.78, '#FBBF24'], [.5, '#FFF0B8']]) {
        const hh = 78 * h * k, w = 27 * k * (.9 + .1 * b);
        c.fillStyle = col; c.beginPath(); c.moveTo(60 + f * k, y - hh);
        c.bezierCurveTo(60 + w * .3 + f * .5, y - hh * .7, 60 + w * 1.25, y - hh * .5, 60 + w, y - hh * .22);
        c.bezierCurveTo(60 + w * .9, y - hh * .06, 60 + w * .45, y, 60, y);
        c.bezierCurveTo(60 - w * .45, y, 60 - w * .9, y - hh * .06, 60 - w, y - hh * .22);
        c.bezierCurveTo(60 - w * 1.25, y - hh * .5, 60 - w * .3 + f * .5, y - hh * .7, 60 + f * k, y - hh); c.fill();
      }
      viso(60, 82, 9, s, t, '#FB7185'); rr(38, 104, 44, 6, 3, '#8B5E3C');
    },
    (b, s, t) => {
      const y = 20 - 16 * b, col = mix([203, 211, 242], [140, 152, 200], s);
      e(60, 109, max(4, 20 - 5 * b), 3, SHADOW); o(60, 44 + y, 25, col); rr(35, 44 + y, 50, 34, 0, col);
      for (let i = 0; i < 4; i++) o(41.3 + i * 12.5, 78 + y + sin(t * 3 + i) * 1.5, 6.3, col);
      e(34, 58 + y, 5, 8, col); e(86, 58 + y, 5, 8, col); viso(60, 46 + y, 9, s, t, PINK);
    }];

  function disegna(canvas, quale, b, s, t) {
    const px = Math.round(canvas.clientWidth * Math.min(devicePixelRatio || 1, 3));
    if (!px) return;
    if (canvas.width !== px) canvas.width = canvas.height = px;
    c = canvas.getContext('2d');
    c.setTransform(px / 120, 0, 0, px / 120, 0, 0); c.clearRect(0, 0, 120, 120); c.lineCap = c.lineJoin = 'round';
    disegni[quale](b, s, t);
  }
  return { nomi, frasi, disegna };
})();
