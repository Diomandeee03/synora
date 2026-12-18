# Lavorare su SYNORA

- Leggere DEVELOPMENT.md, TESTING.md, GAME_DESIGN.md e la parte corrente di ROADMAP.md. La base storica è 0c69c40. Lavorare su un ramo dedicato. Non integrare su main o android-alpha senza una richiesta.
- Conservare logo, direzione cromatica, musica, sei lingue, rotazioni e topologia delle campagne già salvate. Mantenere il gioco utilizzabile senza rete. Nessun servizio commerciale è attivo.
- I file sorgente sono index.html, src/, assets/, le immagini di sfondo e le icone alla radice, la traccia pulita e android/. I file in build/ e i pacchetti sono prodotti derivati. Non versionare chiavi o password.
- Se si cambia il contenuto web, aggiornare la versione della cache in sw.js e controllare il suo elenco. Il generatore web-build.py legge quell'elenco. Il pacchetto Android va ricompilato dopo ogni correzione al gioco.
- Per modifiche alle regole usare node tests/campaign.cjs. Per il flusso di gioco eseguire le prove di TESTING.md. Controllare le schermate prodotte e il disegno su una WebView reale. Evitare di presentare i tempi di simulazione come misure sul telefono.
- La pubblicazione del sito è indipendente dai push su GitHub. Nella cartella deploy devono entrare solo i file generati da web-build.py. Non caricare mai la cartella di lavoro completa.
