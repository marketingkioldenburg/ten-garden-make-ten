# Prüf- und Änderungsprotokoll

## 2026-11-29 – Codex

Ausgangscommit: `92aff0c629610498d27bf6a1b6c88ab3a0fbd013`. Eigener Checkout aus GitHub. Review-Branch; kein Merge oder Deployment.

### Reproduzierte Befunde und Reparaturen

- Ungültiger gespeicherter Bildschirmname blendete alle Ansichten aus. Unzulässige Namen fallen nun auf Start zurück.
- Negative/zu große gespeicherte Aufgabenindizes führten bei Geschichten zu undefined-Zugriff und Startabbruch. Indizes werden nun als ganze Zahlen innerhalb der vorhandenen Aufgabenlisten validiert.
- Wiederaufnahme einer Subtraktionsgeschichte begann mit null statt der Ausgangsmenge, weil der Zähler nicht gespeichert und nicht rekonstruiert wurde. Die vorhandene aktuelle Aufgabe beginnt nach Laden jetzt mit ihrer Ausgangsmenge; angefangene Teilantworten werden weiterhin nicht gespeichert.
- Gespeicherte Abschlusswerte wurden ungeprüft als HTML in die Zusammenfassung eingesetzt. Nur ganze Zahlen im gültigen Aufgabenbereich werden übernommen.
- Gespeicherter Soundstatus aktualisierte den sichtbaren Text, nicht `aria-pressed`. Beide stimmen nun überein.
- Reset brach bei gesperrtem localStorage vor dem Neuladen ab. Speicherfehler verhindern den bestehenden Reset-Ablauf nun nicht mehr.

### Tatsächlich ausgeführte Prüfungen

- `node tests/test_model.mjs`: vorhandene Modellprüfungen bestanden, vor und nach Reparatur.
- `node tests/test_resume.cjs`: sieben neue Prüfungen bestanden; alle sieben ursprünglichen Fälle schlugen vor Reparatur fehl. Test lädt tatsächliche Modell-/Anwendungsskripte mit vereinfachtem DOM und localStorage in Node VM.
- `node --check js/app.js`, `node --check js/model.js`, `git diff --check`: bestanden.

### Grenzen

- Kein vollständiger Browser-/Speech-/Touch-/Screenreader-Test. Die DOM-Testobjekte bilden nur die geprüften Abläufe ab.
- Keine pädagogische Wirksamkeitsprüfung oder vollständige Barrierefreiheitsabnahme.
- Keine neuen Lerninhalte oder Produktfunktionen ergänzt.
