# Lista d'attesa: collegare il Foglio Google

1. Apri https://sheets.new e chiama il foglio "Calmami". Lascialo privato.
2. Menu **Estensioni > Apps Script**. Cancella il codice presente e incolla tutto `Codice.gs`. Salva.
3. In alto scegli la funzione `prepara` e premi **Esegui**. Google chiede il permesso: riguarda solo questo foglio. Se dice che l'app non è verificata, è normale per uno script personale: **Avanzate**, poi apri il progetto.
4. **Esegui il deployment > Nuovo deployment**, tipo **App web**. "Esegui come": **Me**. "Chi ha accesso": **Chiunque**.
5. Copia l'indirizzo che finisce con `/exec` in `coda.js`, alla riga `INDIRIZZO`, e scrivi in `CONTATTO` l'email per chi vuole farsi cancellare.

"Chiunque" permette solo di inviare il form: il foglio resta visibile soltanto a te.

Se modifichi lo script: **Gestisci deployment > Modifica > Nuova versione**, così l'indirizzo non cambia.

Per cancellare una persona, elimina la sua riga dal foglio.
