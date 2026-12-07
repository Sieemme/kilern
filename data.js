'use strict';
/* Lerninhalte – KILern · Künstliche Intelligenz
   (KI & Intelligenz · Begriffe · Klassische Programmierung vs. ML · Phasen · Klassifikation · Fehlermatrix),
   aus den Arbeitsblättern mit Mitschrift. Die Rechnungen (Formeln, Häufigkeitsbaum, Kennwerte) stehen im Reiter „Rechnen“ (rechnen.js).
     [[Begriff]]           = Fachbegriff/Schlüsselwort (wird markiert; bei „Wortlaut“-Karten automatisch geprüft)
     [[Anzeige|Alternative]] = Schlüsselwort mit erlaubter anderer Schreibweise
     z: 1 = Ergänzung über die Unterlagen hinaus (nur sichtbar, wenn im Profil eingeschaltet; nie in der Prüfung)
   Kartentypen: say (Wortlaut) · type (Fachbegriff eintippen; ans = Gruppen von Schreibweisen) · flash · mc (o, c) · tf (c)
     · cloze (___, o, c) · match (pairs) · cat (cats, items) · multi (items: [Text, richtig?])
   Keine Reihenfolge-Karten, nichts, was man ohne Wissen beantworten kann.
   „Nachbildung eines einfachen Lernprozesses“ (m/t schätzen) ist laut Mitschrift „Nicht lernen“ → nicht drin.
   WICHTIG: Karten-IDs sind die Fortschritts-Schlüssel – nie umbenennen. */

const TOPICS = [
  { id: 'abk', name: 'Der Überblick: Begriffe & Abkürzungen', art: 'abk', desc: 'KI, ML, KNN, DL · TP, FP, FN, TN · TPR, TNR, PPV, NPV, ACC – erst mal: was heißt was?' },
  { id: 'ki', name: 'Was ist Intelligenz – was ist KI?', art: 'agent', desc: 'Agent, Ziele, Vielzahl von Umgebungen · KI als Forschungsgebiet und als System' },
  { id: 'begr', name: 'Begrifflichkeiten: Was ist Teil von was?', art: 'zwiebel', desc: 'Informatik ⊃ KI ⊃ Maschinelles Lernen ⊃ KNN ⊃ Deep Learning' },
  { id: 'ml', name: 'Klassische Programmierung vs. Maschinelles Lernen', art: 'vergleich', desc: 'Regeln + Daten → Antworten · Daten + Antworten → Regeln · Temperatur-Beispiel °F → °C' },
  { id: 'phasen', name: 'Phasen der KI-Entwicklung', art: 'phasen', desc: '7 Phasen: von der Datensammlung bis zum produktiven Einsatz' },
  { id: 'klass', name: 'Klassifikation & Häufigkeitsbaum', art: 'klassen', desc: 'Zuordnung zu vorher festgelegten Klassen · binär: P und N · Häufigkeitsbaum' },
  { id: 'matrix', name: 'Die Fehlermatrix', art: 'puzzle', desc: 'Tatsächliche vs. prognostizierte Klasse · TP, FP, FN, TN · wo steht was?' },
  { id: 'kenn', name: 'Kennwerte verstehen', art: 'formel', desc: 'Was sagen TPR, TNR, PPV, NPV und ACC aus? Sensitivität, Spezifität, Präzision' },
  { id: 'bsp', name: 'Die Beispiele aus dem Unterricht', art: 'kamera', desc: 'Gesichtserkennung Südkreuz · Corona-Schnelltest · KI bewertet Prüfung – was lernt man daraus?' },
];

const CARDS = [
  // ───────────── Überblick: Begriffe & Abkürzungen ─────────────
  { id: 'ab1', topic: 'abk', t: 'type', q: 'Wofür steht <b>KI</b> – und wie heißt das auf Englisch (<b>AI</b>)?', ans: [['Künstliche Intelligenz'], ['Artificial Intelligence']] },
  { id: 'ab2', topic: 'abk', t: 'type', q: 'Wofür steht <b>ML</b>? (deutsch und englisch)', ans: [['Maschinelles Lernen'], ['Machine Learning']] },
  { id: 'ab3', topic: 'abk', t: 'type', q: 'Wofür stehen <b>KNN</b> und <b>ANN</b>?', ans: [['Künstliche neuronale Netze', 'Künstliches neuronales Netz', 'Künstliche neuronale Netzwerke'], ['Artificial Neural Networks', 'Artificial Neural Network']] },
  { id: 'ab4', topic: 'abk', t: 'match', q: 'Die vier Felder der Fehlermatrix – was steckt hinter der Abkürzung?', pairs: [['TP', 'True Positive – richtig positiv'], ['FP', 'False Positive – falsch positiv'], ['FN', 'False Negative – falsch negativ'], ['TN', 'True Negative – richtig negativ']] },
  { id: 'ab5', topic: 'abk', t: 'type', q: 'Die Fehlermatrix hat zwei Achsen: <b>Target Class</b> und <b>Predicted Class</b> (Output). Wie heißen sie auf dem Arbeitsblatt auf Deutsch?', ans: [['Tatsächliche Klasse'], ['Prognostizierte Klasse', 'vorhergesagte Klasse']] },
  { id: 'ab6', topic: 'abk', t: 'match', q: 'Kennwert-Abkürzung → deutscher Name', pairs: [['TPR', 'Richtig-Positiv-Rate'], ['TNR', 'Richtig-Negativ-Rate'], ['PPV', 'Positiver Vorhersagewert'], ['NPV', 'Negativer Vorhersagewert'], ['ACC', 'Klassifikationsgenauigkeit']] },
  { id: 'ab7', topic: 'abk', t: 'type', q: '<b>ACC</b> kommt vom englischen <i>Accuracy</i>. Wie heißt der Kennwert auf dem Arbeitsblatt?', ans: [['Klassifikationsgenauigkeit', 'Klassifikations-Genauigkeit']] },
  { id: 'ab8', topic: 'abk', t: 'mc', q: 'Binäre Klassifikation: Wofür stehen <b>P</b> und <b>N</b>?', o: ['P = positive Klasse, N = negative Klasse', 'P = Prognose der KI, N = Nachkorrektur durch Menschen', 'P = Parameter des Modells, N = neuronales Netz', 'P = Präzision, N = Normalwert'], c: 0 },
  { id: 'ab9', topic: 'abk', t: 'mc', q: 'Was bedeutet der Strich in <b>P\'</b> und <b>N\'</b> (Label [P\'], Label [N\'])?', o: ['das Label, das das KI-System vergibt', 'die tatsächliche Klasse laut Fahndungsliste', 'nur die falsch klassifizierten Fälle', 'die Daten, mit denen trainiert wurde'], c: 0, x: 'P\' und N\' sind die <b>prognostizierte Klasse</b> (Predicted Class / Output) – also das, was die KI „sagt“. P und N ohne Strich sind die <b>tatsächliche Klasse</b> (Target Class).' },
  { id: 'ab10', topic: 'abk', t: 'type', q: 'Beim Corona-Schnelltest steht die <b>Richtig-Positiv-Rate (TPR)</b> unter einem anderen Namen im Beipackzettel. Welchem?', ans: [['Sensitivität', 'Testsensitivität']] },
  { id: 'ab11', topic: 'abk', t: 'type', q: 'Und wie heißt die <b>Richtig-Negativ-Rate (TNR)</b> im Beipackzettel des Schnelltests?', ans: [['Spezifität', 'Testspezifität']] },
  { id: 'ab12', topic: 'abk', t: 'type', q: 'Corona-Übung: „Wie hoch ist die ___ des Tests für ein positives Testergebnis?“ – gemeint ist der <b>positive Vorhersagewert (PPV)</b>. Welches Wort fehlt?', ans: [['Präzision', 'Precision']] },
  { id: 'ab13', topic: 'abk', t: 'flash', q: 'Der rote Faden in drei Sätzen: Wie hängen <b>KI, Maschinelles Lernen, Klassifikation</b> und <b>Fehlermatrix</b> zusammen?', a: '[[KI]] ist ein Teilgebiet der Informatik. Beim [[Maschinellen Lernen]] lernt das System die Regeln aus Daten und Antworten. Ein typisches ML-Problem ist die [[Klassifikation]] – und wie gut ein Klassifikationsmodell ist (Modellgüte), zeigt die [[Fehlermatrix]] mit ihren Kennwerten.' },
  { id: 'ab14', topic: 'abk', t: 'type', q: 'Welcher Fachbegriff steckt im Titel der Arbeitsblätter: „___ von Klassifikationsmodellen“ – also wie gut ein Modell ist?', ans: [['Modellgüte', 'Güte']] },
  { id: 'ab15', topic: 'abk', t: 'mc', q: 'Was ist <b>DL</b>?', o: ['Deep Learning – ein Teilbereich der künstlichen neuronalen Netze', 'Data Learning – das Sammeln und Aufbereiten der Trainingsdaten', 'Digital Logic – die klassische Programmierung mit festen Regeln', 'Decision Label – das Label der KI'], c: 0 },

  // ───────────── Was ist Intelligenz – was ist KI? ─────────────
  { id: 'ki1', topic: 'ki', t: 'say', q: 'Was ist <b>Intelligenz</b>? (Definition vom Arbeitsblatt)', a: 'Intelligenz misst die [[Fähigkeit]] eines [[Agenten]], [[Ziele]] in einer [[Vielzahl von Umgebungen]] zu [[erreichen]].' },
  { id: 'ki2', topic: 'ki', t: 'say', q: 'Was ist „Künstliche Intelligenz“ <b>als Forschungsgebiet</b>?', a: '[[Teilgebiet der Informatik]], welches versucht [intelligente] Systeme zu [[verstehen]] und zu [[bauen]], die in einer [[Vielzahl von verschiedenen Umgebungen|Vielzahl von Umgebungen]] [[Ziele erreichen]] bzw. [[Aufgaben erfüllen]] können.' },
  { id: 'ki3', topic: 'ki', t: 'say', q: 'Was ist „Künstliche Intelligenz“ <b>als System</b>?', a: 'Ein [[von Menschen gebautes]] [[System]], das in einer [[Vielzahl von verschiedenen Umgebungen|Vielzahl von Umgebungen]] [[Ziele erreichen]] bzw. [[Aufgaben erfüllen]] kann.' },
  { id: 'ki4', topic: 'ki', t: 'mc', q: 'Worin unterscheiden sich „KI als <b>Forschungsgebiet</b>“ und „KI als <b>System</b>“?', o: ['Forschungsgebiet = solche Systeme verstehen und bauen; System = das von Menschen gebaute Ding', 'Forschungsgebiet = KI an Hochschulen und Instituten; System = die KI, die in der Industrie läuft', 'Das Forschungsgebiet verfolgt Ziele in vielen Umgebungen, das System hat gar keine Ziele', 'Gar nicht – beide meinen Deep Learning'], c: 0 },
  { id: 'ki5', topic: 'ki', t: 'cloze', q: 'Intelligenz misst die Fähigkeit eines ___, Ziele in einer Vielzahl von Umgebungen zu erreichen.', o: ['Agenten', 'Programms', 'Netzes', 'Rechners'], c: 0 },
  { id: 'ki6', topic: 'ki', t: 'tf', q: 'Laut Definition ist ein System schon „intelligent“, wenn es eine einzige Aufgabe in genau einer Umgebung perfekt löst.', c: false, x: 'Der Kern der Definition ist die <b>Vielzahl von (verschiedenen) Umgebungen</b>, in denen Ziele erreicht werden.' },
  { id: 'ki7', topic: 'ki', t: 'multi', q: 'Welche Bausteine stecken in <b>beiden</b> KI-Definitionen (Forschungsgebiet <u>und</u> System)?', items: [['Vielzahl von verschiedenen Umgebungen', true], ['Ziele erreichen bzw. Aufgaben erfüllen', true], ['von Menschen gebaut', false], ['Systeme verstehen und bauen', false], ['Teilgebiet der Informatik', false]], x: '„von Menschen gebaut“ steht nur bei <b>KI als System</b>, „Teilgebiet der Informatik“ und „verstehen und bauen“ nur beim <b>Forschungsgebiet</b>.' },
  { id: 'ki8', topic: 'ki', t: 'cat', q: 'Welcher Satzteil gehört zu welcher Definition?', cats: ['KI als Forschungsgebiet', 'KI als System'], items: [['Teilgebiet der Informatik', 0], ['versucht Systeme zu verstehen und zu bauen', 0], ['von Menschen gebaut', 1], ['ist selbst das System, das Ziele erreicht', 1]] },
  { id: 'ki9', topic: 'ki', t: 'mc', q: 'Wovon ist KI als Forschungsgebiet ein Teilgebiet?', o: ['Informatik', 'Maschinelles Lernen', 'Mathematik', 'Robotik'], c: 0 },
  { id: 'ki10', topic: 'ki', t: 'mc', q: 'Was ist mit „Agent“ in der Intelligenz-Definition gemeint?', o: ['ein handelndes Wesen oder System, das Ziele verfolgt', 'ein Programm, das im Hintergrund unbemerkt Daten sammelt', 'nur der menschliche Programmierer, der die Regeln festlegt', 'ein einzelner Sensor im KI-System'], c: 0, z: 1 },
  { id: 'ki11', topic: 'ki', t: 'cloze', q: 'KI als System: Ein von ___ gebautes System, das in einer Vielzahl von verschiedenen Umgebungen Ziele erreichen bzw. Aufgaben erfüllen kann.', o: ['Menschen', 'Maschinen', 'Daten', 'Agenten'], c: 0 },

  // ───────────── Begrifflichkeiten (Zwiebel) ─────────────
  { id: 'bg1', topic: 'begr', t: 'match', q: 'Ordne die Begriffe der Zwiebel zu: Was ist jeweils Teilbereich des anderen? (① = außen)', art: ['zwiebel', { q: true }], pairs: [['①', 'Informatik'], ['②', 'Künstliche Intelligenz'], ['③', 'Maschinelles Lernen'], ['④', 'Künstliche neuronale Netze'], ['⑤', 'Deep Learning']] },
  { id: 'bg2', topic: 'begr', t: 'mc', q: 'Welche Aussage über die Teilbereiche stimmt?', o: ['Deep Learning ist ein Teilbereich der künstlichen neuronalen Netze', 'Maschinelles Lernen ist ein Teilbereich von Deep Learning', 'KI ist ein Teilbereich des Maschinellen Lernens', 'Die Informatik ist ein Teilbereich der KI'], c: 0 },
  { id: 'bg3', topic: 'begr', t: 'tf', q: 'Jedes Deep-Learning-System gehört auch zum Maschinellen Lernen.', c: true, x: 'Deep Learning ⊂ KNN ⊂ Maschinelles Lernen ⊂ KI ⊂ Informatik.' },
  { id: 'bg4', topic: 'begr', t: 'tf', q: 'Jede KI ist Maschinelles Lernen.', c: false, x: 'Maschinelles Lernen ist nur ein <b>Teilbereich</b> der KI – nicht umgekehrt.' },
  { id: 'bg5', topic: 'begr', t: 'type', q: 'Welcher Begriff gehört in den markierten Ring?', art: ['zwiebel', { ask: 3 }], ans: [['Künstliche neuronale Netze', 'Künstliches neuronales Netz', 'KNN', 'ANN', 'Artificial Neural Networks']] },
  { id: 'bg6', topic: 'begr', t: 'type', q: 'Welcher Begriff gehört in den innersten Ring?', art: ['zwiebel', { ask: 4 }], ans: [['Deep Learning', 'DL']] },
  { id: 'bg7', topic: 'begr', t: 'type', q: 'Welcher Begriff gehört in den markierten Ring?', art: ['zwiebel', { ask: 2 }], ans: [['Maschinelles Lernen', 'Machine Learning', 'ML']] },
  { id: 'bg8', topic: 'begr', t: 'mc', q: 'Welcher Bereich umschließt das <b>Maschinelle Lernen</b> direkt?', o: ['Künstliche Intelligenz', 'Informatik', 'Künstliche neuronale Netze', 'Deep Learning'], c: 0 },
  { id: 'bg9', topic: 'begr', t: 'mc', q: 'Welcher Bereich liegt direkt <b>innerhalb</b> der künstlichen neuronalen Netze?', o: ['Deep Learning', 'Maschinelles Lernen', 'Künstliche Intelligenz', 'Klassifikation'], c: 0 },
  { id: 'bg10', topic: 'begr', t: 'cat', q: 'Liegt der Begriff <b>innerhalb</b> der KI – oder <b>umfasst</b> er die KI?', cats: ['liegt innerhalb der KI', 'umfasst die KI'], items: [['Maschinelles Lernen', 0], ['Deep Learning', 0], ['Künstliche neuronale Netze', 0], ['Informatik / Computer Science', 1]] },
  { id: 'bg11', topic: 'begr', t: 'type', q: 'Welcher Begriff gehört in den markierten Ring?', art: ['zwiebel', { ask: 1 }], ans: [['Künstliche Intelligenz', 'KI', 'AI', 'Artificial Intelligence']] },
  { id: 'bg12', topic: 'begr', t: 'flash', q: 'Warum heißt es <b>Deep</b> Learning?', a: 'Deep Learning nutzt [[künstliche neuronale Netze]] mit [[vielen Schichten]] hintereinander – das Netz ist „tief“.', z: 1 },

  // ───────────── Klassische Programmierung vs. Maschinelles Lernen ─────────────
  { id: 'ml1', topic: 'ml', t: 'say', q: 'Zeichne bzw. beschreibe das Schema der <b>klassischen Programmierung</b>: Was geht rein, was kommt raus?', a: '[[Regeln]] und [[Daten]] → [[klassische Programmierung]] → [[Antworten]]', art: ['vergleich', { only: 0, q: true }] },
  { id: 'ml2', topic: 'ml', t: 'say', q: 'Beschreibe das Schema des <b>Maschinellen Lernens (ML)</b>: Was geht rein, was kommt raus?', a: '[[Daten]] und [[Antworten]] → [[ML|Maschinelles Lernen]] → [[Regeln]]', art: ['vergleich', { only: 1, q: true }] },
  { id: 'ml3', topic: 'ml', t: 'mc', q: 'Was kommt beim <b>Maschinellen Lernen</b> heraus?', o: ['Regeln', 'Antworten', 'Daten', 'Eingaben'], c: 0, x: 'Daten + Antworten → ML → <b>Regeln</b>. Bei der klassischen Programmierung ist es genau andersherum: Regeln + Daten → Antworten.' },
  { id: 'ml4', topic: 'ml', t: 'mc', q: 'Was gibt man bei der <b>klassischen Programmierung</b> hinein?', o: ['Regeln und Daten', 'Daten und Antworten', 'Antworten und Regeln', 'Sollwerte und Parameter'], c: 0 },
  { id: 'ml5', topic: 'ml', t: 'say', q: 'Klassische Programmierung: Wer legt die Regeln fest – und wie? (Mitschrift)', a: '[[Ingenieure]]/[[Informatiker]] überlegen sich die [[Regeln]] z. B. anhand [[physikalischer Zusammenhänge|physikalischen Zusammenhängen]] und [[programmieren]] diese [[fest ein]].' },
  { id: 'ml6', topic: 'ml', t: 'say', q: 'KI-Ansatz: Was macht der Programmierer? (Mitschrift)', a: 'Der Programmierer legt ein [[KI-Modell]] fest, welches [[frei wählbare]] bzw. [[veränderte Parameter|veränderbare Parameter]] enthält.' },
  { id: 'ml7', topic: 'ml', t: 'match', q: 'Temperatur-Beispiel, <b>klassisch</b> gelöst: Was ist was?', art: 'temp', pairs: [['Eingabe', 'x = 50 (Temperatur in °F)'], ['Verarbeitung', 'festes Regelwerk y = 5 · (x − 32) / 9'], ['Ausgabe', 'y = 10 (Temperatur in °C)']] },
  { id: 'ml8', topic: 'ml', t: 'cloze', q: 'Im KI-Modell y = m · x + t ist m der ___ und t der Summand.', o: ['Multiplikator', 'Sollwert', 'Eingabewert', 'Quotient'], c: 0 },
  { id: 'ml9', topic: 'ml', t: 'type', q: 'Im KI-Modell <b>y = m · x + t</b>: Wie nennt die Mitschrift m und t allgemein?', ans: [['frei wählbare Parameter', 'Parameter', 'Modellparameter', 'freie Parameter']] },
  { id: 'ml10', topic: 'ml', t: 'match', q: 'Temperatur-Beispiel mit <b>KI-Ansatz</b>: Was ist was?', art: ['temp', { ml: true }], pairs: [['x₁ = 50, x₂ = 32, x₃ = 100', 'Eingabe (Beispiele)'], ['y₁ = 10, y₂ = 0, y₃ = 38', 'Sollwerte (Beispiel)'], ['y = m · x + t', 'Modell (Verarbeitung / Lernprozess)'], ['m und t', 'frei wählbare Parameter']] },
  { id: 'ml11', topic: 'ml', t: 'tf', q: 'Beim KI-Ansatz muss der Programmierer die Umrechnungsformel °F → °C schon vorher kennen.', c: false, x: 'Er legt nur ein <b>Modell</b> fest (y = m · x + t). Welche Werte m und t haben müssen, wird aus <b>Beispielen</b> (Eingaben + Sollwerte) gelernt.' },
  { id: 'ml12', topic: 'ml', t: 'mc', q: 'Was sind die <b>Sollwerte</b> im Temperatur-Beispiel mit KI-Ansatz?', o: ['die richtigen °C-Werte zu den Beispiel-Eingaben', 'die frei wählbaren Parameter m und t des Modells', 'die Beispiel-Temperaturen in °F', 'die Abweichungen der einzelnen Schätzungen vom Modell'], c: 0, x: 'Zu x₁ = 50 °F gehört der Sollwert y₁ = 10 °C, zu 32 °F gehören 0 °C, zu 100 °F ca. 38 °C.' },
  { id: 'ml13', topic: 'ml', t: 'cat', q: 'Klassische Programmierung oder Maschinelles Lernen?', cats: ['klassische Programmierung', 'Maschinelles Lernen'], items: [['Regeln werden fest einprogrammiert', 0], ['Regeln entstehen aus Beispielen', 1], ['Regeln aus physikalischen Zusammenhängen abgeleitet', 0], ['Modell mit frei wählbaren Parametern', 1], ['Antworten sind ein Eingang', 1]] },
  { id: 'ml14', topic: 'ml', t: 'tf', q: 'Bei der klassischen Programmierung sind die Antworten das Ergebnis – beim Maschinellen Lernen gibt man sie als Eingang hinein.', c: true },
  { id: 'ml15', topic: 'ml', t: 'mc', q: 'Wie heißt der mittlere Block im Temperatur-Beispiel mit KI-Ansatz?', o: ['Verarbeitung / Lernprozess', 'festes Regelwerk (wie bei klassischer Programmierung)', 'Ausgabe', 'Sollwert-Speicher für die Ausgaben'], c: 0 },
  { id: 'ml16', topic: 'ml', t: 'flash', q: 'Warum passt <b>y = m · x + t</b> als Modell für °F → °C?', a: 'Die Umrechnung ist eine Gerade: y = 5 · (x − 32) / 9 = [[0,56]] · x − [[17,8]]. Der Lernprozess muss also nur m ≈ 0,56 und t ≈ −17,8 finden.', z: 1 },

  // ───────────── Phasen der KI-Entwicklung ─────────────
  { id: 'ph1', topic: 'phasen', t: 'say', q: 'Nenne die <b>7 Phasen</b> bei der Entwicklung von KI im Bereich des Maschinellen Lernens.', a: '① [[Datensammlung]] ② Daten [[aufbereiten|Aufbereitung]] ③ KI-System [[entwerfen]] und [[parametrieren]] ④ KI mit [[bekannten Daten]] [[trainieren]] ⑤ KI [[testen]] und [[bewerten]] ⑥ KI-System [[optimieren]] ⑦ KI [[produktiv einsetzen|produktiv]]', art: 'phasen' },
  { id: 'ph2', topic: 'phasen', t: 'mc', q: 'Womit wird die KI in der Trainingsphase trainiert?', o: ['mit bekannten Daten', 'mit den Live-Daten aus dem späteren Einsatz', 'nur mit fest einprogrammierten Regeln', 'mit den Ergebnissen der Optimierung'], c: 0 },
  { id: 'ph3', topic: 'phasen', t: 'mc', q: 'Beim <b>Testen und Bewerten</b> kommt heraus: Die KI ist noch nicht gut genug. Was ist die nächste Phase?', o: ['KI-System optimieren', 'KI produktiv einsetzen', 'Datensammlung beenden', 'auf klassische Programmierung umsteigen'], c: 0 },
  { id: 'ph4', topic: 'phasen', t: 'mc', q: 'In welcher Phase legt man das Modell und seine Parameter fest (z. B. y = m · x + t)?', o: ['KI-System entwerfen und parametrieren', 'Datensammlung', 'KI mit bekannten Daten trainieren', 'KI testen und bewerten'], c: 0 },
  { id: 'ph5', topic: 'phasen', t: 'mc', q: 'In welche Phase gehört die <b>Fehlermatrix</b> mit ihren Kennwerten?', o: ['KI testen und bewerten', 'Datensammlung', 'KI-System entwerfen und parametrieren', 'KI produktiv einsetzen'], c: 0, x: 'Mit der Fehlermatrix bewertet man die <b>Modellgüte</b> – also wie gut die trainierte KI klassifiziert.' },
  { id: 'ph6', topic: 'phasen', t: 'multi', q: 'Welche davon sind Phasen der KI-Entwicklung laut Arbeitsblatt?', items: [['KI-System entwerfen und parametrieren', true], ['KI testen und bewerten', true], ['KI-System optimieren', true], ['Regeln von Hand fest einprogrammieren', false], ['KI vom TÜV zertifizieren lassen', false]] },
  { id: 'ph7', topic: 'phasen', t: 'type', q: 'Bevor überhaupt trainiert wird, geht es um die Daten. Wie heißen die <b>zwei Daten-Phasen</b>?', ans: [['Datensammlung', 'Daten sammeln'], ['Datenaufbereitung', 'Daten aufbereiten', 'Aufbereitung']] },
  { id: 'ph8', topic: 'phasen', t: 'tf', q: 'Zum Testen nimmt man am besten genau die Daten, mit denen die KI trainiert wurde.', c: false, x: 'Zum Testen braucht man Daten, die die KI <b>noch nicht kennt</b> – sonst sieht man nicht, ob sie auch bei neuen Fällen richtig liegt.', z: 1 },
  { id: 'ph9', topic: 'phasen', t: 'cloze', q: 'Phase der KI-Entwicklung: KI mit ___ Daten trainieren.', o: ['bekannten', 'zufälligen', 'unbekannten', 'gelöschten'], c: 0 },

  // ───────────── Klassifikation & Häufigkeitsbaum ─────────────
  { id: 'kl1', topic: 'klass', t: 'say', q: 'Erkläre den Begriff <b>Klassifikation</b>.', a: 'Die Klassifikation ist ein [[Untergebiet des maschinellen Lernens]]. Dabei geht es jeweils um die [[Zuordnung]] zu einer [[Klasse]]/Kategorie. Die einzelnen Klassen sind [[vorher festgelegt]]. (z. B. Klasse 1: [[Mensch]] / Klasse 2: [[Tier]] / Klasse 3: [[Fahrzeuge]])', art: 'klassen' },
  { id: 'kl2', topic: 'klass', t: 'tf', q: 'Bei der Klassifikation denkt sich die KI die Klassen selbst aus.', c: false, x: 'Die einzelnen Klassen sind <b>vorher festgelegt</b> (z. B. Mensch / Tier / Fahrzeuge).' },
  { id: 'kl3', topic: 'klass', t: 'mc', q: 'Was ist eine <b>binäre</b> Klassifikation?', o: ['Zuordnung zu genau zwei Klassen, z. B. „gesucht“ / „nicht gesucht“', 'Zuordnung zu beliebig vielen Klassen', 'eine Klassifikation, die nur 0 und 1 als Eingabe annimmt', 'eine Klassifikation ohne festgelegte Klassen'], c: 0 },
  { id: 'kl4', topic: 'klass', t: 'mc', q: 'Wozu stellt man beim Gesichtserkennungs-Versuch den <b>Häufigkeitsbaum</b> auf?', o: ['um die Ergebnisse bei einer bestimmten Anzahl an Versuchspersonen zu berechnen', 'um vor dem Training festzulegen, welche Klassen das KI-System kennen soll', 'um die Gesichter der Versuchspersonen für das Training der KI zu sortieren', 'um die Phasen der KI-Entwicklung darzustellen'], c: 0 },
  { id: 'kl5', topic: 'klass', t: 'mc', q: 'Häufigkeitsbaum: Wonach teilt die <b>erste</b> Verzweigung auf?', o: ['nach der tatsächlichen Klasse (z. B. gesucht / nicht gesucht)', 'nach dem Ergebnis der KI (Alarm / kein Alarm), also nach P\' und N\'', 'nach richtig / falsch klassifiziert', 'nach Trainings- und Testdaten aus der Datensammlung'], c: 0, art: ['baum', { lab: { P: 'auf Fahndungsliste', N: 'unbescholten' }, v: { all: '10.000.100', P: '100', N: '10.000.000' } }] },
  { id: 'kl6', topic: 'klass', t: 'match', q: 'Häufigkeitsbaum Südkreuz: Welcher Fall steht in welchem unteren Kasten?', pairs: [['gesucht – Alarm 🚨', 'TP'], ['gesucht – kein Alarm', 'FN'], ['unbescholten – kein Alarm', 'TN'], ['unbescholten – Alarm 🚨', 'FP']], art: ['baum', { lab: { P: 'auf Fahndungsliste', N: 'unbescholten' }, q: true }] },
  { id: 'kl7', topic: 'klass', t: 'tf', q: 'Im Häufigkeitsbaum ergibt <b>TP + FN</b> die Anzahl aller tatsächlich Positiven (P).', c: true, x: 'Unter dem Kasten „P“ hängen genau TP (erkannt) und FN (nicht erkannt).' },
  { id: 'kl8', topic: 'klass', t: 'tf', q: '<b>TP + FP</b> ergibt die Anzahl aller tatsächlich Positiven.', c: false, x: 'TP + FP = alle, die die KI als positiv <b>labelt</b> (P\'). Die tatsächlich Positiven sind P = TP + FN.' },
  { id: 'kl9', topic: 'klass', t: 'multi', q: 'Welche Aufgaben sind eine <b>Klassifikation</b> im Sinne der Definition?', items: [['Gesichtserkennung: gesuchte Person ja / nein', true], ['Schnelltest: infiziert ja / nein', true], ['Kamera prüft Bauteil: i. O. / n. i. O.', true], ['Temperatur von °F in °C umrechnen', false], ['den genauen Strompreis von morgen vorhersagen', false]], x: 'Klassifikation = Zuordnung zu <b>vorher festgelegten Klassen</b>. Eine Zahl ausrechnen (°C, Strompreis) ist keine Zuordnung zu einer Klasse.' },
  { id: 'kl10', topic: 'klass', t: 'mc', q: 'Südkreuz: Wie viele Versuchspersonen stehen im Häufigkeitsbaum auf der „Fahndungsliste“ – und wie viele sind unbescholten?', o: ['100 gesucht, 10.000.000 unbescholten', '80 gesucht, 10.000.000 unbescholten', '10.000 gesucht, 9.990.000 unbescholten', '100 gesucht, 9.990.000 unbescholten'], c: 0 },
  { id: 'kl11', topic: 'klass', t: 'type', q: 'Wie heißt das Diagramm, das eine Gesamtzahl erst nach der tatsächlichen Klasse und dann nach dem Ergebnis der KI aufteilt?', ans: [['Häufigkeitsbaum', 'Baumdiagramm']], art: ['baum', { q: true }] },

  // ───────────── Die Fehlermatrix ─────────────
  { id: 'fm1', topic: 'matrix', t: 'say', q: 'Wie ist die <b>Fehlermatrix</b> bei der binären Klassifikation grundsätzlich aufgebaut? (die beiden Achsen)', a: 'Spalten: [[Tatsächliche Klasse]] ([[Target Class]]) mit Klasse [P] und Klasse [N]. Zeilen: [[Prognostizierte Klasse]] ([[Predicted Class]] / Output) mit Label [P\'] und Label [N\'].', art: ['matrix', { names: false, kw: false }] },
  { id: 'fm2', topic: 'matrix', t: 'match', q: 'Welche Abkürzung gehört in welches Feld?', art: ['matrix', { q: true, kw: false }], pairs: [['①', 'TP'], ['②', 'FP'], ['③', 'FN'], ['④', 'TN']] },
  { id: 'fm3', topic: 'matrix', t: 'mc', q: 'Was bedeutet <b>FP</b> (falsch positiv)?', o: ['tatsächlich N – aber von der KI als P\' gelabelt', 'tatsächlich P – aber von der KI als N\' gelabelt', 'tatsächlich P – und richtig als P\' erkannt', 'tatsächlich N – und richtig als N\' erkannt'], c: 0, x: 'FP = <b>Fehlalarm</b>: Beim Südkreuz die unbescholtene Person, bei der das Blaulicht angeht.' },
  { id: 'fm4', topic: 'matrix', t: 'mc', q: 'Was bedeutet <b>FN</b> (falsch negativ)?', o: ['tatsächlich P – aber von der KI als N\' gelabelt', 'tatsächlich N – aber von der KI als P\' gelabelt', 'tatsächlich N – und richtig als N\' erkannt', 'tatsächlich P – und richtig als P\' erkannt'], c: 0, x: 'FN = <b>nicht erkannt</b>: Beim Südkreuz läuft ein Gesuchter ohne Alarm durch.' },
  { id: 'fm5', topic: 'matrix', t: 'tf', q: 'Ein „Fehlalarm“ steht in der Fehlermatrix im Feld <b>FN</b>.', c: false, x: 'Fehlalarm = tatsächlich negativ, aber Alarm (positiv) → <b>FP</b>.' },
  { id: 'fm6', topic: 'matrix', t: 'match', q: 'Südkreuz: In welches Feld gehört die Person?', pairs: [['Gesuchter wird erkannt – Alarm', 'TP'], ['Unbescholtene löst Alarm aus', 'FP'], ['Gesuchter läuft ohne Alarm durch', 'FN'], ['Unbescholtener – kein Alarm', 'TN']] },
  { id: 'fm7', topic: 'matrix', t: 'match', q: 'Corona-Schnelltest: In welches Feld gehört das Ergebnis?', pairs: [['infiziert – Test positiv', 'TP'], ['gesund – Test positiv', 'FP'], ['infiziert – Test negativ', 'FN'], ['gesund – Test negativ', 'TN']] },
  { id: 'fm8', topic: 'matrix', t: 'mc', q: 'Wo stehen in der Fehlermatrix die <b>richtig</b> klassifizierten Fälle?', o: ['auf der Diagonale: TP oben links, TN unten rechts', 'in der oberen Zeile: TP und FP (alle als P\' gelabelten)', 'in der linken Spalte', 'in den grauen Randfeldern neben und unter der Matrix'], c: 0 },
  { id: 'fm9', topic: 'matrix', t: 'mc', q: 'Die Summe der <b>linken Spalte</b> (TP + FN) ist …', o: ['die Anzahl der tatsächlich Positiven (P)', 'die Anzahl der als positiv Gelabelten (P\')', 'die Anzahl aller richtig Klassifizierten', 'die Anzahl der Fehlalarme'], c: 0 },
  { id: 'fm10', topic: 'matrix', t: 'mc', q: 'Die Summe der <b>oberen Zeile</b> (TP + FP) ist …', o: ['die Anzahl der als positiv Gelabelten (P\')', 'die Anzahl der tatsächlich Positiven (P)', 'die Anzahl aller falsch Klassifizierten', 'die Anzahl aller Versuchspersonen'], c: 0 },
  { id: 'fm11', topic: 'matrix', t: 'type', q: 'Wie heißt die Tabelle, mit der man die Ergebnisse eines Klassifikationsmodells darstellt (tatsächliche gegen prognostizierte Klasse)?', ans: [['Fehlermatrix', 'Konfusionsmatrix', 'Confusion Matrix', 'Wahrheitsmatrix']] },
  { id: 'fm12', topic: 'matrix', t: 'tf', q: 'Die <b>Spalten</b> der Fehlermatrix zeigen, was das KI-System vorhergesagt hat.', c: false, x: 'Spalten = <b>tatsächliche Klasse</b> (Target Class, grün). Zeilen = <b>prognostizierte Klasse</b> (Predicted Class / Output, blau).' },
  { id: 'fm13', topic: 'matrix', t: 'type', q: 'Welches Feld: tatsächlich <b>N</b>, prognostiziert <b>N\'</b>?', ans: [['TN', 'True Negative', 'richtig negativ']] },
  { id: 'fm14', topic: 'matrix', t: 'type', q: 'Welches Feld: tatsächlich <b>P</b>, prognostiziert <b>N\'</b>?', ans: [['FN', 'False Negative', 'falsch negativ']] },
  { id: 'fm15', topic: 'matrix', t: 'match', q: 'Prüfungs-Übung (P = bestanden): In welches Feld gehört der Fall?', pairs: [['bestanden – KI sagt „bestanden“', 'TP'], ['nicht bestanden – KI sagt „bestanden“', 'FP'], ['bestanden – KI sagt „nicht bestanden“', 'FN'], ['nicht bestanden – KI sagt „nicht bestanden“', 'TN']] },
  { id: 'fm16', topic: 'matrix', t: 'mc', q: 'Welche Farben hat die Fehlermatrix auf dem Arbeitsblatt?', o: ['Tatsächliche Klasse grün, Prognostizierte Klasse blau, Kennwerte grau, Genauigkeit gelb', 'Tatsächliche Klasse blau, Prognostizierte Klasse grün, Kennwerte gelb, Genauigkeit grau', 'alles grau, nur die Fehler rot', 'TP grün, alle anderen Felder rot'], c: 0, x: 'Die Farben helfen beim Merken – die App benutzt dieselben.', z: 1 },

  // ───────────── Kennwerte verstehen ─────────────
  { id: 'kw1', topic: 'kenn', t: 'match', q: 'Wo steht welcher Kennwert in der Fehlermatrix?', art: ['matrix', { q: true }], pairs: [['⑤ rechts neben Zeile P\'', 'PPV'], ['⑥ rechts neben Zeile N\'', 'NPV'], ['⑦ unter Spalte P', 'TPR'], ['⑧ unter Spalte N', 'TNR'], ['⑨ Ecke unten rechts (gelb)', 'ACC']] },
  { id: 'kw2', topic: 'kenn', t: 'say', q: 'Was gibt der <b>positive Vorhersagewert (PPV)</b> an? (Formulierung vom Südkreuz-Blatt)', a: 'Die [[Wahrscheinlichkeit]], dass eine als „[[gesuchter Verbrecher]]“ [[gelabelte]] Person auch [[tatsächlich]] einer der Verbrecher ist.' },
  { id: 'kw3', topic: 'kenn', t: 'say', q: 'Was gibt der <b>negative Vorhersagewert (NPV)</b> an? (Formulierung vom Südkreuz-Blatt)', a: 'Die [[Wahrscheinlichkeit]], dass eine als „[[nicht gesuchte Person]]“ [[gelabelte]] Person auch [[tatsächlich keine Person auf der Fahndungsliste]] ist.' },
  { id: 'kw4', topic: 'kenn', t: 'mc', q: 'Wie nennt das Südkreuz-Blatt die <b>Richtig-Positiv-Rate</b>?', o: ['Trefferrate für einen Verbrecher', 'Trefferrate für einen Normalbürger', 'Falschtrefferrate', 'Klassifikationsgenauigkeit'], c: 0 },
  { id: 'kw5', topic: 'kenn', t: 'mc', q: 'Wie nennt das Südkreuz-Blatt die <b>Richtig-Negativ-Rate</b>?', o: ['Trefferrate für einen Normalbürger', 'Trefferrate für einen Verbrecher', 'Negativer Vorhersagewert', 'Falschtrefferrate'], c: 0 },
  { id: 'kw6', topic: 'kenn', t: 'mc', q: 'Welcher Kennwert beantwortet: „Wie viele <b>aller tatsächlich Infizierten</b> erkennt der Test?“', o: ['TPR – Sensitivität', 'PPV – Präzision', 'TNR – Spezifität', 'ACC – Genauigkeit'], c: 0 },
  { id: 'kw7', topic: 'kenn', t: 'mc', q: 'Welcher Kennwert beantwortet: „Mein Test ist <b>positiv</b> – wie wahrscheinlich bin ich wirklich infiziert?“', o: ['PPV – positiver Vorhersagewert', 'TPR – Sensitivität', 'TNR – Spezifität', 'NPV – negativer Vorhersagewert'], c: 0 },
  { id: 'kw8', topic: 'kenn', t: 'mc', q: 'Welcher Kennwert beantwortet: „Wie viel Prozent <b>aller</b> Fälle hat die KI richtig eingeordnet?“', o: ['ACC – Klassifikationsgenauigkeit', 'TPR – Richtig-Positiv-Rate', 'PPV – positiver Vorhersagewert', 'TNR – Richtig-Negativ-Rate'], c: 0 },
  { id: 'kw9', topic: 'kenn', t: 'mc', q: 'Welcher Kennwert beantwortet: „Wie viele der <b>tatsächlich Gesunden</b> bekommen ein negatives Ergebnis?“', o: ['TNR – Spezifität', 'NPV – negativer Vorhersagewert', 'TPR – Sensitivität', 'ACC – Genauigkeit'], c: 0 },
  { id: 'kw10', topic: 'kenn', t: 'mc', q: 'Welcher Kennwert beantwortet: „Mein Test ist <b>negativ</b> – wie sicher bin ich wirklich gesund?“', o: ['NPV – negativer Vorhersagewert', 'TNR – Spezifität', 'PPV – positiver Vorhersagewert', 'TPR – Sensitivität'], c: 0 },
  { id: 'kw11', topic: 'kenn', t: 'cat', q: 'Eselsbrücke: Wodurch wird beim Kennwert geteilt?', cats: ['Spaltensumme (tatsächlich)', 'Zeilensumme (Prognose)', 'alle Fälle'], items: [['TPR', 0], ['TNR', 0], ['PPV', 1], ['NPV', 1], ['ACC', 2]], x: '<b>Raten</b> (unten) teilen durch die <b>Spalte</b> = tatsächliche Klasse. <b>Vorhersagewerte</b> (rechts) teilen durch die <b>Zeile</b> = Prognose. ACC: richtige durch alle.' },
  { id: 'kw12', topic: 'kenn', t: 'tf', q: 'Eine sehr hohe Klassifikationsgenauigkeit (ACC) bedeutet automatisch, dass ein positives Ergebnis fast immer stimmt.', c: false, x: 'Südkreuz: ACC ≈ 99,9 %, aber PPV nur ≈ 0,79 %. Wenn es kaum Positive gibt, sagt die ACC fast nichts über die Treffer aus.' },
  { id: 'kw13', topic: 'kenn', t: 'mc', q: 'Was ist die <b>Falschtrefferrate</b> beim Südkreuz-Projekt?', o: ['Anteil der Unbescholtenen, die fälschlich als „gesucht“ erkannt werden', 'Anteil der Gesuchten, die vom System nicht als „gesucht“ erkannt werden', 'Anteil der Alarme, die wirklich einen Gesuchten betreffen', 'Anteil aller richtigen Entscheidungen an allen Personen im Versuch'], c: 0, x: 'Blatt: „System erkennt Person A, es handelt sich jedoch um Person B“. Falschtrefferrate = FP / (FP + TN) = 1 − TNR. Unter 0,1 % heißt: TNR über 99,9 %.' },
  { id: 'kw14', topic: 'kenn', t: 'mc', q: '„Durchschnittliche Trefferrate über 80 %“ beim Südkreuz – welcher Kennwert ist das?', o: ['TPR – Richtig-Positiv-Rate', 'PPV – positiver Vorhersagewert', 'ACC – Klassifikationsgenauigkeit', 'TNR – Richtig-Negativ-Rate'], c: 0 },
  { id: 'kw15', topic: 'kenn', t: 'tf', q: 'Sensitivität und Spezifität sind Eigenschaften des Tests – der positive Vorhersagewert hängt zusätzlich davon ab, wie viele tatsächlich Positive es überhaupt gibt.', c: true, x: 'Gleicher Test, aber seltene Krankheit → viel mehr Falsch-Positive im Verhältnis zu den echten Treffern → kleinere PPV.' },
  { id: 'kw16', topic: 'kenn', t: 'type', q: 'Wie heißt der Kennwert in der <b>gelben Ecke</b> der Fehlermatrix?', ans: [['Klassifikationsgenauigkeit', 'Accuracy', 'ACC', 'Genauigkeit']] },
  { id: 'kw17', topic: 'kenn', t: 'mc', q: 'Was haben <b>TPR</b> und <b>PPV</b> gemeinsam – und was nicht?', o: ['beide haben TP im Zähler; TPR teilt durch die tatsächlich Positiven, PPV durch die als positiv Gelabelten', 'beide teilen durch alle Fälle (TP + TN + FP + FN); nur der Zähler ist bei beiden anders', 'beide stehen in der gelben Ecke', 'gar nichts – TPR rechnet nur mit TN und FP, PPV nur mit TP und FN'], c: 0 },

  // ───────────── Beispiele aus dem Unterricht ─────────────
  { id: 'bs1', topic: 'bsp', t: 'mc', q: 'Südkreuz: 80 echte Treffer, aber 10.000 Fehlalarme. Woran liegt das vor allem?', o: ['Es gibt viel mehr Unbescholtene als Gesuchte – schon 0,1 % von 10 Mio. sind 10.000 Personen', 'Die Trefferrate von 80 % ist viel zu niedrig – jeder fünfte Gesuchte rutscht durch', 'Die Kameras waren zu weit weg aufgehängt', 'Das System wurde vorher gar nicht mit bekannten Daten trainiert und getestet'], c: 0 },
  { id: 'bs2', topic: 'bsp', t: 'tf', q: 'Beim Südkreuz-Versuch war nur etwa <b>jeder 126.</b> Alarm ein echter gesuchter Verbrecher.', c: true, x: 'PPV = 80 / (80 + 10.000) ≈ 0,79 % → ungefähr 1 von 126 Alarmen.' },
  { id: 'bs3', topic: 'bsp', t: 'mc', q: 'Corona-Gedankenexperiment: Warum liegt die Präzision (PPV) nur bei ca. 43 %, obwohl die Spezifität 99,7 % beträgt?', o: ['Nur 320 von 135.000 sind infiziert – die 404 Falsch-Positiven sind mehr als die 309 richtig Positiven', 'Die Sensitivität von 96,5 % ist viel zu niedrig – es werden zu viele Infizierte übersehen', 'Der Test erkennt nur Erkältungen', 'Die Zahlen des RKI waren falsch, weil die Dunkelziffer fehlte'], c: 0 },
  { id: 'bs4', topic: 'bsp', t: 'mc', q: 'Corona-Übung: Wie kommt man auf <b>320 Infizierte</b>?', o: ['160 bestätigte Fälle (RKI) × Faktor 2 für die tatsächlich Infizierten', '135.000 Einwohner × 0,3 % Falsch-Positive (100 % − 99,7 %)', '96,5 % Sensitivität von 160 bestätigten Fällen, aufgerundet', '160 Fälle + 160 Schnelltests'], c: 0 },
  { id: 'bs5', topic: 'bsp', t: 'mc', q: 'Prüfungs-Übung (KI bewertet „Technische Mechanik“): Was ist dort die <b>positive Klasse P</b>?', o: ['bestanden', 'nicht bestanden', 'von der Lehrkraft nachkorrigiert', 'von der KI bewertet'], c: 0 },
  { id: 'bs6', topic: 'bsp', t: 'match', q: 'Prüfungs-Übung: Welcher Satz aus dem Text gehört in welches Feld?', pairs: [['85 haben bestanden', 'TP'], ['15 fälschlicherweise mit „bestanden“ bewertet', 'FP'], ['30 haben nicht bestanden', 'TN'], ['20 fälschlicherweise mit „nicht bestanden“ bewertet', 'FN']] },
  { id: 'bs7', topic: 'bsp', t: 'tf', q: 'In der Prüfungs-Übung haben tatsächlich <b>105</b> Studierende bestanden.', c: true, x: 'Tatsächlich bestanden = TP + FN = 85 + 20 = 105. Die KI hat aber nur 100 als „bestanden“ gelabelt (TP + FP = 85 + 15).' },
  { id: 'bs8', topic: 'bsp', t: 'mc', q: 'Südkreuz-Blatt: Welche Frage beantwortet hier der <b>positive Vorhersagewert</b>?', o: ['Wie wahrscheinlich ist eine als „gesucht“ gemeldete Person wirklich auf der Fahndungsliste?', 'Wie viele Gesuchte erkennt das System?', 'Wie viel Prozent der unbescholtenen Personen lösen beim System keinen Alarm aus?', 'Wie viel Prozent aller Personen am Bahnhof ordnet das System richtig ein?'], c: 0 },
  { id: 'bs9', topic: 'bsp', t: 'flash', q: 'Was lernt man aus Südkreuz und Corona-Test über <b>seltene</b> Fälle?', a: 'Ist die positive Klasse sehr [[selten]], entstehen selbst bei sehr guter Spezifität [[viele Falsch-Positive]] – dann sind die meisten Alarme / positiven Tests falsch ([[PPV klein]]), obwohl die [[ACC fast 100 %]] ist. Deshalb immer [[mehrere Kennwerte]] betrachten.' },
  { id: 'bs10', topic: 'bsp', t: 'mc', q: 'Corona-Übung: Was ist die Annahme des Gedankenexperiments?', o: ['Alle Einwohner des Landkreises werden mit dem Schnelltest getestet', 'Nur Menschen mit Symptomen werden mit dem Schnelltest getestet', 'Nur die 160 vom RKI bestätigten Fälle werden noch einmal getestet', 'Jeder wird zweimal hintereinander getestet'], c: 0 },
  { id: 'bs11', topic: 'bsp', t: 'mc', q: 'Südkreuz-Pilotprojekt: Was sollten die getesteten Systeme können?', o: ['mittels KI polizeilich gesuchte Personen per Gesichtserkennung identifizieren', 'Fahrkarten der Reisenden automatisch per Kamera kontrollieren', 'gefährliche Gegenstände im Gepäck der Reisenden per Röntgen finden', 'die Zahl der Fahrgäste zählen'], c: 0 },
  { id: 'bs12', topic: 'bsp', t: 'tf', q: 'Ein Test mit 99 % Spezifität ist für eine sehr seltene Krankheit automatisch zuverlässig: Wer positiv ist, ist fast sicher krank.', c: false, x: 'Bei seltenen Fällen ist die PPV klein – viele positive Ergebnisse sind Fehlalarme (wie beim Südkreuz und im Corona-Beispiel).' },
  { id: 'bs13', topic: 'bsp', t: 'mc', q: 'Prüfungs-Übung: Welche Aussage stimmt?', o: ['Die KI hat 100 als „bestanden“ gelabelt, tatsächlich bestanden haben 105', 'Die KI hat 105 als „bestanden“ gelabelt, tatsächlich bestanden haben 100', 'Die KI und die Lehrkraft kamen auf dieselbe Zahl', 'Es haben insgesamt 85 Studierende teilgenommen'], c: 0 },
];

// Blitzrunde: Aussagen aus Paaren (richtige Paarung / vertauschte Paarung)
const FACTS = [
  { tpl: (a, b) => `<b>${a}</b> steht für ${b}.`, pairs: [['KI', 'Künstliche Intelligenz'], ['ML', 'Maschinelles Lernen'], ['KNN', 'künstliche neuronale Netze'], ['TPR', 'Richtig-Positiv-Rate'], ['TNR', 'Richtig-Negativ-Rate'], ['PPV', 'positiver Vorhersagewert'], ['NPV', 'negativer Vorhersagewert'], ['ACC', 'Klassifikationsgenauigkeit']] },
  { tpl: (a, b) => `${a} heißt auch <b>${b}</b>.`, pairs: [['Die Richtig-Positiv-Rate', 'Sensitivität'], ['Die Richtig-Negativ-Rate', 'Spezifität'], ['Der positive Vorhersagewert', 'Präzision'], ['Die Klassifikationsgenauigkeit', 'Accuracy']] },
  { tpl: (a, b) => `Der nächstgrößere Bereich um <b>${a}</b> ist <b>${b}</b>.`, pairs: [['Deep Learning', 'künstliche neuronale Netze'], ['künstliche neuronale Netze', 'Maschinelles Lernen'], ['Maschinelles Lernen', 'Künstliche Intelligenz'], ['Künstliche Intelligenz', 'Informatik']] },
  { tpl: (a, b) => `Feld <b>${a}</b>: ${b}`, pairs: [['TP', 'tatsächlich P, prognostiziert P\''], ['FP', 'tatsächlich N, prognostiziert P\''], ['FN', 'tatsächlich P, prognostiziert N\''], ['TN', 'tatsächlich N, prognostiziert N\'']] },
  { tpl: (a, b) => `<b>${a}</b> = ${b}`, pairs: [['TPR', 'TP / (TP + FN)'], ['TNR', 'TN / (TN + FP)'], ['PPV', 'TP / (TP + FP)'], ['NPV', 'TN / (TN + FN)'], ['ACC', '(TP + TN) / alle']] },
  { tpl: (a, b) => `${a}: Das Ergebnis sind <b>${b}</b>.`, pairs: [['Klassische Programmierung', 'Antworten'], ['Maschinelles Lernen', 'Regeln']] },
  { tpl: (a, b) => `Südkreuz: ${a} → <b>${b}</b>`, pairs: [['Gesuchter, Alarm', 'TP'], ['Unbescholtener, Alarm', 'FP'], ['Gesuchter, kein Alarm', 'FN'], ['Unbescholtener, kein Alarm', 'TN']] },
];

const TIPS = [
  '<b>Spalten = Wahrheit</b> (tatsächliche Klasse, grün), <b>Zeilen = was die KI sagt</b> (prognostizierte Klasse, blau).',
  'Eselsbrücke Formeln: <b>Raten</b> stehen unten und teilen durch die <b>Spalte</b>, <b>Vorhersagewerte</b> stehen rechts und teilen durch die <b>Zeile</b>. Oben im Bruch steht immer das <b>Richtige</b> (TP bzw. TN).',
  'Südkreuz: 80 Treffer, aber 10.000 Fehlalarme → nur <b>0,79 %</b> der Alarme sind echt – obwohl die Genauigkeit bei <b>99,9 %</b> liegt!',
  'Corona-Schnelltest: Sensitivität = <b>TPR</b>, Spezifität = <b>TNR</b>, „Präzision für ein positives Testergebnis“ = <b>PPV</b>.',
  'Klassisch: <b>Regeln + Daten → Antworten</b>. Maschinelles Lernen: <b>Daten + Antworten → Regeln</b>.',
  'Die Zwiebel von außen nach innen: <b>Informatik ⊃ KI ⊃ Maschinelles Lernen ⊃ KNN ⊃ Deep Learning</b>.',
  'Häufigkeitsbaum: erst nach der <b>tatsächlichen Klasse</b> aufteilen (P / N), dann nach dem <b>Ergebnis der KI</b> (TP, FN / TN, FP).',
  '<b>FP</b> = Fehlalarm (gesund, aber Alarm) · <b>FN</b> = übersehen (krank bzw. gesucht, aber kein Alarm).',
  'Intelligenz = Fähigkeit eines <b>Agenten</b>, <b>Ziele</b> in einer <b>Vielzahl von Umgebungen</b> zu erreichen.',
  'Temperatur-Beispiel: Beim KI-Ansatz gibt es nur ein Modell <b>y = m · x + t</b> mit den frei wählbaren Parametern <b>m</b> (Multiplikator) und <b>t</b> (Summand).',
  'Prozent oder Dezimal? 0,85 und 85 % sind dasselbe – im Rechnen-Reiter darfst du beides eintippen.',
  'Im Reiter <b>🧮 Rechnen</b> lernst du die Formeln auswendig und rechnest Aufgaben wie in der Prüfung – mit Häufigkeitsbaum und Fehlermatrix.',
];

// Begriffe-Memory: [Begriff, Bedeutung, Erklärung]
const ABK = [
  ['KI / AI', 'Künstliche Intelligenz', 'Teilgebiet der Informatik – Systeme, die in vielen Umgebungen Ziele erreichen.'],
  ['ML', 'Maschinelles Lernen', 'Daten + Antworten → Regeln. Teilbereich der KI.'],
  ['KNN / ANN', 'Künstliche neuronale Netze', 'Teilbereich des Maschinellen Lernens; darin liegt Deep Learning.'],
  ['DL', 'Deep Learning', 'Innerster Ring der Zwiebel – Teilbereich der KNN.'],
  ['TP', 'richtig positiv', 'Tatsächlich P und von der KI als P\' erkannt (Treffer).'],
  ['FP', 'falsch positiv', 'Tatsächlich N, aber als P\' gelabelt – der Fehlalarm.'],
  ['FN', 'falsch negativ', 'Tatsächlich P, aber als N\' gelabelt – übersehen.'],
  ['TN', 'richtig negativ', 'Tatsächlich N und als N\' gelabelt.'],
  ['TPR', 'Sensitivität', 'Richtig-Positiv-Rate = TP / (TP + FN) – Trefferrate für P.'],
  ['TNR', 'Spezifität', 'Richtig-Negativ-Rate = TN / (TN + FP) – Trefferrate für N.'],
  ['PPV', 'Präzision', 'Positiver Vorhersagewert = TP / (TP + FP).'],
  ['NPV', 'negativer Vorhersagewert', 'NPV = TN / (TN + FN) – wie sicher ist ein „negativ“?'],
  ['ACC', 'Klassifikations­genauigkeit', 'Accuracy = (TP + TN) / alle.'],
  ['Target Class', 'tatsächliche Klasse', 'Die Spalten der Fehlermatrix (grün).'],
  ['Predicted Class', 'prognostizierte Klasse', 'Die Zeilen der Fehlermatrix (blau) – das Label der KI.'],
  ['Sollwerte', 'richtige Ausgaben', 'Beim KI-Ansatz die bekannten Antworten zu den Beispiel-Eingaben.'],
];

const ms = s => `<div class="ms">${s}</div>`;      // Wortlaut aus den Unterlagen / der Mitschrift
const ex = s => `<div class="ex">💡 ${s}</div>`;   // Erklärung / Ergänzung
const nl = s => `<div class="nl">🚫 ${s}</div>`;   // laut Mitschrift nicht prüfungsrelevant

// ───────────── Der rote Faden: erst das große Ganze ─────────────
const FADEN = [
  {
    id: 'ki', e: '🤖', t: 'Was ist überhaupt KI?', sub: 'Intelligenz · KI als Forschungsgebiet und als System',
    slides: () => [
      `${Art.svg('agent')}<p><b>Intelligenz</b> misst die Fähigkeit eines <b>Agenten</b>, <b>Ziele</b> in einer <b>Vielzahl von Umgebungen</b> zu erreichen.</p>`,
      `<p><b>KI als Forschungsgebiet:</b> Teilgebiet der <b>Informatik</b>, welches versucht, [intelligente] Systeme zu <b>verstehen</b> und zu <b>bauen</b>, die in einer Vielzahl von verschiedenen Umgebungen Ziele erreichen bzw. Aufgaben erfüllen können.</p><p><b>KI als System:</b> ein <b>von Menschen gebautes System</b>, das in einer Vielzahl von verschiedenen Umgebungen Ziele erreichen bzw. Aufgaben erfüllen kann.</p>`,
    ],
    qs: [
      { q: 'Was steckt im Kern der Intelligenz-Definition?', o: ['Ziele in einer Vielzahl von Umgebungen erreichen', 'möglichst schnell und fehlerfrei rechnen können', 'menschliche Sprache verstehen und sprechen', 'ohne Daten auskommen'], c: 0 },
      { q: 'Wovon ist KI als Forschungsgebiet ein Teilgebiet?', o: ['Informatik', 'Maschinelles Lernen', 'Deep Learning', 'Robotik'], c: 0 },
    ],
  },
  {
    id: 'zwiebel', e: '🧅', t: 'Was ist Teil von was?', sub: 'Informatik ⊃ KI ⊃ ML ⊃ KNN ⊃ Deep Learning',
    slides: () => [
      `${Art.svg('zwiebel')}<p>Wie eine <b>Zwiebel</b>: Jeder innere Ring ist ein <b>Teilbereich</b> des äußeren.</p><p><b>Informatik</b> ⊃ <b>Künstliche Intelligenz</b> ⊃ <b>Maschinelles Lernen</b> ⊃ <b>Künstliche neuronale Netze</b> ⊃ <b>Deep Learning</b></p>`,
    ],
    qs: [
      { q: 'Welcher Bereich liegt direkt innerhalb des Maschinellen Lernens?', o: ['Künstliche neuronale Netze', 'Deep Learning', 'Künstliche Intelligenz', 'Informatik'], c: 0 },
      { q: 'Welche Aussage stimmt?', o: ['Nicht jede KI ist Maschinelles Lernen', 'Jede KI ist Deep Learning', 'Maschinelles Lernen umfasst die ganze KI', 'Deep Learning umfasst die KNN'], c: 0 },
    ],
  },
  {
    id: 'lernen', e: '🔁', t: 'Wie lernt eine Maschine?', sub: 'Klassische Programmierung vs. Maschinelles Lernen',
    slides: () => [
      `${Art.svg('vergleich')}<p>Klassisch denken sich <b>Ingenieure/Informatiker</b> die <b>Regeln</b> aus (z. B. aus physikalischen Zusammenhängen) und programmieren sie fest ein. Beim <b>Maschinellen Lernen</b> gibt man <b>Daten und Antworten</b> hinein – heraus kommen die <b>Regeln</b>.</p>`,
      `${Art.svg('temp', { ml: true })}<p>Temperatur-Beispiel: Statt die Formel °F → °C fest einzuprogrammieren, legt der Programmierer nur ein <b>KI-Modell</b> fest: <b>y = m · x + t</b> mit den <b>frei wählbaren Parametern</b> m (Multiplikator) und t (Summand). Gelernt wird aus <b>Beispielen</b> (Eingaben) und <b>Sollwerten</b>.</p>`,
    ],
    qs: [
      { q: 'Was kommt beim Maschinellen Lernen heraus?', o: ['Regeln', 'Antworten', 'Daten', 'Sollwerte'], c: 0 },
      { q: 'Was legt der Programmierer beim KI-Ansatz fest?', o: ['ein Modell mit frei wählbaren Parametern', 'die fertige Umrechnungsformel von °F in °C', 'die Sollwerte zu jedem möglichen Eingabewert x', 'nur die Ausgabe'], c: 0 },
    ],
  },
  {
    id: 'phasen', e: '🛠️', t: 'Wie entsteht eine KI?', sub: '7 Phasen – vom Daten-Sammeln bis zum Einsatz',
    slides: () => [
      `${Art.svg('phasen')}<p>Erst <b>Daten sammeln und aufbereiten</b>, dann das KI-System <b>entwerfen und parametrieren</b>, mit <b>bekannten Daten trainieren</b>, <b>testen und bewerten</b>, <b>optimieren</b> – und erst dann <b>produktiv einsetzen</b>.</p><p>Beim <b>Testen und Bewerten</b> kommt die <b>Fehlermatrix</b> ins Spiel.</p>`,
    ],
    qs: [
      { q: 'Womit wird die KI trainiert?', o: ['mit bekannten Daten', 'mit fest einprogrammierten Regeln', 'mit Daten aus dem späteren Einsatz', 'ganz ohne Daten'], c: 0 },
      { q: 'Wozu braucht man die Fehlermatrix?', o: ['zum Testen und Bewerten der KI', 'zum Sammeln und Aufbereiten der Daten', 'zum Entwerfen und Parametrieren des Modells', 'zum produktiven Einsatz'], c: 0 },
    ],
  },
  {
    id: 'matrix', e: '🎯', t: 'Wie gut ist die KI?', sub: 'Klassifikation · Häufigkeitsbaum · Fehlermatrix',
    slides: () => [
      `${Art.svg('klassen')}<p><b>Klassifikation</b> = Zuordnung zu einer von <b>vorher festgelegten Klassen</b>. Bei der <b>binären</b> Klassifikation gibt es zwei: <b>P</b> (positiv, z. B. „gesucht“) und <b>N</b> (negativ, „nicht gesucht“).</p>`,
      `${Art.svg('matrix', { kw: false })}<p>Die <b>Fehlermatrix</b>: Spalten = <b>tatsächliche Klasse</b>, Zeilen = <b>prognostizierte Klasse</b>. Richtig sind <b>TP</b> und <b>TN</b> (Diagonale), Fehler sind <b>FP</b> (Fehlalarm) und <b>FN</b> (übersehen).</p>`,
      `${Art.svg('matrix')}<p>Am Rand stehen die <b>Kennwerte</b>: unten die Raten <b>TPR</b> und <b>TNR</b>, rechts die Vorhersagewerte <b>PPV</b> und <b>NPV</b>, in der gelben Ecke die <b>Klassifikationsgenauigkeit ACC</b>. Die Formeln trainierst du im Reiter <b>🧮 Rechnen</b>.</p>`,
    ],
    qs: [
      { q: 'Was zeigen die Spalten der Fehlermatrix?', o: ['die tatsächliche Klasse', 'die prognostizierte Klasse', 'die Kennwerte', 'die Trainingsdaten'], c: 0 },
      { q: 'Wie heißt ein Fehlalarm in der Fehlermatrix?', o: ['FP – falsch positiv', 'FN – falsch negativ', 'TN – richtig negativ', 'TP – richtig positiv'], c: 0 },
    ],
  },
  {
    id: 'falle', e: '⚠️', t: 'Die Falle der seltenen Fälle', sub: 'Südkreuz & Corona: 99,9 % genau – und trotzdem fast nur Fehlalarme',
    slides: () => [
      `${Art.svg('baum', { lab: { P: 'gesucht', N: 'unbescholten' }, v: { all: '10.000.100', P: '100', N: '10.000.000', TP: '80', FN: '20', TN: '9.990.000', FP: '10.000' }, r: { tp: '80 %', fp: '0,1 %' } })}<p><b>Südkreuz:</b> 100 Gesuchte unter 10 Mio. Unbescholtenen. Trefferrate 80 % → <b>80 Treffer</b>. Falschtrefferrate nur 0,1 % → aber <b>10.000 Fehlalarme</b>!</p>`,
      `<p>Ergebnis: <b>ACC ≈ 99,9 %</b> – klingt super. Aber <b>PPV ≈ 0,79 %</b>: Nur etwa jeder 126. Alarm betrifft wirklich einen Gesuchten.</p><p>Beim <b>Corona-Schnelltest</b> genauso: Spezifität 99,7 %, aber bei nur 320 Infizierten unter 135.000 ist die <b>Präzision nur ca. 43 %</b>.</p><p><b>Merke:</b> Bei seltenen Fällen immer <b>mehrere Kennwerte</b> ansehen – vor allem den PPV.</p>`,
    ],
    qs: [
      { q: 'Warum gab es beim Südkreuz so viele Fehlalarme?', o: ['Weil es extrem viel mehr Unbescholtene als Gesuchte gab', 'Weil die Trefferrate bei den Gesuchten unter 50 % lag', 'Weil das System vor dem Versuch nicht getestet wurde', 'Weil in der Auswertung FN und FP vertauscht wurden'], c: 0 },
      { q: 'Welcher Kennwert war beim Südkreuz erschreckend klein?', o: ['PPV – positiver Vorhersagewert', 'ACC – Genauigkeit', 'TNR – Richtig-Negativ-Rate', 'NPV – negativer Vorhersagewert'], c: 0 },
    ],
  },
];

// ───────────── Mitschrift & Spickzettel ─────────────
const NOTES = [
  {
    id: 'abk', title: 'Überblick: Begriffe & Abkürzungen', art: 'abk', html: () => `
    <p class="lead">Erst mal die Wörter: Wer die Abkürzungen kann, versteht jede Aufgabe.</p>
    <table class="tbl"><tr><th>Abkürzung</th><th>Bedeutung</th></tr>
    <tr><td><b>KI / AI</b></td><td>[[Künstliche Intelligenz]] / Artificial Intelligence</td></tr>
    <tr><td><b>ML</b></td><td>[[Maschinelles Lernen]] / Machine Learning</td></tr>
    <tr><td><b>KNN / ANN</b></td><td>[[Künstliche neuronale Netze]] / Artificial Neural Networks</td></tr>
    <tr><td><b>DL</b></td><td>[[Deep Learning]]</td></tr>
    <tr><td><b>P / N</b></td><td>tatsächliche Klasse: [[positiv]] / [[negativ]] (Target Class)</td></tr>
    <tr><td><b>P' / N'</b></td><td>Label der KI = [[prognostizierte Klasse]] (Predicted Class / Output)</td></tr>
    <tr><td><b>TP</b></td><td>True Positive – [[richtig positiv]]</td></tr>
    <tr><td><b>FP</b></td><td>False Positive – [[falsch positiv]] (Fehlalarm)</td></tr>
    <tr><td><b>FN</b></td><td>False Negative – [[falsch negativ]] (übersehen)</td></tr>
    <tr><td><b>TN</b></td><td>True Negative – [[richtig negativ]]</td></tr>
    <tr><td><b>TPR</b></td><td>[[Richtig-Positiv-Rate]] = Sensitivität = Trefferrate (für P)</td></tr>
    <tr><td><b>TNR</b></td><td>[[Richtig-Negativ-Rate]] = Spezifität = Trefferrate (für N)</td></tr>
    <tr><td><b>PPV</b></td><td>[[Positiver Vorhersagewert]] = Präzision</td></tr>
    <tr><td><b>NPV</b></td><td>[[Negativer Vorhersagewert]]</td></tr>
    <tr><td><b>ACC</b></td><td>Accuracy = [[Klassifikationsgenauigkeit]]</td></tr></table>
    <h3>Der rote Faden</h3>
    <p>KI ist ein Teilgebiet der Informatik → beim <b>Maschinellen Lernen</b> lernt das System Regeln aus Daten und Antworten → ein typisches ML-Problem ist die <b>Klassifikation</b> → wie gut ein Klassifikationsmodell ist (<b>Modellgüte</b>), zeigt die <b>Fehlermatrix</b> mit ihren Kennwerten.</p>`,
  },
  {
    id: 'ki', title: '1. & 2. Was ist Intelligenz – was ist KI?', art: 'agent', html: () => `
    <h3>1. Was ist „Intelligenz“?</h3>
    ${ms('<p>Intelligenz misst die [[Fähigkeit]] eines [[Agenten]], [[Ziele]] in einer [[Vielzahl von Umgebungen]] zu erreichen.</p>')}
    <figure>${Art.svg('agent')}</figure>
    <h3>2. Was ist „Künstliche Intelligenz“?</h3>
    <p><b>KI als Forschungsgebiet:</b></p>
    ${ms('<p>[[Teilgebiet der Informatik]], welches versucht [intelligente] Systeme zu [[verstehen]] und zu [[bauen]], die in einer [[Vielzahl von verschiedenen Umgebungen]] [[Ziele erreichen]] bzw. [[Aufgaben erfüllen]] können.</p>')}
    <p><b>KI als System:</b></p>
    ${ms('<p>Ein [[von Menschen gebautes System]], das in einer [[Vielzahl von verschiedenen Umgebungen]] [[Ziele erreichen]] bzw. [[Aufgaben erfüllen]] kann.</p>')}
    ${ex('Unterschied in einem Satz: Das <b>Forschungsgebiet</b> will solche Systeme verstehen und bauen – das <b>System</b> ist das gebaute Ding selbst. Gemeinsam ist beiden: <b>Vielzahl von Umgebungen</b> + <b>Ziele erreichen / Aufgaben erfüllen</b>.')}`,
  },
  {
    id: 'begr', title: '3. Begrifflichkeiten', art: 'zwiebel', html: () => `
    <p class="lead">„Ordne die Begriffe zu! Was ist jeweils der Teilbereich des anderen?“</p>
    <figure>${Art.svg('zwiebel')}</figure>
    ${ms('<p>Von außen nach innen: [[Informatik]] / Computer Science ⊃ [[Künstliche Intelligenz]] (KI / AI) ⊃ [[Maschinelles Lernen]] (ML) ⊃ [[Künstliche neuronale Netze]] (KNN / ANN) ⊃ [[Deep Learning]]</p>')}
    ${ex('Daraus folgt: Jedes Deep Learning ist Maschinelles Lernen und KI – aber nicht jede KI ist Maschinelles Lernen.')}`,
  },
  {
    id: 'ml', title: '4. Klassische Programmierung vs. Maschinelles Lernen', art: 'vergleich', html: () => `
    <figure>${Art.svg('vergleich')}</figure>
    ${ms('<p>▶ klassische Programmierung: [[Regeln]] + [[Daten]] → klassische Programmierung → [[Antworten]]</p><p>▶ Maschinelles Lernen (ML): [[Daten]] + [[Antworten]] → ML → [[Regeln]]</p>')}
    <h3>1. Problemstellung und Lösung mit der klassischen Herangehensweise</h3>
    ${ms('<p>[[Ingenieure]]/[[Informatiker]] überlegen sich die [[Regeln]] z. B. anhand [[physikalischen Zusammenhängen]] und [[programmieren]] diese [[fest ein]].</p>')}
    <figure>${Art.svg('temp')}</figure>
    <h3>2. Lösung des Problems mit einem KI-Ansatz</h3>
    ${ms('<p>Programmierer legt ein [[KI-Modell]] fest, welches [[frei wählbare]] bzw. [[veränderte Parameter]] enthält.</p>')}
    <figure>${Art.svg('temp', { ml: true })}</figure>
    ${ms('<p>Eingabe ([[Beispiele]]): x₁ = 50, x₂ = 32, x₃ = 100 · Verarbeitung / [[Lernprozess]]: Modell [[y = m · x + t]] · frei wählbare Parameter: 1. [[Multiplikator]] m, 2. [[Summand]] t · [[Sollwerte]] (Beispiel): y₁ = 10, y₂ = 0, y₃ = 38</p>')}
    ${nl('Die „Nachbildung eines einfachen Lernprozesses“ (1.–3. Schätzung von m und t mit Fehler) ist in deiner Mitschrift rot mit <b>„Nicht lernen“</b> markiert – deshalb ist sie hier nicht drin.')}`,
  },
  {
    id: 'phasen', title: '5. Phasen der KI-Entwicklung (ML)', art: 'phasen', html: () => `
    <p class="lead">Phasen bei der Entwicklung von Künstlicher Intelligenz im Bereich des Maschinellen Lernens</p>
    <figure>${Art.svg('phasen')}</figure>
    ${ms('<p>① [[Datensammlung]]<br>② Datensammlung und [[Aufbereitung]]<br>③ KI-System [[entwerfen]] und [[parametrieren]]<br>④ KI mit [[bekannten Daten]] [[trainieren]]<br>⑤ KI [[testen]] und [[bewerten]]<br>⑥ KI-System [[optimieren]]<br>⑦ KI [[produktiv einsetzen]]</p>')}
    ${ex('Zu ⑤: Hier bewertet man die <b>Modellgüte</b> – z. B. mit der <b>Fehlermatrix</b>. Reicht sie nicht, geht es mit ⑥ <b>Optimieren</b> weiter.')}`,
  },
  {
    id: 'klass', title: 'Klassifikation & Häufigkeitsbaum', art: 'klassen', html: () => `
    <h3>Begriff „Klassifikation“</h3>
    ${ms('<p>Die Klassifikation ist ein [[Untergebiet des maschinellen Lernens]]. Dabei geht es jeweils um die [[Zuordnung]] zu einer [[Klasse]]/Kategorie. Die einzelnen Klassen sind [[vorher festgelegt]]. (z. B. Klasse 1: Mensch / Klasse 2: Tier / Klasse 3: Fahrzeuge)</p>')}
    <figure>${Art.svg('klassen')}</figure>
    ${ex('<b>Binäre</b> Klassifikation = genau zwei Klassen: <b>P</b> (positiv, z. B. „gesucht“, „infiziert“, „bestanden“) und <b>N</b> (negativ).')}
    <h3>Ausgangssituation Südkreuz</h3>
    <p>Pilotprojekt „Sicherheitsbahnhof Berlin Südkreuz“ (Innenministerium und Deutsche Bahn, Ende Juli 2018): Gesichtserkennungssysteme sollten mittels KI <b>polizeilich gesuchte Personen</b> identifizieren.</p>
    <ul><li>Durchschnittliche <b>Trefferrate: über 80 %</b> (bestes System, realistische Bedingungen)</li><li>Durchschnittliche <b>Falschtrefferrate: unter 0,1 %</b> (System erkennt Person A, es handelt sich jedoch um Person B)</li></ul>
    <h3>Häufigkeitsbaum einer Versuchsdurchführung</h3>
    <figure>${Art.svg('baum', { lab: { P: 'auf Fahndungsliste', N: 'unbescholten' }, v: { all: '10.000.100', P: '100', N: '10.000.000', TP: '80', FN: '20', TN: '9.990.000', FP: '10.000' }, r: { tp: '80 %', fn: '20 %', tn: '99,9 %', fp: '0,1 %' } })}</figure>
    ${ms('<p>100 auf der „Fahndungsliste“: [[80]] wurden korrekt erkannt (TP), [[20]] wurden nicht erkannt (FN).<br>10.000.000 unbescholtene Bürger: in [[9.990.000]] Fällen kein Treffer gemeldet (TN), in [[10.000]] Fällen wurde ein Fehlalarm ausgelöst (FP).</p>')}
    ${ex('Erst nach der <b>tatsächlichen Klasse</b> aufteilen (gesucht / unbescholten), dann nach dem <b>Ergebnis der KI</b>. Unter P hängen TP + FN, unter N hängen TN + FP. Rechnen kannst du das im Reiter <b>🧮 Rechnen</b>.')}`,
  },
  {
    id: 'matrix', title: 'Die Fehlermatrix', art: 'puzzle', html: () => `
    <p class="lead">Grundsätzlicher Aufbau einer Fehlermatrix bei der binären Klassifikation (Beispiel Südkreuz)</p>
    <figure>${Art.svg('matrix', { cls: { P: '[P]: gesucht', N: '[N]: nicht gesucht', Pl: "[P'] „gesucht“", Nl: "[N'] „nicht ges.“" } })}</figure>
    ${ms('<p>Spalten: [[Tatsächliche Klasse]] ([[Target Class]]) – Klasse [P]: gesuchte Verbrecher · Klasse [N]: nicht gesuchte Personen<br>Zeilen: [[Prognostizierte Klasse]] ([[Predicted Class]] / Output) – Label [P\'] „Gesuchter Verbrecher“ · Label [N\'] „Nicht gesuchte Person“</p>')}
    <table class="tbl"><tr><th>Feld</th><th>tatsächlich</th><th>KI sagt</th><th></th></tr>
    <tr><td><b>TP</b></td><td>P</td><td>P'</td><td>[[richtig klassifiziert]]</td></tr>
    <tr><td><b>FP</b></td><td>N</td><td>P'</td><td>[[falsch klassifiziert]] (Fehlalarm)</td></tr>
    <tr><td><b>FN</b></td><td>P</td><td>N'</td><td>[[falsch klassifiziert]] (nicht erkannt)</td></tr>
    <tr><td><b>TN</b></td><td>N</td><td>N'</td><td>[[richtig klassifiziert]]</td></tr></table>
    <h3>Die Randfelder (Kennwerte)</h3>
    ${ms('<p>[[Positiver Vorhersagewert]] (PPV): Wahrscheinlichkeit, dass eine als „gesuchter Verbrecher“ gelabelte Person auch tatsächlich einer der Verbrecher ist.<br>[[Negativer Vorhersagewert]] (NPV): Wahrscheinlichkeit, dass eine als „nicht gesuchte Person“ gelabelte Person auch tatsächlich keine Person auf der Fahndungsliste ist.<br>[[Richtig-Positiv-Rate]] (TPR): Trefferrate für einen Verbrecher.<br>[[Richtig-Negativ-Rate]] (TNR): Trefferrate für einen Normalbürger.<br>[[Klassifikationsgenauigkeit]] (Accuracy, ACC)</p>')}
    ${ex('Farben wie auf dem Blatt: <b>grün</b> = tatsächliche Klasse, <b>blau</b> = prognostizierte Klasse, <b>grau</b> = Kennwerte, <b>gelb</b> = Klassifikationsgenauigkeit.')}`,
  },
  {
    id: 'formeln', title: 'Formelblatt: die Kennwerte', art: 'formel', html: () => `
    <p class="lead">Diese Formeln musst du auswendig können. Üben: Reiter <b>🧮 Rechnen → Formel-Trainer</b>.</p>
    <figure>${Art.svg('matrix', { kw: 'formel' })}</figure>
    <table class="tbl"><tr><th>Kennwert</th><th>Formel</th></tr>
    <tr><td><b>TPR</b> Richtig-Positiv-Rate<br><small>Sensitivität</small></td><td>[[TP / (TP + FN)]]</td></tr>
    <tr><td><b>TNR</b> Richtig-Negativ-Rate<br><small>Spezifität</small></td><td>[[TN / (TN + FP)]]</td></tr>
    <tr><td><b>PPV</b> Positiver Vorhersagewert<br><small>Präzision</small></td><td>[[TP / (TP + FP)]]</td></tr>
    <tr><td><b>NPV</b> Negativer Vorhersagewert</td><td>[[TN / (TN + FN)]]</td></tr>
    <tr><td><b>ACC</b> Klassifikationsgenauigkeit<br><small>Accuracy</small></td><td>[[(TP + TN) / (TP + TN + FP + FN)]]</td></tr>
    <tr><td><b>Falschtrefferrate</b><br><small>Südkreuz-Blatt</small></td><td>[[FP / (FP + TN)]] = 1 − TNR</td></tr></table>
    <h3>Eselsbrücke</h3>
    <ul class="rules"><li><b>Oben</b> im Bruch steht immer das <b>Richtige</b>: TP (bei den P-Kennwerten) bzw. TN (bei den N-Kennwerten).</li><li><b>Raten</b> (TPR, TNR) stehen <b>unten</b> → teilen durch die <b>Spalte</b> darüber = tatsächliche Klasse.</li><li><b>Vorhersagewerte</b> (PPV, NPV) stehen <b>rechts</b> → teilen durch die <b>Zeile</b> daneben = Prognose der KI.</li><li><b>ACC</b>: Diagonale (alle richtigen) durch alle.</li></ul>
    ${ex('Prozent oder Dezimal ist egal: 0,85 = 85 %. Auf den Blättern stehen meist 2 Nachkommastellen in %, z. B. 43,33 % oder 76,67 %.')}`,
  },
  {
    id: 'suedkreuz', title: 'Lösung: Gesichtserkennung Südkreuz', art: 'kamera', html: () => `
    <p class="lead">10.000.100 Versuchspersonen: 100 auf der Fahndungsliste, 10.000.000 unbescholten · Trefferrate 80 % · Falschtrefferrate 0,1 %</p>
    <figure>${Art.svg('matrix', { v: { TP: '80', FP: '10.000', FN: '20', TN: '9.990.000' }, kw: 'wert', k: { ppv: '0,79 %', npv: '99,9998 %', tpr: '80 %', tnr: '99,9 %', acc: '99,8998 %' }, cls: { P: '[P]: gesucht', N: '[N]: nicht gesucht' } })}</figure>
    ${ms('<p>TP = [[80]] · FP = [[10.000]] · FN = [[20]] · TN = [[9.990.000]]</p><p>PPV = TP / (TP + FP) = 80 / 10.080 = [[0,79 %]]<br>NPV = TN / (FN + TN) = 9.990.000 / 9.990.020 = [[99,9998 %]]<br>TPR = TP / (TP + FN) = 80 / 100 = [[80 %]]<br>TNR = TN / (TN + FP) = 9.990.000 / 10.000.000 = [[99,9 %]]<br>ACC = (TP + TN) / alle = 9.990.080 / 10.000.100 = [[99,8998 %]]</p>')}
    <p><b>Frage vom Blatt:</b> Wie hoch ist die Wahrscheinlichkeit, dass eine Person, die das KI-System als „gesuchte Person“ angibt, tatsächlich auf der Fahndungsliste steht? → das ist der <b>PPV = 0,79 %</b>.</p>
    ${ex('Nicht mal jeder 100. Alarm ist echt – obwohl die Genauigkeit 99,9 % beträgt. Grund: Es gibt 100.000-mal mehr Unbescholtene als Gesuchte.')}`,
  },
  {
    id: 'corona', title: 'Lösung: Corona-Schnelltest', art: 'test', html: () => `
    <p class="lead">Landkreis mit ca. 135.000 Einwohnern · 7-Tage-Inzidenz: 160 Fälle · tatsächlich Infizierte = Faktor 2 → 320 · Testsensitivität 96,5 % · Testspezifität 99,7 % · Gedankenexperiment: alle werden getestet</p>
    <figure>${Art.svg('baum', { lab: { P: 'infiziert', N: 'gesund' }, v: { all: '135.000', P: '320', N: '134.680', TP: '309', FN: '11', TN: '134.276', FP: '404' }, r: { tp: '96,5 %', fn: '3,5 %', tn: '99,7 %', fp: '0,3 %' } })}</figure>
    ${ms('<p>320 · 0,965 = 308,8 ≈ [[309]] richtig identifiziert (TP) · [[11]] falsch identifiziert (FN)<br>134.680 · 0,997 ≈ [[134.276]] richtig (TN) · 134.680 · 0,003 ≈ [[404]] falsch (FP)</p>')}
    <figure>${Art.svg('matrix', { v: { TP: '309', FP: '404', FN: '11', TN: '134.276' }, kw: 'wert', k: { ppv: '43,33 %', npv: '≈ 100 %', tpr: '96,56 %', tnr: '99,7 %', acc: '99,69 %' }, cls: { P: 'P: hat Corona', N: 'N: gesund' } })}</figure>
    ${ms('<p>PPV = TP / (TP + FP) = 309 / 713 = [[43,33 %]] (genau 43,34 %)<br>NPV = TN / (FN + TN) = 134.276 / 134.287 ≈ [[100 %]] (genau 99,99 %)<br>TPR = TP / (TP + FN) = 309 / 320 = [[96,56 %]]<br>TNR = TN / (TN + FP) = 134.276 / 134.680 = [[99,7 %]]<br>ACC = (TP + TN) / alle = 134.585 / 135.000 = [[99,69 %]]</p>')}
    <p><b>Frage vom Blatt:</b> Wie hoch ist die <b>Präzision</b> des Tests für ein positives Testergebnis? → <b>PPV ≈ 43,3 %</b>: Mehr als die Hälfte der positiven Tests sind falsch.</p>
    ${ex('TPR 96,56 % statt 96,5 %, weil auf ganze Personen gerundet wurde (308,8 → 309).')}`,
  },
  {
    id: 'pruefung', title: 'Lösung: KI bewertet eine Prüfung', art: 'pruefung', html: () => `
    <p class="lead">150 Studierende, Fach „Technische Mechanik“. Eine KI bewertet, eine Lehrkraft korrigiert nach.</p>
    <ul><li>85 Studierende haben bestanden</li><li>15 wurden fälschlicherweise mit bestanden bewertet</li><li>30 haben nicht bestanden</li><li>20 wurden fälschlicherweise mit nicht bestanden bewertet</li></ul>
    <figure>${Art.svg('baum', { lab: { P: 'bestanden', N: 'nicht bestanden' }, v: { all: '150', P: '105', N: '45', TP: '85', FN: '20', TN: '30', FP: '15' } })}</figure>
    ${ms('<p>P = bestanden: TP = [[85]], FN = [[20]] → tatsächlich bestanden [[105]]<br>N = nicht bestanden: TN = [[30]], FP = [[15]] → tatsächlich nicht bestanden [[45]]<br>KI-Label „bestanden“ (P\'): 85 + 15 = 100 · „nicht bestanden“ (N\'): 20 + 30 = 50</p>')}
    <figure>${Art.svg('matrix', { v: { TP: '85', FP: '15', FN: '20', TN: '30' }, kw: 'wert', k: { ppv: '85 %', npv: '60 %', tpr: '80,95 %', tnr: '66,67 %', acc: '76,67 %' }, cls: { P: 'P: bestanden (105)', N: 'N: nicht best. (45)' } })}</figure>
    ${ms('<p>PPV = TP / (TP + FP) = 85 / 100 = [[0,85]] = 85 %<br>NPV = TN / (TN + FN) = 30 / 50 = [[0,6]] = 60 %<br>TPR = TP / (TP + FN) = 85 / 105 = [[0,8095]] = 80,95 % (≈ 81 %)<br>TNR = TN / (TN + FP) = 30 / 45 = [[0,67]] = 66,67 %<br>ACC = (TP + TN) / alle = 115 / 150 = [[0,77]] = 76,67 %</p>')}
    ${ex('Gefragt war „c) Berechne die Klassifikationsgenauigkeit“ → <b>ACC = 76,67 %</b>. Achtung beim Lesen: „85 haben bestanden“ meint hier die <b>richtig</b> als bestanden Bewerteten (TP).')}`,
  },
];

const GLOSSAR = [
  ['Agent', 'Wer oder was handelt und Ziele verfolgt – Mensch, Tier oder Maschine.'],
  ['Künstliche Intelligenz', 'Teilgebiet der Informatik bzw. von Menschen gebautes System, das in einer Vielzahl von Umgebungen Ziele erreicht.'],
  ['Maschinelles Lernen', 'Daten + Antworten → Regeln. Teilbereich der KI.'],
  ['Klassifikation', 'Zuordnung zu einer vorher festgelegten Klasse – Untergebiet des Maschinellen Lernens.'],
  ['Modellgüte', 'Wie gut ein (Klassifikations-)Modell ist – bewertet mit der Fehlermatrix.'],
  ['Fehlermatrix', 'Tabelle: tatsächliche Klasse (Spalten) gegen prognostizierte Klasse (Zeilen), mit TP, FP, FN, TN und Kennwerten.'],
  ['Häufigkeitsbaum', 'Teilt die Gesamtzahl erst nach der tatsächlichen Klasse, dann nach dem KI-Ergebnis auf.'],
  ['Sollwerte', 'Die bekannten richtigen Ausgaben zu den Beispiel-Eingaben (beim KI-Ansatz).'],
  ['Parameter', 'Frei wählbare Größen im KI-Modell, z. B. m (Multiplikator) und t (Summand) in y = m · x + t.'],
];

const TOPIC_NOTE = { abk: 'abk', ki: 'ki', begr: 'begr', ml: 'ml', phasen: 'phasen', klass: 'klass', matrix: 'matrix', kenn: 'formeln', bsp: 'suedkreuz' };
