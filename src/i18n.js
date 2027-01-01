/* HA Calendar Hub - UI translations. Calendar data and user-entered names remain untouched.
 * Order: German, English, French, Spanish, Italian, Dutch, Portuguese,
 * Polish, Czech, Swedish. Keep native-language strings in UTF-8. */
const HUB_LANGUAGE_CODES = Object.freeze(['de', 'en', 'fr', 'es', 'it', 'nl', 'pt', 'pl', 'cs', 'sv']);
const HUB_LANGUAGE_NAMES = Object.freeze({
  de: 'Deutsch', en: 'English', fr: 'Français', es: 'Español', it: 'Italiano',
  nl: 'Nederlands', pt: 'Português', pl: 'Polski', cs: 'Čeština', sv: 'Svenska',
});
// German source strings are stable identifiers, not a heuristic machine translator.
const HUB_TRANSLATIONS = Object.freeze({
  'Termine': ['Termine','Events','Événements','Eventos','Eventi','Afspraken','Eventos','Wydarzenia','Události','Händelser'],
  'Termin': ['Termin','Event','Événement','Evento','Evento','Afspraak','Evento','Wydarzenie','Událost','Händelse'],
  'Heute': ['Heute','Today',"Aujourd’hui",'Hoy','Oggi','Vandaag','Hoje','Dzisiaj','Dnes','Idag'],
  'Morgen': ['Morgen','Tomorrow','Demain','Mañana','Domani','Morgen','Amanhã','Jutro','Zítra','I morgon'],
  'Ganztägig': ['Ganztägig','All day','Toute la journée','Todo el día','Tutto il giorno','Hele dag','Dia inteiro','Cały dzień','Celý den','Heldag'],
  'Heute stehen Termine an': ['Heute stehen Termine an','Events scheduled today',"Événements prévus aujourd’hui",'Hay eventos para hoy','Eventi previsti oggi','Vandaag staan er afspraken gepland','Há eventos para hoje','Dziś są zaplanowane wydarzenia','Na dnešek jsou naplánované události','Det finns händelser idag'],
  'Heute stehen keine Termine an': ['Heute stehen keine Termine an','No events scheduled today',"Aucun événement prévu aujourd’hui",'No hay eventos para hoy','Nessun evento previsto oggi','Vandaag geen afspraken','Não há eventos para hoje','Brak wydarzeń na dziś','Na dnešek nejsou žádné události','Inga händelser idag'],
  'Termine am ausgewählten Tag': ['Termine am ausgewählten Tag','Events on selected day','Événements du jour sélectionné','Eventos del día seleccionado','Eventi del giorno selezionato','Afspraken op geselecteerde dag','Eventos do dia selecionado','Wydarzenia wybranego dnia','Události vybraného dne','Händelser för vald dag'],
  'Anstehende Termine': ['Anstehende Termine','Upcoming events','Événements à venir','Próximos eventos','Prossimi eventi','Komende afspraken','Próximos eventos','Nadchodzące wydarzenia','Nadcházející události','Kommande händelser'],
  'Alle anzeigen': ['Alle anzeigen','Show all','Tout afficher','Mostrar todos','Mostra tutti','Alles tonen','Mostrar tudo','Pokaż wszystkie','Zobrazit vše','Visa alla'],
  'An diesem Tag stehen keine Termine an.': ['An diesem Tag stehen keine Termine an.','No events on this day.',"Aucun événement ce jour-là.",'No hay eventos este día.','Nessun evento per questo giorno.','Geen afspraken op deze dag.','Não há eventos neste dia.','Brak wydarzeń tego dnia.','V tento den nejsou žádné události.','Inga händelser den här dagen.'],
  'Keine anstehenden Termine im gewählten Zeitraum.': ['Keine anstehenden Termine im gewählten Zeitraum.','No upcoming events in the selected range.','Aucun événement à venir sur la période choisie.','No hay próximos eventos en el período seleccionado.','Nessun evento nel periodo selezionato.','Geen komende afspraken in de gekozen periode.','Sem eventos no período selecionado.','Brak nadchodzących wydarzeń w wybranym okresie.','Ve zvoleném období nejsou žádné nadcházející události.','Inga kommande händelser under den valda perioden.'],
  'Müllabfuhr': ['Müllabfuhr','Waste collection','Collecte des déchets','Recogida de residuos','Raccolta rifiuti','Afvalinzameling','Recolha de resíduos','Odbiór odpadów','Svoz odpadu','Sophämtning'],
  'Keine Abholung im Suchzeitraum gefunden.': ['Keine Abholung im Suchzeitraum gefunden.','No pickup found within the search range.','Aucune collecte prévue sur la période.','No hay recogidas en el período indicado.','Nessuna raccolta nel periodo selezionato.','Geen ophaling gevonden in de gekozen periode.','Nenhuma recolha no período selecionado.','Brak odbiorów w wybranym okresie.','Ve zvoleném období nebyl nalezen žádný svoz.','Ingen hämtning under den valda perioden.'],
  'Kalenderübersicht': ['Kalenderübersicht','Calendar timeline','Vue du calendrier','Vista del calendario','Panoramica calendario','Kalenderoverzicht','Vista do calendário','Przegląd kalendarza','Přehled kalendáře','Kalenderöversikt'],
  'Frühere Tage anzeigen': ['Frühere Tage anzeigen','Show earlier days','Afficher les jours précédents','Mostrar días anteriores','Mostra i giorni precedenti','Eerdere dagen tonen','Mostrar dias anteriores','Pokaż wcześniejsze dni','Zobrazit předchozí dny','Visa tidigare dagar'],
  'Weitere Tage anzeigen': ['Weitere Tage anzeigen','Show later days','Afficher les jours suivants','Mostrar días siguientes','Mostra i giorni successivi','Latere dagen tonen','Mostrar dias seguintes','Pokaż kolejne dni','Zobrazit další dny','Visa senare dagar'],
  'Kalendertage horizontal wischen oder mit der Maus ziehen': ['Kalendertage horizontal wischen oder mit der Maus ziehen','Swipe calendar days or drag with the mouse','Balayer les jours ou faire glisser avec la souris','Desliza los días o arrastra con el ratón','Scorri i giorni o trascina con il mouse','Veeg door dagen of sleep met de muis','Deslize os dias ou arraste com o rato','Przesuń dni palcem lub myszą','Dny posouvejte přejetím nebo myší','Svep dagar eller dra med musen'],
  'Bitte im grafischen Editor einen Kalender hinzufügen.': ['Bitte im grafischen Editor einen Kalender hinzufügen.','Please add a calendar in the visual editor.','Ajoutez un calendrier dans l’éditeur visuel.','Añade un calendario en el editor visual.','Aggiungi un calendario nell’editor visivo.','Voeg een kalender toe in de visuele editor.','Adicione um calendário no editor visual.','Dodaj kalendarz w edytorze wizualnym.','Přidejte kalendář ve vizuálním editoru.','Lägg till en kalender i den visuella redigeraren.'],
  'Lade Kalenderereignisse …': ['Lade Kalenderereignisse …','Loading calendar events …','Chargement des événements …','Cargando eventos …','Caricamento eventi …','Kalenderafspraken laden …','A carregar eventos …','Wczytywanie wydarzeń …','Načítání událostí …','Läser in kalenderhändelser …'],
  'Kalender konnten nicht geladen werden': ['Kalender konnten nicht geladen werden','calendars could not be loaded','calendriers n’ont pas pu être chargés','calendarios no se pudieron cargar','calendari non sono stati caricati','kalenders konden niet worden geladen','calendários não puderam ser carregados','kalendarzy nie udało się wczytać','kalendáře se nepodařilo načíst','kalendrar kunde inte läsas in'],
  'Biomüll': ['Biomüll','Organic waste','Biodéchets','Residuos orgánicos','Rifiuti organici','Gft-afval','Resíduos orgânicos','Bioodpady','Bioodpad','Matavfall'],
  'Restmüll': ['Restmüll','General waste','Ordures ménagères','Residuos generales','Indifferenziato','Restafval','Lixo indiferenciado','Odpady zmieszane','Směsný odpad','Restavfall'],
  'Papier': ['Papier','Paper','Papier','Papel','Carta','Papier','Papel','Papier','Papír','Papper'],
  'Gelbe Tonne': ['Gelbe Tonne','Recycling bin','Bac de tri','Contenedor de reciclaje','Bidone della plastica','PMD-container','Contentor de reciclagem','Pojemnik na tworzywa','Žlutá popelnice','Återvinningskärl'],
  'Gelber Sack': ['Gelber Sack','Recycling bag','Sac de tri','Bolsa de reciclaje','Sacco per la plastica','PMD-zak','Saco de reciclagem','Worek na tworzywa','Žlutý pytel','Återvinningssäck'],
  'Glas': ['Glas','Glass','Verre','Vidrio','Vetro','Glas','Vidro','Szkło','Sklo','Glas'],
  // Editor labels and help text (all editable user-provided data stays untranslated).
  'Kalender': ['Kalender','Calendars','Calendriers','Calendarios','Calendari','Kalenders','Calendários','Kalendarze','Kalendáře','Kalendrar'],
  'Müll': ['Müll','Waste','Déchets','Residuos','Rifiuti','Afval','Resíduos','Odpady','Odpad','Avfall'],
  'Inhalte': ['Inhalte','Content','Contenu','Contenido','Contenuti','Inhoud','Conteúdo','Treść','Obsah','Innehåll'],
  'Design': ['Design','Design','Apparence','Diseño','Aspetto','Ontwerp','Aspeto','Wygląd','Vzhled','Utseende'],
  'Erweiterte Einstellungen anzeigen': ['Erweiterte Einstellungen anzeigen','Show advanced settings','Afficher les options avancées','Mostrar ajustes avanzados','Mostra impostazioni avanzate','Geavanceerde instellingen tonen','Mostrar definições avançadas','Pokaż ustawienia zaawansowane','Zobrazit pokročilá nastavení','Visa avancerade inställningar'],
  'Erweiterte Einstellungen ausblenden': ['Erweiterte Einstellungen ausblenden','Hide advanced settings','Masquer les options avancées','Ocultar ajustes avanzados','Nascondi impostazioni avanzate','Geavanceerde instellingen verbergen','Ocultar definições avançadas','Ukryj ustawienia zaawansowane','Skrýt pokročilá nastavení','Dölj avancerade inställningar'],
  'Kalender verwalten': ['Kalender verwalten','Manage calendars','Gérer les calendriers','Gestionar calendarios','Gestisci calendari','Kalenders beheren','Gerir calendários','Zarządzaj kalendarzami','Spravovat kalendáře','Hantera kalendrar'],
  'Kalender hinzufügen': ['Kalender hinzufügen','Add calendar','Ajouter un calendrier','Añadir calendario','Aggiungi calendario','Kalender toevoegen','Adicionar calendário','Dodaj kalendarz','Přidat kalendář','Lägg till kalender'],
  'Noch kein Kalender hinzugefügt.': ['Noch kein Kalender hinzugefügt.','No calendars added yet.','Aucun calendrier ajouté.','Aún no se han añadido calendarios.','Nessun calendario aggiunto.','Nog geen kalenders toegevoegd.','Ainda não foram adicionados calendários.','Nie dodano jeszcze kalendarzy.','Zatím nebyl přidán žádný kalendář.','Inga kalendrar har lagts till.'],
  'Anzeigename': ['Anzeigename','Display name','Nom affiché','Nombre visible','Nome visualizzato','Weergavenaam','Nome a apresentar','Nazwa wyświetlana','Zobrazovaný název','Visningsnamn'],
  'Icon (optional)': ['Icon (optional)','Icon (optional)','Icône (facultative)','Icono (opcional)','Icona (facoltativa)','Pictogram (optioneel)','Ícone (opcional)','Ikona (opcjonalnie)','Ikona (volitelné)','Ikon (valfritt)'],
  'Aktiv': ['Aktiv','Enabled','Activé','Activo','Attivo','Actief','Ativo','Aktywne','Aktivní','Aktiv'],
  'Terminliste': ['Terminliste','Agenda','Agenda','Agenda','Elenco eventi','Afsprakenlijst','Agenda','Lista wydarzeń','Seznam událostí','Händelselista'],
  'Tagesleiste': ['Tagesleiste','Day timeline','Barre des jours','Barra de días','Barra dei giorni','Dagbalk','Barra de dias','Pasek dni','Lišta dní','Dagöversikt'],
  'Müll erkennen': ['Müll erkennen','Detect waste events','Détecter les collectes','Detectar recogidas','Rileva raccolte','Afval herkennen','Detetar recolhas','Rozpoznawaj odbiór odpadów','Rozpoznat svoz','Identifiera sophämtning'],
  'Akzentfarbe': ['Akzentfarbe','Accent color','Couleur d’accent','Color de acento','Colore accento','Accentkleur','Cor de destaque','Kolor akcentu','Barva zvýraznění','Accentfärg'],
  'Müllabfuhr verwalten': ['Müllabfuhr verwalten','Manage waste collection','Gérer la collecte des déchets','Gestionar recogida de residuos','Gestisci raccolta rifiuti','Afvalinzameling beheren','Gerir recolha de resíduos','Zarządzaj odbiorem odpadów','Správa svozu odpadu','Hantera sophämtning'],
  'Abfallart': ['Abfallart','Waste type','Type de déchet','Tipo de residuo','Tipo di rifiuto','Afvalsoort','Tipo de resíduo','Rodzaj odpadów','Druh odpadu','Avfallstyp'],
  'Bezeichnung': ['Bezeichnung','Label','Libellé','Etiqueta','Etichetta','Naam','Designação','Etykieta','Označení','Benämning'],
  'Suchbegriffe (Komma-getrennt)': ['Suchbegriffe (Komma-getrennt)','Keywords (comma-separated)','Mots-clés (séparés par des virgules)','Palabras clave (separadas por comas)','Parole chiave (separate da virgole)','Zoekwoorden (komma-gescheiden)','Palavras-chave (separadas por vírgulas)','Słowa kluczowe (oddzielone przecinkami)','Klíčová slova (oddělená čárkami)','Sökord (kommaseparerade)'],
  'Bildquelle': ['Bildquelle','Image source','Source de l’image','Origen de imagen','Origine immagine','Afbeeldingsbron','Origem da imagem','Źródło obrazu','Zdroj obrázku','Bildkälla'],
  'Mitgeliefertes Bild': ['Mitgeliefertes Bild','Bundled image','Image fournie','Imagen incluida','Immagine inclusa','Meegeleverde afbeelding','Imagem incluída','Wbudowany obraz','Dodávaný obrázek','Medföljande bild'],
  'Eigenes Bild': ['Eigenes Bild','Custom image','Image personnalisée','Imagen propia','Immagine personalizzata','Eigen afbeelding','Imagem personalizada','Własny obraz','Vlastní obrázek','Egen bild'],
  'Nur Icon': ['Nur Icon','Icon only','Icône uniquement','Solo icono','Solo icona','Alleen pictogram','Só ícone','Tylko ikona','Pouze ikona','Endast ikon'],
  'Standardgrafik': ['Standardgrafik','Bundled illustration','Illustration fournie','Ilustración incluida','Illustrazione inclusa','Standaardafbeelding','Ilustração incluída','Wbudowana grafika','Dodávaná grafika','Standardbild'],
  'Bildpfad in Home Assistant': ['Bildpfad in Home Assistant','Image path in Home Assistant','Chemin de l’image dans Home Assistant','Ruta de imagen en Home Assistant','Percorso immagine in Home Assistant','Afbeeldingspad in Home Assistant','Caminho da imagem no Home Assistant','Ścieżka obrazu w Home Assistant','Cesta k obrázku v Home Assistant','Bildsökväg i Home Assistant'],
  'Eigenes Bild aus Datei übernehmen': ['Eigenes Bild aus Datei übernehmen','Upload image from file','Importer une image depuis un fichier','Importar imagen desde archivo','Carica immagine da file','Afbeelding uit bestand uploaden','Carregar imagem de ficheiro','Prześlij obraz z pliku','Nahrát obrázek ze souboru','Ladda upp bild från fil'],
  'Fallback-Icon': ['Fallback-Icon','Fallback icon','Icône de secours','Icono alternativo','Icona di riserva','Reservepictogram','Ícone alternativo','Ikona zastępcza','Náhradní ikona','Reservikon'],
  'Sichtbare Bereiche': ['Sichtbare Bereiche','Visible sections','Sections visibles','Secciones visibles','Sezioni visibili','Zichtbare onderdelen','Secções visíveis','Widoczne sekcje','Viditelné sekce','Synliga sektioner'],
  'Mülltermine in Terminliste anzeigen': ['Mülltermine in Terminliste anzeigen', 'Show waste pickups in the event list', 'Afficher les collectes dans la liste des événements', 'Mostrar recogidas de residuos en la lista de eventos', 'Mostra i ritiri dei rifiuti nell’elenco eventi', 'Afvalophalingen in de afsprakenlijst tonen', 'Mostrar recolhas de resíduos na lista de eventos', 'Pokaż odbiory odpadów na liście wydarzeń', 'Zobrazit svozy odpadu v seznamu událostí', 'Visa sophämtningar i händelselistan'],
  'Heutiger Terminstatus': ['Heutiger Terminstatus',"Today's event status",'Statut des événements du jour','Estado de eventos de hoy','Stato eventi di oggi','Status afspraken vandaag','Estado dos eventos de hoje','Status wydarzeń na dziś','Stav dnešních událostí','Dagens händelsestatus'],
  'Anzahl und Zeitraum': ['Anzahl und Zeitraum','Counts and time ranges','Quantités et périodes','Cantidad y períodos','Quantità e intervalli','Aantal en periode','Quantidades e períodos','Liczby i zakresy','Počty a období','Antal och tidsperioder'],
  'Termine im Voraus (Tage)': ['Termine im Voraus (Tage)','Upcoming range (days)','Période à venir (jours)','Período futuro (días)','Periodo futuro (giorni)','Vooruitkijken (dagen)','Período futuro (dias)','Okres do przodu (dni)','Výhled (dny)','Kommande period (dagar)'],
  'Anzahl Termine': ['Anzahl Termine','Maximum events','Nombre maximal d’événements','Máximo de eventos','Numero massimo eventi','Maximaal aantal afspraken','Máximo de eventos','Maksymalna liczba wydarzeń','Maximum událostí','Max antal händelser'],
  'Tage insgesamt in der Tagesleiste': ['Tage insgesamt in der Tagesleiste','Total days in timeline','Jours au total dans la barre','Días totales en la barra','Giorni totali nella barra','Totaal aantal dagen','Total de dias na barra','Łączna liczba dni na pasku','Celkový počet dní na liště','Totalt antal dagar'],
  'Müllabfuhr suchen (Tage)': ['Müllabfuhr suchen (Tage)','Waste search range (days)','Recherche des collectes (jours)','Buscar recogidas (días)','Ricerca raccolte (giorni)','Zoekperiode afval (dagen)','Pesquisar recolhas (dias)','Zakres odbiorów (dni)','Hledat svoz (dny)','Sökperiod sophämtning (dagar)'],
  'Maximale Abholungen': ['Maximale Abholungen','Maximum pickups','Nombre maximal de collectes','Máximo de recogidas','Numero massimo raccolte','Maximaal aantal ophalingen','Máximo de recolhas','Maksymalna liczba odbiorów','Maximum svozů','Max antal hämtningar'],
  'Überschriften': ['Überschriften','Headings','Titres','Encabezados','Intestazioni','Kopteksten','Títulos','Nagłówki','Nadpisy','Rubriker'],
  'Namen ändern oder ausblenden': ['Namen ändern oder ausblenden','Rename or hide headings','Renommer ou masquer les titres','Cambiar u ocultar títulos','Rinomina o nascondi titoli','Koppen wijzigen of verbergen','Renomear ou ocultar títulos','Zmień lub ukryj nagłówki','Přejmenovat nebo skrýt nadpisy','Byt namn på eller dölj rubriker'],
  'Haupttitel': ['Haupttitel','Main title','Titre principal','Título principal','Titolo principale','Hoofdtitel','Título principal','Tytuł główny','Hlavní nadpis','Huvudrubrik'],
  'Text (leer = Standard)': ['Text (leer = Standard)','Text (blank = default)','Texte (vide = valeur par défaut)','Texto (vacío = predeterminado)','Testo (vuoto = predefinito)','Tekst (leeg = standaard)','Texto (vazio = predefinido)','Tekst (puste = domyślny)','Text (prázdné = výchozí)','Text (tomt = standard)'],
  'Müllkacheln': ['Müllkacheln','Waste tiles','Cases de déchets','Tarjetas de residuos','Riquadri rifiuti','Afvaltegels','Blocos de resíduos','Kafelki odpadów','Dlaždice odpadu','Avfallsrutor'],
  'Bild': ['Bild','Image','Image','Imagen','Immagine','Afbeelding','Imagem','Obraz','Obrázek','Bild'],
  'Name': ['Name','Name','Nom','Nombre','Nome','Naam','Nome','Nazwa','Název','Namn'],
  'Countdown': ['Countdown','Countdown','Compte à rebours','Cuenta atrás','Conto alla rovescia','Aftellen','Contagem decrescente','Odliczanie','Odpočet','Nedräkning'],
  'Datum': ['Datum','Date','Date','Fecha','Data','Datum','Data','Data','Datum','Datum'],
  'Bildgröße': ['Bildgröße','Image size','Taille de l’image','Tamaño de imagen','Dimensione immagine','Afbeeldingsgrootte','Tamanho da imagem','Rozmiar obrazu','Velikost obrázku','Bildstorlek'],
  'Nur nächste Abholung je Müllart': ['Nur nächste Abholung je Müllart','Only next pickup per waste type','Prochaine collecte uniquement par type','Solo próxima recogida por tipo','Solo prossima raccolta per tipo','Alleen volgende ophaling per soort','Apenas próxima recolha por tipo','Tylko najbliższy odbiór dla rodzaju','Jen nejbližší svoz každého druhu','Bara nästa hämtning per avfallstyp'],
  'Heutige Abholung ausblenden ab': ['Heutige Abholung ausblenden ab',"Hide today's pickup after",'Masquer la collecte du jour après','Ocultar recogida de hoy a partir de','Nascondi raccolta di oggi dopo','Ophaling van vandaag verbergen na','Ocultar recolha de hoje após','Ukryj dzisiejszy odbiór po','Skrýt dnešní svoz po','Dölj dagens hämtning efter'],
  'Farben und Hintergrund': ['Farben und Hintergrund','Colors and background','Couleurs et arrière-plan','Colores y fondo','Colori e sfondo','Kleuren en achtergrond','Cores e fundo','Kolory i tło','Barvy a pozadí','Färger och bakgrund'],
  'Farbschema': ['Farbschema','Color scheme','Thème de couleurs','Esquema de colores','Schema colori','Kleurenschema','Esquema de cores','Schemat kolorów','Barevné schéma','Färgschema'],
  'Automatisch (Home Assistant)': ['Automatisch (Home Assistant)','Automatic (Home Assistant)','Automatique (Home Assistant)','Automático (Home Assistant)','Automatico (Home Assistant)','Automatisch (Home Assistant)','Automático (Home Assistant)','Automatycznie (Home Assistant)','Automaticky (Home Assistant)','Automatiskt (Home Assistant)'],
  'Hell': ['Hell','Light','Clair','Claro','Chiaro','Licht','Claro','Jasny','Světlý','Ljust'],
  'Dunkel': ['Dunkel','Dark','Sombre','Oscuro','Scuro','Donker','Escuro','Ciemny','Tmavý','Mörkt'],
  'Hintergrundfarbe': ['Hintergrundfarbe','Background color','Couleur d’arrière-plan','Color de fondo','Colore di sfondo','Achtergrondkleur','Cor de fundo','Kolor tła','Barva pozadí','Bakgrundsfärg'],
  'Deckkraft': ['Deckkraft','Opacity','Opacité','Opacidad','Opacità','Dekking','Opacidade','Krycie','Krytí','Opacitet'],
  'Innenflächen': ['Innenflächen','Inner surfaces','Surfaces intérieures','Superficies interiores','Superfici interne','Binnenvlakken','Superfícies internas','Powierzchnie wewnętrzne','Vnitřní plochy','Inre ytor'],
  'Transparent': ['Transparent','Transparent','Transparent','Transparente','Trasparente','Transparant','Transparente','Przezroczysty','Průhledné','Transparent'],
  'Dezent': ['Dezent','Subtle','Discret','Sutil','Discreto','Subtiel','Discreto','Subtelny','Jemné','Diskret'],
  'Theme-Fläche': ['Theme-Fläche','Theme surface','Surface du thème','Superficie del tema','Superficie del tema','Themavlak','Superfície do tema','Powierzchnia motywu','Plocha motivu','Temayta'],
  'Außenschatten': ['Außenschatten','Outer shadow','Ombre extérieure','Sombra exterior','Ombra esterna','Buitenschaduw','Sombra externa','Cień zewnętrzny','Vnější stín','Yttre skugga'],
  'Eckenradius der Karte (px)': ['Eckenradius der Karte (px)','Card corner radius (px)','Rayon des coins (px)','Radio de esquinas (px)','Raggio angoli (px)','Afronding kaart (px)','Raio dos cantos (px)','Promień rogów (px)','Zaoblení rohů (px)','Hörnradie (px)'],
  'Eigene Farben': ['Eigene Farben','Custom colors','Couleurs personnalisées','Colores personalizados','Colori personalizzati','Eigen kleuren','Cores personalizadas','Własne kolory','Vlastní barvy','Egna färger'],
  'Eigene Farben verwenden': ['Eigene Farben verwenden','Use custom colors','Utiliser des couleurs personnalisées','Usar colores personalizados','Usa colori personalizzati','Eigen kleuren gebruiken','Usar cores personalizadas','Użyj własnych kolorów','Použít vlastní barvy','Använd egna färger'],
  'Haupttext': ['Haupttext','Primary text','Texte principal','Texto principal','Testo principale','Hoofdtekst','Texto principal','Tekst główny','Hlavní text','Huvudtext'],
  'Zusatztext': ['Zusatztext','Secondary text','Texte secondaire','Texto secundario','Testo secondario','Subtekst','Texto secundário','Tekst dodatkowy','Vedlejší text','Sekundärtext'],
  'Akzent': ['Akzent','Accent','Accent','Acento','Accento','Accent','Destaque','Akcent','Zvýraznění','Accent'],
  'Linien': ['Linien','Lines','Lignes','Líneas','Linee','Lijnen','Linhas','Linie','Čáry','Linjer'],
  'Außenrahmen': ['Außenrahmen','Outer border','Bordure extérieure','Borde exterior','Bordo esterno','Buitenrand','Contorno exterior','Ramka zewnętrzna','Vnější rámeček','Yttre ram'],
  'Rahmenfarbe': ['Rahmenfarbe','Border color','Couleur de bordure','Color de borde','Colore bordo','Randkleur','Cor do contorno','Kolor ramki','Barva rámečku','Ramfärg'],
  'Rahmenbreite (px)': ['Rahmenbreite (px)','Border width (px)','Épaisseur de bordure (px)','Grosor del borde (px)','Spessore bordo (px)','Randbreedte (px)','Espessura do contorno (px)','Grubość ramki (px)','Šířka rámečku (px)','Rambredd (px)'],
  'Bereiche einzeln gestalten': ['Bereiche einzeln gestalten','Style sections individually','Personnaliser chaque section','Personalizar secciones','Personalizza sezioni','Onderdelen apart vormgeven','Personalizar secções','Dostosuj sekcje','Upravit jednotlivé sekce','Anpassa sektioner'],
  'Eigene Fläche verwenden': ['Eigene Fläche verwenden','Use custom surface','Utiliser une surface personnalisée','Usar superficie propia','Usa superficie personalizzata','Eigen achtergrond gebruiken','Usar superfície personalizada','Użyj własnego tła','Použít vlastní plochu','Använd egen yta'],
  'Farbe': ['Farbe','Color','Couleur','Color','Colore','Kleur','Cor','Kolor','Barva','Färg'],
  'Design zurücksetzen': ['Design zurücksetzen','Reset design','Réinitialiser l’apparence','Restablecer diseño','Ripristina aspetto','Ontwerp herstellen','Repor aspeto','Resetuj wygląd','Obnovit vzhled','Återställ utseende'],
  'Sprache': ['Sprache','Language','Langue','Idioma','Lingua','Taal','Idioma','Język','Jazyk','Språk'],
  'Automatisch (HA-Sprache)': ['Automatisch (HA-Sprache)','Automatic (HA language)','Automatique (langue HA)','Automático (idioma HA)','Automatico (lingua HA)','Automatisch (HA-taal)','Automático (idioma HA)','Automatycznie (język HA)','Automaticky (jazyk HA)','Automatiskt (HA-språk)'],
  'Heute · Termine · Müll · Tagesleiste': ['Heute · Termine · Müll · Tagesleiste','Today · Events · Waste · Timeline','Aujourd’hui · Événements · Déchets · Jours','Hoy · Eventos · Residuos · Días','Oggi · Eventi · Rifiuti · Giorni','Vandaag · Afspraken · Afval · Dagen','Hoje · Eventos · Resíduos · Dias','Dziś · Wydarzenia · Odpady · Dni','Dnes · Události · Odpad · Dny','Idag · Händelser · Avfall · Dagar'],
  'Termine, Tagesleiste und Müllabfuhr': ['Termine, Tagesleiste und Müllabfuhr','Events, timeline and waste','Événements, jours et déchets','Eventos, días y residuos','Eventi, giorni e rifiuti','Afspraken, dagen en afval','Eventos, dias e resíduos','Wydarzenia, dni i odpady','Události, dny a odpad','Händelser, dagar och avfall'],
  'Bild · Name · Countdown · Datum': ['Bild · Name · Countdown · Datum','Image · Name · Countdown · Date','Image · Nom · Décompte · Date','Imagen · Nombre · Cuenta atrás · Fecha','Immagine · Nome · Conto alla rovescia · Data','Afbeelding · Naam · Aftellen · Datum','Imagem · Nome · Contagem · Data','Obraz · Nazwa · Odliczanie · Data','Obrázek · Název · Odpočet · Datum','Bild · Namn · Nedräkning · Datum'],
  'Home Assistant · Hell · Dunkel': ['Home Assistant · Hell · Dunkel','Home Assistant · Light · Dark','Home Assistant · Clair · Sombre','Home Assistant · Claro · Oscuro','Home Assistant · Chiaro · Scuro','Home Assistant · Licht · Donker','Home Assistant · Claro · Escuro','Home Assistant · Jasny · Ciemny','Home Assistant · Světlý · Tmavý','Home Assistant · Ljust · Mörkt'],
  'Optionale Text- und Akzentfarben': ['Optionale Text- und Akzentfarben','Optional text and accent colors','Couleurs de texte et d’accent facultatives','Colores opcionales de texto y acento','Colori testo e accento facoltativi','Optionele tekst- en accentkleuren','Cores opcionais de texto e destaque','Opcjonalne kolory tekstu i akcentów','Volitelné barvy textu a zvýraznění','Valfria text- och accentfärger'],
  'Farbe · Stärke · Transparenz': ['Farbe · Stärke · Transparenz','Color · Width · Opacity','Couleur · Épaisseur · Opacité','Color · Grosor · Opacidad','Colore · Spessore · Opacità','Kleur · Breedte · Dekking','Cor · Espessura · Opacidade','Kolor · Grubość · Krycie','Barva · Šířka · Krytí','Färg · Bredd · Opacitet'],
  'Termine · Müll · Tagesleiste': ['Termine · Müll · Tagesleiste','Events · Waste · Timeline','Événements · Déchets · Jours','Eventos · Residuos · Días','Eventi · Rifiuti · Giorni','Afspraken · Afval · Dagen','Eventos · Resíduos · Dias','Wydarzenia · Odpady · Dni','Události · Odpad · Dny','Händelser · Avfall · Dagar'],
  'Deaktiviert': ['Deaktiviert','Disabled','Désactivé','Desactivado','Disattivato','Uitgeschakeld','Desativado','Wyłączone','Vypnuto','Inaktiverad'],
  'Erkennung:': ['Erkennung:','Detection:','Détection :','Detección:','Rilevamento:','Herkenning:','Deteção:','Wykrywanie:','Rozpoznávání:','Identifiering:'],
  'keine Suchbegriffe': ['keine Suchbegriffe','no keywords','aucun mot-clé','sin palabras clave','nessuna parola chiave','geen zoekwoorden','sem palavras-chave','brak słów kluczowych','žádná klíčová slova','inga sökord'],
  'Entfernen': ['Entfernen','Remove','Supprimer','Eliminar','Rimuovi','Verwijderen','Remover','Usuń','Odebrat','Ta bort'],
  'Hinzufügen': ['Hinzufügen','Add','Ajouter','Añadir','Aggiungi','Toevoegen','Adicionar','Dodaj','Přidat','Lägg till'],
  'Neue Abfallart': ['Neue Abfallart','New waste type','Nouveau type de déchet','Nuevo tipo de residuo','Nuovo tipo di rifiuto','Nieuwe afvalsoort','Novo tipo de resíduo','Nowy rodzaj odpadów','Nový druh odpadu','Ny avfallstyp'],
  'Bitte PNG, JPG oder WebP wählen.': ['Bitte PNG, JPG oder WebP wählen.','Choose PNG, JPG or WebP.','Choisissez PNG, JPG ou WebP.','Elige PNG, JPG o WebP.','Scegli PNG, JPG o WebP.','Kies PNG, JPG of WebP.','Escolha PNG, JPG ou WebP.','Wybierz PNG, JPG lub WebP.','Vyberte PNG, JPG nebo WebP.','Välj PNG, JPG eller WebP.'],
  'Bild ist größer als 8 MB.': ['Bild ist größer als 8 MB.','Image exceeds 8 MB.','L’image dépasse 8 Mo.','La imagen supera los 8 MB.','L’immagine supera 8 MB.','Afbeelding is groter dan 8 MB.','A imagem excede 8 MB.','Obraz przekracza 8 MB.','Obrázek je větší než 8 MB.','Bilden är större än 8 MB.'],
  'Bilddatei konnte nicht geladen werden': ['Bilddatei konnte nicht geladen werden','Image file could not be loaded','Impossible de charger l’image','No se pudo cargar la imagen','Impossibile caricare l’immagine','Afbeelding kon niet worden geladen','Não foi possível carregar a imagem','Nie udało się wczytać obrazu','Obrázek se nepodařilo načíst','Bilden kunde inte läsas in'],
  'Bild konnte nicht übernommen werden:': ['Bild konnte nicht übernommen werden:','Image could not be imported:','Impossible d’importer l’image :','No se pudo importar la imagen:','Impossibile importare l’immagine:','Afbeelding kon niet worden geïmporteerd:','Não foi possível importar a imagem:','Nie udało się zaimportować obrazu:','Obrázek se nepodařilo importovat:','Bilden kunde inte importeras:'],
  'Benutzerbild gespeichert': ['Benutzerbild gespeichert','Custom image saved','Image personnalisée enregistrée','Imagen propia guardada','Immagine personalizzata salvata','Eigen afbeelding opgeslagen','Imagem personalizada guardada','Własny obraz zapisany','Vlastní obrázek uložen','Egen bild sparad'],
  'komprimiertes WebP in dieser Kartenkonfiguration': ['komprimiertes WebP in dieser Kartenkonfiguration','compressed WebP in this card configuration','WebP compressé dans cette configuration','WebP comprimido en la configuración','WebP compresso in questa configurazione','gecomprimeerde WebP in deze kaartconfiguratie','WebP comprimido nesta configuração','skompresowany WebP w konfiguracji karty','komprimovaný WebP v nastavení karty','komprimerad WebP i kortinställningarna'],
  'Größe der Mülltonnenbilder in Prozent': ['Größe der Mülltonnenbilder in Prozent','Waste-bin image size in percent','Taille des bacs à déchets en pourcentage','Tamaño de contenedores en porcentaje','Dimensione bidoni in percentuale','Afvalbakformaat in procenten','Tamanho de contentores em percentagem','Rozmiar obrazów pojemników w procentach','Velikost obrázků popelnic v procentech','Storlek på avfallsbilder i procent'],
  'Wie viele Tage gleichzeitig sichtbar sind, berechnet die Karte automatisch. Weitere Tage lassen sich wischen oder mit den Pfeilen erreichen.': ['Wie viele Tage gleichzeitig sichtbar sind, berechnet die Karte automatisch. Weitere Tage lassen sich wischen oder mit den Pfeilen erreichen.','The card automatically fits the available day tiles. Swipe or use the arrows to view more days.','La carte adapte automatiquement le nombre de jours visibles. Balayez ou utilisez les flèches pour voir la suite.','La tarjeta ajusta automáticamente los días visibles. Desliza o usa las flechas para ver más días.','La scheda adatta automaticamente i giorni visibili. Scorri o usa le frecce per vedere gli altri giorni.','De kaart past het aantal zichtbare dagen automatisch aan. Veeg of gebruik de pijlen voor meer dagen.','O cartão ajusta automaticamente os dias visíveis. Deslize ou use as setas para ver mais dias.','Karta automatycznie dopasowuje liczbę widocznych dni. Przesuń listę lub użyj strzałek.','Karta automaticky přizpůsobí počet zobrazených dní. Další dny zobrazíte přejetím nebo šipkami.','Kortet anpassar automatiskt antalet synliga dagar. Svep eller använd pilarna för fler dagar.'],
  'Biomüll (braun)': ['Biomüll (braun)','Organic waste (brown)','Biodéchets (marron)','Orgánico (marrón)','Organico (marrone)','Gft (bruin)','Orgânicos (castanho)','Bioodpady (brązowy)','Bioodpad (hnědá)','Matavfall (brun)'],
  'Restmüll (anthrazit)': ['Restmüll (anthrazit)','General waste (charcoal)','Ordures ménagères (gris foncé)','Residuos generales (gris)','Indifferenziato (grigio)','Restafval (antraciet)','Resíduos indiferenciados (cinzento)','Odpady zmieszane (grafitowy)','Směsný odpad (antracit)','Restavfall (mörkgrå)'],
  'Papier (blau)': ['Papier (blau)','Paper (blue)','Papier (bleu)','Papel (azul)','Carta (blu)','Papier (blauw)','Papel (azul)','Papier (niebieski)','Papír (modrá)','Papper (blå)'],
  'Glas (grün)': ['Glas (grün)','Glass (green)','Verre (vert)','Vidrio (verde)','Vetro (verde)','Glas (groen)','Vidro (verde)','Szkło (zielony)','Sklo (zelená)','Glas (grön)'],
  'Abfallart hinzufügen': ['Abfallart hinzufügen','Add waste type','Ajouter un type de déchet','Añadir tipo de residuo','Aggiungi tipo di rifiuto','Afvalsoort toevoegen','Adicionar tipo de resíduo','Dodaj rodzaj odpadów','Přidat druh odpadu','Lägg till avfallstyp'],
  'Kalender entfernen': ['Kalender entfernen','Remove calendar','Supprimer le calendrier','Eliminar calendario','Rimuovi calendario','Kalender verwijderen','Remover calendário','Usuń kalendarz','Odebrat kalendář','Ta bort kalender'],
  'Abfallart entfernen': ['Abfallart entfernen','Remove waste type','Supprimer le type de déchet','Eliminar tipo de residuo','Rimuovi tipo di rifiuto','Afvalsoort verwijderen','Remover tipo de resíduo','Usuń rodzaj odpadów','Odebrat druh odpadu','Ta bort avfallstyp'],
});
function normalizeHubLanguage(language) {
  const primary = String(language || 'de').toLowerCase().replace('_', '-').split('-')[0];
  return HUB_LANGUAGE_CODES.includes(primary) ? primary : 'en';
}
function localeFromHass(hass, config) {
  const requested = config?.language || 'auto';
  return normalizeHubLanguage(requested === 'auto' ? (hass?.language || 'de') : requested);
}
function t(locale, key) {
  const index = Math.max(0, HUB_LANGUAGE_CODES.indexOf(normalizeHubLanguage(locale)));
  return HUB_TRANSLATIONS[key]?.[index] || key;
}
function localizeWasteLabel(type, locale) {
  const preset = WASTE_PRESETS.find(item => item.id === type?.id);
  return preset && type?.label === preset.label ? t(locale, preset.label) : (type?.label || '');
}
function formatDaysUntil(date, now, locale = 'de') {
  const days = Math.round((midnight(date) - midnight(now)) / 86400000);
  if (days <= 0) return t(locale, 'Heute');
  if (days === 1) return t(locale, 'Morgen');
  const lang = normalizeHubLanguage(locale);
  const template = {
    de: `In ${days} Tagen`, en: `In ${days} days`, fr: `Dans ${days} jours`,
    es: `En ${days} días`, it: `Tra ${days} giorni`, nl: `Over ${days} dagen`,
    pt: `Daqui a ${days} dias`, pl: `Za ${days} ${days === 2 || days === 3 || days === 4 ? 'dni' : 'dni'}`,
    cs: `Za ${days} ${days >= 2 && days <= 4 ? 'dny' : 'dní'}`, sv: `Om ${days} dagar`,
  };
  return template[lang];
}
// Translating the editor's static German authoring labels at the DOM boundary
// keeps the source templates easy to audit and never translates calendar events.
function localizeEditorUi(root, locale) {
  if (normalizeHubLanguage(locale) === 'de' || typeof document.createTreeWalker !== 'function') return;
  const walker = document.createTreeWalker(root, 4 /* NodeFilter.SHOW_TEXT */);
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  for (const node of nodes) {
    const parent = node.parentElement;
    if (!parent || parent.closest('style,script,[data-calendar-picker]')) continue;
    // Calendar and custom waste names belong to the user. Do not translate
    // headings created from those values, except for untouched waste presets.
    if (parent.matches('.disclosure-title')) {
      const group = parent.closest('[data-group]')?.dataset.group || '';
      if (group.startsWith('calendar-') || group.startsWith('waste-')) continue;
    }
    let source = node.nodeValue;
    const trimmed = source.trim();
    if (!trimmed) continue;
    const translate = text => t(locale, text);
    let result = translate(trimmed);
    if (result === trimmed) {
      if (trimmed.startsWith('Deaktiviert · ')) result = `${translate('Deaktiviert')} · ${trimmed.slice('Deaktiviert · '.length).replace('Erkennung:', translate('Erkennung:')).replace('keine Suchbegriffe', translate('keine Suchbegriffe'))}`;
      if (trimmed.startsWith('Erkennung: ')) result = `${translate('Erkennung:')} ${trimmed.slice('Erkennung: '.length).replace('keine Suchbegriffe', translate('keine Suchbegriffe'))}`;
      if (trimmed.startsWith('+ ')) result = `+ ${translate(trimmed.slice(2))}`;
      if (trimmed.startsWith('✕ ')) result = `✕ ${translate(trimmed.slice(2))}`;
      if (trimmed.includes('Benutzerbild gespeichert')) result = `✓ ${translate('Benutzerbild gespeichert')} (${translate('komprimiertes WebP in dieser Kartenkonfiguration')}).`;
    }
    if (result !== trimmed) node.nodeValue = source.replace(trimmed, result);
  }
  for (const element of root.querySelectorAll('[title],[aria-label],[placeholder]')) {
    for (const attr of ['title','aria-label','placeholder']) {
      const value = element.getAttribute(attr);
      if (value && t(locale, value) !== value) element.setAttribute(attr, t(locale, value));
    }
  }
}
