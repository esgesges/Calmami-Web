# Lista d'attesa

Il form del sito invia l'email a un Worker Cloudflare, che la salva in un database D1 con sede nell'Unione Europea.

- **Vedere la lista:** https://coda-calmami.astrakoon.it (serve la chiave di accesso). Da lì si può anche scaricare il CSV o eliminare una persona.
- **Codice:** `worker/src/index.js`. Le iscrizioni con il campo invisibile compilato vengono salvate e segnate "forse un bot".
- **Provare in locale:** in `worker/`, `npm ci --ignore-scripts`, crea `.dev.vars` con `CHIAVE=prova`, poi `npx wrangler d1 migrations apply calmami-coda --local` e `npm run dev`.
- **Pubblicare:** in `worker/`, `npm run deploy`.
- **Cambiare la chiave:** in `worker/`, `npx wrangler secret put CHIAVE`.
