# SYNORA — Development / memoria di progetto

Ultimo checkpoint: 9 dicembre 2026, dopo il test su iPhone.
Versione del gioco: **0.10.26** (test su iPhone da eseguire).
Commit di riferimento della 0.9.3 prima della correzione audio: [b2193e32](https://github.com/Diomandeee03/synora/commit/b2193e32acfe51ddb244d57776af27c16eef4095).
Repository: [Diomandeee03/synora](https://github.com/Diomandeee03/synora), branch main.
Build web: https://diomandeee03.github.io/synora/

## 1. Come riprendere il lavoro in una nuova chat

Leggere questo documento e verificare HEAD, sorgente e ultimi commit prima di proporre modifiche. Questo è il riferimento persistente del progetto, non una trascrizione integrale delle chat. Il codice e la cronologia Git documentano ciò che è implementato; qui si conservano anche motivazioni, preferenze, decisioni e verifiche mancanti. Se c'è conflitto, distinguere stato tecnico da desiderio dell'utente, senza cancellare una decisione approvata. Non ricominciare il gioco da zero.

A ogni modifica significativa, aggiornare contestualmente questo file: versione e commit del gioco, modifiche, feedback dell'utente, decisioni approvate/rifiutate, problemi aperti, test eseguiti o mancanti, prossimo passo. Conservare le decisioni precedenti nella cronologia; se superate, marcarle come tali. Non dichiarare una funzione testata su iPhone senza un test reale. Per risparmiare contesto, leggere solo le sezioni di codice necessarie e non riportare asset base64 o sorgente intero in chat.

## 2. Visione e vincoli
- Nome: SYNORA: Neural Flow. Slogan: Everything is connected.
- Puzzle casual di connessioni neuronali/cellulari, senza storia; partite brevi (circa 30 secondi–5 minuti), verticale, giocabile con una mano.
- Obiettivo sviluppo a costo zero, gioco gratuito, Android poi iOS; prototipo web/PWA per test, già provato su iPhone in versioni precedenti. Obiettivo offline e dimensione finale <30 MB (da misurare, non garantito).
- Italiano e inglese iniziali; il codice attuale contiene anche spagnolo, francese, tedesco, portoghese.
- Niente timer, vite, record come obiettivo principale, tentativi limitati o game over permanente. Progressione salvata e possibilità di rigiocare i livelli già sbloccati.
- L'utente preferisce una progressione idealmente infinita: l'implementazione attuale si ferma a 200 livelli. Non mostrare “/200”, totale o barra di avanzamento; mostrare il livello corrente. Estensione oltre 200 da progettare.
- Eventuali annunci/acquisti in-app sono opzioni, non implementazioni approvate né priorità. Non aggiungerli senza decisione esplicita.
- Qualità visiva organica/microscopica, non astratta o a griglia evidente; mantenere leggibilità e fluidità mobile.

## 3. Gameplay e interfaccia
- Toccare le cellule ruotabili di 90° per costruire il percorso. Premere Avvia per propagare il flusso. Il terminale luminoso indica l'uscita.
- La vittoria richiede di attivare tutte le cellule utilizzabili e raggiungere tutti i nodi finali: non basta un singolo percorso verde-dorato. Le pareti sono ostacoli, non nodi da attivare.
- Sorgente verde, destinazione dorata, cellule comuni viola, cellula a doppio nucleo che attraversa una parete nella direzione indicata, bivio che divide il flusso, gruppi dello stesso colore che ruotano insieme, portale circolare ricevente con uscita orientabile, incroci che richiedono entrambi i flussi rettilinei.
- Collegamenti organici animati, impulso luminoso lungo la rete, animazioni di rotazione e feedback audio specifici. Evitare sostituzioni brusche delle texture; parete che si apre progressivamente per lo scivolo.
- Tutorial obbligatorio in sette tappe per spiegare le meccaniche prima del gioco. Lucchetti visibili, selezione livelli sbloccati, riprova e menu; avanzamento automatico dopo animazione di vittoria.
- UI pulita e immersiva, griglia invisibile, campo più ampio. Inizialmente si voleva consentire pan solo sui livelli grandi con indicazione iniziale che sparisce al tocco; dopo varie iterazioni la 0.7.7 ha disattivato pan e zoom e inquadrato l'intera mappa. Il codice 0.9.3 ha canPan=false; non riattivare automaticamente. La vittoria deve mostrare tutta la rete collegata, senza zoom eccessivo, ritagli o cellula doppia fuori schermo.
- Su iOS non selezionare testo, immagini o cellule con pressione prolungata; evitare menu contestuale e zoom nativi durante il gioco.

## 4. Identità visiva e sonora
- Sfondo nebulosa microscopica animata e leggermente sfocata, centrata su schermo verticale; non deve distrarre dalle cellule. Niente zone nere vuote evidenti. Lilla scuro sfumato in sostituzione del nero, leggermente scurito nella 0.8.8: risultato approvato dall'utente.
- Il loop deve essere impercettibile e continuo. Attuale implementazione: background-loop.webp animato, senza dipendenza dall'autoplay video mobile; fallback statico/riduzione movimento. background.mp4 resta nel repository come asset precedente. Test di continuità visiva da ripetere su dispositivi reali.
- Logo: scritta SYNORA ispirata alle cellule e ai collegamenti neuronali, non semplice font generico. Sono state valutate più varianti; la variante successiva approvata dall'utente è stata integrata in 0.9.0. Asset synora-logo.webp; sottotitolo NEURAL FLOW. Non sostituire senza confronto/approvazione.
- Colonna sonora originale Neural Drift, creata per il gioco per non dipendere dalla traccia di riferimento esterna. Il WAV presente si chiama synora-original-loop.wav, 8.467.244 byte. Il precedente MP3 synora-original-preview.mp3 è stato eliminato dopo il caricamento del WAV.
- 0.9.3 usa Web Audio AudioBufferSourceNode in loop sull'intero buffer WAV; avvio alla prima interazione (restrizione browser), volume musica indipendente (default 25%), pausa in background e ripresa, volume persistente. Il WAV evita il padding MP3, ma la continuità udibile e il caricamento su iPhone devono ancora essere confermati.
- Non presumere diritti di riutilizzo della musica esterna di riferimento o degli altri asset: verificare provenienza e licenze prima della distribuzione. Non reintrodurre la traccia esterna come predefinita. Il nome Neural Drift è il nome di lavoro del brano originale, non una prova di licenza.

## 5. Stato tecnico (verificato su GitHub)
- index.html: HTML/CSS/JavaScript, canvas per grafica cellulare, immagini incorporate e asset esterni. Circa 1,97 MB; titolo SYNORA: Neural Flow — 0.9.3.
- Il generatore usa seed deterministico per livello e seed del giocatore; conserva compatibilità con progressioni precedenti. Griglie di dimensioni variabili, sfide ogni dieci livelli, limite attuale 200.
- Salvataggi localStorage: chainProgression (highest, playerSeed, legacyThrough, curriculum, volume, vibration, lang), synoraTutorial (step/done), synoraMusicVolume, chiave storica chainSound. Preservare compatibilità; evitare di azzerare progressi con aggiornamenti.
- manifest.webmanifest, icon-180.png, icon-192.png, icon-512.png per installazione PWA.
- sw.js: cache synora-web, navigazione network-first con copia index.html come fallback; gli asset esterni non vengono precacheati esplicitamente. Offline completo (in particolare musica e sfondo) non è ancora garantito.
- Asset presenti: background-loop.webp (1,96 MB), background.mp4 (1,84 MB), synora-logo.webp (75 KB), synora-original-loop.wav (8,47 MB).
- L'ultima versione ha riferimenti ./synora-logo.webp?v=090 e ./synora-original-loop.wav?v=093. Verificati in sorgente e file presenti sul branch; non equivale a verifica riproduzione sul dispositivo.
- Repository pubblico: non inserire credenziali, dati personali, chat integrali o altri contenuti estranei.

## 6. Cronologia sintetica
Le versioni precedenti a 0.6.4 sono ricostruite dalle conversazioni; dalla 0.6.5 in avanti i titoli dei commit GitHub confermano le principali modifiche.

| Versione | Risultato |
| --- | --- |
| 0.5.8 | Prototipo stabile: meccaniche, grafica, texture, rotazioni, collegamenti, animazioni, audio approvati nelle chat. |
| 0.6.4 | Build GitHub Pages funzionante su iPhone secondo il test riportato. |
| 0.6.5–0.6.7 | Illuminazione microscopica, membrane stabili, sorgente e uscita portale più chiare. |
| 0.6.8–0.6.9 | Tutorial obbligatorio 7 tappe, lucchetti e regola tutte le cellule. |
| 0.7.0–0.7.3 | Campo immersivo, sperimentazione pan/zoom, limiti e isolamento gesti iOS. |
| 0.7.4–0.7.6 | Camera adattiva, hint esplorazione, panoramica vittoria, limiti zoom. |
| 0.7.7 | Inquadratura completa fissa, pan e zoom disabilitati. |
| 0.8.0–0.8.2 | Sfondo microscopico e video/fallback, nube più visibile e centrata. |
| 0.8.3–0.8.4 | Blocco selezione/long press iOS, correzioni URL e visibilità video. |
| 0.8.5–0.8.8 | WebP animato, centratura verticale, sostituzione nero con lilla e scurimento finale approvato. |
| 0.8.9–0.9.0 | Wordmark, logo cellulare e motore musica con volume indipendente. |
| 0.9.1–0.9.2 | Passaggio a Neural Drift, MP3 provvisorio per asset disponibile. |
| 0.9.3 | WAV lossless in loop: b2193e32, 9 dicembre 2026. |
| 0.9.4 | Traccia filtrata leggera, precaricamento e cache, ciclo audio e feedback pulsanti. |

Cronologia completa del codice: https://github.com/Diomandeee03/synora/commits/main/

## 7. Checkpoint e prossimi passi
**Ripartire da 0.10.7.** Il logo e il loop originale sono confermati sul telefono; testare la nuova traccia e il ciclo audio.
- [x] Logo corretto confermato dall'utente con screenshot della 0.9.3 (livello 37).
- [x] Loop WAV 0.9.3 impercettibile secondo l'utente.
- [ ] Verificare 0.9.4: attenuazione fruscio, partenza rapida dopo primo tocco, stop in background, tutti i pulsanti, volume indipendente e loop senza stacco.
- [ ] Verificare leggibilità dello sfondo lilla e continuità dell'animazione.
- [ ] Test di regressione: tutorial, salvataggi, lucchetti, selezione livelli, tutte le cellule obbligatorie, rotazione, cellula doppia, vittoria e inquadratura senza ritagli.
- [ ] Testare e bilanciare i 200 livelli (solvibilità, varietà e difficoltà); progettare progressione oltre 200 coerente con la preferenza dell'utente.
- [ ] Ottimizzare dimensione, memoria e fluidità sui telefoni; offline completo e aggiornamenti senza perdere progressi.
- [ ] Verificare licenze degli asset, preparare beta e pacchetto Android, poi valutare iOS. Nessuna scadenza o monetizzazione decisa.

I punti non confermati restano aperti, anche se il sorgente contiene una relativa implementazione. Questo checkpoint recupera le informazioni disponibili dalle chat e dalla cronologia Git, non garantisce di aver recuperato ogni singola frase o proposta di conversazioni precedenti.

## 8. Test utente 0.9.3 e correzione 0.9.4 (9 dicembre 2026)
- Screenshot iPhone: logo visibile, menu al livello 37. Utente conferma che il punto di ripetizione del WAV non si percepisce.
- Feedback: eliminare il fruscio di sottofondo, lasciare solo note musicali; musica parte dopo alcuni secondi e continua per alcuni secondi chiudendo l'app; effetto pressione mancante su alcuni pulsanti.
- 0.9.4: synora-clean-loop.wav derivato dal WAV originale mediante filtro spettrale per attenuare componenti non tonali e alte frequenze; PCM mono 16 kHz, 48 s, 1.536.044 byte. Il WAV stereo originale resta intatto per recupero. Riduzione di rumore non equivale a separazione perfetta delle note; ascolto da confermare. Scelta mono per ridurre peso e ritardo di download, da valutare all'ascolto.
- Preload all'apertura e decodifica prima del primo tocco quando possibile, cache del nuovo WAV nel service worker; il browser richiede comunque un gesto per avviare audio e un primo download lento può ancora ritardarlo. Stop esplicito, azzeramento gain, sospensione e ripresa da offset su visibilitychange/pagehide/blur/freeze e ritorno. Il sistema operativo può ritardare la consegna degli eventi; test iOS necessario.
- Click UI separati dai suoni di flusso e rotazione, non cancellati da setup/menu; tutti i pulsanti attivi (incluso Avvia), impostazioni, legenda, controlli di selezione. Campione tap esistente con fallback oscillatore al primo tocco; nessun click per pulsanti disabilitati. Stop effetti in background.
- Grafica, logo, livelli, tutorial e chiavi salvataggio invariati. Sintassi di tutti gli script controllata tramite compilazione JS; nessun test runtime reale su iPhone in questa sessione.

## 9. Checkpoint 0.9.5 (9 dicembre 2026)
Ripartire da 0.9.5, commit 2b159123. Utente approva la traccia pulita; segnala attesa primo tocco e bip navigazione. Rimosso fallback oscillatore UI, esclusi fire/reset dal click UI, aggiunto toggle effetti persistente synoraEffectsEnabled (default on), tentativo resume musica all'avvio con fallback gesto. Suoni di gameplay mantenuti quando attivi. Asset e progressi invariati. Test runtime iOS ancora da fare; autoplay può essere bloccato dal sistema. Origine del bip non confermata mediante ascolto.

## 10. Checkpoint 0.9.6 (9 dicembre 2026)
- Test utente 0.9.5: bip al cambio schermata risolto; musica ancora subordinata al primo tocco su iPhone. Traccia pulita approvata. Il blocco autoplay Web Audio su avvio a freddo della PWA resta un limite del browser; mantenere fallback al primo gesto e valutare avvio nativo in futuro.
- 0.9.6, commit c1579721: rimossi toggle effetti sonori e vibrazione dalle impostazioni, disattivata vibrazione, volume effetti unico controllo (0 = silenzio); il vecchio toggle non viene più letto. Volume musica indipendente, progressi, grafica e comportamento audio di 0.9.5 mantenuti. Sintassi JS verificata tramite compilazione; test iPhone della nuova versione ancora da fare.

## 11. Roadmap gameplay verso 200 livelli (9 dicembre 2026)
- Utente accetta di rimandare la verifica dell'autoplay a Android nativo; congelare il motore audio 0.9.6 salvo regressioni.
- Feedback: gameplay attuale troppo basico. Direzione approvata: introdurre meccaniche gradualmente, con difficoltà crescente dovuta al ragionamento e non soltanto al numero di cellule. Per ora sviluppare e bilanciare fino al livello 200, conservando idee per il futuro oltre 200.
- Roadmap proposta: 0.10.0 cellule mobili; 0.10.1 interruttori/barriere; 0.10.2 sorgenti multiple; 0.10.3 fusione energetica; 0.10.4 energia multicolore (filtri e convertitori); 0.12.0 integrazione e bilanciamento. Le singole regole e soglie restano da validare.
- Progressione a onde: dimostrazione semplice della nuova regola, esercizio, combinazioni con regole precedenti, sfida speciale ogni dieci livelli, breve recupero. Fasce indicative: 1–10 basi, 11–25 prime combinazioni, 26–50 nuove meccaniche, 51–100 interazioni, 101–200 puzzle avanzati. Evitare tutorial iniziale sovraccarico; introdurre nuove regole nel corso del gioco. Mantenere tutte le cellule obbligatorie, assenza di timer/vite, leggibilità mobile, progressi salvati e meccaniche già approvate.
- Idee da conservare per espansioni future (non implementate né assegnate definitivamente): cellule mutanti, memoria, inibitrici, speculari, unidirezionali, attivazioni sequenziali e mappe dinamiche più complesse; progressione oltre 200. Evitare di esaurire tutte le idee nei primi 200 livelli.
- Prossimo passo: progettare e prototipare cellule mobili, con indicazione visiva e livelli dimostrativi; verificare solvibilità e compatibilità dei salvataggi prima di integrare nel generatore. Nessun cambiamento al codice in questo checkpoint.

## 12. Checkpoint 0.10.0 — cellule mobili e membrane (9 dicembre 2026)
- Commit gioco 15b6f6c7, pubblicato su main su richiesta utente; ripristino possibile da c1579721 (0.9.6).
- Utente richiede che ogni meccanica abbia utilità strategica; muro da evolvere in membrane impermeabili, perforabili, poi reattive e selettive. Prime due implementate: impermeabile blocca energia e spostamento, perforabile conserva la perforazione con doppio nucleo e il requisito preesistente di attraversamento. Membrana impermeabile presente nei due livelli dimostrativi, ruolo strategico avanzato da migliorare; reattive/selettive non implementate.
- Cellula mobile: anello tratteggiato verde acqua; primo tocco seleziona, secondo ruota; tocco su anello libero adiacente sposta; niente sovrapposizioni o salto di celle. Inquadratura intera griglia nei livelli mobili per consentire spostamenti ai bordi. Livelli 20–21 dimostrativi, poi introduzione deterministica su due livelli su tre se possibile, fino a 1/2/3 cellule (soglie 50 e 100). Livelli 1–19 e tutorial iniziale invariati. Progressi e audio invariati; layout dei livelli 20+ può cambiare anche se già sbloccati.
- Test: compilazione di tutti gli script JS; simulazione dei 200 livelli con 5 seed (0,1,123,98765,4294967295), 1000 puzzle risolti riproducendo spostamenti e rotazioni, 609 con cellule mobili. Nessuno già risolto all'apertura. Non prova unicità soluzione, bilanciamento, necessità di ogni singolo spostamento o compatibilità runtime iOS. Test reali grafica, input, audio e salvataggi ancora da fare. Nessuna garanzia assoluta di assenza bug.
- Prossimo passo: test su iPhone dei livelli 20,21 e del livello corrente; valutare UX dello spostamento e significato delle membrane prima di passare a interruttori.

## 13. Checkpoint 0.10.1 (9 dicembre 2026)
- Feedback iPhone 0.10.0: livelli 20 e 21 troppo simili; muro con X poco comprensibile; cellula mobile e destinazioni da distinguere senza cerchi; richiesta aiuto contestuale quando bloccati.
- Commit 658985f9 su main: livello 20 senza membrana compatta superflua, livello 21 con diversa rete biforcata, rotazioni e membrana compatta che impedisce spostamento verso destra. Cellula mobile ricolorata a livello canvas (filtro sulla texture originale, non nuovo asset indipendente), niente anello; selezione più luminosa; destinazioni con sagoma fantasma pulsante. Membrana compatta desaturata/scurita senza X; perforabile invariata. Test visivo iPhone necessario, soprattutto supporto Canvas filter.
- Aiuto: appare dopo 45 secondi trascorsi nel livello oppure 16 mosse o due avvii falliti; soglie euristiche, non misura esatta dello stallo. Mostra una mossa alla volta senza eseguirla: ricerca in ampiezza per riportare cellule mobili alle posizioni di una soluzione nota, poi rotazioni; limite 30.000 stati; può non trovare suggerimenti per configurazioni arbitrarie. Nessun timer penalizzante. Test automatico sintassi e risoluzione tramite suggerimenti di 1.000 puzzle iniziali (200 livelli × 5 seed), 27.877 mosse complessive. Non prova tutti gli stati intermedi possibili né comportamento su telefono.
- Audio e salvataggi non modificati. Interruttori e membrane reattive rinviati al prossimo aggiornamento gameplay; prima verificare 0.10.1. Ripristino 0.10.0 da 15b6f6c7.

## 14. Checkpoint 0.10.2 — correzioni iPhone (9 dicembre 2026)
- Feedback screenshot 0.10.1: sagome e cellule deformate, mobile indistinguibile, muro superfluo, istruzioni ripetitive, ritorno bip al cambio finestra.
- Commit 8e4e4d0c su main. Rendering: celle quadrate 76×76 nel mondo, camera con scala uniforme, texture disegnate conservando il rapporto dimensionale originale; nuova cellula mobile turchese disegnata in Canvas con membrana lobata e nucleo distinto, senza filtro cromatico Canvas (non affidabile su iPhone), senza cerchi; destinazioni con piccolo rombo luminoso e alone, senza sagoma deformata. Il nuovo disegno è procedurale, non una nuova texture fotografica. Membrana compatta oscurata senza filtro.
- Livelli 20–22 riprogettati senza muri: 20 spostamento semplice, 21 biforcazione, 22 percorso ramificato più articolato; membrane perforabili e doppio nucleo conservati negli altri livelli esistenti. Spiegazione mobile soltanto nel livello 20; tutorial iniziale preservato, istruzioni ripetitive rimosse dagli altri livelli, messaggi di esito e aiuto rimangono.
- Audio: click UI esclusi da navigazione fra schermate, selezione livelli e impostazioni; richiedere interazione pointer reale recente; blocco effetti per 350 ms dopo ritorno in foreground; effetti flusso e musica conservati. Causa esatta del bip non confermata, prova iPhone necessaria.
- Test: sintassi JS e risoluzione tramite aiuto di 1.000 puzzle (200 livelli × 5 seed), 27.845 mosse. Non eseguito test visivo/audio su dispositivo reale; non garantisce assenza di regressioni. Salvataggi invariati. Ripristino 0.10.1 da 658985f9. Prossimo passo: test iPhone 20–22, livello superiore, aiuto e navigazione audio prima di nuove meccaniche.

## 15. Checkpoint 0.10.3 — introduzione graduale e suoni pulsanti (9 dicembre 2026)
- Utente approva grafica 0.10.2 e conferma bip al cambio finestra scomparso su iPhone; segnala assenza dei suoni dei pulsanti. Richiede incrocio al livello 25 invece di 23 e un livello esplicativo dedicato a ogni meccanica, incluse cellule che ruotano simultaneamente.
- Commit 6cf099da su main. Progressione: doppio nucleo e muro perforabile al 3, bivio al 4, portali al 10, gruppi sincronizzati al 15, mobile al 20, incrocio al 25. I livelli 3/4/10/15/25 riutilizzano configurazioni dimostrative del tutorial iniziale, mantenuto integralmente; il generatore non introduce portali, gruppi, incroci o mobili prima della rispettiva soglia nella campagna. Spiegazione localizzata solo al relativo livello; tutorial iniziale e messaggi Aiuto/esito preservati. Livelli già sbloccati possono cambiare disposizione, progressi salvati invariati. Nuove meccaniche future devono avere dimostrazione dedicata prima delle combinazioni.
- Suoni: ripristinato click per pulsanti menu/impostazioni/navigazione e selezione livelli, esclusi Avvia/Riprova come richiesto in passato; solo click reale associato allo stesso pulsante premuto da pointer recente, annullato a blur, background o pointercancel. Protezione effetti involontari al ritorno mantenuta; click intenzionale non soggetto al blocco 350 ms. Traccia musicale e grafica approvata intatte. Test iPhone audio necessario.
- Test: sintassi JS, 1000 puzzle risolti tramite Aiuto con 5 seed e 27.299 mosse; verifica presenza/assenza delle meccaniche alle soglie e 7 mappe tutorial. Non eseguito test su iPhone. Ripristino 0.10.2 da 8e4e4d0c.

## 16. Checkpoint 0.10.4 — portali animati (10 dicembre 2026)
- Utente preferisce vortice realistico con nube nera irregolare e particelle viola, stessa forma e colore per ingresso/uscita. Dopo varie anteprime approva prova nel gioco.
- Commit 35ca0a9c: texture WebP trasparente 80×80 estratta dal primo fotogramma dell'ultima anteprima IN generata, incorporata nel codice. Stessa texture per entrambi, animazione Canvas continua del vortice interno e particelle in direzioni radiali opposte; uscita orientabile con piccolo chevron e impulso luminoso direzionale. Non riproduce integralmente i due GIF: animazione procedurale scelta per fluidità, coerenza e peso ridotto. Fallback grafica precedente se immagine non caricata. Aggiornamento spiegazioni portali (3c67f27f e localizzazione successiva). Meccaniche, grafica altre cellule, audio e salvataggi intatti. Test sintassi JS e 1000 puzzle risolti con 5 seed. Test reale iPhone di qualità visiva, fluidità e leggibilità direzione ancora necessario; ripristino 0.10.3 da 6cf099da. Nessuna nuova meccanica introdotta.

## 17. Checkpoint 0.10.5 — portali, seconda variante approvata (10 dicembre 2026)
- Test iPhone 0.10.4: utente non approva i portali, troppo piccoli, sgranati e distanti dalle anteprime. Scelta della seconda nuova variante (vortice nero profondo, nube irregolare e fulmini viola); richiesto inserimento nel gioco.
- Asset esatto della variante scelta a_clean_stylized_digital_illustration_graphic_des.png (sorgente realmente GIF 439×388, 9 fotogrammi). Tutti e 9 i fotogrammi estratti, ritagliati al quadrato, ridimensionati a 384×384 senza deformazione, con maschera alpha morbida ai bordi e compressi WebP. File versionato portal-frames-105.js (commit 2a87ea31), 204780 caratteri base64 complessivi, verificati dopo lettura da GitHub. Non è una texture nativa 512×512; preservata la risoluzione disponibile senza inventare dettaglio. Integrazione db71a597: interpolazione fra i nove frame a 190 ms per fotogramma, ordine inverso per OUT, particelle dinamiche indipendenti in aspirazione/espulsione, indicatore luminoso OUT orientabile; texture più grande e silhouette non ruotata dal comando di direzione. Fallback grafica originale in caso di asset non caricato. Cache offline del nuovo asset. Grafica delle altre cellule, gameplay e audio invariati.
- Test: compilazione degli script, verifica identità del codice di generazione e risoluzione rispetto alla 0.10.4, 1000 puzzle risolti con 5 seed. Test visivo/decodifica, fluidità e leggibilità su iPhone ancora da effettuare; nessuna affermazione di FPS misurati. Ripristino versione precedente da ee8de758. Prossimo passo: test tutorial 3/7 e livello 10, approvazione portali prima di nuove meccaniche.

## 18. Checkpoint 0.10.6 — audio e rifinitura portali (10 dicembre 2026)
- Feedback utente 0.10.5: distorsione e bip intermittenti durante frequenti cambi finestra; rifinire vortici senza cambiare texture.
- Commit 4ff4d3c5: un unico AudioContext condiviso da musica ed effetti con gain separati; eliminati suspend/resume concorrenti ai cambi di focus, stop e mute degli effetti al background, invalidazione richieste obsolete, blocco effetti non pronti o in ritardo, soppressione recupero suoni di flusso dopo interruzione. Musica riparte dalla posizione memorizzata con debounce 220 ms e fade-in 180 ms; una sola richiesta resume in corso. Click intenzionali mantenuti, Avvia/Riprova senza click come approvato. Possibile mancato effetto al primo gesto se il contesto è ancora sospeso; autoplay iOS resta subordinato alle restrizioni della piattaforma. Causa hardware/browser del bip non dimostrata; verifica iPhone indispensabile.
- Portali: stessi nove frame 384px; lieve pulsazione e secondo strato soffuso per la nube, 17 particelle più visibili invece di 12, chevron di uscita più leggibile. Nessuna modifica alle altre cellule.
- Verificati sintassi JS, identità codice gameplay e 1000 puzzle risolti con 5 seed. Test audio e resa grafica su iPhone ancora da effettuare. Ripristino 0.10.5 da db71a597; asset e cache mantenuti.

## 19. Checkpoint 0.10.7 — rotazione completa e recupero audio (10 dicembre 2026)
- Test utente 0.10.6: bip al primo cambio ripetuto di finestra, poi perdita audio persistente anche dopo riavvio; richiesta rotazione intero vortice.
- Commit 79e24371: rotazione continua dell'intera texture e nube, particelle solidali con ulteriore moto radiale, verso opposto IN/OUT, indicatore OUT indipendente. Dimensioni e asset invariati.
- Audio: richieste resume non più bloccate indefinitamente da promise pendente; retry ogni 1100 ms in primo piano, nuovo tentativo su gesto, touchend se necessario, gestione statechange e riattivazione anche quando active era già true. Stop retry in background. Traccia, volumi, effetti e salvataggi invariati. Non ricrea un contesto definitivamente chiuso; causa del bip non dimostrata e recupero iOS da verificare.
- Test: compilazione dei cinque blocchi script (quelli non vuoti); nessun test runtime iPhone o nuova simulazione puzzle. Pubblicato su main; deployment Pages non verificato. Ripristino da 4ff4d3c5.

- Test utente iPhone 0.10.7 (10 dicembre): audio sembra funzionare correttamente dopo le prove; congelare gestione audio salvo regressioni. Portali ancora non convincenti, non approvati. Dai fotogrammi del tutorial 3/7 appaiono come sfere viola luminose; proposta da validare: maggiore profondità del centro scuro, spirale irregolare e filamenti radiali, senza cambiare gameplay. Nessuna modifica al codice in questo checkpoint.

## 20. Checkpoint 0.10.8 — prima variante portali approvata (10 dicembre 2026)
- Utente approva prima anteprima con centro nero profondo, nube irregolare e filamenti viola. Asset caricato dall'utente come synora-portal-108.gif.png (1c7c465b); firma GIF89a, 420×415, nove frame verificati decodificando i byte effettivi da GitHub. Estensione mantenuta per evitare ulteriori upload.
- Loader e10eceba decodifica GIF/LZW una sola volta, senza dipendenza da ImageDecoder o MIME, crea nove canvas 415×415 con ritaglio centrale e maschera morbida ai bordi. Cache offline de3ecba5; integrazione c19a030b: rotazione intera, ordine frame opposto IN/OUT, particelle radiali 11 invece di 17, secondo strato meno luminoso, indicatore OUT mantenuto. Fallback asset 0.10.7 durante caricamento o errore. Audio e gameplay non modificati.
- Test: decodifica reale dei nove frame, centro nero opaco e angolo trasparente, compilazione loader, service worker e quattro script inline. Nessun test runtime iPhone, prestazioni o verifica deployment Pages. Verificare tutorial 3/7 e livello 10; ripristino index da 79e24371 se necessario.

- Test utente iPhone 0.10.8: aspetto del portale approvato, particelle non approvate. Proposta 0.10.9 da validare: sostituire pallini aggiuntivi con scie viola sottili e sfumate, mantenendo direzioni IN/OUT, texture, dimensioni, rotazione e audio. Nessuna modifica al codice.

## 21. Checkpoint 0.10.9 — scie energetiche (10 dicembre 2026)
- Utente approva prova con scie; se non convincono, eliminare tutti gli effetti particellari aggiuntivi e lasciare il vortice.
- Commit 11b02a35: sostituiti 11 pallini con 6 scie curve viola, sottili, sfumate e rastremate, moto radiale IN/OUT opposto. Texture, rotazione, dimensioni, indicatore OUT, audio, gameplay e cache invariati. Verificata identità del sorgente fuori dal blocco modificato e dal titolo versione; compilati quattro script inline. Test visivo e prestazioni iPhone e deployment Pages non verificati. Ripristino index da c19a030b.

- Test utente iPhone 0.10.9: approvazione esplicita («Direi perfetto») della resa dei portali con scie. Congelare grafica portali e scie come baseline approvata; audio già approvato in 0.10.7, salvo regressioni. Nessuna modifica al codice.

## 22. Checkpoint 0.10.10 — condotti neurali (10 dicembre 2026)
- Utente rimanda nuove meccaniche e sceglie la seconda anteprima animata dei collegamenti (membrana organica traslucida, filamenti viola). Commit a72563d6: ricostruzione procedurale Canvas ispirata all'anteprima, non importazione del GIF con cellule incorporate. Membrana irregolare semitrasparente, cinque filamenti interni animati e due impulsi luminosi; mantenuto verde per sorgente, viola altrove. Geometria di collegamento, progressione di crescita, portali, audio, gameplay e salvataggi invariati. Verificata compilazione quattro script inline e identità del sorgente fuori dal blocco e titolo versione. Resa, prestazioni iPhone e deployment Pages non verificati; attendere approvazione. Ripristino index da 11b02a35.

## 23. Checkpoint 0.10.11 — integrazione visiva condotti
- Feedback utente: condotti troppo trasparenti, sembrano distaccati dalle cellule. Commit 95692469: opacità membrana aumentata da circa 40–67% a 87–94%, colori più corposi, estremità allargate e curvatura ridotta per continuità visiva. Filamenti, impulsi, colori funzionali, portali, audio e gameplay invariati. Quattro script inline compilati; identità fuori dal blocco e titolo verificata. Resa iPhone e deployment Pages non verificati. Ripristino index da a72563d6.

## 24. Checkpoint 0.10.12 — ottimizzazione rendering
- Utente accetta sostanzialmente i condotti 0.10.11 ma segnala cali FPS percepiti, non misurati. Commit 91ac2d6f: cache limitata a 96 sprite di cellule con ombra precalcolata, riuso riferimenti SVG della geometria, calcolo bersagli mobili una volta per frame, precalcolo campioni di forma dei condotti, skip rendering in background. Nessuna riduzione intenzionale di risoluzione, numero di filamenti o scie, audio e gameplay invariati. Possibili lievi differenze nel glow precalcolato e costo iniziale della cache. Quattro script inline compilati; FPS, resa e deployment Pages non verificati. Ripristino index da 95692469.

- Test utente 0.10.12: fluidità percepita migliorata («sembra andare meglio»). Mantenere ottimizzazioni; nessuna misurazione FPS disponibile, monitorare eventuali regressioni nei livelli grandi. Nessuna modifica al codice.

## 25. Checkpoint 0.10.13 — identità visiva, prima fase HUD
- Utente sceglie terzo concept menu (viola, azzurro, turchese, O biologica, pulsanti a membrana) e apprezza concept gameplay coordinato; niente vite o nuovi pulsanti inferiori del mockup, aiuto in alto a destra, cellule da definire successivamente. Commit 28ef56f4: HUD organico CSS, aiuto esistente spostato nell'header mantenendo disponibilità originale, menu e impostazioni accessibili, AVVIA/Riprova esistenti preservati, lieve tinta campo. Cellule, portali, condotti, audio e logica invariati. Nuovi asset del menu e sfondo microscopico non ancora integrati; CSS è approssimazione del concept. Quattro script compilati, resa mobile e Pages da verificare. Ripristino index da 91ac2d6f.

## 26. Checkpoint 0.10.14–0.10.15
- 0.10.14 (1de23802): menu SVG procedurale, respinto dall'utente, che richiede grafica originale esatta. 0.10.15 (73f3c683): asset originale synora-menu-015.webp caricato dall'utente (69aaa095), usato come scena intera con quattro controlli reali sovrapposti, proporzioni preservate, lieve pulsazione luminosa 9 s. Logo incluso nell'immagine. Quarto pulsante Tutorial anziché Crediti per preservare onboarding obbligatorio; impostazioni accessibili dal terzo. HUD 0.10.13 mantenuto, aiuto in header, niente vite o nuovi controlli inferiori. Gameplay grafica originale non ancora integrata, cellule e audio invariati. Cinque script compilati; verifica visiva iPhone, allineamento e deployment Pages ancora necessari.

## 27. Checkpoint 0.10.16 — menu a schermo intero
- Screenshot iPhone 0.10.15 mostra bande scure sopra e sotto. 5f58aa87: menu esteso a 100vw × 100dvh, immagine e hitbox scalate insieme, sfondo ambientale di sicurezza con stessa texture. Scelta: lieve deformazione verticale anziché ritaglio laterale del logo. Animazione e gameplay invariati. Cinque script compilati; verifica iPhone e area status bar iOS ancora necessaria.

## 28. Checkpoint 0.10.17 — rifinitura UI
- Utente accetta grafica attuale e chiede pulsanti gameplay e selezione livelli prima dell'ottimizzazione fluidità. Commit eefc5141: pulsanti organici CSS, campo trasparente, aiuto sempre visibile a destra ma disabilitato fino alle soglie esistenti, impostazioni conservate accanto. Selettore include livello corrente, distingue precedenti completati con punto turchese, mantiene paginazione e progressi. Menu principale, cellule, audio e regole invariati. CSS approssima il concept; test visivo e runtime iPhone non eseguiti. Fluidità segnalata peggiorata, causa non misurata; ottimizzazione rinviata alla prossima versione su richiesta utente. Ripristino index da 5f58aa87.

## 29. Checkpoint 0.10.18 — sfondo gameplay approvato
- Asset synora-gameplay-018.webp caricato dall'utente (976d6d08), integrato in f0221318. Immagine originale a schermo intero, senza cellule giocabili incorporate, lieve pulsazione luminosa CSS, numero dinamico sovrapposto alla scritta originale, hitbox pausa e aiuto sopra le icone. Pausa apre menu modale con Riprendi, Impostazioni e Menu; non sospende la propagazione già avviata. Aiuto mantiene soglie precedenti. Avvia/Riprova, cellule, audio, salvataggi e selettore invariati. Asset precedenti conservati. Possibile lieve deformazione verticale e visibilità della maschera del numero; test iPhone, sintassi complessiva e deployment non verificati. Ottimizzazione fluidità dopo approvazione integrazione, come richiesto. Ripristino index da eefc5141.

## 30. Checkpoint 0.10.19 — controlli e home
- Screenshot iPhone confermano sfondo e HUD dinamico 0.10.18; utente chiede home fino alla barra di stato, nuovi Avvia/Riprova, menu pausa coordinato e aiuto riconoscibile. Commit 94129df7: meta iOS black-translucent e sfondo radice, pulsanti organici CSS più compatti, dialog pausa viola, aiuto attenuato quando disabilitato e alone azzurro pulsante quando disponibile (rispetta reduced motion). Soglie aiuto, cellule, audio, livelli e logica invariati. Pausa resta menu, non sospende flusso. Resa CSS da approvare, iOS potrebbe richiedere riaggiunta PWA per meta status bar; test runtime e deployment non verificati. Ottimizzazione rinviata. Ripristino index da f0221318.

## 31. Checkpoint 0.10.20 — dettagli finali
- Utente accetta controlli 0.10.19 ma segnala fascia superiore iOS e alone aiuto. Rimosso alone e animazione aggiuntivi, luminosità localizzata sull'icona; home elimina layer ambientale ridondante, sfondo radice trasparente, tema status bar coordinato come fallback. Meta black-translucent già presente; iOS può mantenere impostazione installazione precedente e non consentire estensione via CSS. Test dispositivo necessario; prestazioni rinviate, nessuna modifica meccaniche. Ripristino index da 94129df7.

- Verifica utente su iPhone: icona aiuto approvata; fascia superiore risolta dopo nuova aggiunta della PWA alla schermata Home. Grafica 0.10.20 approvata. Prossimo obiettivo 0.10.21: ottimizzazione prestazioni senza regressioni visive.

## 32. Checkpoint 0.10.21 — Performance Update, fase 1
- Commit 7badd539: rendering canvas sospeso fuori gameplay e a documento nascosto, ripresa via observer; unificato loop audio effetti e rendering; cache sprite luminosi idle e flusso (64), cache cellule con espulsione singola anziché svuotamento totale; indicizzazione ordine propagazione e collegamenti per run, lookup muri e portali; destinazioni mobili calcolate una volta per render; aggiornamento aiuto solo al cambio disponibilità. Grafica, risoluzione canvas, tempi, asset e regole mantenuti; glow rasterizzato può differire marginalmente. Nove script compilati con successo; nessun benchmark FPS o test runtime iPhone disponibile. Verificare rotazioni rapide, livelli grandi, portali, condotti, audio vittoria, ritorno da menu e background. Target 60 FPS, 120 se supportato, non garantito. Ripristino index da 3802c2f5.

## 33. Checkpoint 0.10.22 — safe area gameplay
- Utente riferisce fluidità apparentemente buona in 0.10.21; screenshot tutorial mostra HUD sotto status bar, fascia inferiore e testo poco leggibile. Gameplay esteso a viewport, artwork e hitbox HUD traslati insieme sotto safe-area superiore, area status bar con gradiente coordinato, padding inferiore sicuro e messaggi con pannello scuro e testo bianco. Home e ottimizzazioni invariati. Nove script compilati; verifica iPhone ancora necessaria, nessun benchmark FPS. Ripristino index da 7badd539.

## 34. Checkpoint 0.10.23 — popup istruzioni
- Istruzioni tutorial e livelli introduttivi in dialog centrale con X, una volta per fase durante la sessione gameplay; aiuti, errore generazione e catena incompleta in popup su evento. Nessun popup vittoria per non interrompere animazione e avanzamento automatico. Testo inferiore nascosto, campo libero; reset stesso livello non ripete istruzioni, ritorno menu azzera deduplica. Dieci script compilati, test runtime iPhone non eseguito. Safe area e ottimizzazioni mantenute. Ripristino index da 6df85cd7.

## 35. Checkpoint 0.10.24 — Polish Update
- Su richiesta utente: fallback artwork fino al bordo inferiore e altezza main/game tramite inset; impostazioni coordinate, popup testo 17px e X rifinita; regola generale tutorial solo prima e ultima fase; Avvia/Riprova stessa larghezza; lieve oscuramento radiale campo per contrasto senza filtri sulle cellule; focus pausa senza anello blu (bordo chiaro per tastiera); aiuto inattivo attenuato. Dieci script compilati; verifica visiva iPhone necessaria, nessun benchmark FPS. Meccaniche e ottimizzazioni mantenute. Ripristino index da 22bb3892.

## 36. Checkpoint 0.10.25 — selezione livelli e rifiniture
- Utente approva osservazioni 0.10.24, conferma Avvia più grande di Riprova. Picker con sfondo gameplay e velo scuro, safe area, titolo senza logo tagliato, pulsanti coordinati e stato corrente conservato. Livello attuale spostato nel menu pausa solo quando disponibile. Slider e select personalizzati, popup più largo e X 40px. Fit camera massimo 1.25 per ingrandire livelli compatti, margine 32px, nessuna modifica alle regole. Dieci script compilati; verifica iPhone e prestazioni ingrandimento non effettuata. Ripristino index da c57ea5a9.

## 37. Checkpoint 0.10.26 — rifiniture mirate
- Utente approva layout selezione livelli e impostazioni; niente griglia bloccati o redesign. Sfondo radice picker esteso, rimosso focus automatico volume e outline blu (focus tastiera lilla), selettore lingua interno espandibile con sei lingue e salvataggio originale. Popup brevi più stretti, interlinea maggiore. Gameplay rimuove max-height e mantiene inset, fit massimo 1.5 con margini e bounds originali. Home, pausa e gerarchia Avvia/Riprova invariati. Undici script compilati; verifica iOS fascia inferiore/superiore e scala ancora necessaria, nessun benchmark. Ripristino index da 4e05a048.

## 0.12.0 · Revisione su revision/synora-0.12

Base conservata su main al commit 0c69c40 (0.10.26). Prima degli interventi sono stati catturati menu, impostazioni, tutorial, selezione, pausa e mappe in Chromium mobile. I file in src separano il codice attivo dagli stili storici. Le texture e i cinque suoni incorporati sono estratti dai dati originali. I nove fotogrammi del portale derivano dal decoder originale con la sua maschera radiale. Outfit è locale e accompagnato da OFL.

Il generatore continua a produrre la stessa geometria per ciascun seme. Solo i nuovi profili ricevono una quota di frecce semplici già orientate che decresce per fascia. Le coppie, gli spostamenti, le lezioni e i livelli di introduzione restano integri. Eseguire `node tests/campaign.cjs` per simulare 3.000 partite con mosse legali inclusi i profili storici e controllare i casi limite.

### Secondo checkpoint

L'altro ramo sperimentale android-alpha a e1ca8d1 è conservato. Lì 0.11.1 usava un wrapper Capacitor generato in Actions con firma debug non persistente, ID com.synora.neuralflow. La revisione usa 0.12.0 e it.synora.neuralflow per convivere con l'alpha. Riutilizza la stessa applicazione web in una WebView senza permessi, con origine HTTPS locale, file consentiti nell'APK e nessun bridge JavaScript. Le aree dati di queste installazioni restano distinte.

Ora il completamento lascia la rete visibile e registra subito lo sblocco. Le mosse del livello corrente e del tutorial vengono riprodotte e validate al rientro. Il tasto indietro chiude in ordine impostazioni e pausa. Lo zoom è disponibile sotto 48 px CSS di passo, il trascinamento è vincolato e l'impulso riporta al quadro completo. La camera usa ora lo stesso sistema di coordinate del canvas anche per indicatori e particelle. Primo avvio APK eseguito in emulatore API 28. Verifiche e limitazioni nel rapporto TESTING.md.

### Stabilizzazione 0.12.0

- Conservati i checkpoint 9250a7a e 19bfec1 sul ramo dedicato. Nessun aggiornamento di main o android-alpha. La cartella downloads contiene l'APK firmato e una copia ZIP per il PC.
- Riprodotto un campo di gioco vuoto su WebView 66 in Android 9. Il log mostrava il canvas già dimensionato e le immagini decodificate. La versione finale tiene la superficie fuori dal contenitore trasformato dei pulsanti e ne sincronizza posizione e dimensioni. Sulle WebView precedenti a 75 usa composizione software. La griglia invisibile mantiene le aree di tocco. Su versioni moderne resta attiva l'accelerazione hardware. Controllare le schermate Android prima di modificare questa scelta.
- Il ciclo a riposo disegna al massimo ogni 31 ms circa. Sui dispositivi con al massimo due processori logici o con frame iniziali ripetutamente lenti limita il lato del canvas a 920 px e riduce gli effetti a riposo. Negli altri casi il tetto è 1400 px. Movimento e flusso usano il tempo trascorso. La pausa congela anche il completamento.
- La cache del service worker ha un nome legato alla directory di installazione e alla versione. La web app distribuita contiene 46 file. L'APK include i 45 file necessari localmente, con JS trasformato da esbuild per Chrome 65, senza service worker. tests/check_apk.py confronta ogni file dell'APK con una nuova esportazione ed esclude il pannello diagnostico.
- src/profile.js gestisce chainProgression, synoraTutorial, synoraBest, synoraDraft e synoraLessonDraft. Il volume della musica mantiene la chiave synoraMusicVolume. Il salvataggio delle mosse si riferisce al livello corrente e alla lezione. Rigiocare un vecchio livello non sostituisce la partita della campagna. Le integrazioni di createServices sono disattivate. Il contratto per le texture passa gli originali senza sostituirli.
- Il sito privato SYNORA su Sites è un'installazione distinta dal repository GitHub. URL e QR sono nel README. Per aggiornarlo pubblicare una nuova esportazione statica sullo stesso sito, preservando la visibilità privata. Prima di ogni aggiornamento modificare nome cache, versione e impronta delle build. La chiave di distribuzione non deve mai entrare nel sito o nel repository.

### Consegna

La prova dell'APK ha raggiunto la vittoria della lezione 1 e, dopo un arresto forzato, ha conservato la lezione 2. Le schermate di confronto sono in docs/screens. I dettagli sul dispositivo virtuale, sulle prove e sui limiti delle misure sono in TESTING.md. La versione privata per iPhone è la distribuzione statica prodotta dallo stesso sorgente di gioco della build firmata. L'impronta SHA-256 del file consegnato è registrata in downloads/SHA256.txt.
