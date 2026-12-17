function hintText(key) {
  const dict = {
    it: [
      "Aiuto",
      "Sposta la cellula luminosa nella posizione indicata.",
      "Ruota la cellula luminosa di 90° in senso orario.",
      "Premi Avvia: la rete è pronta.",
      "Nessun suggerimento disponibile per questa configurazione.",
    ],
    en: [
      "Hint",
      "Move the highlighted cell to the marked position.",
      "Rotate the highlighted cell 90° clockwise.",
      "Press Start: the network is ready.",
      "No hint available for this configuration.",
    ],
    es: [
      "Ayuda",
      "Mueve la célula iluminada a la posición indicada.",
      "Gira la célula iluminada 90° a la derecha.",
      "Pulsa Iniciar.",
      "No hay sugerencia disponible.",
    ],
    fr: [
      "Aide",
      "Déplace la cellule éclairée vers la position indiquée.",
      "Tourne la cellule éclairée de 90° vers la droite.",
      "Appuie sur Lancer.",
      "Aucun indice disponible.",
    ],
    de: [
      "Hilfe",
      "Verschiebe die leuchtende Zelle zur markierten Position.",
      "Drehe die leuchtende Zelle um 90° im Uhrzeigersinn.",
      "Drücke Start.",
      "Kein Hinweis verfügbar.",
    ],
    pt: [
      "Ajuda",
      "Move a célula iluminada para a posição indicada.",
      "Roda a célula iluminada 90° no sentido horário.",
      "Carrega em Iniciar.",
      "Sem sugestão disponível.",
    ],
  };
  return (dict[lang] || dict.en)[key];
}
function mobileHint() {
  return (
    {
      it: "La cellula turchese è mobile. Toccala per selezionarla, toccala ancora per ruotarla. Tocca una luce libera per spostarla.",
      en: "The turquoise cell is movable. Tap to select, tap again to rotate. Tap a free glowing spot to move.",
      es: "La célula turquesa es móvil. Toca para seleccionar, otra vez para girar y una luz libre para mover.",
      fr: "La cellule turquoise est mobile. Touche pour sélectionner, encore pour tourner, puis une lumière libre pour déplacer.",
      de: "Die türkise Zelle ist beweglich. Antippen zum Auswählen, erneut zum Drehen, freies Licht zum Verschieben antippen.",
      pt: "A célula turquesa é móvel. Toca para selecionar, novamente para rodar e numa luz livre para mover.",
    }[lang] || "Tap the turquoise cell to select it."
  );
}
const lessonNames = {
  it: [
    "Tutorial",
    "Completa il tutorial per giocare",
    "Prova finale: usa tutte le meccaniche.",
    "Tutorial completato!",
  ],
  en: [
    "Tutorial",
    "Complete the tutorial to play",
    "Final test: use every mechanic.",
    "Tutorial complete!",
  ],
  es: [
    "Tutorial",
    "Completa el tutorial para jugar",
    "Prueba final: usa todas las mecánicas.",
    "¡Tutorial completado!",
  ],
  fr: [
    "Tutoriel",
    "Termine le tutoriel pour jouer",
    "Épreuve finale : utilise toutes les mécaniques.",
    "Tutoriel terminé !",
  ],
  de: [
    "Tutorial",
    "Schließe das Tutorial ab",
    "Abschlussprüfung: Nutze alle Mechaniken.",
    "Tutorial abgeschlossen!",
  ],
  pt: [
    "Tutorial",
    "Conclui o tutorial para jogar",
    "Prova final: usa todas as mecânicas.",
    "Tutorial concluído!",
  ],
};
function lt(i) {
  return (lessonNames[lang] || lessonNames.en)[i];
}
const words = {
  it: [
    "Gioca",
    "Seleziona livello",
    "Impostazioni",
    "Volume",
    "Vibrazione",
    "Lingua",
    "Chiudi",
    "Menu",
    "Avvia",
    "Riprova",
    "Livello",
    "Livello attuale",
    "Nessun livello completato",
    "Una catena, infinite sfide.",
    "Attiva tutti i pezzi e raggiungi ogni nodo finale.",
    "Catena incompleta",
    "Catena completa!",
    "Legenda dei blocchi",
  ],
  en: [
    "Play",
    "Select level",
    "Settings",
    "Volume",
    "Vibration",
    "Language",
    "Close",
    "Menu",
    "Start",
    "Retry",
    "Level",
    "Current level",
    "No completed levels",
    "One chain, endless challenges.",
    "Activate every piece and reach every target node.",
    "Incomplete chain",
    "Chain complete!",
    "Block legend",
  ],
  es: [
    "Jugar",
    "Elegir nivel",
    "Ajustes",
    "Volumen",
    "Vibración",
    "Idioma",
    "Cerrar",
    "Menú",
    "Iniciar",
    "Reintentar",
    "Nivel",
    "Nivel actual",
    "Ningún nivel completado",
    "Una cadena, retos infinitos.",
    "Activa todas las piezas y alcanza cada nodo finale.",
    "Cadena incompleta",
    "¡Cadena completa!",
    "Leyenda",
  ],
  fr: [
    "Jouer",
    "Choisir un niveau",
    "Paramètres",
    "Volume",
    "Vibration",
    "Langue",
    "Fermer",
    "Menu",
    "Lancer",
    "Réessayer",
    "Niveau",
    "Niveau actuel",
    "Aucun niveau terminé",
    "Une chaîne, des défis infinis.",
    "Active toutes les pièces et atteins chaque nœud cible.",
    "Chaîne incomplète",
    "Chaîne complète !",
    "Légende",
  ],
  de: [
    "Spielen",
    "Level wählen",
    "Einstellungen",
    "Lautstärke",
    "Vibration",
    "Sprache",
    "Schließen",
    "Menü",
    "Start",
    "Erneut",
    "Level",
    "Aktuelles Level",
    "Keine abgeschlossenen Level",
    "Eine Kette, endlose Aufgaben.",
    "Aktiviere alle Teile und erreiche jeden Diamanten.",
    "Kette unvollständig",
    "Kette komplett!",
    "Legende",
  ],
  pt: [
    "Jogar",
    "Selecionar nível",
    "Configurações",
    "Volume",
    "Vibração",
    "Idioma",
    "Fechar",
    "Menu",
    "Iniciar",
    "Tentar novamente",
    "Nível",
    "Nível atual",
    "Nenhum nível concluído",
    "Uma cadeia, desafios infinitos.",
    "Ativa todas as peças e alcança cada nodo finale.",
    "Cadeia incompleta",
    "Cadeia completa!",
    "Legenda",
  ],
};
const lessons = {
  it: [
    "Tocca una cellula viola per ruotarla. Collega il verde al dorato, poi premi Avvia.",
    "La cellula a doppio nucleo attraversa un muro nella direzione della punta.",
    "Il bivio divide il flusso in due: raggiungi entrambi i percorsi.",
    "Le cellule collegate dello stesso colore ruotano insieme.",
    "Il portale di ingresso risucchia le particelle; quello di uscita le emette. Ruota l’uscita per orientare il piccolo indicatore luminoso.",
    "L’incrocio lascia passare due flussi rettilinei: attiva entrambi.",
  ],
  en: [
    "Tap a purple cell to rotate it. Connect green to gold, then press Start.",
    "The double-core cell pierces a wall in the direction of its tip.",
    "A fork splits the flow in two: reach both paths.",
    "Linked cells of the same color rotate together.",
    "The entrance draws particles inward; the exit releases them. Rotate the exit to aim its glowing indicator.",
    "A crossing carries two straight flows: activate both.",
  ],
  es: [
    "Toca una célula violeta para girarla. Une verde y dorado y pulsa Iniciar.",
    "La célula de doble núcleo atraviesa el muro hacia su punta.",
    "La bifurcación divide el flujo en dos caminos.",
    "Las células enlazadas del mismo color giran juntas.",
    "El portal de entrada absorbe partículas; el de salida las expulsa. Gira la salida para orientar su indicador luminoso.",
    "El cruce conduce dos flujos rectos: activa ambos.",
  ],
  fr: [
    "Touche une cellule violette pour la tourner. Relie le vert au doré puis lance.",
    "La cellule à deux noyaux traverse le mur vers sa pointe.",
    "La bifurcation divise le flux en deux chemins.",
    "Les cellules liées de même couleur tournent ensemble.",
    "Le portail d’entrée aspire les particules ; celui de sortie les émet. Tourne la sortie pour orienter son indicateur lumineux.",
    "Le croisement conduit deux flux droits : active les deux.",
  ],
  de: [
    "Tippe auf eine violette Zelle, um sie zu drehen. Verbinde Grün mit Gold und drücke Start.",
    "Die Zelle mit zwei Kernen durchdringt die Wand in Richtung ihrer Spitze.",
    "Die Gabel teilt den Fluss in zwei Wege.",
    "Verbundene Zellen gleicher Farbe drehen sich gemeinsam.",
    "Das Eingangsportal zieht Partikel an; das Ausgangsportal stößt sie aus. Drehe den Ausgang, um die Leuchtmarkierung auszurichten.",
    "Die Kreuzung führt zwei gerade Ströme: aktiviere beide.",
  ],
  pt: [
    "Toca numa célula roxa para a rodar. Liga o verde ao dourado e inicia.",
    "A célula de núcleo duplo atravessa a parede na direção da ponta.",
    "A bifurcação divide o fluxo em dois caminhos.",
    "As células ligadas da mesma cor rodam juntas.",
    "O portal de entrada atrai partículas; o de saída emite-as. Roda a saída para orientar o indicador luminoso.",
    "O cruzamento conduz dois fluxos retos: ativa ambos.",
  ],
};
function w(i) {
  return (words[lang] || words.en)[i];
}
const labels={
it:['Mosse','Record','Annulla','Riprendi','Pausa','Prosegui','Nuovo record','Tutte le reti collegate','Ingrandisci','Ricentra','Rete','Tocca la cellula viola per orientarla verso quella dorata.','Il flusso entra in IN. Ruota OUT verso il nodo dorato.','Parti dal verde e raggiungi tutti i nodi dorati passando per ogni cellula.'],
en:['Moves','Best','Undo','Resume','Paused','Continue','New best','All networks linked','Zoom in','Fit to screen','Network','Tap the purple cell to point it at the gold one.','Flow enters IN. Turn OUT toward the gold node.','Go from green to every gold node using all cells.'],
es:['Movimientos','Récord','Deshacer','Continuar','Pausa','Siguiente','Nuevo récord','Todas las redes conectadas','Ampliar','Centrar','Red','Toca la célula morada para orientarla hacia la dorada.','El flujo entra por IN. Gira OUT hacia el nodo dorado.','Conecta el verde a todos los nodos dorados usando cada célula.'],
fr:['Coups','Record','Annuler','Reprendre','Pause','Continuer','Nouveau record','Tous les réseaux reliés','Agrandir','Recentrer','Réseau','Touche la cellule violette pour la tourner vers la dorée.','Le flux entre par IN. Oriente OUT vers le nœud doré.','Relie le vert à tous les nœuds dorés en utilisant chaque cellule.'],
de:['Züge','Rekord','Zurück','Fortsetzen','Pause','Weiter','Neuer Rekord','Alle Netze verbunden','Vergrößern','Zentrieren','Netz','Tippe auf die violette Zelle, bis sie zur goldenen zeigt.','Der Strom fließt durch IN. Drehe OUT zum goldenen Ziel.','Verbinde Grün mit allen goldenen Zielen und nutze jede Zelle.'],
pt:['Movimentos','Recorde','Desfazer','Continuar','Pausa','Avançar','Novo recorde','Todas as redes ligadas','Ampliar','Centrar','Rede','Toca na célula roxa para a virar para a dourada.','O fluxo entra em IN. Roda OUT na direção do nó dourado.','Liga o verde a todos os nós dourados, usando cada célula.']
}
function ui(i){return labels[lang][i]}
function tutorial(){
 const k=training?lessonStep:mechanicLessons[level]
 if(!training&&level===20)return mobileHint()
 if(!training&&level===1)return ui(13)
 if(!k)return ''
 if(k===1)return ui(11)
 if(k===3)return ui(12)
 if(k===7)return lt(2)+' '+ui(13)
 return lessons[lang][[0,3,4,1,2,5][k-1]]
}
