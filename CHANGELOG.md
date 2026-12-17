# Changelog

Alle nennenswerten Änderungen am Sachwert-Tresor. Neueste oben.
Format: `## vX.Y — Datum`. Android-App und Linux-Desktop teilen sich eine Codebasis.

## v3.13 — 2026-12-17

Pflege-Release: Sperre und Fingerabdruck-Entsperren in Randfällen, eigene Symbole, besser lesbare Schrift und eine strengere Prüfung beim Bauen. Die
Korrekturen stammen aus internen Security-Audits der App-Familie und wurden im Tresor einzeln geprüft. Dateiformat und Verschlüsselung
unverändert, keine neuen Berechtigungen. Handy und Desktop lesen denselben Tresor und dieselben Backups wie 3.12.
- **Einmal die Passphrase nach dem Update (Android):** Die App erkennt einen Neustart des Handys jetzt zuerst an einer Kennung des Linux-Kernels. Ist das
  Fingerabdruck-Entsperren aktiv, verlangt sie deshalb nach dem Update einmal die Passphrase und richtet den Fingerabdruck danach wieder ein. Wer
  „auch nach Neustart“ gewählt hat, merkt davon nichts.
- **Fehlversuche:** Ein Versuch mit der Passphrase zählt jetzt schon, bevor die App den Schlüssel ableitet, nicht erst danach. Eine zwischendurch
  verstellte Uhr kann die Wartezeit nicht mehr über 30 Sekunden hinaus verlängern.
- **Leeres Feld:** Ohne Eingabe sagt die App „Bitte die Passphrase eingeben“. Bisher meldete sie beim Entsperren und beim Ändern der Passphrase eine
  gescheiterte Schlüsselableitung, beim Aktivieren des Fingerabdrucks eine falsche Passphrase.
- **Auto-Sperre:** Steht die Uhr beim Zurückkehren früher als beim Verlassen der App, sperrt sie. Auf Android misst sie die Abwesenheit zusätzlich mit einer
  Uhr, die sich nicht verstellen lässt. Wer länger als eine Minute weg ist, während die App noch entschlüsselt, findet den Tresor gesperrt vor.
  Eine zurückgestellte Uhr bei offener App führt nicht mehr dazu, dass der Tresor mitten im Tippen sperrt. Ist die Auto-Sperre aus, ändert sich daran nichts.
- **Rückfragen:** Der bestätigende Knopf und der Tipp neben den Dialog wirken erst 0,4 Sekunden nach dem Öffnen. So kann ein Doppeltipp nicht mehr
  versehentlich löschen. „Abbrechen“ wirkt sofort.
- **Fingerabdruck (Android):** Wurde seit dem letzten Aktivieren ein Fingerabdruck neu registriert, der letzte gelöscht oder die Bildschirmsperre entfernt,
  warnt die App jetzt bei jedem Start, bis du mit „Gelesen“ bestätigst oder den Fingerabdruck bewusst neu aktivierst. Das gilt auch, wenn du ihn vorher
  deaktiviert hattest. Das erste Aktivieren danach lehnt sie ab, solange du die Warnung nicht gesehen hast. Wird die Neu-Einrichtung nach einem Neustart
  unterbrochen, etwa durch die Ausschalttaste, holt die App sie bei der nächsten Passphrase nach, und die Einstellungen zeigen sie als vorgemerkt. Tippst
  du auf „Abbrechen“, bleibt der Fingerabdruck aus. Die Einstellungen zeigen das Entsperren auch dann als aktiv, wenn der Sensor gerade nicht bereit ist,
  und bieten das Deaktivieren an.
- **„Jetzt sperren“ mit 2FA (Android):** Der Fingerabdruck bleibt gesperrt, bis auch der 2FA-Code stimmt. Bisher genügte dafür schon die Passphrase.
- **Symbole:** Warnzeichen, Pfeile, Stift, Kreuz und Bitcoin-Zeichen sind jetzt eigene Symbole in der Farbe der Schrift. Manche ältere Geräte färbten einige
  der bisherigen Schriftzeichen als bunte Emojis ein. Bitcoin-Mengen tragen „BTC“ statt des Zeichens, Wege stehen als „Export & Sync › Backup erstellen“.
- **Lesbarkeit:** Graue Schrift ist in beiden Darstellungen heller, rote in der Darstellung „Soft“. Texte und aktive Knöpfe erreichen jetzt mindestens den
  Kontrast 4,5 : 1, ausgenommen die Platzhalter in leeren Feldern.
- **Bauen und Veröffentlichen:** Die Prüfung der fertigen Android-App liest die APK mit einem eigenen Leser, der die Dateinamen so auswertet wie Android, und
  weist mehrdeutige Einträge ab. Die Build- und Release-Skripte starten in einer bereinigten Umgebung, prüfen die Git-Konfiguration und nutzen für die
  Prüfung Werkzeuge mit festgehaltener Prüfsumme.

## v3.12 — 2026-11-14

Pflege-Release: eigenes App-Symbol, englisches Zahlenformat, eine deutlichere Kurs-Rückfrage und Korrekturen aus den internen Security-Audits der
Schwester-Apps Alien Pass, Alien Notes, Alien Fitness und BTC Steuertool und aus dem eigenen internen Release-Audit, auf Android und am Desktop. Dateiformat und
Verschlüsselung unverändert, keine neuen Berechtigungen. Handy und Desktop lesen denselben Tresor und dieselben Backups wie 3.11.
- **App-Symbol:** Das Alien im App-Symbol ist jetzt das eigene Alien-Investor-Logo (bisher eine Form nach dem Twemoji-Emoji „Alien“).
- **Teilen (Android):** Der Baustein für den Teilen-Dialog meldet beim App-Start keinen Empfänger mehr an, den jede andere App ansprechen konnte. Damit kann
  keine fremde App den Tresor über diesen Weg zum Absturz bringen, und andere Apps können nicht mehr erfahren, welches Teilen-Ziel du wählst. CSV, Backup,
  Nachlass-Anhang und 2FA-QR teilen wie bisher.
- **Englische Zahlen:** Im englischen Modus stehen Beträge, Mengen, Kurse und die Achse des Verlaufs jetzt im englischen Format. Bisher stand dort
  „2,524 oz“, was ein englischer Leser als 2524 Unzen liest. Die Tage im Verlauf stehen dort als 14/11/26, die Metallform heißt „Coin“, „Bar“ oder „Other“.
- **Kurse einfügen:** Die Rückfrage zeigt je Wert den alten und den neuen Kurs mit der Änderung in Prozent, etwa „Bitcoin: 80.000,00 → 92.000,00 €/BTC
  (+15,0 %)“. Ab 15 % Sprung warnt eine eigene Zeile, die Kurszeile vor dem Übernehmen zu prüfen.
- **Backup aus einer neueren Version:** Ein Tresor oder Backup, dessen Buchungen Felder, Währungen oder Einheiten tragen, die diese Version noch nicht
  kennt, wird jetzt mit „Diese Datei stammt aus einer neueren App-Version“ abgelehnt, und nichts wird übernommen. Bisher übernahm die App solche Buchungen
  ohne Hinweis: Beim Import fielen unbekannte Felder still weg, ein Betrag in einer fremden Währung (etwa GBP) galt als Euro, eine unbekannte Einheit als Gramm.
- **Beschädigte Datei:** Öffnet die Passphrase oder der Fingerabdruck den Schlüssel, aber der Inhalt der Datei ist beschädigt oder verändert, sagt die App
  das jetzt so (Tresore und Backups im Format seit v3.0). Bisher meldete sie „Falsche Passphrase“ und zählte einen Fehlversuch, beim Fingerabdruck löschte
  sie dessen Slot. Jetzt zählt kein Fehlversuch, der Slot bleibt.
- **Fingerabdruck (Android):** Der Slot ist zusätzlich an die Argon2-Werte der Datei gebunden; bestehende Slots trägt die App beim nächsten Entsperren
  nach (eine Härtung, im Alltag ohne Wirkung). Passte der Slot nach einem Dateitausch nicht mehr und kehrt die passende Datei zurück, gilt er nach dem
  Entsperren mit der Passphrase sofort wieder. Bisher blieb die Karte bis zur nächsten Sperre auf „aus“.
- **Feinheit:** Das Formular nimmt nur noch Werte über 0 bis 1000 ‰ an, wie der Import. Eine Eingabe wie 9999 statt 999,9 wurde bisher gespeichert und
  rechnete das Feingewicht zehnfach hoch; ein Backup ließ den Wert dann still fallen. Die Liste zeigt die Feinheit im Zahlenformat der Sprache.
- **Meldungen unten im Bild:** Liegt unter einer Meldung ein Eintrag einer offenen Auswahlliste (etwa die Auto-Sperre in den Einstellungen), wählt ein Tipp
  auf die Meldung diesen Eintrag. Bisher fing die Meldung den Tipp ab. „Rückgängig“ bleibt antippbar, alles andere unter der Meldung bleibt geschützt.
- **Interne Textsuche:** Die Passphrase und das Geheimnis des Fingerabdruck-Entsperrens bleiben in einigen Randfällen nicht mehr als zuletzt durchsuchter
  Text einer internen Textsuche der JavaScript-Engine im Speicher stehen (nach dem Fingerabdruck-Entsperren, nach der Stärke-Anzeige, nach einem Fehler beim
  Einrichten oder beim Passphrasenwechsel). Die Stärke-Anzeige wechselt jetzt mit der Sprache.
- **Linux-Desktop, Mittelklick-Auswahl:** Weitere Fälle, in denen markierter Text nach der 30-Sekunden-Frist oder dem Sperren in der Auswahl stehen blieb,
  sind behoben: Markieren über den Rand eines Feldes, des Handbuchs oder des Nachlass-Blatts hinaus bei ruhender Maus (Chromium rollt dann weiter),
  Sperren bei gehaltener Maustaste, Zurückziehen der Maus bis zum Anfang und Fensterwechsel mit gehaltener Maustaste in einem Passphrase-Feld.
- **Linux-Desktop, Handbuch und Nachlass-Blatt:** nur noch ein Scrollbalken. Bisher zeigte die Seite dahinter ihren eigenen daneben.
- **Bauen und Veröffentlichen:** Die App wird aus einem sauberen Abbild des Versionsstands gebaut, die npm-Pakete genau nach der Sperrdatei, das App-Symbol
  ist Pflicht. Die Prüfung der fertigen Android-App ist erweitert: jede Methode der eigenen Klassen und das Teilen-Plugin im Bytecode, dazu alle Einträge
  der APK.
  Das Release-Skript prüft die Signatur der Prüfsummen mit dem Schlüssel aus dem Versions-Tag und lädt nach dem Hochladen alle öffentlichen Dateien noch
  einmal herunter, um sie mit den geprüften zu vergleichen.

## v3.11 — 2026-10-16

Kurse aus dem Backup, eine Bitte an die Tastatur und Korrekturen aus den internen Security-Audits von Alien Pass, Alien Notes und des Tresors selbst,
auf Android und am Desktop. Keine Änderung an Datei-Format, Verschlüsselung oder Berechtigungen.
- **Kurse aus dem Backup:** Beim Wiederherstellen eines `.vault`-Backups übernimmt die Übersicht jetzt die Kurse, wenn das Backup Kurse von einem
  neueren Tag hat als das Gerät, und zwar nur die ausgefüllten (ein leerer Silberkurs im Backup löscht deinen nicht). Bisher kamen sie nur in den
  Verlauf, Wert und Gewinn/Verlust rechneten weiter mit dem alten Kurs. Ein älteres Backup ändert deine Kurse nie. Die Meldung nach dem Import nennt den Tag.
- **Tastatur (Android):** Jedes Eingabefeld bittet die Tastatur-App, daraus nichts zu lernen (wie Alien Pass und Alien Notes). Gboard zeigt dann sein
  Inkognito-Symbol. Das ist nur eine Bitte: Nicht jede Tastatur hält sich daran, und mitlesen kann sie trotzdem.
- **Rückfragen:** Wer im Dialog die Maustaste drückte und erst daneben losließ (etwa beim Markieren des Textes), brach die Rückfrage ab. Jetzt bricht nur
  noch ein Klick oder Tipp ab, der schon daneben beginnt.
- **Rückgängig im Formular:** Nach „Bearbeiten“ konnte Strg+Umschalt+Z Text zurückholen, der vorher in einem verworfenen Formular getippt worden war,
  und „Speichern“ hätte ihn übernommen. Jetzt beginnt das Formular bei jedem Befüllen mit einem leeren Rückgängig-Verlauf.
- **Passphrase im Speicher:** Nach dem Einrichten und nach einem Passphrasenwechsel blieb die Passphrase als Rest einer internen Textprüfung bis zur
  nächsten Sperre im Speicher der Seite. Die App räumt ihn jetzt sofort weg, beim Abbrechen der 2FA-Einrichtung vorsorglich ebenso.
- **Linux-Desktop, Speichern:** Klartext-Exporte (Steuertool-CSV, Edelmetall-CSV, Nachlass-Anhang als `.txt` und PDF) gehen erst nach der Wahl im
  Speichern-Dialog an die Hülle. Sperrt die App, während der Dialog offen ist, wird nichts gespeichert, und ein Hinweis sagt es. Fehlermeldungen beim
  Speichern nennen den Pfad nicht mehr, nur den Fehlercode (etwa ENOENT). Vor dem Überschreiben einer vorhandenen Datei verlangt die App die Rückfrage
  jetzt auch selbst (im Flatpak fragt der Dialog des Systems ohnehin). Zwischendateien beim Speichern tragen einen zufälligen Namen (eine Härtung, im
  Alltag ohne Wirkung).
- **Backup-Vermerk:** Die App vermerkt ein Backup erst, wenn die Datei gespeichert ist. Bisher stand der Vermerk schon vorher im Tresor: Auf Android blieb er
  bei einem Schreibfehler stehen, am Linux-Desktop, wenn die App sperrte, während der Speichern-Dialog offen war, und danach abgebrochen wurde oder das Schreiben
  scheiterte. Das Backup galt dann als gemacht, und die Backup-Erinnerung verschwand. Gelingt das Speichern erst nach einer Sperre, holt die App den Vermerk beim
  nächsten Entsperren nach; scheitert es, nennt die Desktop-Fassung dann den Fehler.
- **Linux-Desktop, Mittelklick-Auswahl:** Die App löscht jetzt auch Text, den Strg+Z oder Strg+Y in einem Feld erst nach Ablauf der 30-Sekunden-Frist
  zurückholt (etwa eine überschriebene Markierung, auch aus einem Passphrase-Feld), und den 2FA-Schlüssel beim Einrichten, wenn man ihn mit der Maus zieht.
  Bisher blieb beides in der Mittelklick-Auswahl stehen.
- **Linux-Desktop, Mausrad:** Über einem angeklickten Zahlenfeld änderte das Mausrad den Wert, bei den Kursen der Übersicht wurde er sofort
  gespeichert. Jetzt nimmt das Rad dem Feld nur den Fokus, der nächste Dreh scrollt die Seite.
- **Linux-Desktop, Strg+L** sperrt auch bei kyrillischer Tastaturbelegung.
- **Linux-Desktop, Engine:** Electron 44.7.2, vorher 44.7.0 (nachgezogene Korrekturen aus Chromium, V8, ANGLE und PDFium).
- **Nachlass-Anhang (Android):** Der Knopf „Drucken“ tat in der App nichts und ist ausgeblendet. Zum Drucken bleibt „Als Datei speichern“: Im
  Teilen-Dialog eine Drucker-App oder ein Datei-Ziel wählen.
- **Handbuch und Texte:** ohne die eingestellte Browser-Version; der Hilfe-Knopf ist für Bildschirmleser auch englisch beschriftet.

## v3.10.1 — 2026-10-11

Korrekturen bei der Eingabe von Beträgen und beim Sperren, auf Android und am Desktop. Keine Änderung an Datei-Format, Verschlüsselung oder Berechtigungen.
- **Tausenderpunkt im Betragsfeld:** Die Zahlenfelder nehmen Punkt und Komma als Dezimalzeichen und verwerfen jedes weitere Trennzeichen. Wer
  „2.500“ oder „2.500,00“ eintippte, bekam ohne Warnung eine Buchung über 2,50 €, aus „1.234,56“ wurden 1,23 €. Der falsche Betrag ging in Einstand,
  Gewinn/Verlust und den Export fürs Steuertool. Jetzt weist die App einen Betrag mit mehr als zwei Nachkommastellen zurück, auch den
  EUR-Gegenwert bei USD- und CHF-Buchungen, ebenso Sats und Stückzahlen mit Trennzeichen (bisher wurden aus „21.000“ Sats 21 Sats, aus „1.000“ Stück
  ein Stück). Das abgewiesene Betragsfeld wird dabei geleert, damit man den ganzen Betrag neu eingibt: Nur den Punkt zu löschen ergäbe ein Vielfaches
  (aus „2.500,50“ würden 250.050 €), weil das Feld das Komma dahinter schon verworfen hat. Die übrigen Angaben bleiben stehen. Gewicht je Stück
  und Feinheit prüft die App nicht, dort sind mehr Stellen normal.
- **Kurse:** Einen BTC-Kurs oder einen Gold- oder Silberkurs je Unze mit mehr als zwei Nachkommastellen (etwa „74.091,07“) übernimmt die App nicht
  mehr. Unter den Kursfeldern steht eine Warnung, es gilt weiter der vorige Kurs, und es entsteht kein Preisstand für die Wertlinie. Die Kurszeile aus
  Mission Control war nie betroffen.
- **Sats im Formular:** Wer eine Menge in Sats eintippte und vor dem Speichern in der Übersicht die Anzeige auf BTC umstellte, buchte die Zahl als BTC
  (aus 21000 Sats wurden 21000 BTC). Jetzt rechnet die App den Wert im Formular mit um. Steht dort eine Sats-Zahl mit Trennzeichen, rechnet sie nicht um,
  sondern meldet es, auch beim Umschalter über dem Feld.
- **Sperren:** Nach dem Einrichten oder einem Passphrasenwechsel konnte die Passphrase als Rest einer internen Textprüfung im Speicher der Seite liegen
  bleiben, auch nach dem Sperren. Die App räumt diesen Rest jetzt beim Sperren weg.
- **Platzhalter und Handbuch:** Das Betragsfeld zeigt „z.B. 2500,00“, das Handbuch nennt die Regel.
- **Alte Buchungen prüfen:** Wer Beträge mit Tausenderpunkt eingetippt hat, findet in der Liste verdächtig kleine Beträge (etwa 2,50 € statt
  2.500,00 €) und korrigiert sie über „Bearbeiten“. Buchungen mit mehr Nachkommastellen, etwa aus einem CSV-Import, lassen sich weiter
  bearbeiten, solange der Betrag unverändert bleibt.

## v3.10 — 2026-10-11

Sicherheitskorrektur für die Desktop-Fassung (Linux), dazu eine aktuelle Engine. Keine Änderung an Datei-Format, Verschlüsselung, Berechtigungen oder
Buchungen. Das Netz war nie beteiligt, die App hat weiterhin keinen Netzzugang: Betroffen war die Mittelklick-Auswahl, die unter X11 jedes laufende
Programm lesen kann. Wer in Klipper Markierungen in den Verlauf übernehmen lässt (nicht die Voreinstellung), sollte diesen Verlauf leeren. Auf Android
ändert sich nur der Scrollbalken (letzter Punkt).
- **Desktop — Strg+A außerhalb eines Textfeldes:** Bei entsperrter App markierte Strg+A ohne Fokus in einem Textfeld die ganze Seite, je nach Ansicht
  samt Beständen, Bezugsquellen, Notizen und den Werten im Verlauf. Unter Linux landet jede Markierung in der Mittelklick-Auswahl, und genau diese
  Markierung löschte die App weder nach 30 Sekunden noch beim Sperren. Auf dem Sperrbildschirm markierte Strg+A im leeren Passphrase-Feld die ganze
  Sperrseite. Jetzt übernimmt die App Strg+A selbst: In einem gefüllten Text- oder Zahlenfeld markiert Strg+A wie gewohnt dessen Inhalt, sonst nichts,
  auch bei nicht-lateinischer Tastaturbelegung. Auch diese Markierung löscht die App nach 30 Sekunden und beim Sperren, selbst wenn man Strg vor dem A
  loslässt.
- **Desktop — Beträge, Mengen und Kurse:** Was in diesen Zahlenfeldern markiert war, auch nach einem Klick auf die Pfeile im Feld, blieb bisher ohne
  Frist in der Mittelklick-Auswahl, und Strg+C und Strg+X kopierten es ohne KDE-Markierung und ohne späteres Löschen. Jetzt behandelt die App
  Zahlenfelder dabei wie Textfelder. Ausnahme: Steht im Feld etwas anderes als die reine Zahl (etwa „2500,“, „+5“ oder eine ungültige Eingabe) und
  klickt man dann auf die Pfeile, bleibt dieser Text bis zur nächsten Markierung stehen.
- **Desktop — Markierung mit der Maus:** Reichte eine Markierung über Knöpfe oder Felder hinweg, über das Diagramm im Verlauf, endete sie in der Lücke
  zwischen zwei Absätzen oder enthielt sie geschützte Leerzeichen, blieb sie bisher ebenfalls stehen. Jetzt löscht die App auch sie nach 30 Sekunden
  und beim Sperren. Dafür lässt sich das Diagramm am Desktop markieren wie anderer Text, und die Wertanzeige bleibt aus, solange die Maustaste
  gedrückt ist, und ändert sich nicht, solange eine Markierung über dem Diagramm liegt. Ausnahme: Reicht eine Markierung über das Datumsfeld im
  Formular, bleibt sie bis zur nächsten Markierung stehen (das angezeigte Datum kann die App nicht lesen).
- **Desktop — Electron 44.7.0** (vorher 44.5.1): enthält die seither nachgereichten Sicherheitskorrekturen aus Chromium und V8.
- **Scrollbalken:** Der Neon-Balken gilt jetzt nur noch bei Maus oder Trackpad (Desktop). Auf Touch-Geräten gilt überall, auch in Menüs und Dialogen,
  der schmale Balken des Systems.

## v3.9 — 2026-10-09

Aktuelle Kurse lassen sich jetzt aus Mission Control übernehmen, statt sie abzutippen. Der Tresor bleibt dabei ohne Netz: die Kurse kommen nur über
Kopieren und Einfügen. Am Datei-Format, an der Verschlüsselung und an deinen Buchungen ändert sich nichts.
- **Kurszeile aus Mission Control:** In Mission Control (alien-investor.org) kopiert die Karte „Sachwert-Tresor · Kurse kopieren“ eine Zeile mit dem
  Bitcoin-Kurs in Euro und dem Gold- und Silberpreis in Euro je Unze. In der Übersicht fügst du sie ins neue Feld „Kurszeile aus Mission Control“ ein.
  Der Tresor zeigt Abrufzeit und Werte und übernimmt sie erst nach „Übernehmen“; Preise, die in der Zeile fehlen, bleiben, wie sie sind. Liegt der
  Abruf mehr als einen Tag zurück, steht ein Hinweis dabei. Die Rückfrage öffnet nur das Einfügen; bei einer von Hand getippten Zeile öffnet Enter sie.
  Die Wertlinie im Verlauf bekommt wie bei der Handeingabe einen Stand für heute.
- **Umrechnung nur in Mission Control:** Gold und Silber sind dort COMEX-Futures in US-Dollar (nicht der Spotpreis) und werden mit dem angezeigten
  USD/EUR-Kurs umgerechnet. Der Kurs steht zur Kontrolle im Dialog, gespeichert wird er nicht. Der Tresor rechnet weiterhin nie selbst zwischen
  Währungen um. Mission Control kopiert nur Kurse, deren Abruf höchstens 6 Minuten zurückliegt, und lädt sonst erst neu.
- **Streng beim Lesen:** Zeilen mit anderem Aufbau, Komma statt Punkt oder einem Wert außerhalb plausibler Grenzen werden mit einer Meldung
  abgewiesen (bei einer Grenze mit dem betroffenen Kurs), ohne dass sich etwas ändert. Das Format steht im README, die Zeile lässt sich auch aus
  eigener Quelle erzeugen.

## v3.8 — 2026-10-04

Kleine Korrekturen an der Zwischenablage der Linux-Desktop-Fassung, nachgezogen aus Alien Notes 1.8 und Alien Pass 1.19. Am Datei-Format, an der
Verschlüsselung und an deinen Buchungen ändert sich nichts; auf Android ändert sich am Verhalten nichts (nur die Versionsnummer).
- **Desktop — Markierung nach einem Klick neben ein anderes Feld:** Stand in einem anderen Feld noch eine alte Markierung (etwa in der Bezugsquelle,
  in der Notiz oder in einem Passphrase-Feld), konnte ein Klick links neben oder knapp über dieses Feld die App dazu bringen, dessen Inhalt statt des
  eben markierten Texts zu melden. Der markierte Text blieb dann in der Mittelklick-Auswahl liegen, auch nach dem Sperren. Die Hülle merkt sich jetzt
  die letzten acht Markierungen statt nur einer.
- **Desktop — markierte Passphrase beim Fensterwechsel:** Beim Passphrase-Wechsel und bei der Passphrase eines Backup-Imports leert der Wechsel in ein
  anderes Fenster die getippten Felder, eine dort markierte Passphrase blieb aber bis zum Ablauf der 30 Sekunden in der Mittelklick-Auswahl. Jetzt
  verschwindet sie mit, sofern nicht gerade eine Kopie der App in ihrer Frist liegt (dann gilt deren Frist für beides). Markierter Text in der Tabelle
  oder im Eintragsformular bleibt beim Fensterwechsel wie bisher per Mittelklick einfügbar.
- **Desktop — kleinere Härtungen:** Jeder Zugriff auf die Zwischenablage hat jetzt eine eigene Frist, Zwischenablage und Mittelklick-Auswahl werden
  unabhängig voneinander geräumt: ein hängendes fremdes Programm hält das Löschen nicht mehr auf, und was nicht sofort gelöscht werden kann, holt die
  Hülle selbst nach. Kommt eine Kopie zu spät an, meldet die App „Manuell kopieren“ und löscht sie gleich wieder. Beim Beenden wird das letzte Löschen
  abgewartet und, falls es nicht alles erwischt hat, direkt nachgefasst, zusammen höchstens etwa 5 Sekunden.
- **Zahlenfelder im Neon-Look:** Die Pfeile zum Hoch- und Runterzählen (etwa bei „Bezahlt“) und das Kalender-Symbol im Datumsfeld waren am Desktop
  grau wie im Standard-Browser; jetzt in den Farben der App. Bedienung unverändert (Android zeigt die Pfeile nicht).
- **Handbuch:** nennt jetzt die Klipper-Einstellung „Auswahl und Zwischenablage synchronisieren“, mit der jede Kopie zusätzlich in der
  Mittelklick-Auswahl landet; die App löscht sie dort mit (seit 3.7). Im Eintrag zu 3.7 stand der Name der Einstellung falsch.

## v3.7 — 2026-10-03

Android und Linux-Desktop. Schwerpunkt Desktop: markierte Passphrasen bleiben nicht mehr in der Linux-Auswahl liegen. Keine Änderung an
Tresor-Format, Verschlüsselung, Berechtigungen oder Daten.

- **Desktop — Markierter Text wird wieder gelöscht:** Unter Linux (X11) landet markierter Text sofort in der Auswahl, ein Mittelklick fügt ihn
  in jedem Programm ein — auch aus einem verdeckten Passwortfeld. Schon ein Tab in die ausgefüllte Passphrase markiert sie ganz. Die App meldet
  jede Markierung jetzt der Desktop-Hülle und löscht sie nach 30 Sekunden, beim Sperren, beim Entsperren (Markierung vom Sperrbildschirm), beim
  Minimieren oder Fensterwechsel im gesperrten Zustand und beim Beenden. Gelöscht wird nur, was noch von der App stammt. Muster aus Alien Notes und Alien Pass.
- **Desktop — Kopien:** Strg+C und Strg+X in der App kopieren jetzt wie der Kopieren-Knopf: für KDE als Passwort markiert (Klipper übernimmt
  es nicht in den Verlauf) und nach 30 Sekunden gelöscht. Vorher kopierte Strg+C ohne Markierung und ohne Löschen. Der 2FA-Schlüssel wird
  ebenfalls nach 30 Sekunden gelöscht (vorher erst beim Sperren), und zwar auch aus der Auswahl: Klipper kann jede Kopie zusätzlich dorthin
  spiegeln (Einstellung „Auswahl und Zwischenablage synchronisieren“). Auf dem Sperrbildschirm kopiert Strg+C ebenso mit Frist; beim Entsperren wird gelöscht.
- **Desktop — Auge:** Wer eine Passphrase markiert und dann aufdeckt, bekommt keine Klartext-Markierung mehr; der Cursor steht am Ende.
- **Desktop — Spendenlink sichtbar:** öffnet sich im System-Browser. Die Hülle lässt genau die Spendenseite (Deutsch/Englisch) durch, höchstens
  einmal je Sekunde; jede andere Adresse verpufft. Auf Englisch zeigt der Link jetzt auch in der Android-App auf die englische Seite.
- **Scrollbalken im Neon-Look** statt Grau (Desktop; Android blendet sie aus).
- **Stärke-Anzeige:** Wird eine angefangene Passphrase beim Fensterwechsel bzw. im Hintergrund geleert, verschwindet jetzt auch die
  Stärke-Anzeige darunter.

## v3.6.4 — 2026-09-30

Kleiner Fix für die Desktop-Fassung, eine neuere Engine und ein eigener Download-Ort. Keine Änderung an Tresor-Format, Verschlüsselung,
Berechtigungen oder Daten.

- **Desktop — Cursor beim Auge:** Wer beim Tippen einer Passphrase aufs Auge klickte, um sie kurz anzusehen, fand den Cursor danach am
  Zeilenanfang, und die nächsten Zeichen landeten vorne. Cursor und Markierung bleiben jetzt beim Aufdecken und Verdecken stehen.
- **Desktop — Electron 44.5.1** (vorher 44.4.3): enthält die seither nachgereichten Sicherheitskorrekturen aus Chromium und V8.
  Das Archiv ist wie bisher per Hash gepinnt.
- **Eigene Download-Adresse:** `https://api.alien-investor.org/downloads/sachwert-tresor/` ist jetzt der Hauptweg, für Obtainium und
  Zap Store. GitHub bekommt jedes Release weiter als Spiegel; wer dort eingetragen ist, muss nichts tun. Einrichtung in Obtainium: README.

## v3.6.3 — 2026-09-29

Android und Linux-Desktop. Wartungsrelease: strengerer Import, aktuelle Android-Brücke, neuer Download-Ort.

- **CSV-Import strenger:** Eine CSV mit Werten wie `1e309` legte bisher eine Buchung mit unendlichem Betrag bzw. unendlicher Menge an
  (nach dem Speichern leer), Daten wie `2025-02-30` wurden übernommen und die Quelle war nicht in der Länge begrenzt. Solche Zeilen gelten
  jetzt als unbrauchbar und werden nicht importiert, die Quelle wird auf 200 Zeichen gekürzt. Gefunden von einem neuen Zufallstest, der
  20.000 erzeugte CSV-Dateien durch den Import schickt.
- **`.vault`-Import prüft das Datum:** Buchungen mit einem Datum, das es nicht gibt, werden beim Zusammenführen eines Backups abgewiesen
  (vorher wurde nur die Form geprüft). Bestehende Daten bleiben unverändert.
- **Android-Brücke Capacitor 6.2.2:** schließt einen internen Weg, über den fremde Inhalte am Ursprung der App hätten landen können. Ohne
  INTERNET-Berechtigung war das beim Tresor kaum erreichbar; übernommen, damit die App auf dem gepflegten Stand bleibt.
- **Reste der eingestellten Web-Version entfernt:** kein Service Worker und kein Web-Manifest mehr im Code. Die App verhält sich unverändert.
- **Neuer Download-Ort:** Releases liegen jetzt auf GitHub (`github.com/Alien-Investor/sachwert-tresor/releases`), zusätzlich unter
  `api.alien-investor.org/downloads/sachwert-tresor/`. Obtainium-Nutzer tragen die GitHub-Adresse als neue Quelle ein; Zap Store ist bereits
  umgestellt. Signatur-Fingerprint und GPG-Schlüssel bleiben gleich.

## v3.6.2 — 2026-09-26

Nur Android. Nacharbeit zur Autofill-Ausnahme aus v3.6.1 (Querfund aus dem Diff-Review von Alien Pass v1.15, Schwere niedrig).

- **Kein Absturz mehr über fremde Autofill-Extras:** Seit v3.6.1 bekommt die WebView keinen AutofillManager. Android liest beim Schließen der
  App aber zwei Autofill-Extras aus dem Start-Intent und greift dann ohne Prüfung auf diesen Manager zu. Eine andere App hätte den Tresor mit
  diesen Extras starten und beim Schließen abstürzen lassen können. Die App entfernt beide Extras jetzt gleich beim Start und bei jedem neuen
  Intent. Daten waren nie betroffen.
- **Build prüft die fertige APK:** Neben dem erzeugten Java prüft `build-apk.sh` jetzt auch den Bytecode der MainActivity auf alle
  Autofill-Hebel und bricht ab, wenn einer fehlt.

## v3.6.1 — 2026-09-26

Nacharbeit aus dem gezielten internen Security-Audit zu v3.6 (kein Fund über „niedrig“, nichts davon betrifft Verschlüsselung oder Daten).

- **CSV-Import mit Deckeln wie in Alien Pass:** höchstens 20 MiB, 40.000 Zeilen und 10.000 Buchungen im Tresor; die Größe wird vor dem Lesen
  geprüft, der Zeilendeckel beim Einlesen, der Buchungsdeckel vor dem Einfügen (nichts wird halb übernommen). Die Dubletten-Prüfung ist jetzt
  linear statt quadratisch — eine große CSV fror die App vorher für Minuten ein, und die Auto-Sperre kam erst danach.
- **Kein fremdes Autofill mehr (Querfund aus dem Gerätetest von Alien Pass, im Tresor genauso beobachtet):** Die WebView meldete jedes
  Passwortfeld an das Android-Autofill-Framework; ein anderer Passwort-Manager als Autofill-Dienst bot sich im Passphrase-Feld des
  Backup-Imports an und konnte anbieten, die Passphrase zu speichern. `autocomplete="off"` hält das nicht auf, darum jetzt nativ: Die App
  nimmt ihre Felder vom Autofill-Framework aus: Die WebView bekommt keinen AutofillManager mehr (zwei kleine Stücke in der MainActivity, wie
  bisher im Klartext in `patch-hardening.mjs`; am Gerät geprüft in Alien Pass v1.13).
- **Lesefehler werden gemeldet:** Wurde die gewählte Datei zwischen Auswahl und Entsperren geändert oder ersetzt (z.B. durch Syncthing), liest
  der Browser sie nicht mehr. Vorher blieb es still, jetzt steht „Datei konnte nicht gelesen werden — bitte erneut wählen.“ Gilt für CSV und `.vault`.
- **Kleinigkeiten:** Eine zurückgestellte Uhr verlängert den gemerkten Dateiverweis nicht mehr; ein Verweis verfällt bei einer Neu-Einrichtung;
  eine Sperre mit erneutem Entsperren während des Lesens verwirft die CSV. Wortlaut in Handbuch, README und CHANGELOG: nach dem Entsperren
  „läuft der Import weiter“ (beim `.vault` folgt die Passphrase der Datei), und die Sperr-Regel ist korrekt beschrieben.

## v3.6 — 2026-09-26

Ein Gerätetest-Fund aus der Schwester-App Alien Pass, hier nachgezogen. Am Tresor-Format, an der Verschlüsselung und an deinen Daten ändert
sich nichts; Android und Linux-Desktop bekommen dieselbe App.

- **Import bei Sperre während des Datei-Pickers war unmöglich.** Der Datei-Picker ist eine eigene Android-Ansicht (am Desktop der Dateidialog des
  Systems); läuft währenddessen die Auto-Sperre ab, kam die gewählte Datei in eine gesperrte App: Eine CSV wurde still verworfen, ein
  `.vault`-Backup trotz Sperre eingelesen. Jetzt merkt sich die App nur den Verweis auf die Datei (gelesen wird nichts, solange die App zu
  ist), zeigt auf dem Sperrbildschirm „Datei gewählt — zum Importieren entsperren“ und importiert nach dem Entsperren genau diese Datei im
  Tab „Export & Sync“ (bei einem `.vault`-Backup folgt dort die Passphrase der Datei). Gilt für `.vault`-Backups und CSV. Der Verweis verfällt
  nach fünf Minuten ohne Entsperren. Die Sperr-Regel selbst bleibt unverändert (Auto-Sperre nach Inaktivität bzw. Wegzeit); nach dem Sperren
  ist kein Schlüssel im Speicher.
- Handbuch DE/EN (Erste Schritte, Backup & Sync) und README ergänzt.

## v3.5 — 2026-09-26

Rückfragen im eigenen Look und „Rückgängig“ nach dem Löschen. Am Tresor-Format, an der Verschlüsselung und an deinen Daten ändert sich nichts;
Android und Linux-Desktop bekommen dieselbe App.

- **Rückfragen erscheinen als eigener Dialog in der App, nicht mehr als Android-Systemdialog (intern gefunden beim Gerätetest der Schwester-App
  Alien Notes).** Der Systemdialog erbt den Screenshot-Schutz der App nicht: Ein Screenshot bei offener Rückfrage zeigte den Dialogtext, während
  die App dahinter schwarz blieb. Jetzt liegt jede Rückfrage (Buchung löschen, mögliches Duplikat, 2FA oder Fingerabdruck abschalten, lokale
  Daten löschen) im Fenster der App und wird wie alles andere geschützt. Jeder Dialog trägt seinen eigenen Knopf („Löschen“, „Trotzdem
  eintragen“, „Deaktivieren“, „Tresor löschen“) statt eines nackten „OK“; die Löschnachfrage nennt Datum, Richtung und Menge der Buchung.
  Escape oder ein Tipp daneben bricht ab, eine Sperre während der Frage lässt die Antwort verfallen.
- **„Rückgängig“ nach dem Löschen.** Der Hinweis „Gelöscht“ bekommt für sechs Sekunden einen Knopf, der die Buchung sofort an ihre Stelle
  zurückholt. Für „Lokale Daten löschen“ gibt es das bewusst nicht — dort bleibt die Rückfrage.
- Kleinigkeiten: Der Leuchtschein im Kopf der App ragt auf schmalen Bildschirmen nicht mehr über den Rand; die Meldung „automatisch gesperrt“
  bleibt nach der Sperre stehen.
- Linux-Desktop: keine Änderung an der Hülle, Bundle `sachwert-tresor-3.5-linux-x86_64.flatpak` mit derselben App.

## Hinweis — 2026-09-24: Web-Version eingestellt

Den Sachwert-Tresor gibt es ab sofort nur noch als App: Android (Zap Store, APK auf Codeberg) und Linux-Desktop (Flatpak). Die bisherige
Browser-Version unter `api.alien-investor.org/tresor/` ist abgeschaltet, weil nur die Apps die volle Härtung bieten (keine
Internet-Berechtigung, FLAG_SECURE, Flatpak ohne Netz). Wer dort noch Einträge hatte: Die Daten lagen nur im eigenen Browser, nie auf dem
Server. Bis zum 31.10.2026 lässt sich dort eine alte Version nur zum Exportieren öffnen; die `.vault`-Datei dann in der App importieren.
Am Tresor-Format und an der Verschlüsselung ändert sich nichts.

## v3.4 — 2026-09-23

Sicherheits-Korrektur beim Wiederherstellen. Am Tresor-Format, an der Verschlüsselung und an deinen Daten ändert sich nichts.

- **Ein Backup bringt die 2FA-Hürde nicht mehr mit.** Bisher konnte eine `.vault`-Datei beim Wiederherstellen nach Rückfrage die Aegis-Hürde
  aktivieren. Wer den Aegis-Eintrag nicht mehr hatte, sperrte sich damit aus dem eigenen Backup aus. Jetzt gilt die Hürde nur auf dem Gerät, auf
  dem du sie einrichtest — wie bei Alien Pass. Der Import führt Buchungen und Preisstände zusammen und lässt 2FA unverändert. Ein Backup bleibt
  damit immer der Notausgang: neu einrichten, importieren, kein Code nötig. Wer denselben Aegis-Eintrag bisher per Backup auf ein zweites Gerät
  gebracht hat, richtet 2FA dort künftig getrennt ein.
- Einstellungen und Handbuch sagen das jetzt ausdrücklich („gilt nur auf diesem Gerät — Backups tragen sie nicht mit“).
- Linux-Desktop: keine Änderung an der Hülle, Bundle `sachwert-tresor-3.4-linux-x86_64.flatpak` mit derselben App.

## v3.3 — 2026-09-23

Der Sachwert-Tresor gibt es jetzt auch für den **Linux-Desktop** — derselbe Code wie im Browser und in der Android-App, verpackt mit Electron
als Flatpak (x86_64, Muster Alien Pass v1.8). Am Tresor-Format, an der Verschlüsselung und an deinen Daten ändert sich nichts; Backups
laufen zwischen Handy, Browser und Desktop in beide Richtungen.

- **Linux-Desktop (Flatpak) ohne Netz und ohne Dateizugriff.** Das Flatpak hat keine Netzwerk-Berechtigung und keinen Zugriff auf deine
  Dateien — nachprüfbar mit `flatpak info --show-permissions org.alieninvestor.tresor`. Backup, Import, CSV-Export und Nachlass-Anhang laufen
  über den Dateidialog des Systems, der nur die gewählte Datei freigibt. Der Tresor liegt als Datei (Rechte 600) unter
  `~/.var/app/org.alieninvestor.tresor/data/`, atomar geschrieben. Die Hülle ist gehärtet wie bei Alien Pass: Chromium-Sandbox im Flatpak-Käfig,
  Renderer ohne Node, Electron-Fuses, keine Fernsteuerung, keine DevTools, kein Menü; toter Proxy und Anfrage-Filter als zweite Netzschicht.
- **Nachlass-Anhang als PDF** (nur Desktop): Statt Drucken speichert die Desktop-Fassung das Blatt über den Speichern-Dialog als PDF —
  im Käfig gibt es keinen Drucker. Klartext, danach löschen.
- **Zwischenablage am Desktop:** Der kopierte 2FA-Schlüssel ist für KDE als Passwort markiert (Klipper übernimmt ihn nicht in den Verlauf) und
  wird beim Sperren und Beenden gelöscht. Mit der Maus markierter Text wird bewusst nicht überwacht (anders als in Alien Pass): der Tresor
  zeigt keine Passwörter.
- **Sperren am Desktop:** Strg+L sperrt sofort. Minimieren gilt als Hintergrund, ein Fensterwechsel leert nur getippte Passphrasen. Bei
  Bildschirmsperre und Ruhezustand sperrt die App nicht von selbst (im Flatpak erfährt sie davon nichts) — Systemsperre plus kurze
  Inaktivitäts-Sperre nutzen. Kein Fingerabdruck, kein Schutz vor Bildschirmfotos, die Browser-Engine liefert die App selbst mit.
- **Verteilung:** Bundle + `SHA256SUMS` + `SHA256SUMS.asc` im Codeberg-Release, GPG-signierte Prüfsumme mit dem Release-Schlüssel von
  Alien Investor (`100F 9E25 BFAE A807 DBC3 57D7 50C0 D785 83BF CB81`, `alien-investor-release-key.asc` im Repo und auf alien-investor.org).
  Nicht auf Flathub, Update = deinstallieren + neu installieren (Daten bleiben). Anleitung im README.
- **Browser und Android:** Handbuch um den Desktop-Abschnitt ergänzt (nur in der Desktop-Fassung sichtbar); Speichern-Fehler nennt jetzt
  auch „Datei nicht schreibbar“. Sonst unverändert.
- **Taskleiste:** Das Fenster trägt ein eigenes Icon und ist dem Starter zugeordnet (Alien Pass v1.8 zeigt dort noch ein Standard-Icon; Korrektur folgt).
- Intern: Weiche `DESK` in `app.js` (Tresor-Zugriff nur über `vaultGet/vaultSet/vaultDel`, Hintergrund über `onHidden/onShown`), Hülle in
  `desktop/` (Klartext, auditierbar), Suiten `verify-desk.mjs` (Stub-Brücke) und `verify-desktop.mjs` (echte Hülle).

## v3.2 — 2026-09-23

Pflege-Update für den Fingerabdruck der Android-App (Wartungsstand aus Alien Pass v1.8 übernommen). Am Tresor-Format,
an der Verschlüsselung und an deinen Daten ändert sich nichts. Die Web-Version bekommt nur die neuen Handbuch-Texte.

- **Android: Schalter „Auch nach einem Neustart des Handys mit Fingerabdruck entsperren“** (ab Werk aus). Bisher verlangte die App nach jedem
  Neustart einmal die Passphrase — GrapheneOS startet ab Werk nach 18 Stunden Sperre von selbst neu, wer den Zähler kürzer stellt, tippte sie
  entsprechend oft. Der Haken lässt sich nur beim Aktivieren des Fingerabdrucks setzen; die Wahl steckt im Fingerabdruck-Slot selbst, ist dort
  mitauthentisiert und nur durch Deaktivieren und erneutes Aktivieren änderbar. Unverändert: Passphrase nach einem Passphrase-Wechsel, Warnung
  bei neuem Fingerabdruck im System, „Jetzt sperren“ als Riegel. Die Einstellungen und das Handbuch erklären, wovor der Neustart-Zwang schützt
  und was der Haken davon aufgibt.
  **Nach dem Update** verlangt die App einmal die Passphrase, als wäre das Handy neu gestartet worden, und richtet den Fingerabdruck danach
  von selbst wieder ein: Die Neustart-Erkennung nutzt jetzt den Boot-Zähler von Android statt der Kernel-Kennung, die nicht auf jedem Gerät
  lesbar ist. Ein bestehender Slot passt darum einmalig nicht mehr.
- **Fingerabdruck prüft die Tresordatei vollständiger (intern gefunden, niedrig).** Der Fingerabdruck-Slot ist an den Passphrase-Slot der Datei
  gebunden; bisher deckte der Abgleich nur den verschlüsselten Teil, nicht den Zufallswert daneben. Eine dort veränderte Datei konnte per
  Fingerabdruck still geöffnet und beim nächsten Speichern so zurückgeschrieben werden, bis die Passphrase nicht mehr passte. Jetzt meldet die App
  „Datei geändert“. Das braucht Zugriff auf die App-Daten des Handys — ein Backup von davor stellt alles wieder her. Bestehende Slots laufen weiter.
- **Android: eine von Hand veränderte Fingerabdruck-Slot-Datei** meldet sich als Manipulation mit bleibender Warnung statt als „Sensor
  vorübergehend nicht verfügbar“.
- Kästchen im Neon-Look aus dem Design-Kit (bisher gab es im Tresor keins).
- Intern: Testbatterie um den Schalter, die vollständigere Datei-Prüfung und die Manipulationsmeldung erweitert; der CSV-Import-Test liest jetzt
  eine eingecheckte Demo-Datei. Die Änderungen sind durch das interne Security-Audit run-8 von Alien Pass geprüft, der Tresor übernimmt sie
  wortgleich.

## v3.1.1 — 2026-09-21

Reine Darstellungskorrektur. Am Tresor-Format, an der Verschlüsselung und an deinen Daten ändert sich nichts.

- **Passwortfeld bleibt dunkel, wenn ein Passwortmanager es ausfüllt.** Füllte ein Passwortmanager
  (z.B. Proton Pass) die Passphrase per Autofill ein, legte das System ein helles Feld darüber. Das Feld
  behält jetzt Hintergrund und Schriftfarbe der gewählten Darstellung.

## v3.1 — 2026-09-20

Kleines Pflege-Update aus dem Praxistest. Am Tresor-Format und an der Verschlüsselung ändert sich nichts.

- **Verlauf: kein versehentliches Markieren mehr.** Wer mit dem Finger über die Grafik fuhr, löste die
  Textauswahl des Systems aus (Kopieren/Alles auswählen). Die Grafik ist jetzt davon ausgenommen,
  waagerechtes Wischen bewegt nur noch den Tooltip, senkrechtes Scrollen bleibt wie gewohnt.
- **Verlauf: Legende unter der Grafik.** Im Reiter „Netto investiert“ stehen zwei Linien: durchgezogen
  der **Wert** aus deinen selbst gepflegten Preisen, gestrichelt dein **Einstand**. Die Legende erscheint,
  sobald beide Linien da sind. Die Wertlinie beginnt erst am Tag deines ersten Preisstands.
- **Verlauf: Wertlinie liegt obenauf.** Liegen Wert und Einstand fast gleichauf, verschwand die Wertlinie
  bisher unter den Strichen des Einstands.
- **Nachlass-Blatt: klarerer Verwahrhinweis.** Kopf und Warnhinweise sagen jetzt „getrennt von
  Existenzhinweis **und Zugangsanleitung** verwahren“ (vorher nur „getrennt vom Existenzhinweis“).

## v3.0 — 2026-09-19

> **Vor dem Update ein Backup exportieren** (Export & Sync → Backup erstellen). Beim ersten
> Entsperren nach dem Update stellt der Tresor seine Verschlüsselung um — abgesichert, aber eine
> Einwegtür: Ältere App-Versionen können den umgestellten Tresor danach nicht mehr öffnen.
> Alte `.vault`-Backups bleiben in v3.0 dauerhaft importierbar.

Stärkere Verschlüsselung, Fingerabdruck-Entsperren, Fehlversuchs-Bremse:

- **Argon2id statt PBKDF2.** Der Schlüssel wird jetzt mit Argon2id aus der Passphrase abgeleitet
  (64 MiB Speicher, 3 Durchgänge). Jeder Rateversuch kostet damit Arbeitsspeicher, was Durchprobieren
  auf Grafikkarten und Spezialchips deutlich teurer macht. Argon2id stammt aus der quelloffenen
  Bibliothek hash-wasm (MIT, 4.12.0), fest eingebunden und beim Build per SHA-256 geprüft.
- **Neues Dateiformat mit Datenschlüssel.** Die Daten verschlüsselt ein zufälliger Datenschlüssel,
  die Passphrase schützt nur diesen. Ein Passphrase-Wechsel erneuert beide.
- **Automatische Umstellung.** Ein Tresor aus einer älteren Version wird beim ersten Entsperren
  umgestellt (bei aktiver 2FA erst nach dem Code). Geschrieben wird erst, nachdem die neue Datei zur
  Probe entschlüsselt wurde; bis zum nächsten Entsperren bleibt, wenn der Speicher reicht, eine Sicherungskopie des alten Stands.
  Danach empfiehlt die Übersicht ein frisches Backup im neuen Format.
- **Fingerabdruck-Entsperren** (nur Android-App, optional, in den Einstellungen). Bequem, aber
  erzwingbar und kein zusätzlicher Faktor. Die Passphrase wird wieder verlangt nach jedem Neustart,
  nach einem Passphrase-Wechsel (dann ist der Fingerabdruck aus), nach „Jetzt sperren“ und sobald in
  Android ein neuer Fingerabdruck registriert wird — dann schaltet die App den Fingerabdruck ab und
  zeigt eine Warnung, bis du sie gelesen hast.
- **Fehlversuchs-Bremse.** Ab dem 3. falschen Versuch (Passphrase oder 2FA-Code) wächst eine
  Wartezeit bis 30 Sekunden, auch über einen Neustart der App hinweg.
- **Einzige System-Berechtigung ist jetzt `USE_BIOMETRIC`** (dazu `USE_FINGERPRINT`, von der App auf
  Android bis 8.1 beschränkt). Weiterhin **keine INTERNET-Berechtigung**. Neu: Tresor-Daten werden
  auch beim Handywechsel nicht mitkopiert. Der Build prüft die fertige APK und bricht bei jeder
  anderen Berechtigung ab.
- Verständlichere Fehlermeldungen: eine kaputte oder fremde Datei heißt jetzt „keine gültige
  Tresor-Datei“ statt „falsche Passphrase“; reicht der Speicher für Argon2id nicht, sagt die App das.
- Nach einem Fehlversuch oder beim Wechsel in den Hintergrund bleibt keine getippte Passphrase mehr
  im Eingabefeld stehen.

Geprüft durch zwei interne Security-Audits (davon eines über die gesamte Version) und Gerätetests
auf GrapheneOS.

## v2.12 — 2026-09-19

Vermögensentwicklung im Verlauf-Tab deutlich ausgebaut:

- **Wertlinie neben der Einstandslinie.** Sobald du in der Übersicht Preise pflegst, merkt sich der
  Tresor jede Änderung mit Datum (ein Stand je Tag) und zeichnet daraus den Wert deines Bestands
  über die Zeit — bewertet wird jeder Tag mit dem letzten Preis, den du davor eingetragen hast.
  Die Einstandslinie läuft gestrichelt daneben. **Weiterhin keine Netzabfrage**: die App holt sich
  keinen Kurs, die Kurve ist so dicht wie deine eigene Pflege, und vor deinem ersten Preisstand gibt
  es bewusst keine Wertlinie statt erfundener Zahlen.
- **Zeitraum-Umschalter** YTD · 1J · 3J · 5J · MAX. Der erste Punkt eines Fensters ist der Stand zu
  dessen Beginn, nicht die erste Buchung darin. Zeiträume ohne genug Daten sind ausgegraut.
- **Tooltip beim Antippen** mit Datum, Wert, Einstand und Differenz; auf der Karte oben zusätzlich
  Wert heute samt Gewinn/Verlust absolut und in Prozent.
- Preisstände werden beim Import einer `.vault` zusammengeführt (dein eigener Stand gewinnt), damit
  die Wertlinie einen Gerätewechsel überlebt.
- Nach dem ersten Preisstand sagt der Tresor ehrlich, dass die Wertlinie erst mit dem nächsten
  geänderten Preis entsteht, statt eine Linie anzukündigen, die noch nicht gezeichnet werden kann.
- Wer den Tresor aktualisiert, dessen bereits gepflegte Preise werden beim ersten Entsperren als
  Stand des heutigen Tages übernommen — sonst stünde im Verlauf „trage Preise ein", obwohl welche
  eingetragen sind. Die Hinweise sagen jetzt außerdem dazu, dass die sichtbare Linie der Einstand
  ist und der Wert als zweite Linie dazukommt.

Datenformat additiv erweitert (`priceHistory`), Verschlüsselung und Exporte unverändert. Ältere
Tresore öffnen wie bisher, ohne Migration.

**Sicherheitsrelevante Korrekturen aus dem Audit zu dieser Version:**

- **Sperren räumt jetzt auch die Overlays weg.** Bisher blieb ein geöffneter Nachlass-Anhang nach dem
  Sperren auf dem Schirm stehen — samt Netto-Beständen und dem Vermerk „Klasse B – vertraulich". Weil
  das Druck-CSS beim Drucken alles außer diesem Blatt ausblendet, ließ es sich am gesperrten Tresor
  vorbei sogar ausdrucken. Auslöser war der Normalfall, für den es die Auto-Sperre gibt: Blatt offen,
  Gerät weggelegt. Mit dem Sperren verschwinden jetzt Blatt, Fassungsnummer, Hilfe-Overlay und die
  eingetragenen Preise aus dem Fenster; im gesperrten Zustand ist nichts mehr druckbar.
- **Preisstände werden auf Plausibilität geprüft.** Ein Datum musste bisher nur die Form `JJJJ-MM-TT`
  haben — `9999-99-99` kam durch und zog unbrauchbare Werte durch den ganzen Verlauf, ein Datum in der
  Zukunft blieb für immer der letzte Punkt der Wertlinie und war über die Oberfläche nicht mehr zu
  entfernen. Beide Wege sind dicht: beim Eintragen (falsch gehende Geräteuhr), beim Import und beim
  Anzeigen — Letzteres heilt auch Tresore, in denen schon ein solcher Stand liegt.
- **Der Verlauf stürzt nicht mehr ab, wenn Preise ohne Buchungen gepflegt werden.** Wer zuerst Kurse
  einträgt und erst später bucht, bekam beim Öffnen des Verlaufs eine leere Fläche statt des Charts,
  dauerhaft bis zur ersten Buchung.
- **Ein gescheitertes Speichern beim `.vault`-Import wird zurückgerollt.** Bisher blieben die fremden
  Buchungen im Speicher stehen, während die App „Import fehlgeschlagen (falsche Passphrase oder
  Datei?)" meldete — die nächste beliebige Aktion hätte sie dauerhaft festgeschrieben. Jetzt wird
  zurückgerollt und der Speicherfehler beim Namen genannt.

## v2.11 — 2026-09-16

Auge im Passwortfeld (wie Alien Pass v1.5.1): Statt des Kästchens „Passphrase anzeigen“ (weiß mit blauem Haken im Android-Standard) sitzt jetzt rechts in jedem Passphrase-Feld ein Auge — beim Einrichten, Entsperren, Backup-Import und Passphrase-Wechsel. Jedes Auge zeigt nur sein eigenes Feld, Tastatur und Cursor bleiben beim Antippen im Feld. Neu: Beim Sperren gehen alle Felder wieder zu, bisher blieb ein angehaktes Kästchen stehen.

Nur Oberfläche — Datenformat, Verschlüsselung und Export sind unverändert.

## v2.10 — 2026-09-16

Eigene Auswahlfelder im Neon-Look (wie Alien Pass v1.5): Währung, KYC, Stückelung, Form, Einheit und Auto-Sperre klappten in der App als graue Android-Systemliste auf, die sich nicht gestalten lässt. Jetzt öffnet sich darunter ein eigenes Menü im Stil der App, die aktuelle Auswahl ist markiert. Schließen per Auswahl, Klick daneben oder Escape. Beim Sperren werden offene Menüs geschlossen.

Technisch bleibt das native Auswahlfeld unsichtbar als Wertspeicher erhalten — Erfassen, Bearbeiten, Export und das Datenformat sind unverändert. Das Datumsfeld öffnet weiter den Datumsdialog des Systems.

## v2.9.1 — 2026-09-13

Wartungsrelease, Robustheit beim Speichern (Querfund aus dem Sicherheitsaudit des Ausgaben-Trackers). Das Speichern merkt sich jetzt Schlüssel, Salt und Tresor-Stand vor dem Verschlüsseln und prüft sie danach:
- Wird der Tresor während des Verschlüsselns gesperrt, schreibt die App nichts. Vorher hätte sie einen Blob mit leerem Salt speichern können, der sich nicht mehr entschlüsseln lässt.
- Wird die Passphrase währenddessen geändert, bleibt der neu verschlüsselte Stand erhalten. Der ältere Schreibvorgang überschreibt ihn nicht mehr mit dem alten Schlüssel, sondern verschlüsselt mit dem neuen neu.
- Passphrase ändern: Salt und Schlüssel werden erst nach der Schlüsselableitung gemeinsam getauscht. Vorher konnte eine Einstellungsänderung während der Ableitung (einige Sekunden) einen Blob aus altem Schlüssel und neuem Salt speichern. Wird der Tresor währenddessen gesperrt, bricht der Wechsel ab, und schlägt das Speichern fehl, gilt weiter die alte Passphrase.
- Nach dem Sperren rollen Erfassen, Löschen und CSV-Import keine Einträge mehr im Arbeitsspeicher zurück (dort liegt dann ein anderer oder gar kein Tresor).

Mit der aktuellen Verschlüsselung war der Fall praktisch nicht erreichbar, trotzdem jetzt abgesichert. Kein neues Feature, keine Datenformat-Änderung.

## v2.9 — 2026-09-13

Versionsnummer sichtbar: Ganz unten in den Einstellungen steht jetzt „Sachwert-Tresor v2.9 · AES-256-GCM · PBKDF2-SHA256 (600k)" — einheitlich mit Alien Pass. Die Nummer kommt aus der Datei `VERSION` (Build setzt sie, Roundtrip-Test prüft den Abgleich).

## v2.8 — 2026-08-28

Nachlass-Anhang in der App: Der Teilen-Dialog bekam neben der `.txt`-Datei nur den Kurztext „Sachwert-Tresor Backup" mit — Drucker-Apps nehmen den Text statt der Datei und druckten deshalb ein leeres Blatt mit diesem Titel (Autor-Fund). Jetzt wird der Blattinhalt selbst als Text mitgegeben: Drucker-Apps drucken das Blatt direkt, Datei-Ziele (Proton Drive, Dateien) erhalten weiterhin die Datei. Hinweistext im Overlay entsprechend angepasst (DE/EN).

## v2.7 — 2026-08-28

Layout-Korrektur im Nachlass-Anhang (nur CSS): Die Zeile „Quelle" und andere lange Werte brachen im Blatt nicht um und liefen auf schmalen Bildschirmen aus dem Rahmen (die allgemeine Tabellenregel `nowrap` galt auch dort). Werte und Listenpunkte brechen jetzt innerhalb der Box um, die Beschriftungsspalte hat eine feste Breite.

## v2.6 — 2026-08-28

Neu: **Nachlass-Anhang** (Export & Sync). Ein Blatt mit den aktuellen Netto-Beständen für das Erben-Paket, im Aufbau des Nachlassplaners (alien-investor.org/nachlassplaner.html):
- Bitcoin netto in BTC und Sats, Gold und Silber als Netto-Feingewicht (g und oz) plus Stückelung (Stückzahl × Gewicht je Stück, Form, Feinheit), abgeleitet aus Käufen minus Verkäufen und Entnahmen.
- Kopf mit Fassungsnummer, Datum, „Ersetzt Fassung vom", Vernichtungsvermerk und Hinweisen in Erben-Sprache. Klasse B (vertraulich), getrennt vom Existenzhinweis zu verwahren.
- **Nur Mengen.** Keine Preise, keine Händler, keine Standorte: Der Nachlassplaner bleibt absichtlich blind für Beträge, dieses Blatt liegt ihm als Anlage bei. Orte gehören handschriftlich in den Planer.
- Ausgabe als Druck (Desktop, schwarz auf weiß, A4) oder als `.txt`-Datei (Handy, transient über „Teilen"). Die zuletzt benutzte Fassungsnummer merkt sich der Tresor.
- Zweisprachig (DE/EN), keine neuen Datenfelder, kein Netz.

## v2.5 — 2026-08-15

Layout-Korrekturen auf schmalen Bildschirmen (nur CSS, keine Funktionsänderung):
- **Kopfzeile:** Der Schriftzug „Sachwert-Tresor" lief auf Handy-Breiten unter den Sprach- und den Hilfe-Button. Er hält jetzt Abstand zu beiden Eckbuttons und passt unter 520 px einzeilig dazwischen; die Tagline rutscht nicht mehr in die Buttonzeile.
- **Karten-Texte:** Lange Datei- und Spaltennamen (`manual_buys.csv`, `date,btc_amount,eur_amount,note,kyc`) hatten keine Umbruchstelle und ragten aus der Karte heraus — betraf vor allem „Export & Sync" auf Englisch. Absätze, Listen und `code`-Stellen brechen jetzt innerhalb der Box um.

## v2.4 — 2026-08-14

Security-Audit run-2 Fixes (gap-fokussiert; run-1-Fixes re-validiert):
- **KDF-Agilität repariert:** `persist()` schrieb hart `blob.iter=ITER`, obwohl die Leseseite `blob.iter` honoriert — hätte bei einem künftigen ITER-Anstieg bestehende Tresore beim ersten Speichern unentschlüsselbar gemacht. Jetzt wird `KEY_ITER` (der echte Iterationswert des Schlüssels) mitgeführt und geschrieben; Lese-/Schreibpfad symmetrisch.
- **Import-DoS geschlossen:** `deriveKey` begrenzt die honorierte Iterationszahl (`clampIter`, 1…10 Mio, sonst ITER) — eine fremde `.vault` kann keine unbegrenzte PBKDF2-Rechenlast mehr erzwingen.
- **CSV-Import Rollback:** schlägt `persist()` fehl (Speicher voll), werden die neu importierten Zeilen aus dem RAM zurückgerollt (wie bei Einzeleintrag/Löschen) — keine Anzeige/Speicher-Divergenz mehr.
- **Native-Exporte gehärtet:** entschlüsselte CSV-Exporte und das 2FA-QR landen jetzt im app-internen `CACHE` (nicht world-readable) und werden nur transient geteilt, statt dauerhaft im öffentlichen `Documents`-Ordner. Verschlüsseltes `.vault`-Backup bleibt in `Documents`.
- **Build-Härtung robuster:** `patch-hardening.mjs` prüft die Manifest-Invarianten (allowBackup=false, kein INTERNET) jetzt unbedingt und bricht den Build bei Drift ab.

## v2.3 — 2026-08-14

Sicherheits-Audit-Fixes (Cloudflare security-audit Skill, run-1):
- **CSV-Formel-Injection behoben:** Das `form`-Feld wurde als einziges Freitextfeld im Edelmetall-Export roh geschrieben — jetzt durch `csvCell()` neutralisiert. `csvCell()` fängt zusätzlich führendes `-`, TAB und CR ab (waren Lücken).
- **2FA-Import abgesichert:** Eine importierte `.vault` kann 2FA nur noch nach ausdrücklicher Bestätigung aktivieren (verhindert Aussperren durch ein fremdes Aegis-Secret); die Übernahme wird in der Meldung angezeigt.
- **Passphrase-Mindestlänge 8 → 12** bei Einrichtung und Passphrase-Wechsel (Meter-Schwellen angepasst). Bestehende Tresore entsperren unverändert.
- **KDF-Agilität:** `deriveKey` honoriert jetzt `blob.iter` — ITER kann künftig erhöht werden, ohne alte Tresore/Backups zu bricken (rückwärtskompatibel, alle vorhandenen Blobs tragen iter=600000).
- **Härtung:** `escapeHtml` escaped jetzt auch `'` (latenter Footgun bei künftigen innerHTML-Attributen).

## v2.2 — 2026-08-02

Sats-Anzeige + weitere Härtung: strengere CSP ohne Inline-Script, Backup-Erinnerung,
Passphrase-Stärke-Anzeige, Robustheits-Fixes.

- **Neu: BTC oder Sats.** Anzeige-Einheit in der Übersicht umschaltbar (wirkt auf
  Übersicht, Bestände und Verlauf-Chart); beim Erfassen eigener Umschalter, um die
  Menge wahlweise in BTC oder Sats einzugeben — getippte Werte werden beim
  Umschalten mitkonvertiert. Gespeichert und exportiert wird weiterhin BTC, das
  Steuertool-Format bleibt unverändert.
- **Härtung: kein Inline-Script mehr.** Der komplette App-Code liegt jetzt in
  `app.js`, alle Klick-Handler laufen über Event-Delegation — die CSP verbietet
  Inline-Script vollständig (`script-src 'self'`, ohne `unsafe-inline`).
  Zusammen mit `connect-src 'none'` bleibt damit auch eingeschleustem Markup
  keine Ausführungsfläche.
- **Neu: Backup-Erinnerung.** Die Übersicht warnt, wenn noch nie ein Backup
  erstellt wurde oder das letzte Backup älter als 14 Tage ist und seitdem neue
  Buchungen dazukamen. Rein lokal, keine Netzabfrage.
- **Neu: Passphrase-Stärke-Anzeige** beim Einrichten und Ändern — heuristisch
  (Länge/Wortfolge), nur Orientierung, kein Zwang.
- **Robuster:** Schlägt das Speichern fehl (z.B. Speicher voll), wird die
  Änderung auch in der Anzeige zurückgenommen (kein Auseinanderlaufen von
  Anzeige und Datenbestand); Tresore aus einer neueren App-Version lösen beim
  Entsperren einen Hinweis aus.

## v2.1 — 2026-07-19

Mehrwährungs-Support: Buchungen in EUR, USD oder CHF — für BTC und Edelmetalle.

- **Neu: Währung je Buchung.** Beim Erfassen wählbar (EUR/USD/CHF); bestehende
  Einträge gelten weiter als EUR und lassen sich rückwirkend über „Bearbeiten"
  auf USD/CHF umstellen. Die App rechnet bewusst **nicht** um — sie kennt keine
  Kurse und fragt keine ab (offline, keine Netzabfrage).
- **Übersicht & Verlauf:** Summen („Investiert", „Realisiert", „Netto investiert")
  werden **je Währung getrennt** ausgewiesen (z.B. „900,00 € · 1.000,00 $"),
  statt Beträge verschiedener Währungen stillschweigend zu addieren.
- **Neu: optionaler EUR-Gegenwert.** Bei USD/CHF-Buchungen kann der EUR-Wert vom
  Buchungstag (laut Abrechnung) miterfasst werden. Damit bleiben Steuertool-Export
  und Wert-Vergleich aufs Datum genau vollständig.
- **Steuertool-Export bleibt steuerlich sauber:** Das BTC-Steuertool rechnet in EUR.
  USD/CHF-Buchungen landen nur mit erfasstem EUR-Gegenwert im Export; ohne werden
  sie ausgelassen und eine sichtbare Warnung zeigt, wie viele fehlen — niemals
  stillschweigend falsche Beträge.
- **Wert-Vergleich (manuelle Preise):** Gewinn/Verlust rechnet gegen die EUR-Basis
  (EUR-Buchungen + EUR-Gegenwerte); fehlen Gegenwerte, wird das P/L als „≈" markiert
  und ein Hinweis genannt.
- **Liste & Exporte:** Beträge mit Währungssymbol, EUR-Gegenwert als „≈"-Zusatz;
  `edelmetalle.csv` hat neue Spalten `waehrung` und `eur_gegenwert` (Spalte `eur`
  heißt jetzt `betrag`).
- **Import-Härtung erweitert:** Währungsfeld und EUR-Gegenwert laufen durch die
  Feld-Whitelist des Vault-Imports (unbekannte Währungen werden zu EUR normalisiert,
  ungültige Gegenwerte verworfen).

## v2.0 — 2026-07-04

Sicherheits-Release: Härtung nach internem Code-Audit. Keine neuen Pflichtschritte
für Nutzer — bestehende Tresore, Backups und 2FA funktionieren unverändert.

- **Android — keine INTERNET-Permission mehr:** Die App kann auf Betriebssystem-Ebene
  nachweisbar keine Verbindung aufbauen. „Keine Telemetrie" ist jetzt im Manifest
  verifizierbar, nicht nur ein Versprechen.
- **Android — FLAG_SECURE:** Keine Screenshots, kein Screen-Recording, keine
  Bestands-Vorschau im App-Switcher (Recents).
- **Android — allowBackup=false:** Tresor-Daten landen in keinem ADB-/Cloud-Backup.
  Backups macht ausschließlich der Nutzer selbst (verschlüsselte `.vault`-Datei).
- **Content-Security-Policy:** `connect-src 'none'` — selbst ein hypothetischer
  Script-Einschleusungs-Fund könnte keine Daten übers Netz exfiltrieren.
- **Vault-Import gehärtet:** Einträge aus `.vault`-Dateien werden beim Zusammenführen
  schema-validiert (nur bekannte Felder, geprüfte Typen, begrenzte Textlängen);
  alle Felder werden beim Rendern HTML-escaped. Ein präpariertes Backup kann keinen
  Code mehr in die App schmuggeln. 2FA-Secrets werden beim Import Base32-validiert.
- **Sperren räumt auf:** Beim manuellen wie automatischen Sperren werden alle
  gerenderten Bestände, Formulareingaben und der 2FA-QR aus dem DOM entfernt —
  nichts Entschlüsseltes bleibt im Hintergrund lesbar.
- **Auto-Lock nach Backgrounding:** Kehrt man nach längerer Zeit zur App zurück
  (eingefrorene WebView), wird die verstrichene Zeit geprüft und sofort gesperrt —
  vorher konnte der Timer im Hintergrund pausieren.
- **Speicherfehler sichtbar:** Schlägt das Persistieren fehl (Speicher voll), erscheint
  eine deutliche Warnung statt eines stillen Datenverlusts.
- **CSV-Export:** Formel-Injection neutralisiert (`=`, `+`, `@` am Zellanfang).
- **Offline-Fallback:** Service Worker liefert bei Navigationen ohne Netz die App-Shell.
- **Handbuch:** Ehrliche Einordnung, dass der Aegis-Code eine Entsperr-Hürde ist,
  kein zweiter Verschlüsselungsfaktor.
- **Fixes:** Restliche deutsche Texte im Englisch-Modus übersetzt („Entschlüssele…",
  „Ändere…", CSV-Fehlermeldungen); Preis-Eingabefelder werden nicht mehr während
  des Tippens vom Neu-Rendern überschrieben.

## v1.9 — 2026-06-14

- **Fix (i18n, Wurzelursache):** Beim Sprachwechsel aktualisierten sich JS-gerenderte
  Inhalte nicht, solange man auf dem Tab blieb — am sichtbarsten die vier Übersichts-
  Kacheln („Bitcoin (Bestand)", „Gold fein", „Silber fein", „Netto investiert"), die
  im Englisch-Modus deutsch blieben. Ursache: ein falscher `window.App`-Check verhinderte
  das Neu-Rendern. Jetzt schalten Übersicht, Verlauf, Liste und Einstellungen sofort um.

## v1.8 — 2026-06-14

- **Fix (i18n):** Im Verlauf-Tab blieben „Höchststand", „… jetzt" und „X Datenpunkte"
  auch im Englisch-Modus deutsch; ebenso der Speichern-Button im Bearbeiten-Modus.
  Jetzt vollständig übersetzt.
- **Fix:** Der Spenden-Blitz im Footer war ein Emoji (gelb in der App, winzig im Web).
  Ersetzt durch ein grünes Blitz-SVG (neon, passend zum Design, größer und überall gleich).
- **Klarstellung:** Der CSV-Import-Hinweis verwies auf einen „Konverter", den es nicht gibt.
  Text korrigiert; Handbuch erklärt jetzt die Aufgabenteilung — Broker-/Börsen-CSVs gehören
  direkt ins BTC-Steuertool, der Tresor-CSV-Import ist nur für eigene Listen im Tresor-Format.
- **Handbuch:** Abschnitt „Backup & Sync" erklärt jetzt genau, wo die Daten liegen
  (localStorage: App-Sandbox vs. Browser-Profil) und warum die App persistenter ist.
- **UI:** Mehr Abstand zwischen „Jetzt sperren" und „Lokale Daten löschen" in den
  Einstellungen (lagen am Handy beim Umbruch zu eng beieinander).

## v1.7 — 2026-06-13

- **Neu: Sprachumschalter Deutsch/Englisch.** Der „DE/EN"-Button oben links schaltet die
  komplette Oberfläche (inkl. Handbuch) um — offline, ohne Netz. Standard nach Gerätesprache,
  Auswahl wird gemerkt. Englischsprachige können den Tresor jetzt vollständig nutzen.

## v1.6 — 2026-06-13

- **Fix (App):** CSV-Exporte (Steuertool/Verkäufe/Edelmetalle) und „QR als Bild speichern"
  liefen über den Browser-Download, der in der nativen App-WebView nicht funktioniert —
  am Handy passierte nichts. Laufen jetzt über den nativen Speichern-/Teilen-Weg (wie das
  Vault-Backup). Auf dem Desktop unverändert als Download.

## v1.5 — 2026-06-13

- **Neu: In-App-Handbuch.** Der „?"-Button oben rechts öffnet ein Vollbild-Handbuch
  (offline) mit allem Wichtigen: Prinzip, Erste Schritte, Erfassen, Backup & Sync,
  CSV-Import, Steuertool-Export, 2FA über Geräte, Sicherheit.

## v1.4 — 2026-06-13

- **Fix:** Die `.vault`-Backup-Datei ließ sich in der nativen App nicht auswählen —
  Androids Datei-Picker graute sie aus (unbekannter MIME-Typ). Der Dateifilter wurde
  entfernt, jetzt ist sie wählbar.

## v1.3 — 2026-06-13

- **Fix:** „Backup wiederherstellen" in der nativen App tat nichts. Die Passphrase-Abfrage
  lief über ein Browser-Dialogfenster, das in der App-WebView deaktiviert ist. Jetzt fragt
  ein In-App-Eingabefeld nach der Passphrase — Import funktioniert auf Web und App.

## v1.2 — 2026-06-13

- **Neu:** Spenden-Link im Footer (öffnet `alien-investor.org/spenden.html` extern).

## v1.1 — 2026-06-13

- **Neu:** Eigenes App-Icon (Neon-Tresor-Dial + Alien-Kopf + Bitcoin/Gold/Silber-Punkte),
  zugleich PWA-Icon. Android-Adaptive-Icon.

## v1.0 — 2026-06-13

- Erste Version. Lokaler, verschlüsselter Tresor für Bitcoin-, Gold- und Silberbestände.
- Verschlüsselung AES-256-GCM, Schlüssel via PBKDF2-SHA256 (600.000 Iterationen), native WebCrypto.
- Optionales 2FA (Aegis/TOTP, RFC 6238), eigener QR-Encoder (kein Fremdcode).
- Erfassen von Kauf/Verkauf/Entnahme (BTC) und Gold/Silber (Stückzahl × Stückelung).
- Backup/Wiederherstellen über verschlüsselte `.vault`-Datei, CSV-Bulk-Import.
- Export ins BTC-Steuertool-Format. Komplett offline, keine Cloud, keine Telemetrie.
- Native GrapheneOS/Android-App (Capacitor, signierte APK) + Web-PWA.
