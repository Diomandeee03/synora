# Rapporto di verifica · SYNORA 0.12.0

## Build distribuita

| Voce | Risultato osservato |
| --- | --- |
| Applicazione | it.synora.neuralflow, versione 0.12.0, codice 1200, minimo API 26, target 35 |
| Pacchetto | 3.706.468 byte. Allineamento a 4 byte e firma APK v2 e v3 verificati. Nessun permesso Internet. |
| SHA-256 APK | `502def531ec335d47a478814b6a86fd2fb21c1b03d609277edff4b94029722c3` |
| SHA-256 certificato | `8109517829dc970a49b09b0d975affd60e626097e162d83a9db8e07e77a540f8` |
| Corrispondenza sorgenti | Tutti i 45 file di gioco estratti dall'APK coincidono byte per byte con l'esportazione corrente dopo la trasformazione JS. Nessun pannello diagnostico. |
| Consegna | Scaricati da GitHub sia APK sia ZIP, HTTP 200 in entrambi i casi. Confronto binario identico alle due copie locali. |

## Tre cicli di revisione

1. **Regole e progressione.** Prima delle modifiche sono state acquisite 14 schermate della base 0c69c40. Il test di campagna ha risolto 3.000 configurazioni e le sette lezioni con rotazioni e spostamenti legali usando il suggeritore. Include tutte le posizioni da 1 a 200 per un profilo storico e per sette semi con e senza aiuto iniziale. Verificati bordi, ciclo, muro solido, coppia di portali non valida, incrocio incompleto e spostamenti non validi. Il test non esaurisce i 2³² possibili semi. Nessuna modifica alle regole dopo questa verifica.
2. **Interfaccia.** Confrontati menu, impostazioni, istruzioni, selettore, portali, cellule mobili, zoom, pausa e reti completate. Corretto un indicatore fuori centro con DPR 2, il taglio inferiore all'ingresso in orizzontale e un comando di ricentraggio ignorato dopo uno scorrimento. Il livello 201 non compare nella selezione. Le catture del livello 100 mostrano anche la rete intera dopo la vittoria.
3. **Prestazioni e compatibilità.** Corretto il campo di gioco invisibile nella WebView 66 su Android 9. Verificata la build firmata sull'emulatore con installazione, apertura del menu, ingresso nel tutorial, rotazione al tocco e completamento della prima rete. Dopo arresto forzato con adb e nuovo avvio, il menu ha mostrato [Tutorial 2 di 7](docs/screens/android-reopen.png). Le [immagini Android](docs/screens/android-success.png) sono catture dell'emulatore. È stata esclusa dal pacchetto la strumentazione visiva usata per diagnosticare il difetto.

## Risultati delle prove automatiche

| Controllo | Chromium 156.0.8078.79 | WebKit 26.5 su Linux |
| --- | --- | --- |
| Avvio, pixel del canvas, selezione di 6 lingue, regolazione e ripristino dei due volumi | Superato | Superato |
| Sette tutorial tramite eventi touch, indicatore di completamento, sblocco livello successivo e record | Superato | Superato |
| Annullamento, movimento di una cellula libera, fallimento e segnalazione delle cellule non raggiunte | Superato | Superato |
| Simulazione della sospensione durante l'impulso, impostazioni e ripresa | Superato | Superato |
| Zoom su mappa densa, ricentraggio, limite del selettore e inquadratura della rete conclusa | Superato | Superato |
| Trascinamento e pizzico a due dita con eventi CDP | Superato | Non eseguito |
| Campo e pulsante Avvia entro i limiti di 320×568, 375×667, 430×932, 768×1024 e 844×390 | Superato | Superato |
| Profilo precedente, dati illeggibili, salvataggio e ripresa dopo reload | Superato | Superato |
| Riapertura a server HTTP realmente spento dopo attivazione del service worker | Superato | Superato |
| AudioContext in esecuzione e decodifica dei cinque campioni | Superato | Superato |

Nessuna eccezione JS nelle prove finali. Per il test offline di WebKit il primo tentativo tramite simulazione di disconnessione di Playwright aveva interrotto la navigazione con errore interno. Il test finale spegne davvero il server di origine in entrambi i motori. Prove su origine locale. La pubblicazione privata del sito è riuscita. L'accesso da Safari con l'account del proprietario, la gestione della cache da parte dell'hosting e la persistenza dopo un'eventuale pulizia di iOS non sono stati verificati su iPhone.

## Difficoltà e misure

Le mosse medie della soluzione costruttiva dei nuovi profili sono 12,03 (livelli 1–25), 22,45 (26–50), 25,27 (51–100), 28,53 (101–150) e 28,90 (151–200). Non rappresentano il minimo teorico o la difficoltà percepita da persone reali.

In Chromium desktop, viewport mobile 390×844, DPR 2, livello 100, seme 123 e 27 cellule occupate, sono stati cronometrati 100 richiami al disegno con rete quasi completa dopo 10 di riscaldamento. La prova include le diverse scelte di risoluzione delle due versioni.

| Build | Lato canvas | Mediana | 95° percentile |
| --- | ---: | ---: | ---: |
| 0.10.26 | 895 px | 1,0 ms | 2,1 ms |
| 0.12.0 | 823 px | 0,8 ms | 1,5 ms |

Queste misure riguardano il tempo per emettere i comandi di disegno. Non includono la presentazione GPU e non misurano gli FPS del telefono. Un campione di dumpsys meminfo ha restituito 64.186 KiB di PSS del processo principale emulato, escluso il processo renderer. L'emulatore x86_64 senza KVM ha mostrato forti ritardi all'avvio e durante le interazioni. L'emulazione era priva di uscita audio. Non è stato svolto un ascolto su altoparlanti, né un test prolungato di consumo e memoria. Nessuna misura sul Redmi o su iPhone fisico.

## Riproduzione

Usare Node 22+, Python 3 con Playwright, Chromium locale e WebKit di Playwright. Configurare CHROMIUM se l'eseguibile è diverso da /usr/bin/chromium. Le prove creano origini HTTP temporanee su loopback.

```bash
node tests/campaign.cjs
python3 tests/smoke.py chromium
python3 tests/smoke.py webkit
python3 tests/screens.py
python3 tests/check_apk.py
python3 tests/draw_cost.py ../synora-originale .
```

Per l'ultimo comando estrarre a parte il commit 0c69c40 in ../synora-originale. Per il controllo dell'APK eseguire prima la compilazione. Le immagini del gioco web sono acquisite con viewport 390×844 e DPR 2. Il test delle schermate imposta seme e livelli per ripetibilità e completa i livelli 48 e 100 tramite i comandi delle cellule. Le prove del tutorial inviano tocchi simulati reali a ogni controllo.
