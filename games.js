'use strict';
/* Spiele-Daten für KILern
   Kreuz – Kreuzworträtsel mit Lösungswort (Fachbegriffe KI / Fehlermatrix)
   SPAM  – Mails für „Sei die KI“ (du bist der Spamfilter → deine eigene Fehlermatrix) */

const Kreuz = (() => {
  const pick = a => a[Math.floor(Math.random() * a.length)];
  // [Lösung, Hinweis] – Umlaute als ein Buchstabe, ß als SS
  const POOL = [
    ['INTELLIGENZ', 'Misst die Fähigkeit eines Agenten, Ziele in vielen Umgebungen zu erreichen'],
    ['AGENT', 'Intelligenz misst die Fähigkeit eines …en'],
    ['UMGEBUNGEN', 'Ziele erreichen in einer Vielzahl von …'],
    ['ZIELE', 'Ein intelligenter Agent erreicht … in vielen Umgebungen'],
    ['INFORMATIK', 'Davon ist KI ein Teilgebiet'],
    ['FORSCHUNGSGEBIET', 'KI als …: will intelligente Systeme verstehen und bauen'],
    ['SYSTEM', 'KI als …: von Menschen gebaut'],
    ['MENSCHEN', 'KI als System: von … gebaut'],
    ['DEEPLEARNING', 'Innerster Ring der Begriffs-Zwiebel'],
    ['NEURONALE', 'Künstliche … Netze (KNN)'],
    ['NETZE', 'Künstliche neuronale … (KNN)'],
    ['MASCHINELLES', '… Lernen (ML)'],
    ['REGELN', 'Kommen beim Maschinellen Lernen heraus'],
    ['ANTWORTEN', 'Kommen bei der klassischen Programmierung heraus'],
    ['DATEN', 'Gehen bei klassischer Programmierung UND beim ML hinein'],
    ['INGENIEURE', 'Überlegen sich klassisch die Regeln (neben Informatikern)'],
    ['PHYSIKALISCH', 'Klassisch: Regeln z. B. anhand …er Zusammenhänge'],
    ['MODELL', 'KI-…: y = m · x + t'],
    ['PARAMETER', 'm und t sind frei wählbare …'],
    ['MULTIPLIKATOR', 'm in y = m · x + t'],
    ['SUMMAND', 't in y = m · x + t'],
    ['SOLLWERTE', 'Die richtigen Ausgaben zu den Beispielen'],
    ['BEISPIELE', 'Eingabe beim KI-Ansatz: x₁, x₂, x₃ sind …'],
    ['LERNPROZESS', 'Verarbeitung beim KI-Ansatz: Verarbeitung / …'],
    ['FAHRENHEIT', 'Temperatur-Einheit der Eingabe im Beispiel'],
    ['DATENSAMMLUNG', 'Erste Phase der KI-Entwicklung'],
    ['AUFBEREITUNG', 'Datensammlung und …'],
    ['PARAMETRIEREN', 'KI-System entwerfen und …'],
    ['TRAINIEREN', 'KI mit bekannten Daten …'],
    ['TESTEN', 'KI … und bewerten'],
    ['BEWERTEN', 'KI testen und …'],
    ['OPTIMIEREN', 'KI-System …, wenn der Test nicht reicht'],
    ['PRODUKTIV', 'Letzte Phase: KI … einsetzen'],
    ['KLASSIFIKATION', 'Zuordnung zu vorher festgelegten Klassen'],
    ['KLASSE', 'Kategorie bei der Klassifikation'],
    ['KATEGORIE', 'Anderes Wort für Klasse'],
    ['BINÄR', 'Klassifikation mit genau zwei Klassen'],
    ['HÄUFIGKEITSBAUM', 'Teilt erst nach tatsächlicher Klasse, dann nach KI-Ergebnis auf'],
    ['FEHLERMATRIX', 'Tabelle mit TP, FP, FN und TN'],
    ['TATSÄCHLICHE', '… Klasse = Target Class'],
    ['PROGNOSTIZIERTE', '… Klasse = Predicted Class'],
    ['LABEL', 'Was die KI vergibt: … [P\'] oder … [N\']'],
    ['FEHLALARM', 'Anderes Wort für falsch positiv'],
    ['SENSITIVITÄT', 'Anderer Name für die Richtig-Positiv-Rate'],
    ['SPEZIFITÄT', 'Anderer Name für die Richtig-Negativ-Rate'],
    ['PRÄZISION', 'Anderer Name für den positiven Vorhersagewert'],
    ['VORHERSAGEWERT', 'PPV = positiver …'],
    ['ACCURACY', 'Englisch für Klassifikationsgenauigkeit'],
    ['GENAUIGKEIT', 'ACC = Klassifikations…'],
    ['TREFFERRATE', 'TPR = … für einen Verbrecher'],
    ['MODELLGÜTE', 'Wird mit der Fehlermatrix bewertet'],
    ['SÜDKREUZ', 'Bahnhof des Gesichtserkennungs-Pilotprojekts'],
    ['FAHNDUNGSLISTE', 'Darauf stehen die gesuchten Personen'],
    ['SCHNELLTEST', 'Test aus der Corona-Übung'],
    ['DUNKELZIFFER', 'Deshalb Faktor 2 bei den Infizierten'],
    ['POSITIV', 'P steht für …'],
    ['NEGATIV', 'N steht für …'],
    ['RICHTIG', 'T in TP steht für true = …'],
    ['FALSCH', 'F in FP steht für false = …'],
    ['DIAGONALE', 'Dort stehen TP und TN'],
    ['SPALTE', 'Die tatsächliche Klasse steht in der …'],
    ['ZEILE', 'Die prognostizierte Klasse steht in der …'],
    ['ZÄHLER', 'Dort steht bei TPR das TP (oben im Bruch)'],
    ['NENNER', 'Bei ACC steht dort TP + TN + FP + FN'],
  ];
  const SOLS = ['FEHLER', 'KLASSE', 'MODELL', 'DATEN', 'REGELN', 'LERNEN', 'TREFFER', 'ALARM', 'AGENT', 'PRAEZISE', 'TESTEN', 'LABEL', 'NETZE'];
  const norm = s => String(s).toUpperCase().replace(/Ä/g, 'AE').replace(/Ö/g, 'OE').replace(/Ü/g, 'UE').replace(/ß/g, 'SS').replace(/[^A-Z]/g, '');

  function tryBuild(sol) {
    const used = new Set(), rows = [];
    for (const ch of sol) {
      const cand = POOL.filter(([w]) => !used.has(w) && w.includes(ch) && !norm(w).includes(sol) && !sol.includes(norm(w)));
      if (!cand.length) return null;
      const [w, clue] = pick(cand), pos = [...w].map((c, i) => (c === ch ? i : -1)).filter(i => i >= 0);
      used.add(w); rows.push({ w, clue, k: pick(pos) });
    }
    const L = Math.max(...rows.map(r => r.k)), Rt = Math.max(...rows.map(r => r.w.length - 1 - r.k));
    return { sol, rows, L, width: L + 1 + Rt };
  }
  function build(sol) {
    sol = sol || pick(SOLS);
    let best = null;
    for (let i = 0; i < 80; i++) { const b = tryBuild(sol); if (b && (!best || b.width < best.width)) best = b; }
    return best;
  }
  return { build, norm, SOLS, POOL };
})();

// „Sei die KI“: [Betreff, Absender, Spam?]
const SPAM = [
  ['🎉 Sie haben GEWONNEN!!! 1.000.000 € warten auf Sie', 'gewinn-zentrale@lucky-mail.biz', true],
  ['Ihr Paket konnte nicht zugestellt werden – jetzt 1,99 € Gebühr zahlen', 'dhl-service@paket-info24.xyz', true],
  ['Dringend: Ihr Konto wird gesperrt! Sofort Daten bestätigen', 'sicherheit@sparkase-online.co', true],
  ['Abnehmen ohne Sport – 10 kg in 7 Tagen!', 'news@wunder-diaet.shop', true],
  ['Re: Ihre Erbschaft von Prinz Okonkwo (5,4 Mio. USD)', 'barrister.james@consult-mail.ng', true],
  ['Billige Markenuhren – 90 % Rabatt NUR HEUTE', 'deals@rolex-outlet-cheap.ru', true],
  ['Ihr Apple-ID-Zugang läuft ab – hier klicken', 'no-reply@app1e-support.info', true],
  ['Krypto-Geheimtipp: Verdopple dein Geld in 24 h', 'info@bitprofit-now.io', true],
  ['Herzlichen Glückwunsch! Sie wurden für ein iPhone 17 ausgewählt', 'umfrage@kunden-belohnung.top', true],
  ['Rechnung Nr. 88412 offen – Mahnung im Anhang (.zip)', 'buchhaltung@inkasso-fix.net', true],
  ['Hot Singles in Ihrer Nähe warten!!!', 'match@dating-heute.click', true],
  ['Steuerrückerstattung: 846,20 € – Antrag bis heute ausfüllen', 'elster@finanzamt-erstattung.com', true],
  ['Stundenplanänderung am Freitag', 'sekretariat@meine-schule.de', false],
  ['Protokoll der Teambesprechung vom Montag', 'm.huber@firma-intern.de', false],
  ['Deine Bestellung wurde versandt 📦', 'versand@buchhandlung-mueller.de', false],
  ['Erinnerung: Zahnarzttermin morgen 14:30 Uhr', 'praxis@zahnarzt-dr-wagner.de', false],
  ['Fotos vom Grillabend 🍖', 'lisa.schmid@gmx.de', false],
  ['Arbeitsblatt Fehlermatrix für Dienstag', 'lehrkraft@meine-schule.de', false],
  ['Dein Bahnticket für Fr., 13.12. – Hamburg → Berlin', 'buchungsbestaetigung@bahn.de', false],
  ['Fahrgemeinschaft nächste Woche?', 'tobi.kaiser@web.de', false],
  ['Angebot Kugellager 6204-2RS – Ihre Anfrage', 'vertrieb@waelzlager-sued.de', false],
  ['Gehaltsabrechnung November ist online', 'personal@firma-intern.de', false],
  ['Kündigungsbestätigung Fitnessstudio', 'service@fitpark-donau.de', false],
  ['Wartungsplan CNC-Fräse KW 51', 'instandhaltung@firma-intern.de', false],
  ['Einladung Weihnachtsfeier 🎄', 'betriebsrat@firma-intern.de', false],
  ['Ihre Online-Überweisung wurde ausgeführt', 'banking@sparkasse.de', false],
];
