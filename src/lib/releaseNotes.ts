/**
 * What changed in each released version, in the app's own words.
 *
 * Kept here rather than parsed from CHANGELOG.md at runtime: the changelog is
 * a repository file and never ships in the bundle, and fetching it would make
 * a settings screen depend on the network to describe the app you already
 * have installed. The two are maintained together at release time.
 *
 * Newest first. Deliberately short — this answers "what's new since I last
 * looked", not "what exactly was touched".
 */
export interface ReleaseNote {
  version: string
  date: string
  highlights: string[]
}

export const RELEASE_NOTES: ReleaseNote[] = [
  {
    version: '2.7.0',
    date: '2026-12-10',
    highlights: [
      'Statistik: Sprung-Icons in Themenfarben, die Zeitraum-Hinweise stehen jetzt im Info-Button. Die Krankheits-Kachel zeigt nur noch Score und drei Kennzahlen, das Detail-Sheet einen Monatskalender der Krankheitstage.',
      'Mahlzeit hinzufügen: öffnet nur mit der Textzeile, das Mikrofon wird zum Senden-Pfeil. Scan, Rezept und Kamera (Foto aufnehmen / Aus Galerie) erscheinen beim Aufziehen, Fotos als kleine Vorschauen mit ×. Mit Text klappt das Sheet beim Runterwischen nur ein. Durchgehender Ladebalken bei der Schätzung.',
      'Mahlzeiten-Editor: Datum, Mahlzeit und Speichern unten angedockt, Runterwischen klappt den Rest ein. Neuer Plus-Button hängt weitere Lebensmittel an. Foto-Vorschauen öffnen eine Vollbild-Ansicht zum Durchwischen.',
      'Heute: aufgeklappte Tageszeiten zeigen die vier Nährwert-Pillen neben dem Titel.',
      'Supps: neu gezeichnete Kategorie-Icons und größere Auswahl-Icons. Rezepte: kleinere Anzahl in den Kategorie-Kacheln.',
    ],
  },
  {
    version: '2.6.0',
    date: '2026-09-11',
    highlights: [
      'Kalorienbedarf transparent gemacht: der Info-Button bei den Körperwerten zeigt jetzt eine nummerierte Schritt-für-Schritt-Berechnung inkl. wissenschaftlicher Quellen (Mifflin-St Jeor, FAO/WHO/UNU, ISSN, IOM).',
      'Statistik: eine zentrale Tag/Woche/Monat/Jahr/Alles-Kachel steuert jetzt gemeinsam Kalorien-, Protein-, Kohlenhydrat- und Fett-Diagramm. Supp-Score, Krankheit und Mikronährstoffe bleiben unabhängig davon.',
      'Die Auswahl-Kachel (Statistik/Supps) behält jetzt eine feste Reiter-Reihenfolge, das Auf-/Zuklappen ist animiert.',
      'Krankheits-Diagramm überarbeitet: statt Balken jetzt ein wöchentlicher Anfälligkeits-Score (Jahreszeit, Wetter, Mikronährstoffe, Krankheitshistorie) mit Detail-Sheet, plus Ø Tage/Krankheit und letztes Krank-Datum.',
      'Bei Krankheiten lässt sich jetzt zusätzlich der tagesaktuelle Verlauf (leicht/mittel/schwer) angeben.',
      'Aufeinanderfolgende krank markierte Tage zählen jetzt als eine zusammenhängende Krankheit.',
    ],
  },
  {
    version: '2.5.0',
    date: '2026-09-11',
    highlights: [
      'Statistik-Seite komplett überarbeitet: keine Tag/Woche/Monat/Jahr-Ansichtsumschaltung mehr — stattdessen ein langer, frei sortierbarer Feed mit allen Diagrammen auf einer Seite (Kalorien, Supp-Score, Krankheit, Mikronährstoffe, Kohlenhydrate, Protein, Fett), jede Kachel mit eigenem Icon und eigenem Woche/Monat/Jahr-Umschalter. Eine Icon-Leiste springt direkt zu jedem Diagramm, ein dezenter „Bearbeiten"-Button am Seitenende öffnet ein Sheet zum dauerhaften Umsortieren.',
      'Die drei Kopf-Kacheln zeigen jetzt: links die Kalorienbilanz (schwarz/weiß im Defizit, rot bei Überschuss) mit einer zusätzlichen grauen Einordnung als Defizit/Erhaltung/Überschuss gegenüber dem tatsächlichen Kalorienbedarf; Mitte „Ø kcal/d"; rechts Protein/Kohlenhydrate/Fett nur noch als Icon mit Zahl.',
      'Neues, von allen bisherigen Rottönen unterscheidbares Rostrot für „über Ziel"/Überschuss — jetzt einheitlich in der Statistik-Bilanz und im Feed bei Kalorien/Makros verwendet, statt des bisherigen Gelbs.',
      'Neues Krankheits-Diagramm: Anzahl kranker Tage pro Woche/Monat/Jahr als Balken.',
      'Die Feed-Tageszeiten-Kacheln bleiben jetzt so ein-/ausgeklappt, wie zuletzt eingestellt, statt sich bei jedem Seitenbesuch zurückzusetzen.',
    ],
  },
  {
    version: '2.4.0',
    date: '2026-09-10',
    highlights: [
      'Neu: Krankheitserfassung. Im Feed-Header ersetzt ein Thermometer-Button die nie genutzten „Tipps für jetzt" — antippen markiert den Tag sofort als krank (Button füllt sich rot), langes Drücken (und die allererste Markierung eines Tages) öffnet ein Sheet für Art und eine Notiz. Dort lässt sich zusätzlich, ausschließlich auf Wunsch, ein für diesen einen Tag angepasstes Kalorien-/Makroziel berechnen — gestützt auf die tatsächliche Ernährungshistorie der letzten Wochen statt nur auf die normale Formel. Kranke Tage bekommen im Kalender eine rote Ziffer.',
      'Seitentitel haben keine Glas-Kachel mehr um sich, wieder reiner Text.',
      'Die Feed-Tageszeiten sind jetzt je eine große ausklappbare Kachel — eingeklappt haben alle vier exakt die gleiche Größe, egal ob Mahlzeiten eingetragen sind.',
      'Die aufklappbare Auswahl-Pille (Statistik/Supps) ändert beim Auf-/Zuklappen nicht mehr ihre Größe, zeigt ihre Reiter als Icons statt Wörter, und der aktuell gewählte Reiter steht beim Ausklappen immer mittig.',
    ],
  },
  {
    version: '2.3.0',
    date: '2026-09-10',
    highlights: [
      'Hintergrund komplett neu: die bisherigen Wiederholmuster (Punkte-, dann Buchstabenraster) sind weg — jetzt ein einziges riesiges, kaum sichtbares „t" am Bildschirmrand plus eine spärliche Streuung kleiner Punkte in den vier Makrofarben. Nichts wiederholt sich mehr, dadurch liest sich der Hintergrund nicht mehr als Muster.',
      'Kacheln sind wieder klassisches, deutlich blickdichteres Milchglas statt der SVG-Glasbrechung aus 2.2.0 — die machte auf echten Geräten fast alles unlesbar.',
      'Bei Kalorien und allen drei Makros: die große Zahl ist schwarz, solange noch Luft zum Ziel ist, und wird gelb, sobald überschritten — kein Text wie „übrig"/„über Ziel" mehr. Darunter steht klein und grau immer die tatsächlich verzehrte Gesamtmenge, unabhängig vom Ziel.',
      'Die aufklappbare Auswahl-Pille (Statistik/Supps) nimmt eingeklappt jetzt die volle Zeilenbreite ein statt einer kleinen mittigen Pille, und die Auf-/Ab-Pfeile sind weg.',
      'Im Mahlzeiten-Editor zeigen Kamera-, Galerie- und Barcode-Button jetzt einen kleinen Zähler statt einer Bildvorschau — man sieht auf einen Blick, wie viele Fotos bzw. gescannte Produkte schon dabei sind, ohne dass ein Foto irgendwo groß angezeigt wird.',
    ],
  },
  {
    version: '2.2.0',
    date: '2026-09-08',
    highlights: [
      'Kacheln haben jetzt echte Glasbrechung statt reinem Milchglas-Blur: ein SVG-Filter bricht und beleuchtet eine live mitlaufende Kopie des Hintergrundmusters, sichtbar als Kantenverzerrung und Glanzlicht — ohne das WebGL-Problem, beim Scrollen hinter der echten Ansicht herzuhinken. Angewendet auf die auffälligen, freistehenden Kacheln pro Seite (Hero-Karten, Sektionsköpfe, Kategorie-Kacheln, Seitentitel, kurze Status-Texte).',
      'Texte, die bisher frei auf dem Hintergrundmuster schwebten (Lade-/Fehler-/Leer-Zustände, Seitentitel, Abschnittsüberschriften), sitzen jetzt durchgehend in einer Kachel statt direkt auf dem Muster — spürbar mehr Kontrast und Ruhe, u. a. ändert sich dadurch die Optik der Mahlzeiten-Abschnitte im Feed.',
      'Das schwarze „t" im Hintergrundmuster ist im Hellmodus jetzt nur noch umrandet statt voll ausgefüllt, wie im Dunkelmodus auch — zusammen mit der Kachel-Umstellung oben deutlich ruhiger und kontrastreicher.',
    ],
  },
  {
    version: '2.1.1',
    date: '2026-09-07',
    highlights: [
      'Hintergrundmuster überarbeitet: engmaschigeres, kräftigeres „t"-Feinraster mit leichter Größenvariation statt des gröberen, blasseren Musters aus 2.1.0 — Standard-„t" jetzt hell schwarz gefüllt, dunkel weiß umrandet, Makro-Farben durchgehend kraftvoll statt gedämpft.',
      'Nährwert-Pillen für Protein/Carbs/Fett haben jetzt eigene, kräftigere Farben, damit ihr Text wie bei Kalorien hell/dunkel-abhängig zwischen Weiß und Schwarz wechselt.',
      'Die aufklappbare Auswahl-Pille (Supps/Statistik) schrumpft eingeklappt jetzt zu einer echten, zentrierten Pille statt linksbündig zu stehen, und der Wechsel zwischen Pille und voller Zeile ist animiert.',
      'Eingeklappte Mahlzeiten-Gruppen im Feed zeigen jetzt dieselben Nährwert-Pillen wie einzelne Mahlzeiten statt der alten Ring-Zusammenfassung.',
    ],
  },
  {
    version: '2.1.0',
    date: '2026-09-06',
    highlights: [
      'App-Icon und Hintergrundmuster tragen jetzt das neue Design statt der alten Ring-Optik: das Icon zeigt ein eigenes „t"-Zeichen, der Hintergrund ein gekacheltes „t"-Muster, größtenteils in Tinte mit einzelnen Buchstaben in den vier Makro-Farben.',
      'Tageszeiten-Farben (Frühstück/Mittag/Abend/Snack) sind neu abgestimmt auf die erweiterte Farbpalette, statt der alten, nicht mehr passenden Pastelltöne — und ohne doppelte Bedeutung mit den Makro-Farben.',
      'Nährwerte stehen jetzt überall (Mahlzeiten, Rezepte, global) als einheitlich große, farbige Pille mit Icon statt als Ring, ohne Einheit dahinter.',
      'Rezept-Kacheln zeigen die Anzahl der Rezepte jetzt als farbige Zahl statt als Füllstandsbalken.',
      'Der Coach-Chat-Button sitzt jetzt in der unteren Bedienleiste statt in den Supps, direkt neben Statistik; das Gespräch setzt sich automatisch zurück, wenn es 24 Stunden lang ruhte. Der Chat-Button zu einem einzelnen Supp startet dagegen immer ein neues Gespräch.',
      'Supps und Statistik zeigen ihre Reiter (Heute/Vorschläge/Supp-Score/Katalog bzw. Woche/Monat/Jahr) jetzt in einer aufklappbaren Pille statt einer dauerhaft ausgeklappten Leiste — antippen und wischen wählt aus, wie beim Foto/Video-Umschalter der Kamera-App. Supp-Score und Katalog sind dadurch aus eigenen Sheets in echte Reiter der Supps-Seite gewandert.',
    ],
  },
  {
    version: '2.0.0',
    date: '2026-09-06',
    highlights: [
      'Rebrand: die App trägt jetzt eine eigene visuelle Identität statt der alten, durchgängig blauen Optik. Farbe ist neutral geworden (ein nahezu weißer/schwarzer Grund je nach Hell/Dunkel-Modus statt der bunten Verlaufs-Kreise im Hintergrund), Buttons sind jetzt dunkel-auf-hell bzw. hell-auf-dunkel statt blau, und Blau bleibt die eine Farbe, die ausschließlich für Kalorien steht.',
      'Große, gestaltete Zahlen statt Ringe: Heute und Statistik zeigen den Kalorien-Rest bzw. die Kalorienbilanz jetzt als große Headline-Zahl (eigene Zierschrift), mit einem schlanken Balken für die Makros darunter statt der alten Ringgrafik.',
      'Eigenes Schriftbild: Überschriften und alle Hero-Zahlen laufen jetzt in einer eigenen, kräftigen Display-Schrift statt der reinen Systemschrift; Zahlen stehen app-weit auf fester Breite, damit sich beim Aktualisieren nichts mehr verschiebt.',
      'Rezepte, Supps, Einstellungen und alle Sheets (Mahlzeiten-Editor, Coach-Chat, Datumsauswahl, …) sind auf dieselbe neue Optik umgestellt — Glas-Materialien, einheitliche Eingabefelder, keine unterschiedlich eingefärbten Bereiche mehr.',
    ],
  },
  {
    version: '1.20.4',
    date: '2026-09-01',
    highlights: [
      'Das Kalorien-Diagramm zeichnet sich jetzt selbst statt über eine Diagramm-Bibliothek. Der Wechsel auf die Statistik hing dadurch spürbar: der schlimmste Bildaussetzer ist von 317 auf 100 Millisekunden gefallen, und die Statistik-Seite lädt 337 KB weniger Code — bei sieben Punkten in der Wochenansicht hat sich die Bibliothek schlicht nicht gerechnet.',
      'Die Jahresansicht schnitt die Zahlen an der Y-Achse links ab („0.000" statt „80.000"). Die Achse richtet sich jetzt nach dem breitesten Wert.',
      'Die Wochenansicht beschriftet wieder alle sieben Tage statt nur jeden zweiten.',
    ],
  },
  {
    version: '1.20.3',
    date: '2026-08-31',
    highlights: [
      'Bugfix: Eine einzige unvollständige Zeile im Supp-Katalog brach den Katalog-Abgleich bei jedem Start ab — unbemerkt, weil er im Hintergrund läuft. Seither kamen keine neuen Katalog-Einträge mehr an.',
      'Bugfix: Rezepte ohne Zutaten- oder Schrittliste rissen die ganze Kategorie- bzw. Detailseite mit runter statt nur die eine Karte leer zu lassen.',
      'Bugfix: Beim Zurückkehren in die App liefen zwei Supp-Vorschlagsläufe gleichzeitig los — doppelte KI-Anfragen auf dein Kontingent.',
      'Statistik öffnet spürbar flüssiger: die Tageswerte werden nur noch einmal statt bei jedem Neuzeichnen berechnet, und das Diagramm zeichnet sich nicht mehr Bild für Bild ein, während die Seite noch hereinkommt.',
      'Der Sprung in eine Rezept-Kategorie wartet nicht mehr mitten in der Animation auf nachladenden Code.',
      'Sheets gleiten jetzt nach unten weg, egal wie man sie schließt — über den Griff, den Hintergrund, die Zurück-Geste oder einen Speichern-Button. Bisher rutschte nur das weggewischte Sheet heraus, alle anderen blendeten an Ort und Stelle aus. Die Einstellungen verschwanden sogar von einem Bild aufs nächste.',
      'Bugfix: Nach dem Schließen und erneuten Öffnen eines Sheets tat der erste Zurück-Druck nichts — erst der zweite schloss es. Das wurde mit jedem Schließen um einen Druck schlimmer.',
      'Bugfix: Beim Schließen des Mahlzeiten-Editors landete man auf der Heute-Seite statt zurück auf der Mahlzeit, aus der man ihn geöffnet hatte.',
    ],
  },
  {
    version: '1.20.2',
    date: '2026-08-31',
    highlights: [
      'Rezept, Kamera, Foto und Barcode stehen jetzt dauerhaft direkt unter dem Textfeld — Aufziehen zeigt nur noch die Vorschläge.',
      'Bugfix: Ein gespeicherter Eintrag ohne Titel oder Beschreibung ließ den Mahlzeiten-Editor komplett leer aufgehen. Solche Datensätze werden jetzt sauber übersprungen statt abzustürzen.',
    ],
  },
  {
    version: '1.20.1',
    date: '2026-08-31',
    highlights: [
      'Der Mahlzeiten-Editor lässt sich jetzt wirklich aufziehen: hochwischen vergrößert das Sheet, das Textfeld bleibt unten stehen und Rezept-, Foto- und Barcode-Auswahl kommen darüber zum Vorschein.',
      'Das Antippen des Textfelds reagiert sofort statt verzögert — der Tipp wurde bisher von der Wisch-Erkennung des Sheets abgefangen.',
      'Übergänge zwischen den Hauptbereichen werden nicht mehr von nachladenden Seiten unterbrochen, und mehrere unnötig teure Effekte sind raus.',
    ],
  },
  {
    version: '1.20.0',
    date: '2026-08-31',
    highlights: [
      'Der Mahlzeiten-Editor hat eine neue Eingabezeile im Messenger-Stil: sie startet einzeilig im Glas-Look, der blaue Senden-Button sitzt fest rechts daneben, und das Diktier-Symbol sitzt im Feld — sobald der Text umbricht, springt es unter den Senden-Button.',
    ],
  },
  {
    version: '1.19.21',
    date: '2026-08-31',
    highlights: [
      'Aufräumen unter der Haube: toter Code entfernt und ein Fehler behoben, durch den beim Wechsel zwischen den Hauptbereichen eine Aufräum-Routine auf iOS wirkungslos blieb.',
    ],
  },
  {
    version: '1.19.20',
    date: '2026-08-31',
    highlights: [
      'Weitere Erklärtexte sind hinter i-Buttons gewandert: Speicher, Aktualisierung, Backup, PDF-Export, Sync-Anmeldung, Bedarfsberechnung sowie die Hinweise zum Mengen-Skalieren in Mahlzeiten- und Rezept-Editor.',
    ],
  },
  {
    version: '1.19.19',
    date: '2026-08-31',
    highlights: [
      'Aus "Supplement" wird überall "Supp", aus "Supplements" wird "Supps" — inklusive Seitentitel, Navigation und der Texte, die die KI schreibt.',
    ],
  },
  {
    version: '1.19.18',
    date: '2026-08-31',
    highlights: [
      'Die Feed-Seite heißt jetzt "Heute" — der Titel nennt den gezeigten Tag, die doppelte Überschrift darunter ist weg.',
      'Kalorienbilanz: mehr gegessen als das Ziel wird jetzt rot, Ziel erreicht oder unterschritten blau (vorher andersherum).',
      'Der KI-Chat-Button ist jetzt überall ein blauer Kreis mit Icon statt eines Buttons mit Text.',
      'Supp-Detail-Sheet zeigt die Abschnitte in der Reihenfolge Dosierung, Bedarf, Wirkung.',
    ],
  },
  {
    version: '1.19.17',
    date: '2026-08-31',
    highlights: [
      'Zurückwischen in Sheets führt jetzt dahin, wo man herkam: aus einem Unter-Sheet zurück ins darüberliegende Sheet, und aus einer Einstellungs-Unterseite zurück ins Einstellungen-Sheet — statt wie bisher alles zu schließen und auf der Hauptseite zu landen.',
    ],
  },
  {
    version: '1.19.16',
    date: '2026-08-31',
    highlights: [
      'Bugfix: Mahlzeiten schätzen funktioniert wieder. Die App hatte der Gemini-API ein Feld geschickt, das die aktuellen Modelle nicht mehr kennen — die Absage wurde fälschlich als "API-Key ungültig" angezeigt, obwohl mit dem Key alles in Ordnung war.',
    ],
  },
  {
    version: '1.19.15',
    date: '2026-08-31',
    highlights: [
      'Vorschläge: Antippen einer Empfehlungs-Karte öffnet jetzt dasselbe Detail-Sheet wie bei "Meine Liste" (Dosierung, Wirkung, Bedarf, KI-Chat-Button, plus ein Hinzufügen-Button) — die Karte selbst zeigt weiterhin alles wie gewohnt.',
    ],
  },
  {
    version: '1.19.14',
    date: '2026-08-31',
    highlights: [
      'Supplements → Heute: das Detail-Sheet zeigt jetzt klar beschriftet Dosierung, Wirkung und Bedarf, dazu einen neuen KI-Chat-Button neben dem (jetzt reinen Icon-)Bearbeiten-Button.',
    ],
  },
  {
    version: '1.19.13',
    date: '2026-08-31',
    highlights: [
      'Katalog: das "Zur Liste hinzufügen"-Sheet hat jetzt oben rechts einen KI-Chat-Button für Rückfragen zu diesem Supplement — der Rest des Sheets ist unverändert.',
    ],
  },
  {
    version: '1.19.12',
    date: '2026-08-31',
    highlights: [
      'Supplements-Hauptseite redesignt: jedes Supplement zeigt jetzt ein farbiges, kategorie-eigenes Icon (Kraft, Ausdauer, Schlaf, Gelenke, Immunsystem, Fokus, Darm, Vitamine) statt reinem Schwarz-auf-Weiß-Text — sowohl in "Heute" als auch bei den Vorschlägen.',
    ],
  },
  {
    version: '1.19.11',
    date: '2026-08-31',
    highlights: [
      'Supp-Score ist keine eigene Seite mehr, sondern ein Sheet — neu erreichbar über ein Pokal-Symbol oben rechts in Supplements (neben dem Katalog-Button), zusätzlich zur bisherigen Kachel in der Statistik.',
    ],
  },
  {
    version: '1.19.10',
    date: '2026-08-31',
    highlights: [
      'Supplements: der "Katalog"-Reiter ist verschwunden — der Katalog öffnet jetzt als Sheet über ein neues Buch-Symbol oben rechts (neben Einstellungen). Im Katalog-Sheet bleibt das Suchfeld unten fixiert, während die Liste mit einer Fade darunter durchscrollt.',
    ],
  },
  {
    version: '1.19.9',
    date: '2026-08-31',
    highlights: [
      'Supplements → Heute: die großen Kreise, die zur aktuellen Einnahmezeit aufploppten, sind weg — jedes Zeitfenster zeigt jetzt durchgehend denselben kleinen Punkt (offen), das Kreuz (verpasst) oder den blauen Haken (genommen), unabhängig davon, ob es gerade dran ist.',
    ],
  },
  {
    version: '1.19.8',
    date: '2026-08-31',
    highlights: [
      'Medizinische Disclaimer (Supplement-Vorschläge, Supplement-Chat), die Mikronährstoff-Schätzmethode und die Kontingent-Erklärungen (Zurücksetzen, Firebase-Grenze, Genauigkeit) stehen nicht mehr dauerhaft als Fließtext auf dem Bildschirm, sondern hinter neuen i-Info-Buttons, die ein Sheet mit der Erklärung öffnen.',
    ],
  },
  {
    version: '1.19.7',
    date: '2026-08-31',
    highlights: [
      'Statistik-Graph: zieht sich jetzt über die volle Kachelbreite und zeigt nur noch reine Zahlen (keine "kcal"/"Ø"/"Ziel"-Wörter mehr im Diagramm). Ein neues i-Symbol neben der Kachelüberschrift öffnet ein Sheet mit der Farb-Legende und der Ziel-Linien-Erklärung.',
    ],
  },
  {
    version: '1.19.6',
    date: '2026-08-31',
    highlights: [
      'Statistik (Woche/Monat/Jahr): die erste Kachel zeigt jetzt Ziel minus Durchschnitt statt der reinen Kalorienzahl — rot bei einem Defizit, blau bei Erreichen/Überschreiten des Ziels, ganz ohne Wörter (nur die Zahl, darunter grau die reine Ziel-Kalorien-Zahl).',
    ],
  },
  {
    version: '1.19.5',
    date: '2026-08-31',
    highlights: [
      'Feed und Statistik: die Vor-/Zurück-Pfeile neben der Datums-/Zeitraum-Anzeige sind jetzt ebenfalls entfernt — Datum bzw. Zeitraum ändert sich nur noch über das Kalender-Sheet (Titel-Tap in Feed, zweiter Pillen-Tap in Statistik).',
    ],
  },
  {
    version: '1.19.4',
    date: '2026-08-31',
    highlights: [
      'Einstellungen → Aktualisierung: der Such-/Update-Vorgang zeigt jetzt "Suchen und installieren…" mit einem sich füllenden Ladebalken, statt nur den Reload-Zähler im Button.',
    ],
  },
  {
    version: '1.19.3',
    date: '2026-08-31',
    highlights: [
      'Mahlzeiten-Schätzung beschleunigt: das interne "Denken" ist für die Nährwert-Schätzung jetzt deaktiviert (reine Nachschlage-Aufgabe, keine Vorteile durch Grübeln), und der optionale Datenbank-Abgleich verzögert die Schätzung jetzt höchstens 1,5s statt unbegrenzt.',
      'Neu: ein Ladebalken mit Prozentanzeige während der Mahlzeiten-Schätzung überbrückt die Wartezeit sichtbar, statt nur die Sende-Schaltfläche rotieren zu lassen.',
    ],
  },
  {
    version: '1.19.2',
    date: '2026-08-31',
    highlights: [
      'Mahlzeiten-Sheet: Beim Öffnen ist jetzt zunächst nur das Texteingabefeld sichtbar. Hochscrollen im Sheet zeigt Rezept/Foto/Barcode-Optionen und Vorschläge darüber, während das Textfeld unten angedockt bleibt — wie beim iOS-Nachrichtenfeld.',
    ],
  },
  {
    version: '1.19.1',
    date: '2026-08-31',
    highlights: [
      'Bugfix: Wer beim Bearbeiten einer Mahlzeit oder eines Supplements das Sheet schließt (Wischen oder Antippen des Griffs), landet jetzt wieder bei der Detailansicht statt dass alles komplett zugeht.',
    ],
  },
  {
    version: '1.19.0',
    date: '2026-08-31',
    highlights: [
      'Rezepte komplett neu gestaltet: die vier Kategorien sind jetzt große, farbige Kacheln statt einer schmalen Liste, jede Rezeptkarte zeigt Zutaten-/Schritt-Anzahl in größerer Schrift, und die Rezept-Detailseite hat jetzt einen farbigen Kopfbereich sowie eigene Karten für Zutaten, Zubereitung (mit nummerierten Schritten) und Mealprep statt einer reinen Textliste.',
    ],
  },
  {
    version: '1.18.2',
    date: '2026-08-31',
    highlights: [
      'Die Datums-/Zeitraum-Kachel in Feed und Statistik ist nicht mehr antippbar. Stattdessen: Auf Feed öffnet ein Tipp auf den Titel "Feed" den Kalender; in Statistik öffnet ein zweites Tippen auf die bereits aktive Pille (Tag/Woche/Monat/Jahr) den passenden Kalender/Monats-/Jahres-Picker.',
    ],
  },
  {
    version: '1.18.1',
    date: '2026-08-31',
    highlights: [
      'Einstellungen sind jetzt ein Sheet statt einer eigenen Seite — öffnet sich direkt über dem Zahnrad-Symbol, egal auf welcher Hauptseite man gerade ist, und schließt sich automatisch beim Antippen einer Kategorie.',
      'Jede Kategorie im Einstellungen-Menü hat jetzt eine eigene Farbe statt des einheitlichen Blau — leichter zu unterscheiden, mehr Farbe im Menü.',
    ],
  },
  {
    version: '1.18.0',
    date: '2026-08-31',
    highlights: [
      'Texteingaben docken jetzt Apple-Style direkt über der ausgefahrenen Tastatur an, statt weiter oben im Formular zu bleiben — betrifft alle Sheets (Mahlzeiten-Editor u.a.) sowie die Such-/Eingabefelder auf Seiten selbst.',
      'Angedockte Felder bekommen einen leichten 3D-Schatten; darunter scrollende Inhalte blenden per Farbverlauf aus, statt hart abgeschnitten zu werden.',
    ],
  },
  {
    version: '1.17.2',
    date: '2026-08-31',
    highlights: [
      'Unter Heute öffnet ein Tippen auf ein aktives Supplement jetzt eine Kurzbeschreibung mit einer live aktualisierten Einschätzung deines aktuellen Bedarfs — Bearbeiten (Dosierung/Zeiten) ist von dort aus weiterhin einen Tap entfernt.',
    ],
  },
  {
    version: '1.17.1',
    date: '2026-08-31',
    highlights: [
      'Supplementscore ist jetzt fortlaufend statt an den Statistik-Zeitraum gebunden — er setzt sich nicht mehr zurück, egal welche Ansicht (Tag/Woche/Monat/Jahr) gerade offen ist.',
      'Neue Supp-Score-Seite: Antippen des Scores öffnet jetzt eine eigene Seite mit Aufschlüsselung pro Supplement und einer Kalenderübersicht, statt auf die Heute-Ansicht zu springen.',
    ],
  },
  {
    version: '1.17.0',
    date: '2026-08-31',
    highlights: [
      'Neuer KI-Chat zu Supplement-Empfehlungen: Antippen einer Vorschlags-Kachel öffnet einen Chat, der mit dem schon generierten Empfehlungstext beginnt — danach lassen sich individuelle Rückfragen zu genau diesem Supplement und deinem konkreten Bedarf stellen. Die Konversation bleibt gespeichert.',
    ],
  },
  {
    version: '1.16.4',
    date: '2026-08-31',
    highlights: [
      'Supplement-Empfehlungen: "Zur Liste hinzufügen" ist jetzt ein einfaches Plus-Icon, jede Kachel trennt klar "Bedarf" (warum du das siehst) und "Wirkung" (was das Supplement grundsätzlich macht), und ein hinzugefügtes Supplement verschwindet sofort und dauerhaft aus den Vorschlägen — vorher tauchte es nach einem Neuladen wieder auf.',
    ],
  },
  {
    version: '1.16.3',
    date: '2026-08-31',
    highlights: [
      'Neue Mikronährstoff-Stufe „im Überschuss": treibt ein aktives Supplement zusammen mit der Ernährung einen Nährstoff weit über den Bedarf, prüft die KI jetzt bei jeder Empfehlung, ob es noch notwendig ist — sonst erscheint es als „Nicht mehr notwendig" mit Begründung, statt weiter als gewöhnlicher Vorschlag.',
    ],
  },
  {
    version: '1.16.2',
    date: '2026-08-31',
    highlights: [
      'Genommene Supplements fließen jetzt in die Mikronährstoff-Bilanz ein: die KI schätzt beim Hinzufügen grob, was eine Tagesdosis an Vitaminen/Mineralstoffen beisteuert, und das zählt an Tagen, an denen das Supplement abgehakt wurde, zur Statistik dazu.',
    ],
  },
  {
    version: '1.16.1',
    date: '2026-08-31',
    highlights: [
      'Mikronährstoffe setzen sich nicht mehr jede Woche zurück: statt eines starren 7-Tage-Fensters fließt jetzt die ganze Historie gewichtet ein — neuere Tage zählen stärker, ältere verblassen graduell statt schlagartig zu verschwinden.',
    ],
  },
  {
    version: '1.16.0',
    date: '2026-08-31',
    highlights: [
      'Nährwertringe im Feed: der unbefüllte Hintergrund ist jetzt ein heller, ausgeblasster Pastellton statt fast schwarz.',
      'Statistik-Diagramm: die Ziel-Linie ist jetzt eine dünne, durchgehende Linie mit dem exakten Wert direkt an ihrem rechten Ende (z. B. „2.759 kcal/Tag").',
    ],
  },
  {
    version: '1.15.8',
    date: '2026-08-31',
    highlights: [
      'Die neue Bedarfs-Kachel in Woche/Monat/Jahr zeigt jetzt zusätzlich das Kalorienziel im Kleingedruckten unter dem Über-/Unterschuss.',
    ],
  },
  {
    version: '1.15.7',
    date: '2026-08-31',
    highlights: [
      'Statistik: die erste Kachel zeigt in Woche/Monat/Jahr jetzt, ob du im Schnitt über oder unter deinem Bedarf liegst — auf den Tag gerechnet in der Woche, auf die Woche im Monat, auf den Monat im Jahr. Die Tages-Ansicht zeigt weiter die absolute Summe.',
      'Kacheln mit Liquid-Glass-Hintergrund (u. a. Ø kcal/Mahlzeit und Nährwerte in der Statistik) verschwanden gelegentlich nach dem Antippen — ein bekannter Safari-Fehler, bei dem der Blur-Hintergrund beim Loslassen manchmal nicht neu gezeichnet wurde. Behoben.',
    ],
  },
  {
    version: '1.15.6',
    date: '2026-08-31',
    highlights: [
      'Das WebGL-Glas aus v1.14.3 wieder zurück auf das bisherige Material: beim Scrollen hinkte die WebGL-Ebene der Karten-Position sichtbar hinterher (ein architekturell bedingter Versatz zwischen nativer Scroll-Kompositierung und der pro Bild neu gezeichneten Ebene). Überall wieder das bewährte, ruckelfreie CSS-Glas.',
    ],
  },
  {
    version: '1.15.5',
    date: '2026-08-31',
    highlights: [
      '„Auf Updates prüfen" in den Einstellungen sucht jetzt wirklich: die Seite lädt dabei mehrfach neu, damit eine gefundene Aktualisierung auch tatsächlich übernommen wird, bevor geprüft und angezeigt wird, ob wirklich die neueste Version läuft.',
    ],
  },
  {
    version: '1.15.4',
    date: '2026-08-31',
    highlights: [
      'Supplement-Empfehlungen: der eigentliche Fehler gefunden und behoben — ein gespeicherter Empfehlungslauf von vor Einführung der Mikronährstoff-Erkennung ließ jeden weiteren Versuch (automatisch wie manuell) dauerhaft an derselben Stelle scheitern. Aktualisiert sich jetzt wieder zuverlässig.',
    ],
  },
  {
    version: '1.15.3',
    date: '2026-08-31',
    highlights: [
      'Supplement-Empfehlungen: die Fehlermeldung beim manuellen Neu-Erstellen zeigt jetzt den tatsächlichen Fehler statt nur „Unbekannter Fehler" — hilft, einen weiterhin bestehenden Fehlerfall genauer einzugrenzen.',
    ],
  },
  {
    version: '1.15.2',
    date: '2026-08-30',
    highlights: [
      'Rezept-Vorschläge intelligenter: berücksichtigen jetzt die aktuelle Tageszeit, deine noch offenen Tagesziele und häufig verwendete Zutaten aus deiner Historie — und mischen bewusst mindestens eine ganz neue Idee zum Ausprobieren mit ein ("Neu für dich").',
    ],
  },
  {
    version: '1.15.1',
    date: '2026-08-30',
    highlights: [
      'Neu bei Rezepten: Mealprep. Skaliert ein Rezept auf eine gewünschte Menge (z.B. „6 Portionen") — mit kulinarischem Sachverstand statt reinem Dreisatz, angepasster Garzeit und Lagerungshinweis. Als eigene Version gespeichert, das Original-Rezept bleibt unverändert.',
    ],
  },
  {
    version: '1.15.0',
    date: '2026-08-30',
    highlights: [
      'Neu beim Anlegen einer Mahlzeit: Barcode scannen. Ein erkanntes Produkt wird direkt bei Open Food Facts nachgeschlagen und füllt Beschreibung sowie Nährwerte (pro 100g) automatisch aus.',
    ],
  },
  {
    version: '1.14.8',
    date: '2026-08-30',
    highlights: [
      'Neu: erwähnst du beim Speichern einer Mahlzeit ein Supplement aus dem Katalog (z.B. „...dazu noch Kreatin genommen"), schlägt die App vor, es für heute als eingenommen zu markieren — auf Wunsch mit einem Tap, nichts wird automatisch hinzugefügt oder abgehakt.',
    ],
  },
  {
    version: '1.14.7',
    date: '2026-08-30',
    highlights: [
      'Neu im Statistik-Diagramm: eine Ziel-Kalorien-Linie. Änderst du dein Tagesziel, gilt der neue Wert nur für neue Tage — bereits vergangene Tage behalten ihren damaligen Wert dauerhaft (Erklärung über das „i" neben der Linie).',
    ],
  },
  {
    version: '1.14.6',
    date: '2026-08-30',
    highlights: [
      'Nährwertringe rund 30% dicker.',
      'Farbverlauf-Fehler behoben: bei niedrigem Füllstand zeigte der Ring zwei sichtbar unterschiedlich gefärbte, überlappende Segmente statt eines glatten Verlaufs.',
    ],
  },
  {
    version: '1.14.5',
    date: '2026-08-30',
    highlights: [
      'PDF-Export umgezogen: nicht mehr auf der Statistik-Seite, sondern unter Einstellungen → Daten — dort jetzt mit eigener Zeitraum-Auswahl (Tag/Woche/Monat/Jahr).',
      'Der Supplementscore auf der Statistik-Seite führt jetzt direkt zu den Supplements (Heute-Ansicht), statt nur eine Zahl anzuzeigen.',
    ],
  },
  {
    version: '1.14.4',
    date: '2026-08-30',
    highlights: [
      'Diktieren: keine abgeschnittenen Sätze mehr bei kurzen Sprechpausen, Live-Vorschau während des Sprechens, spürbar schneller durch weniger Neustarts.',
      'Supplement-Empfehlungen: der automatische Hintergrund-Refresh und der manuelle „Jetzt neu erstellen"-Button schlugen fehl, sobald das zuletzt gewählte Modell nicht mehr verfügbar war — beide wechseln jetzt zuverlässig auf ein funktionierendes Modell.',
      'Der Hintergrund-Refresh prüft jetzt auch beim Zurückkehren zur App auf einen neuen Tag, nicht nur beim Start — wichtig, wenn die App als installiertes PWA über Mitternacht hinweg offen bleibt.',
    ],
  },
  {
    version: '1.14.3',
    date: '2026-08-30',
    highlights: [
      'Liquid Glass ist jetzt echtes 3-D-Glas statt gemalter Verläufe: Datumsleisten, Kacheln und Karten auf Feed, Statistik, Supplements, Rezepte und Einstellungen brechen den Hintergrund wirklich, mit Lichtreflex und Farbsaum.',
      'Fällt automatisch auf das bisherige Material zurück, wenn das Gerät kein WebGL kann oder „Transparenz reduzieren" aktiv ist — unverändert erkennbar als dieselbe Optik.',
      'Bedienleiste und alle Formulare/Sheets bleiben bewusst unverändert.',
    ],
  },
  {
    version: '1.14.2',
    date: '2026-08-27',
    highlights: [
      'Liquid Glass weiterentwickelt (mehr Tiefe/Lichtreflex) und auf mehr Flächen ausgeweitet: Datumsleisten, Reiter (Heute/Katalog/Vorschläge, Tag/Woche/Monat/Jahr), Supplement-Kacheln, Katalog-Suche und die Statistik-Kacheln.',
      'Katalog: „Zur Liste hinzufügen" ist jetzt ein direktes Plus/Minus statt eines Zwischenschritts.',
      'Supplement-Check-in: die Tageszeiten stehen nicht mehr ausgeschrieben daneben — nur noch Punkte, von denen sich der zur aktuellen Tageszeit passende zu einem größeren Kreis zum Abhaken vergrößert. Alle Punkte bleiben auch nachträglich antippbar.',
      '„Supplement-Treue" heißt jetzt „Supplementscore" und zeigt eine Punktzahl statt Prozent.',
    ],
  },
  {
    version: '1.14.1',
    date: '2026-08-27',
    highlights: [
      'Der Farbwechsel im Hintergrund beim Seitenwechsel läuft jetzt weich statt hart.',
      'Der blaue Farbverlauf oben nimmt jetzt bis zur Bildschirmhälfte ein.',
      'Nährwertringe im Hintergrund: weniger verschwommen, deutlicher sichtbar.',
      'Alle bisher "provisorischen" Farben (Protein, Fehler, mehrere Mikronährstoffe) kommen jetzt ebenfalls direkt aus der erweiterten Farbpalette.',
    ],
  },
  {
    version: '1.14.0',
    date: '2026-08-27',
    highlights: [
      'Hintergrund: verschwommene Nährwertringe wie auf dem App-Icon unten rechts, kräftigerer Farbverlauf am oberen Rand, "flüssigeres" Liquid Glass mit Lichtreflex und leichter Eigenbewegung.',
      'Farben an die hochgeladene Palette angeglichen: Feed exakt #1E90FF, Rezepte/Supplements heller, Statistik dunkler.',
      'Statistik: Mikronährstoff-Kacheln jetzt nach Wichtigkeit sortiert (wichtigster Nährstoff oben).',
    ],
  },
  {
    version: '1.13.0',
    date: '2026-08-26',
    highlights: [
      'Mikronährstoff-Balken neu gestaltet: Abkürzung (z. B. „Fe") in Akzentfarbe über dem Balken, Name darunter, keine Prozentzahlen mehr — stattdessen ein Zeiger auf einem hell-zu-dunkel-Verlauf in drei Dritteln.',
      'Statistik: Makronährstoffe stehen wieder oben, Mikronährstoffe darunter.',
      'Mikronährstoffe werden jetzt auch rückwirkend für bereits eingetragene Mahlzeiten grob nachgeschätzt.',
    ],
  },
  {
    version: '1.12.0',
    date: '2026-08-26',
    highlights: [
      'Mikronährstoffe: 10 wichtige Vitamine/Mineralstoffe werden jetzt mitgeschätzt — als gut/durchschnittlich/unterrepräsentiert statt exakter Werte, gemittelt über die letzte Woche.',
      'Mahlzeit-Detail zeigt jetzt "Gute Quelle für"-Badges für Mikronährstoffe.',
      'Statistik: neue Mikronährstoff-Übersicht (kleine Balken), Makronährstoffe rutschen dafür eine Stufe tiefer.',
      'Supplement-Empfehlungen berücksichtigen jetzt auch unterrepräsentierte Mikronährstoffe, nicht nur Makros.',
    ],
  },
  {
    version: '1.11.0',
    date: '2026-08-26',
    highlights: [
      'Neu im Feed: Glühbirne oben rechts mit "Was jetzt essen"-Tipps — konkrete Zutaten statt Rezepte, passend zu offenen Tageszielen und Tageszeit, aktualisiert sich automatisch zu Frühstück/Mittag/Snack/Abend.',
    ],
  },
  {
    version: '1.10.0',
    date: '2026-08-26',
    highlights: [
      'Mahlzeit-Vorschläge im Editor: Stift-Symbol übernimmt die Beschreibung statt der alten Zahlen, damit "das Übliche, aber heute mit Banane" neu geschätzt werden kann.',
    ],
  },
  {
    version: '1.9.0',
    date: '2026-08-25',
    highlights: [
      'Neu in den Einstellungen: Version & Neuigkeiten, Aktualisierung und Kontingent.',
      'Gemini wechselt automatisch das Modell, wenn ein Tageskontingent aufgebraucht ist.',
      'Größere Schaltflächen überall, Farben pro Mahlzeit-Typ, Apfel statt Stern beim Snack.',
      'Statistik: Punkt-Diagramm mit Trendlinie, Nährwert-Detail beim Antippen eines Punktes.',
      'Mahlzeit-Editor: Vorschläge mit Nährwert-Ringen, Galerie-Button, breiteres Textfeld.',
    ],
  },
  {
    version: '1.8.0',
    date: '2026-08-25',
    highlights: [
      'Sheets lassen sich von überall wegwischen und öffnen nur noch halbhoch.',
      'Fixierte Titelzeile auf den Hauptseiten, Inhalt läuft darunter durch.',
      '22 Fehler behoben, darunter mehrere stille Datenverluste.',
    ],
  },
  {
    version: '1.7.0',
    date: '2026-08-25',
    highlights: [
      'Wischen zwischen den Hauptseiten, synchron mit der Bedienleiste.',
      'Nicht gespeicherte Eingaben überleben ein versehentliches Schließen.',
    ],
  },
  {
    version: '1.6.0',
    date: '2026-08-25',
    highlights: [
      'Supplement-Katalog auf 89 Einträge erweitert, mit Suche.',
      'Empfehlungen aktualisieren sich einmal täglich und bleiben konsistent.',
    ],
  },
  {
    version: '1.5.0',
    date: '2026-08-25',
    highlights: [
      'Neue Reihenfolge der Bedienleiste, Einstellungen und "+" oben rechts.',
      'Feed hat eine eigene Überschrift.',
    ],
  },
]

export const CURRENT_VERSION = __APP_VERSION__

