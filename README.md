# SYNORA · Neural Flow 0.12.0

Un impulso verde, una rete di cellule e tutti i nodi dorati da raggiungere. Sette lezioni, 200 livelli e sei lingue. Partite e record restano sul dispositivo.

[Scarica l'APK Android](https://raw.githubusercontent.com/Diomandeee03/synora/revision/synora-0.12/downloads/SYNORA-0.12.0.apk) · [ZIP per il computer](https://raw.githubusercontent.com/Diomandeee03/synora/revision/synora-0.12/downloads/SYNORA-PC.zip) · [Apri il gioco su Safari](https://synora-neural-flow-012.scentedlark4.chatgpt.site) · [Schermate](docs/screens/) · [Prove eseguite](TESTING.md)

## Su Android

Scarica lo ZIP sul computer. Estrai SYNORA-0.12.0.apk, collega il telefono via USB, seleziona Trasferimento file e copia l'APK nella cartella Download. Aprilo dal gestore file del telefono. Se Android lo chiede, autorizza l'installazione da quel gestore per questa operazione. Puoi poi revocare il permesso. Non occorre aprire la chat sul telefono.

Android 8 o successivo, con Android System WebView aggiornato. L'app non chiede accesso a Internet. La firma è autonoma. Il nome del pacchetto è it.synora.neuralflow. La vecchia alpha com.synora.neuralflow e l'edizione web hanno archivi dati separati. Non disinstallarle per fare il confronto.

## Su iPhone

Apri il [link di gioco](https://synora-neural-flow-012.scentedlark4.chatgpt.site) con Safari recente. Il sito è privato e può richiedere l'accesso con l'account proprietario. Se stai usando il computer, inquadra il codice con Fotocamera.

![Apri SYNORA su iPhone](docs/iphone.png)

Da Safari scegli Condividi e Aggiungi alla schermata Home. Apri una prima volta dalla Home mentre sei connesso e lascia completare il caricamento. La cache serve anche in assenza di rete finché il sistema conserva i dati. È una web app, senza firma o pacchetto iOS nativo. Safari e l'app aggiunta alla Home possono avere archivi separati.

## Risorse

[Meccaniche](GAME_DESIGN.md) · [Direzione artistica](ART_DIRECTION.md) · [Cronologia](CHANGELOG.md) · [Sviluppo](DEVELOPMENT.md) · [Licenze](ASSET_LICENSES.md) · [Attività successive](ROADMAP.md)

Per confrontare la revisione con la base usa [la versione originale](https://github.com/Diomandeee03/synora/tree/0c69c409b0162360bd31e221f984d8de5bc8b4e2) o le [differenze fra i rami](https://github.com/Diomandeee03/synora/compare/main...revision/synora-0.12). Non serve unire i rami.

## Build e aggiornamenti

Per la versione web esegui `python3 web-build.py` e servi build/web tramite HTTPS o localhost. Per l'APK usa JDK 21, Node 22 o successivo, Android SDK Platform 35 e Build Tools 35.0.0, zip e Python 3.

```bash
npm ci
npm test
npm run build
python3 tests/check_apk.py
```

Imposta ANDROID_HOME alla radice dell'SDK. Lo script accetta BUILD_TOOLS e ANDROID_JAR per percorsi personalizzati. Senza variabili di firma produce una chiave locale di sviluppo in build/local.p12. Per aggiornare l'app distribuita occorrono lo stesso identificativo e la chiave privata originale con alias synora. Imposta SYNORA_KEYSTORE e SYNORA_PASSWORD in un ambiente sicuro. Aumenta versionCode e versionName nel manifest Android e aggiorna versione, cache e pacchetti web. Installa il nuovo APK sopra quello esistente. Non cancellare i dati dell'app. Il repository non contiene la chiave privata.
