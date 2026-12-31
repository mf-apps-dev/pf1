# AGENTS.md — Arbeitsweise & Konventionen

Nur gültige Regeln. Aktueller Stand und offene Punkte: `STATUS.md`. Erledigtes gehört
in die Commit-Texte, nicht hierher.

## Ziel
Selbstrechnender PF1e-Bogen (1st Edition, deutsche Ausgabe) als offline-fähige PWA für
Handy, Tablet und Desktop. Oberste Priorität: **exakte Daten und exakte Berechnungen.**

## Regel-Autorität
- Das **PDF-Grundregelwerk** ist die gültige Quelle, dazu Monsterhandbuch I + II.
  Die PDFs liegen lokal im Nachbarordner und kommen nie ins Repo.
- Was dort nicht steht (z. B. Zusatzklassen wie Hexe, Inquisitor, Kampfmagus), kommt aus
  der Excel-Vorlage (`Version 6.61/`, nur lokal) bzw. dem deutschen PRD (prd.5footstep.de).
- Bei Abweichung Excel ↔ PDF gilt das PDF.
- Regeldaten **nie aus dem Gedächtnis** schreiben, immer per Build-Skript in `tools/` aus
  der Quelle holen und dagegen testen.
- `data/` und `app/src/data/` sind Kopien: nach jeder Änderung beide abgleichen.

## Technik
- React + Vite + vite-plugin-pwa in `app/`. Kein Server, kein Login.
- **Engine** (`app/src/engine/`): reines JS, ohne UI-Bezug. UI je Bereich in eigenem Ordner:
  `shell/` (Hülle, Fenster, Hinweise, Suche), `combat/`, `char/`, `skills/`, `spells/`,
  `inventory/`, `more/`.
- Charaktere liegen in localStorage (`pf1_*`, SL-Profil mit Zusatz `_gm`), optional als
  Backup in einem privaten GitHub-Gist. **Schlüssel und Gist-Dateinamen
  (`pf1-bogen.json`, `pf1-bogen-gm.json`) nicht umbenennen**, sonst werden bestehende
  Daten nicht mehr gefunden.
- Backup-Abgleich je Charakter (`store/syncMerge.js`): der neuere Stand gewinnt, Löschen läuft über
  Löschvermerke (`deleted`) im Backup.
- Store-`update` führt Objekte tief zusammen, Arrays werden ersetzt.
- Datenfelder sind sprachgekeyt (`{de, en}`), EN nur, wo die Quelle es hergibt.

## Fachliche Eigenheiten
- Attributwerte sind Direkteingaben; Volks-Modifikatoren werden nur angezeigt.
- TP-Maximum wird eingetragen, nicht aufsummiert.
- Gewichte sind Pfund wie im Regelwerk (Felder heißen trotzdem `*_kg`/`weight`),
  Bewegung in Metern.
- Safari löscht lokale Daten einer Seite, die 7 Tage nicht besucht wurde. Homescreen- und
  Dock-Apps sind ausgenommen. Token neu eingeben holt alles aus dem Gist zurück.

## Quelldaten neu erzeugen (`tools/`)
- `extract_full.py` liest die Excel-Vorlage nach `extraction/sheets_full/*.jsonl` (braucht
  ein venv mit `openpyxl`), `dump_util.py` schneidet Bereiche aus, `build_*.py` erzeugen
  die Dateien in `data/`.
- `extraction/sheets_values/*.csv` sind Referenzwerte für Engine-Tests, wo das PDF nichts
  anderes sagt.
- Aufbau der Vorlage: `docs/BESTANDSAUFNAHME.md` und `docs/sections/`.

## Testen
- Lokal: `.claude/launch.json` → `pf1-app` (Port 5199), `pf1-app-lan` (Port 5200 im WLAN).
- Nur Testdaten verwenden und im Test **kein** Gist-Backup verbinden.
- Layout vor „fertig“ auf Handy (hoch und quer), Tablet und Desktop prüfen, in
  Schriftgröße M und XL und beiden Themes. Mobil mit
  `~/.claude/tools/ios-preview/shoot.js`.

## Deploy
- `./deploy "Beschreibung"` baut, committet und pusht `main`; GitHub Actions veröffentlicht.
  Nur nach bestandenem Test. Kein automatischer Push per Hook.
- Schlägt nur der Schritt `deploy-pages` fehl, stößt ein leerer Commit ihn neu an.
- Der Build-Pfad steht in `app/vite.config.js` (`base`, `start_url`) und muss dem
  Repo-Namen entsprechen.

## Öffentliches Repo (Pflicht)
- Der Systemname und das deutsche Wort für „Figuren-Datenblatt“ dürfen nirgends vorkommen
  (Code, Kommentare, Doku, Dateinamen, Commit-Texte). Stattdessen „PF1e“, „Bogen“, „Blatt“.
  Pre-Commit-Hook und CI prüfen das. Je Klon einmal: `git config core.hooksPath .githooks`
- Keine echten Namen, E-Mail-Adressen, Firmennamen oder absoluten lokalen Pfade. Commits
  laufen auf den Kontonamen mit GitHubs noreply-Adresse.
- Push nur über den SSH-Alias `github.com-private`, nie über ein anderes Konto.
- `robots.txt` und `noindex` halten die Seite aus Suchmaschinen heraus.
