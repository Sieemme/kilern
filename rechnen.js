'use strict';
/* Reiter „Rechnen“ – KILern
   Die Formeln der Fehlermatrix auswendig lernen und Aufgaben wie in der Prüfung rechnen:
     Formel-Trainer (#/formel) · Matrix-Puzzle (#/puzzle) · Rechenaufgabe mit Häufigkeitsbaum → Fehlermatrix → Kennwerte (#/aufgabe)
     · Kennwert-Sprint (#/sprint) · Sei die KI – Spamfilter-Spiel mit eigener Fehlermatrix (#/kispiel)
   Fm = reine Rechen-/Generator-Logik (wird von tools/check_data.js geprüft), der Rest ist Oberfläche und nutzt die Hilfen aus app.js. */

const KW = [
  { id: 'tpr', ab: 'TPR', name: 'Richtig-Positiv-Rate', en: 'True Positive Rate', syn: 'Sensitivität', z: ['TP'], n: ['TP', 'FN'], pos: 'tpr', d: 'Anteil der <b>tatsächlich Positiven</b>, die richtig als positiv erkannt werden', blatt: 'Trefferrate für einen Verbrecher' },
  { id: 'tnr', ab: 'TNR', name: 'Richtig-Negativ-Rate', en: 'True Negative Rate', syn: 'Spezifität', z: ['TN'], n: ['TN', 'FP'], pos: 'tnr', d: 'Anteil der <b>tatsächlich Negativen</b>, die richtig als negativ erkannt werden', blatt: 'Trefferrate für einen Normalbürger' },
  { id: 'ppv', ab: 'PPV', name: 'Positiver Vorhersagewert', en: 'Positive Predictive Value', syn: 'Präzision', z: ['TP'], n: ['TP', 'FP'], pos: 'ppv', d: 'Anteil der <b>als positiv Gelabelten</b>, die wirklich positiv sind', blatt: 'Wahrscheinlichkeit, dass ein „positiv“ stimmt' },
  { id: 'npv', ab: 'NPV', name: 'Negativer Vorhersagewert', en: 'Negative Predictive Value', syn: null, z: ['TN'], n: ['TN', 'FN'], pos: 'npv', d: 'Anteil der <b>als negativ Gelabelten</b>, die wirklich negativ sind', blatt: 'Wahrscheinlichkeit, dass ein „negativ“ stimmt' },
  { id: 'acc', ab: 'ACC', name: 'Klassifikationsgenauigkeit', en: 'Accuracy', syn: 'Accuracy', z: ['TP', 'TN'], n: ['TP', 'TN', 'FP', 'FN'], pos: 'acc', d: 'Anteil <b>aller Fälle</b>, die richtig klassifiziert werden', blatt: 'gelbe Ecke' },
  { id: 'fpr', ab: 'FPR', name: 'Falschtrefferrate', en: 'False Positive Rate', syn: 'Falsch-Positiv-Rate', z: ['FP'], n: ['FP', 'TN'], pos: null, extra: true, d: 'Anteil der <b>tatsächlich Negativen</b>, bei denen fälschlich „positiv“ kommt (= 1 − TNR)', blatt: 'Südkreuz: unter 0,1 %' },
];
const KWI = Object.fromEntries(KW.map(k => [k.id, k]));
const CORE = ['tpr', 'tnr', 'ppv', 'npv', 'acc'];
const TERMS = ['TP', 'FP', 'FN', 'TN'];

const Fm = (() => {
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const isInt = x => Math.abs(x - Math.round(x)) < 1e-7;

  // ── Zahlen deutsch formatieren ──
  const deN = (n, d = 0) => {
    const neg = n < 0; let s = Math.abs(n).toFixed(d);
    let [i, f] = s.split('.');
    i = i.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    if (f) f = f.replace(/0+$/, '');
    return (neg ? '−' : '') + i + (f ? ',' + f : '');
  };
  const deR = x => deN(x, isInt(x) ? 0 : 2);   // Rate wie 96,5 oder 0,1
  // Bruch (0…1) → „43,34“ (Prozentzahl, 2 Nachkommastellen; mehr, falls es sonst nach 100 bzw. 0 aussähe)
  const pctNum = f => {
    const p = f * 100;
    let d = p >= 99.8 && p < 100 ? 4 : 2;   // nah an 100 %: wie auf dem Arbeitsblatt (99,8998 %) statt gerundet 99,9 %
    while (d < 6) { const r = Math.round(p * 10 ** d) / 10 ** d; if ((r === 100 && p < 100) || (r === 0 && p > 0)) d++; else break; }
    return { s: deN(p, d), exact: Math.abs(Math.round(p * 10 ** d) / 10 ** d - p) < 1e-9 };
  };
  const pctStr = f => { if (!isFinite(f)) return '–'; const r = pctNum(f); return `${r.s} %`; };
  const pctEq = f => { if (!isFinite(f)) return '= –'; const r = pctNum(f); return `${r.exact ? '=' : '≈'} ${r.s} %`; };

  // ── Eingaben lesen ──
  // cnt = Anzahl (Punkt als Tausendertrenner erlaubt) · sonst Prozent/Dezimal
  const parse = (s, cnt) => {
    s = String(s == null ? '' : s).trim().replace(/[\s%]/g, '').replace(/−/g, '-');
    if (!s) return NaN;
    if (cnt && /^-?\d{1,3}(\.\d{3})+(,\d+)?$/.test(s)) s = s.replace(/\./g, '').replace(',', '.');
    else if (/^-?\d{1,3}(\.\d{3}){2,}(,\d+)?$/.test(s)) s = s.replace(/\./g, '').replace(',', '.');
    else s = s.replace(',', '.');
    return /^-?(\d+\.?\d*|\.\d+)$/.test(s) ? parseFloat(s) : NaN;
  };
  // Prozent prüfen: 85 / 85 % / 0,85 – Toleranz 0,06 Prozentpunkte (Rundung auf 2 Stellen ist ok)
  const okPct = (v, f) => {
    if (!isFinite(v) || !isFinite(f)) return false;
    const e = f * 100, tol = 0.06;
    return Math.abs(v - e) <= tol || (v <= 1 && Math.abs(v * 100 - e) <= tol);
  };
  // Anzahl prüfen: exakt – oder ±1, wenn beim Ausrechnen gerundet werden musste
  const okCnt = (v, exact, raw) => isFinite(v) && (Math.abs(v - exact) < 1e-9 || (raw != null && !isInt(raw) && Math.abs(v - raw) < 1 + 1e-9));

  // ── Kennwerte ──
  const sum = (m, arr) => arr.reduce((a, k) => a + m[k], 0);
  const val = (id, m) => { const k = KWI[id], dn = sum(m, k.n); return dn ? sum(m, k.z) / dn : NaN; };
  const plus = arr => arr.join(' + ');
  const formula = id => { const k = KWI[id]; return `${k.z.length > 1 ? `(${plus(k.z)})` : k.z[0]} / (${plus(k.n)})`; };
  const fracHtml = (zArr, nArr) => `<span class="frac"><span class="fz">${zArr.join(' + ')}</span><span class="fnn">${nArr.join(' + ')}</span></span>`;
  const fHtml = id => `<span class="fline"><b>${KWI[id].ab}</b> = ${fracHtml(KWI[id].z, KWI[id].n)}</span>`;
  const calcHtml = (id, m) => {
    const k = KWI[id], zv = sum(m, k.z), nv = sum(m, k.n);
    const zs = k.z.map(t => deN(m[t])), ns = k.n.map(t => deN(m[t]));
    return `<span class="fline"><b>${k.ab}</b> = ${fracHtml(k.z, k.n)} = ${fracHtml(zs, ns)}${k.n.length > 1 || k.z.length > 1 ? ` = ${fracHtml([deN(zv)], [deN(nv)])}` : ''} <b>${pctEq(val(id, m))}</b></span>`;
  };

  // ── Anwendungsfälle für Zufallsaufgaben ──
  const CTX = [
    { id: 'riss', e: '⚙️', intro: 'Eine <b>KI-Kamera</b> prüft Bauteile auf Risse.', one: 'ein Bauteil', rel: 'das', ones: 'Bauteile', PnN: 'Bauteile mit Riss', PnG: 'Bauteile mit Riss', NnN: 'fehlerfreie Bauteile', NnG: 'fehlerfreien Bauteile', lp: 'als „Riss“ gemeldet wird', ln: 'als „i. O.“ durchgelassen wird', pPh: 'wirklich einen Riss hat', nPh: 'wirklich fehlerfrei ist',
      lab: { P: 'Riss', N: 'i. O.', Pl: '„Riss“', Nl: '„i. O.“' },
      cnt: { TP: n => `${n} Bauteile mit Riss wurden richtig als „Riss“ gemeldet.`, FP: n => `${n} fehlerfreie Bauteile wurden fälschlicherweise als „Riss“ gemeldet.`, FN: n => `${n} Bauteile mit Riss wurden fälschlicherweise als „i. O.“ durchgelassen.`, TN: n => `${n} fehlerfreie Bauteile wurden richtig als „i. O.“ durchgelassen.` } },
    { id: 'spam', e: '📧', intro: 'Ein <b>KI-Spamfilter</b> sortiert E-Mails.', one: 'eine E-Mail', rel: 'die', ones: 'E-Mails', PnN: 'Spam-Mails', PnG: 'Spam-Mails', NnN: 'normale E-Mails', NnG: 'normalen E-Mails', lp: 'im Spam-Ordner landet', ln: 'im Posteingang landet', pPh: 'wirklich Spam ist', nPh: 'wirklich kein Spam ist',
      lab: { P: 'Spam', N: 'kein Spam', Pl: '„Spam“', Nl: '„kein Spam“' },
      cnt: { TP: n => `${n} Spam-Mails landeten richtig im Spam-Ordner.`, FP: n => `${n} normale E-Mails landeten fälschlicherweise im Spam-Ordner.`, FN: n => `${n} Spam-Mails landeten fälschlicherweise im Posteingang.`, TN: n => `${n} normale E-Mails landeten richtig im Posteingang.` } },
    { id: 'test', e: '🧪', intro: 'Gedankenexperiment: Alle Einwohner einer Stadt werden mit einem <b>Schnelltest</b> getestet.', one: 'eine Person', rel: 'die', ones: 'Personen', PnN: 'Infizierte', PnG: 'Infizierten', NnN: 'Gesunde', NnG: 'Gesunden', lp: 'positiv getestet wird', ln: 'negativ getestet wird', pPh: 'wirklich infiziert ist', nPh: 'wirklich gesund ist', wording: 'sens',
      lab: { P: 'infiziert', N: 'gesund', Pl: 'Test +', Nl: 'Test −' },
      cnt: { TP: n => `${n} Infizierte bekamen ein positives Testergebnis.`, FP: n => `${n} Gesunde bekamen fälschlicherweise ein positives Testergebnis.`, FN: n => `${n} Infizierte bekamen fälschlicherweise ein negatives Testergebnis.`, TN: n => `${n} Gesunde bekamen ein negatives Testergebnis.` } },
    { id: 'gesicht', e: '📷', intro: 'Ein <b>Gesichtserkennungssystem</b> soll an einem Bahnhof gesuchte Personen finden.', one: 'eine Person', rel: 'die', ones: 'Personen', PnN: 'gesuchte Personen', PnG: 'gesuchten Personen', NnN: 'unbescholtene Personen', NnG: 'unbescholtenen Personen', lp: 'als „gesucht“ gemeldet wird', ln: 'ohne Alarm durchgeht', pPh: 'wirklich auf der Fahndungsliste steht', nPh: 'wirklich nicht gesucht wird', wording: 'treffer',
      lab: { P: 'gesucht', N: 'nicht gesucht', Pl: '„gesucht“', Nl: '„nicht ges.“' },
      cnt: { TP: n => `${n} gesuchte Personen lösten richtig einen Alarm aus.`, FP: n => `Bei ${n} unbescholtenen Personen gab es einen Fehlalarm.`, FN: n => `${n} gesuchte Personen gingen ohne Alarm durch.`, TN: n => `${n} unbescholtene Personen gingen richtig ohne Alarm durch.` } },
    { id: 'lager', e: '🛠️', intro: 'Eine <b>Predictive-Maintenance-KI</b> überwacht Maschinen und soll Lagerschäden früh melden.', one: 'eine Maschine', rel: 'die', ones: 'Maschinen', PnN: 'Maschinen mit Lagerschaden', PnG: 'Maschinen mit Lagerschaden', NnN: 'intakte Maschinen', NnG: 'intakten Maschinen', lp: 'als „Lagerschaden“ gemeldet wird', ln: 'als „intakt“ eingestuft wird', pPh: 'wirklich einen Lagerschaden hat', nPh: 'wirklich intakt ist',
      lab: { P: 'Schaden', N: 'intakt', Pl: '„Schaden“', Nl: '„intakt“' },
      cnt: { TP: n => `Bei ${n} Maschinen mit Lagerschaden meldete die KI richtig „Lagerschaden“.`, FP: n => `Bei ${n} intakten Maschinen meldete die KI fälschlicherweise „Lagerschaden“.`, FN: n => `${n} Maschinen mit Lagerschaden stufte die KI fälschlicherweise als „intakt“ ein.`, TN: n => `${n} intakte Maschinen stufte die KI richtig als „intakt“ ein.` } },
    { id: 'betrug', e: '💳', intro: 'Eine <b>Bank-KI</b> soll betrügerische Kartenzahlungen blockieren.', one: 'eine Kartenzahlung', rel: 'die', ones: 'Kartenzahlungen', PnN: 'Betrugsfälle', PnG: 'Betrugsfälle', NnN: 'echte Zahlungen', NnG: 'echten Zahlungen', lp: 'als „Betrug“ blockiert wird', ln: 'durchgelassen wird', pPh: 'wirklich Betrug ist', nPh: 'wirklich echt ist',
      lab: { P: 'Betrug', N: 'echt', Pl: '„Betrug“', Nl: '„echt“' },
      cnt: { TP: n => `${n} Betrugsfälle wurden richtig blockiert.`, FP: n => `${n} echte Zahlungen wurden fälschlicherweise blockiert.`, FN: n => `${n} Betrugsfälle wurden fälschlicherweise durchgelassen.`, TN: n => `${n} echte Zahlungen wurden richtig durchgelassen.` } },
    { id: 'apfel', e: '🍎', intro: 'Eine <b>Sortieranlage mit KI</b> soll faule Äpfel aussortieren.', one: 'ein Apfel', rel: 'der', ones: 'Äpfel', PnN: 'faule Äpfel', PnG: 'faulen Äpfel', NnN: 'gute Äpfel', NnG: 'guten Äpfel', lp: 'aussortiert wird', ln: 'in die Kiste kommt', pPh: 'wirklich faul ist', nPh: 'wirklich gut ist',
      lab: { P: 'faul', N: 'gut', Pl: '„faul“', Nl: '„gut“' },
      cnt: { TP: n => `${n} faule Äpfel wurden richtig aussortiert.`, FP: n => `${n} gute Äpfel wurden fälschlicherweise aussortiert.`, FN: n => `${n} faule Äpfel kamen fälschlicherweise in die Kiste.`, TN: n => `${n} gute Äpfel kamen richtig in die Kiste.` } },
    { id: 'pruef', e: '📝', intro: 'Eine <b>KI</b> bewertet Prüfungen, eine Lehrkraft korrigiert nach. Positive Klasse P = „bestanden“.', one: 'ein Prüfling', rel: 'der', ones: 'Prüflinge', PnN: 'Prüflinge, die bestanden haben', PnG: 'Prüflinge, die tatsächlich bestanden haben,', NnN: 'Prüflinge, die nicht bestanden haben', NnG: 'Prüflinge, die tatsächlich nicht bestanden haben,', lp: 'von der KI mit „bestanden“ bewertet wird', ln: 'von der KI mit „nicht bestanden“ bewertet wird', pPh: 'tatsächlich bestanden hat', nPh: 'tatsächlich nicht bestanden hat',
      lab: { P: 'bestanden', N: 'nicht best.', Pl: '„bestanden“', Nl: '„nicht best.“' },
      cnt: { TP: n => `${n} Prüflinge haben bestanden und wurden richtig mit „bestanden“ bewertet.`, FP: n => `${n} Prüflinge wurden fälschlicherweise mit „bestanden“ bewertet.`, FN: n => `${n} Prüflinge wurden fälschlicherweise mit „nicht bestanden“ bewertet.`, TN: n => `${n} Prüflinge haben nicht bestanden und wurden richtig mit „nicht bestanden“ bewertet.` } },
  ];
  const CX = Object.fromEntries(CTX.map(c => [c.id, c]));
  const textQ = (id, c) => ({
    ppv: `Wie hoch ist die Wahrscheinlichkeit, dass ${c.one}, ${c.rel} ${c.lp}, ${c.pPh}?`,
    npv: `Wie hoch ist die Wahrscheinlichkeit, dass ${c.one}, ${c.rel} ${c.ln}, ${c.nPh}?`,
    tpr: `Wie viel Prozent der ${c.PnG} erkennt das System richtig?`,
    tnr: `Wie viel Prozent der ${c.NnG} stuft das System richtig als ${c.lab.Nl} ein?`,
    acc: `Wie viel Prozent aller ${c.ones} ordnet das System richtig ein?`,
  })[id];
  const rateTxt = (w, s, sp, c) => {
    const fpr = Math.round((100 - sp) * 100) / 100;
    if (w === 'sens') return { html: `Laut Hersteller: <b>Sensitivität ${deR(s)} %</b> · <b>Spezifität ${deR(sp)} %</b>`, edge: { tp: deR(s) + ' %', tn: deR(sp) + ' %' } };
    if (w === 'treffer') return { html: `Durchschnittliche <b>Trefferrate ${deR(s)} %</b> · durchschnittliche <b>Falschtrefferrate ${deR(fpr)} %</b>`, edge: { tp: deR(s) + ' %', fp: deR(fpr) + ' %' } };
    if (w === 'rate') return { html: `<b>Richtig-Positiv-Rate ${deR(s)} %</b> · <b>Richtig-Negativ-Rate ${deR(sp)} %</b>`, edge: { tp: deR(s) + ' %', tn: deR(sp) + ' %' } };
    return { html: `Das System erkennt <b>${deR(s)} %</b> der ${c.PnG.replace(/,$/, '')}. Bei <b>${deR(fpr)} %</b> der ${c.NnG.replace(/,$/, '')} meldet es fälschlicherweise ${c.lab.Pl}.`, edge: { tp: deR(s) + ' %', fp: deR(fpr) + ' %' } };
  };
  // Baum + Matrix aus P, N und Raten (gerundet auf ganze Fälle, wie im Unterricht)
  const fromRates = (P, N, s, sp) => {
    const rTP = P * s / 100, rFP = N * Math.round((100 - sp) * 100) / 100 / 100;
    const TP = Math.round(rTP), FP = Math.round(rFP);
    return { m: { TP, FN: P - TP, FP, TN: N - FP }, raw: { TP: rTP, FN: P - rTP, FP: rFP, TN: N - rFP } };
  };
  const finish = t => {
    const m = t.m;
    t.P = m.TP + m.FN; t.N = m.TN + m.FP; t.all = t.P + t.N;
    t.k = Object.fromEntries(CORE.map(id => [id, val(id, m)]));
    return t;
  };

  // Zufallsaufgabe mit Raten (Corona-/Südkreuz-Stil)
  function quoteTask(cid) {
    const c = CX[cid] || pick(CTX.filter(x => x.id !== 'pruef'));
    const w = c.wording || pick(['sens', 'treffer', 'rate', 'text']);
    const allowRound = Math.random() < 0.3;
    let best = null;
    for (let i = 0; i < 120 && !best; i++) {
      const T = pick([1000, 2000, 5000, 10000, 20000, 50000, 100000, 200000, 500000, 1000000]);
      const prev = pick([0.1, 0.2, 0.5, 1, 2, 2.5, 4, 5, 8, 10, 20, 25]);
      const P = T * prev / 100;
      if (!isInt(P) || P < 10 || P > T / 2) continue;
      const s = pick([70, 75, 80, 85, 88, 90, 92, 95, 96, 98, 99, 96.5]), sp = pick([90, 92, 95, 97, 98, 99, 99.5, 99.7, 99.8, 99.9]);
      const N = T - P, rTP = P * s / 100, rFP = N * Math.round((100 - sp) * 100) / 100 / 100;
      if (!allowRound && (!isInt(rTP) || !isInt(rFP))) continue;
      if (Math.round(rFP) < 1 || Math.round(rTP) < 1 || P - Math.round(rTP) < 1) continue;
      best = { T, prev, P, N, s, sp };
    }
    if (!best) best = { T: 10000, prev: 2, P: 200, N: 9800, s: 90, sp: 98 };
    const { T, prev, P, N, s, sp } = best, r = fromRates(P, N, s, sp), rt = rateTxt(w, s, sp, c);
    const pTxt = Math.random() < 0.5 ? `Davon sind <b>${deN(P)}</b> ${c.PnN}.` : `<b>${deR(prev)} %</b> davon sind ${c.PnN}.`;
    const tq = pick(CORE);
    return finish({
      kind: 'quote', ctx: c.id, e: c.e, lab: c.lab, title: `${c.e} ${c.intro.replace(/<[^>]+>/g, '').split(/[.:]/)[0]}`,
      text: `<p>${c.intro} Insgesamt sind es <b>${deN(T)}</b> ${c.ones}. ${pTxt}</p><p>${rt.html}</p>`,
      m: r.m, raw: r.raw, edge: rt.edge, round: !isInt(r.raw.TP) || !isInt(r.raw.FP), tq: { id: tq, q: textQ(tq, c) },
    });
  }
  // Zufallsaufgabe mit Anzahlen im Text (Prüfungs-Stil)
  function countTask(cid) {
    const c = CX[cid] || pick(CTX);
    const big = Math.random() < 0.4;
    const m = big ? { TP: R(40, 400), FN: R(5, 90), TN: R(100, 900), FP: R(5, 120) } : { TP: R(15, 120), FN: R(3, 40), TN: R(10, 120), FP: R(3, 40) };
    const lines = shuffle(TERMS).map(k => c.cnt[k](deN(m[k])));
    const tq = pick(CORE);
    return finish({
      kind: 'zahl', ctx: c.id, e: c.e, lab: c.lab, title: `${c.e} ${c.intro.replace(/<[^>]+>/g, '').split(/[.:,]/)[0]}`,
      text: `<p>${c.intro} Insgesamt wurden <b>${deN(m.TP + m.FN + m.TN + m.FP)}</b> ${c.ones} bewertet. Die Nachkontrolle ergibt:</p><ul>${lines.map(l => `<li>${l}</li>`).join('')}</ul>`,
      m, raw: null, edge: {}, tq: { id: tq, q: textQ(tq, c) },
    });
  }
  // Die drei Aufgaben aus dem Unterricht
  const FIX = {
    suedkreuz: () => {
      const r = fromRates(100, 10000000, 80, 99.9);
      return finish({ kind: 'quote', fix: 'suedkreuz', ctx: 'gesicht', e: '📷', lab: { P: 'gesucht', N: 'nicht gesucht', Pl: '„gesucht“', Nl: '„nicht ges.“' }, title: '📷 Gesichtserkennung Südkreuz',
        text: '<p>Pilotprojekt „Sicherheitsbahnhof Berlin Südkreuz“: Gesichtserkennungssysteme sollen mittels KI polizeilich gesuchte Personen identifizieren.</p><p>Durchschnittliche <b>Trefferrate 80 %</b> · durchschnittliche <b>Falschtrefferrate 0,1 %</b></p><p>Versuch mit insgesamt <b>10.000.100</b> Versuchspersonen, davon <b>100</b> auf einer „Fahndungsliste“ und <b>10.000.000</b> unbescholtene Bürger.</p>',
        m: r.m, raw: r.raw, edge: { tp: '80 %', fp: '0,1 %' }, tq: { id: 'ppv', q: 'Wie hoch ist die Wahrscheinlichkeit, dass eine Person, die durch das KI-System als „gesuchte Person“ angegeben wird, tatsächlich eine Person auf der Fahndungsliste der Polizei ist?' } });
    },
    corona: () => {
      const r = fromRates(320, 134680, 96.5, 99.7);
      return finish({ kind: 'quote', fix: 'corona', ctx: 'test', e: '🧪', lab: { P: 'infiziert', N: 'gesund', Pl: 'Test +', Nl: 'Test −' }, title: '🧪 Corona-Schnelltest (Gedankenexperiment)', round: true,
        text: '<p>Ein Landkreis hat ca. <b>135.000</b> Einwohner. Das RKI meldet eine 7-Tage-Inzidenz von <b>160</b> Corona-Fällen im Landkreis. Die Anzahl der tatsächlich Infizierten ist um den <b>Faktor 2</b> größer als die Zahl der bestätigten Fälle.</p><p>Gedankenexperiment: <b>Alle</b> Einwohner werden mit einem Schnelltest getestet. Beipackzettel: <b>Testsensitivität 96,5 %</b> · <b>Testspezifität 99,7 %</b></p>',
        m: r.m, raw: r.raw, edge: { tp: '96,5 %', tn: '99,7 %' }, tq: { id: 'ppv', q: 'Wie hoch ist die Präzision des Tests für ein positives Testergebnis?' } });
    },
    pruefung: () => finish({ kind: 'zahl', fix: 'pruefung', ctx: 'pruef', e: '📝', lab: { P: 'bestanden', N: 'nicht best.', Pl: '„bestanden“', Nl: '„nicht best.“' }, title: '📝 KI bewertet eine Prüfung',
      text: '<p>In einer Abschlussprüfung „Technische Mechanik“ haben <b>150</b> Studierende teilgenommen. Eine KI hat bewertet, eine Lehrkraft hat nachkorrigiert:</p><ul><li><b>85</b> Studierende haben bestanden</li><li><b>15</b> Studierende wurden fälschlicherweise mit bestanden bewertet</li><li><b>30</b> Studierende haben nicht bestanden</li><li><b>20</b> Studierende wurden fälschlicherweise mit nicht bestanden bewertet</li></ul><p class="muted" style="font-size:.85rem">Positive Klasse P = bestanden.</p>',
      m: { TP: 85, FP: 15, FN: 20, TN: 30 }, raw: null, edge: {}, tq: { id: 'acc', q: 'c) Berechne die Klassifikationsgenauigkeit.' } }),
  };
  const task = (kind) => kind === 'zahl' ? countTask() : kind === 'quote' ? quoteTask() : (Math.random() < 0.55 ? quoteTask() : countTask());

  // Kennwert-Sprint: kurze Einzelrechnungen
  const kwLabel = id => {
    const k = KWI[id], opts = [`die <b>${k.ab}</b>`, `die <b>${k.ab}</b> (${k.name})`, `den Kennwert „<b>${k.name}</b>“`];
    if (k.syn && k.syn !== 'Accuracy') opts.push(`die <b>${k.syn}</b>`);
    if (id === 'acc') opts.push('die <b>Accuracy</b>');
    return pick(opts);
  };
  function sprintTask(withFpr) {
    if (Math.random() < 0.28) {
      const c = pick(CTX.filter(x => x.id !== 'pruef')), leaf = pick(TERMS);
      const pos = leaf === 'TP' || leaf === 'FN';
      for (let i = 0; i < 80; i++) {
        const n = pick(pos ? [40, 50, 80, 100, 120, 200, 250, 320, 400, 500, 800, 1000] : [1000, 2000, 5000, 9800, 10000, 20000, 50000, 100000, 134680]);
        const rate = pos ? pick([70, 75, 80, 85, 90, 95, 96, 98, 99, 96.5]) : pick([90, 95, 97, 98, 99, 99.5, 99.7, 99.9]);
        const raw = pos ? (leaf === 'TP' ? n * rate / 100 : n * (100 - rate) / 100) : (leaf === 'TN' ? n * rate / 100 : n * (100 - rate) / 100);
        if (!isInt(raw) && Math.random() < 0.7) continue;
        const ans = Math.round(raw), rn = pos ? (c.id === 'test' ? 'Sensitivität' : 'Richtig-Positiv-Rate (TPR)') : (c.id === 'test' ? 'Spezifität' : 'Richtig-Negativ-Rate (TNR)');
        const what = { TP: `richtig positiv (TP)`, FN: `falsch negativ (FN)`, TN: `richtig negativ (TN)`, FP: `falsch positiv (FP)` }[leaf];
        const rr = leaf === 'TP' || leaf === 'TN' ? rate : Math.round((100 - rate) * 100) / 100;
        return { kind: 'cnt', ans, raw,
          q: `${c.e} ${c.intro}<br>Es gibt <b>${deN(n)}</b> ${pos ? c.PnN : c.NnN}. ${rn}: <b>${deR(rate)} %</b>.<br>Wie viele sind <b>${what}</b>?`,
          sol: `${leaf === 'FN' || leaf === 'FP' ? `Anteil ${leaf}: 100 % − ${deR(rate)} % = ${deR(rr)} % → ` : ''}${deN(n)} · ${deR(rr)} % = ${deN(raw, isInt(raw) ? 0 : 2)}${isInt(raw) ? '' : ` ≈ <b>${deN(ans)}</b> (auf ganze Fälle gerundet)`}${isInt(raw) ? ` → <b>${deN(ans)}</b>` : ''}` };
      }
    }
    const big = Math.random() < 0.35;
    const m = big ? { TP: R(50, 900), FP: R(10, 400), FN: R(5, 200), TN: R(500, 9000) } : { TP: R(8, 120), FP: R(2, 60), FN: R(2, 60), TN: R(10, 160) };
    const id = withFpr && Math.random() < 0.12 ? 'fpr' : pick(CORE);
    return { kind: 'pct', id, m, ans: val(id, m), q: `Berechne ${kwLabel(id)}.`, sol: calcHtml(id, m) };
  }

  return { deN, deR, pctNum, pctStr, pctEq, parse, okPct, okCnt, val, sum, formula, fracHtml, fHtml, calcHtml, CTX, CX, textQ, quoteTask, countTask, task, FIX, sprintTask, fromRates, isInt, shuffle, pick };
})();

// ═════════════════════════════ Oberfläche ═════════════════════════════
const fmSt = id => (S.fm && S.fm[id]) || { b: 0, n: 0, ok: 0 };
const fmStars = id => { const b = fmSt(id).b; return `${'★'.repeat(Math.min(5, b))}<i>${'★'.repeat(5 - Math.min(5, b))}</i>`; };
const fmSitzt = () => CORE.filter(id => fmSt(id).b >= 3).length;
function fmRate(id, ok) {
  S.fm = S.fm || {};
  const s = { ...fmSt(id) };
  s.n++; if (ok) { s.ok++; s.b = Math.min(5, s.b + 1); } else s.b = Math.max(0, s.b - 2);
  S.fm[id] = s; save();
}

// Fehlermatrix als HTML-Raster: o.cell(id) / o.kw(id) / o.head(id) liefern den Inhalt
function mxHTML(o = {}) {
  const lab = o.lab || { P: 'P', N: 'N', Pl: "P'", Nl: "N'" };
  const cell = o.cell || (id => `<b>${id.toUpperCase()}</b>`), kw = o.kw || (id => `<b>${KWI[id].ab}</b>`), head = o.head || (id => ({ hP: lab.P, hN: lab.N, hPl: lab.Pl, hNl: lab.Nl, tgt: 'Tatsächliche Klasse', prd: 'Prognostizierte Klasse' })[id]);
  const g = (r, c, cls, html, rs = 1, cs = 1) => `<div class="${cls}" style="grid-row:${r}/span ${rs};grid-column:${c}/span ${cs}">${html}</div>`;
  return `<div class="fmx${o.cls ? ' ' + o.cls : ''}${o.nokw ? ' nokw' : ''}">
    ${g(1, 3, 'mx-tgt', head('tgt'), 1, 2)}
    ${g(2, 3, 'mx-h tg', head('hP'))}${g(2, 4, 'mx-h tg', head('hN'))}
    ${g(3, 1, 'mx-prd', `<span>${head('prd')}</span>`, 2, 1)}
    ${g(3, 2, 'mx-h pr', head('hPl'))}${g(4, 2, 'mx-h pr', head('hNl'))}
    ${g(3, 3, 'mx-c ok', cell('tp'))}${g(3, 4, 'mx-c bad', cell('fp'))}${g(4, 3, 'mx-c bad', cell('fn'))}${g(4, 4, 'mx-c ok', cell('tn'))}
    ${o.nokw ? '' : g(3, 5, 'mx-k', kw('ppv')) + g(4, 5, 'mx-k', kw('npv')) + g(5, 3, 'mx-k', kw('tpr')) + g(5, 4, 'mx-k', kw('tnr')) + g(5, 5, 'mx-k acc', kw('acc'))}
  </div>`;
}
// Achsen-Beschriftung: P / N groß, die Klasse klein darunter
const labH = l => ({ P: `P<small>${l.P}</small>`, N: `N<small>${l.N}</small>`, Pl: `P'<small>${l.Pl}</small>`, Nl: `N'<small>${l.Nl}</small>` });
const mxVals = (m, lab) => mxHTML({ lab, nokw: true, cell: id => `<small>${id.toUpperCase()}</small><b>${Fm.deN(m[id.toUpperCase()])}</b>` });

// ───────────── Hub ─────────────
function rechnenView() {
  const sitzt = fmSitzt(), a = S.auf || {}, sp = S.sprint || {}, pz = S.puz || {}, ks = S.kis || {};
  view().innerHTML = `<div class="top"><h2>Rechnen &amp; Formeln</h2></div>
  <div class="card rx-hero"><div class="row" style="align-items:flex-start"><div class="grow"><b style="font-size:1.08rem">Formeln auswendig</b><div class="muted" style="font-size:.85rem;margin-top:2px">${sitzt >= 5 ? 'Alle 5 Formeln sitzen – wiederholen hält sie frisch.' : `${sitzt} von 5 Formeln sitzen (ab 3 ★). Tipp eine an, um sie gezielt zu üben.`}</div></div><div class="rx-big">${sitzt}/5</div></div>
    <div class="fm-grid">${KW.map(k => `<button class="fm-tile${k.extra ? ' x' : ''}" data-fm="${k.id}"><b>${k.ab}</b><span class="fm-f">${k.name}</span><span class="fm-st">${fmStars(k.id)}</span></button>`).join('')}</div>
    <button class="btn primary big block" id="rxf" style="margin-top:12px">🧠 Formel-Trainer starten</button></div>

  <div class="sec-title">Rechnen wie in der Prüfung</div>
  <div class="tlist">
    <button class="titem" data-go="#/aufgabe"><div class="thumb">${Art.svg('baum', { q: true })}</div><div class="grow"><b>Rechenaufgabe</b><div class="meta" style="margin:2px 0 0">Text lesen → Häufigkeitsbaum → Fehlermatrix → alle Kennwerte. Immer neue Zahlen${a.n ? ` · ${a.n} gerechnet, ${a.perfect || 0} fehlerfrei` : ''}</div></div><span class="go">${ico('play')}</span></button>
    <button class="titem" data-go="#/sprint"><div class="thumb emo">⚡</div><div class="grow"><b>Kennwert-Sprint</b><div class="meta" style="margin:2px 0 0">10 schnelle Einzelrechnungen – ohne Formel-Spickzettel${sp.n ? ` · Bestwert ${sp.best || 0}/10` : ''}</div></div><span class="go">${ico('play')}</span></button>
    <button class="titem" data-go="#/puzzle"><div class="thumb">${Art.svg('puzzle')}</div><div class="grow"><b>Matrix-Puzzle</b><div class="meta" style="margin:2px 0 0">Die komplette Fehlermatrix aus dem Kopf aufbauen – Achsen, Felder, Kennwerte${pz.n ? ` · bestes Ergebnis ${pz.best === 0 ? 'fehlerfrei' : pz.best + ' Fehler'}` : ''}</div></div><span class="go">${ico('play')}</span></button>
  </div>

  <div class="sec-title">Die Aufgaben aus dem Unterricht nachrechnen</div>
  <div class="tlist">
    ${[['suedkreuz', 'kamera', 'Gesichtserkennung Südkreuz', '10.000.100 Personen · Trefferrate 80 % · Falschtrefferrate 0,1 %'], ['corona', 'test', 'Corona-Schnelltest', '135.000 Einwohner · Sensitivität 96,5 % · Spezifität 99,7 %'], ['pruefung', 'pruefung', 'KI bewertet eine Prüfung', '150 Studierende · 85 / 15 / 30 / 20']].map(([id, art, t, d]) => `<button class="titem" data-go="#/aufgabe/${id}"><div class="thumb">${Art.svg(art)}</div><div class="grow"><b>${t}</b><div class="meta" style="margin:2px 0 0">${d}${(S.fix || {})[id] ? ' · ✅ gerechnet' : ''}</div></div><span class="go">${ico('play')}</span></button>`).join('')}
  </div>

  <div class="sec-title">Spielen</div>
  <div class="tlist">
    <button class="titem" data-go="#/kispiel"><div class="thumb">${Art.svg('spam')}</div><div class="grow"><b>Sei die KI: Spamfilter</b><div class="meta" style="margin:2px 0 0">Du sortierst Mails unter Zeitdruck – danach rechnest du deine eigene Fehlermatrix aus${ks.n ? ` · beste Genauigkeit ${ks.best || 0} %` : ''}</div></div><span class="go">${ico('play')}</span></button>
  </div>
  <button class="btn ghost block" style="margin-top:14px" id="rxn">${ico('book')} Formelblatt ansehen</button>
  <p class="muted" style="text-align:center;font-size:.78rem;margin-top:16px">Prozent oder Dezimal: 85, 85 % und 0,85 werden alle akzeptiert · 2 Nachkommastellen reichen</p>`;
  view().querySelectorAll('[data-go]').forEach(b => b.onclick = () => go(b.dataset.go));
  view().querySelectorAll('[data-fm]').forEach(b => b.onclick = () => ftStart(b.dataset.fm));
  $('#rxf').onclick = () => ftStart();
  $('#rxn').onclick = () => go('#/note/formeln');
}

// ───────────── Formel-Trainer ─────────────
let ft = null;
// Neue Formeln höchstens zwei pro Runde (in der Reihenfolge der Matrix), danach gemischt üben – die wackeligen öfter
function ftBuild(focus) {
  const order = ['tpr', 'tnr', 'ppv', 'npv', 'acc', 'fpr'];
  const fresh = order.filter(id => fmSt(id).n === 0 && (id !== 'fpr' || CORE.every(c => fmSt(c).n > 0)));
  const intro = focus ? (fmSt(focus).n === 0 ? [focus] : []) : fresh.slice(0, 2);
  const avail = order.filter(id => fmSt(id).n > 0), qs = [];
  const practice = n => {
    for (let i = 0, guard = 0; i < n && guard < 200; guard++) {
      const w = avail.map(id => (focus === id ? 6 : 1) + Math.max(0, 4 - fmSt(id).b) + (intro.includes(id) ? 2 : 0));
      let r = Math.random() * w.reduce((x, y) => x + y, 0), id = avail[0];
      for (let j = 0; j < avail.length; j++) { r -= w[j]; if (r < 0) { id = avail[j]; break; } }
      if (avail.length > 1 && qs.length && qs[qs.length - 1].id === id) continue;
      const types = fmSt(id).n < 2 || intro.includes(id) ? ['bau', 'bau', 'luecke', 'erk'] : ['bau', 'bau', 'luecke', 'erk', 'frage', 'syn'];
      if (KWI[id].pos) types.push('pos');
      qs.push({ id, t: pick(types) }); i++;
    }
  };
  intro.forEach(id => { avail.push(id); qs.push({ id, t: 'neu' }, { id, t: 'bau' }); practice(avail.length > 1 ? 2 : 1); });
  practice(Math.max(0, 12 - qs.length));
  return qs.slice(0, 12);
}
function ftStart(focus) { ft = { qs: ftBuild(focus), i: 0, ok: 0, n: 0, xp: 0, wrong: new Set(), focus }; go('#/formel/run'); }
function formelView(arg) {
  if (arg === 'run' && ft) return ftDraw();
  location.replace('#/rechnen');
}
function ftDraw() {
  if (ft.i >= ft.qs.length) return ftResult();
  $('#app').classList.add('focus');
  const q = ft.qs[ft.i], k = KWI[q.id];
  const head = `<div class="sbar"><button class="iconbtn" id="fx">${ico('x')}</button><div class="bar"><i style="width:${ft.i / ft.qs.length * 100}%"></i></div><div class="cnt">${ft.i + 1}/${ft.qs.length}</div></div>`;
  let body = '', after = null;
  const others = n => Fm.shuffle(KW.filter(x => x.id !== q.id && (!x.extra || q.id === 'fpr' || Math.random() < .3))).slice(0, n);
  const mcOpts = (opts, c) => `<div class="opts" id="fo">${opts.map((o, j) => `<button class="opt" data-j="${j}"><span class="lt">${'ABCD'[j]}</span><span>${o}</span></button>`).join('')}</div>`;
  let opts = [], correct = 0;
  switch (q.t) {
    case 'neu':
      body = `<div class="qmeta"><span class="chip type hot">🆕 Neue Formel</span></div><div class="q">Merk dir: <b>${k.ab}</b> – ${k.name}${k.syn && k.syn !== k.name ? ` <span class="muted">(${k.syn})</span>` : ''}</div>
        <div class="fbig">${Fm.fHtml(q.id)}</div><p class="muted" style="margin:8px 0 0">${k.d}.</p>
        ${k.pos ? `<div style="margin-top:12px">${mxHTML({ cls: 'mini', kw: id => id === q.id ? `<b>${KWI[id].ab}</b>` : '' , cell: id => `<b>${id.toUpperCase()}</b>` })}</div><p class="muted" style="font-size:.85rem;margin:6px 0 0">${ftTip(q.id)}</p>` : `<p class="muted" style="font-size:.85rem;margin:8px 0 0">Steht nicht in der Matrix – vom Südkreuz-Blatt („Falschtrefferrate“). Merke: FPR = 1 − TNR.</p>`}`;
      after = () => { $('#fa').innerHTML = `<button class="btn primary big block" id="fn">Verstanden – jetzt selbst bauen →</button>`; $('#fn').onclick = () => { ft.i++; ftDraw(); }; };
      break;
    case 'bau':
      body = `<div class="qmeta"><span class="chip type">🧱 Formel bauen</span></div><div class="q">Baue die Formel für <b>${k.ab}</b> – ${k.name}${k.syn && k.syn !== k.name && Math.random() < .5 ? ` (${k.syn})` : ''}.</div>
        <div class="fbuild"><div class="fb-lhs">${k.ab} =</div><div class="fb-frac"><div class="fb-row" data-r="z">${TERMS.map(t => `<button class="tchip" data-t="${t}">${t}</button>`).join('')}</div><div class="fb-line"></div><div class="fb-row" data-r="n">${TERMS.map(t => `<button class="tchip" data-t="${t}">${t}</button>`).join('')}</div></div></div>
        <div class="fb-prev" id="fbp">Tippe oben die Werte für den <b>Zähler</b>, unten für den <b>Nenner</b> an.</div>`;
      after = () => {
        const sel = { z: new Set(), n: new Set() };
        const prev = () => { const z = TERMS.filter(t => sel.z.has(t)), n = TERMS.filter(t => sel.n.has(t)); $('#fbp').innerHTML = z.length || n.length ? `${k.ab} = ${Fm.fracHtml(z.length ? z : ['?'], n.length ? n : ['?'])}` : 'Tippe oben die Werte für den <b>Zähler</b>, unten für den <b>Nenner</b> an.'; $('#fck').disabled = !(z.length && n.length); };
        view().querySelectorAll('.fb-row').forEach(row => row.onclick = e => { const b = e.target.closest('.tchip'); if (!b || ft.locked) return; const r = row.dataset.r, t = b.dataset.t; sel[r].has(t) ? sel[r].delete(t) : sel[r].add(t); b.classList.toggle('on', sel[r].has(t)); vib(5); prev(); });
        $('#fa').innerHTML = `<button class="btn primary big block" id="fck" disabled>Prüfen</button>`;
        $('#fck').onclick = () => {
          const eq = (a, b) => a.size === b.length && b.every(t => a.has(t));
          const ok = eq(sel.z, k.z) && eq(sel.n, k.n);
          view().querySelectorAll('.fb-row').forEach(row => { const want = row.dataset.r === 'z' ? k.z : k.n; row.querySelectorAll('.tchip').forEach(b => { const on = b.classList.contains('on'), need = want.includes(b.dataset.t); if (on && need) b.classList.add('ok'); else if (on) b.classList.add('no'); else if (need) b.classList.add('miss'); }); });
          ftAnswer(q, ok);
        };
      };
      break;
    case 'luecke': {
      const cand = k.n.filter(t => !k.z.includes(t)), blank = cand.length ? Fm.pick(cand) : Fm.pick(k.n);
      const nShow = k.n.map(t => t === blank ? '<span class="blank">?</span>' : t);
      body = `<div class="qmeta"><span class="chip type">🔍 Lücke</span></div><div class="q">Was fehlt in der Formel?</div><div class="fbig"><span class="fline"><b>${k.ab}</b> = <span class="frac"><span class="fz">${k.z.join(' + ')}</span><span class="fnn">${nShow.join(' + ')}</span></span></span></div>`;
      opts = Fm.shuffle(TERMS); correct = opts.indexOf(blank);
      body += mcOpts(opts);
      after = () => ftMC(q, opts, correct);
      break;
    }
    case 'erk': {
      const pool = [k, ...others(3)]; opts = Fm.shuffle(pool); correct = opts.indexOf(k);
      body = `<div class="qmeta"><span class="chip type">👀 Erkennen</span></div><div class="q">Welcher Kennwert wird so berechnet?</div><div class="fbig"><span class="fline">? = ${Fm.fracHtml(k.z, k.n)}</span></div>` + mcOpts(opts.map(x => `<b>${x.ab}</b> – ${x.name}`));
      after = () => ftMC(q, opts.map(x => x.ab), correct);
      break;
    }
    case 'frage': {
      const pool = [k, ...others(3)]; opts = Fm.shuffle(pool); correct = opts.indexOf(k);
      body = `<div class="qmeta"><span class="chip type">💬 Bedeutung</span></div><div class="q">Welcher Kennwert ist der ${k.d}?</div>` + mcOpts(opts.map(x => `<b>${x.ab}</b> – ${x.name}`));
      after = () => ftMC(q, opts.map(x => x.ab), correct);
      break;
    }
    case 'syn': {
      const pool = [k, ...others(3)]; opts = Fm.shuffle(pool); correct = opts.indexOf(k);
      const bySyn = k.syn && k.syn !== 'Accuracy' && Math.random() < .6;
      body = `<div class="qmeta"><span class="chip type">🔤 Namen</span></div><div class="q">${bySyn ? `Welcher Kennwert heißt auch <b>${k.syn}</b>?` : `Wofür steht <b>${k.ab}</b>?`}</div>` + mcOpts(opts.map(x => bySyn ? `<b>${x.ab}</b>` : x.name));
      after = () => ftMC(q, opts.map(x => x.ab), correct);
      break;
    }
    case 'pos':
      body = `<div class="qmeta"><span class="chip type">📍 Wo steht er?</span></div><div class="q">Tippe an, wo <b>${k.ab}</b> (${k.name}) in der Fehlermatrix steht.</div>
        <div id="fpos">${mxHTML({ cls: 'mini pick', cell: id => `<b>${id.toUpperCase()}</b>`, kw: id => `<button class="kslot" data-k="${id}">?</button>` })}</div>`;
      after = () => {
        $('#fpos').onclick = e => {
          const b = e.target.closest('.kslot'); if (!b || ft.locked) return;
          const ok = b.dataset.k === q.id;
          view().querySelectorAll('.kslot').forEach(s => { s.textContent = KWI[s.dataset.k].ab; if (s.dataset.k === q.id) s.classList.add('ok'); else if (s === b) s.classList.add('no'); });
          ftAnswer(q, ok);
        };
      };
      break;
  }
  view().innerHTML = head + `<div class="qcard">${body}</div><div class="actions" id="fa"></div>`;
  ft.locked = false;
  $('#fx').onclick = () => modal('Formel-Trainer beenden?', 'Was du schon geübt hast, bleibt gespeichert.', [['Weiter üben', 'btn', null], ['Beenden', 'btn bad', () => { ft = null; go('#/rechnen'); }]]);
  if (after) after();
}
function ftTip(id) {
  return { tpr: 'Rate → steht <b>unten</b> → geteilt durch die <b>Spalte P</b> darüber (TP + FN).', tnr: 'Rate → steht <b>unten</b> → geteilt durch die <b>Spalte N</b> darüber (TN + FP).', ppv: 'Vorhersagewert → steht <b>rechts</b> → geteilt durch die <b>Zeile P\'</b> daneben (TP + FP).', npv: 'Vorhersagewert → steht <b>rechts</b> → geteilt durch die <b>Zeile N\'</b> daneben (TN + FN).', acc: '<b>Diagonale</b> (alle richtigen) geteilt durch <b>alle</b>.' }[id] || '';
}
function ftMC(q, opts, correct) {
  $('#fo').onclick = e => {
    const b = e.target.closest('.opt'); if (!b || ft.locked) return;
    const j = +b.dataset.j, ok = j === correct;
    $('#fo').classList.add('locked');
    $('#fo').querySelectorAll('.opt').forEach(o => o.classList.add(+o.dataset.j === correct ? 'ok' : o === b ? 'no' : 'dim'));
    ftAnswer(q, ok);
  };
}
function ftAnswer(q, ok) {
  ft.locked = true;
  const k = KWI[q.id];
  fmRate(q.id, ok); logAnswer(ok);
  ft.n++; if (ok) ft.ok++; else { ft.wrong.add(q.id); if (!q.again) ft.qs.splice(Math.min(ft.qs.length, ft.i + 3), 0, { id: q.id, t: 'bau', again: true }); }
  const xp = ok ? 6 : 1; ft.xp += xp; addXP(xp); flyXP('+' + xp); vib(ok ? 12 : [30, 40, 30]);
  $('#fa').innerHTML = `<div class="fb ${ok ? 'ok' : 'no'}"><b class="h">${ok ? pick(['Richtig! ✅', 'Sitzt! 🔥', 'Genau! 🎯', 'Stark! 💪']) : 'Noch nicht – so geht’s:'}</b><div class="fbig sm">${Fm.fHtml(q.id)}</div><div class="muted" style="font-size:.86rem;margin-top:4px">${k.name}${k.syn && k.syn !== k.name ? ` · ${k.syn}` : ''}${k.pos ? ' · ' + ftTip(q.id) : ' · = 1 − TNR'}</div></div><button class="btn primary big block" id="fn">${ft.i + 1 < ft.qs.length ? 'Weiter' : 'Ergebnis ansehen'}</button>`;
  $('#fn').onclick = () => { ft.i++; ftDraw(); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  setTimeout(() => $('#fn') && $('#fn').scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 60);
}
function ftResult() {
  const pct = ft.n ? Math.round(ft.ok / ft.n * 100) : 0;
  $('#app').classList.remove('focus');
  view().innerHTML = `<div class="result"><div class="big-emoji">${pct >= 90 ? '🧠' : pct >= 60 ? '📐' : '📚'}</div><h2>${pct >= 90 ? 'Formeln sitzen!' : pct >= 60 ? 'Gut dabei!' : 'Dranbleiben – das wird!'}</h2><div class="muted">Formel-Trainer</div>
    ${ring(pct, 'richtig', 150)}
    <div class="statgrid"><div class="stat"><b>${ft.ok}/${ft.n}</b><span>richtig</span></div><div class="stat"><b>+${ft.xp}</b><span>XP</span></div><div class="stat"><b>${fmSitzt()}/5</b><span>Formeln sitzen</span></div></div>
    <div class="card" style="text-align:left;margin-top:16px">${KW.map(k => `<div class="fm-res"><span class="fm-ab">${k.ab}</span><span class="grow">${Fm.fracHtml(k.z, k.n)}</span><span class="fm-st">${fmStars(k.id)}</span></div>`).join('')}</div>
    <div class="stack" style="margin-top:18px">${ft.wrong.size ? `<button class="btn primary big block" id="fw">🎯 Die ${ft.wrong.size} wackeligen nochmal</button>` : ''}<button class="btn ${ft.wrong.size ? '' : 'primary big'} block" id="fr">Neue Runde</button><button class="btn ghost block" id="fh">Zurück zum Rechnen</button></div></div>`;
  if (pct >= 80 && ft.n) confetti();
  const w = $('#fw'); if (w) { const ids = [...ft.wrong]; w.onclick = () => { ft = { qs: Fm.shuffle(ids.flatMap(id => [{ id, t: 'bau' }, { id, t: Fm.pick(['luecke', 'erk', 'pos']) }])).map(q => (q.t === 'pos' && !KWI[q.id].pos ? { ...q, t: 'erk' } : q)), i: 0, ok: 0, n: 0, xp: 0, wrong: new Set() }; go('#/formel/run'); }; }
  $('#fr').onclick = () => ftStart(ft && ft.focus);
  $('#fh').onclick = () => { ft = null; go('#/rechnen'); };
  checkBadges();
}

// ───────────── Matrix-Puzzle ─────────────
let pz = null;
const PZ = { tgt: 'Tatsächliche Klasse', prd: 'Prognostizierte Klasse', hP: 'P', hN: 'N', hPl: "P'", hNl: "N'", tp: 'TP', fp: 'FP', fn: 'FN', tn: 'TN', ppv: 'PPV', npv: 'NPV', tpr: 'TPR', tnr: 'TNR', acc: 'ACC' };
function puzzleView(arg) {
  if (arg === 'run') return pz ? pzDraw() : location.replace('#/puzzle');
  pz = null;
  const s = S.puz || {};
  view().innerHTML = `<div class="top"><button class="iconbtn" onclick="location.hash='#/rechnen'">${ico('back')}</button><h2>Matrix-Puzzle</h2></div>
  <div class="card nt-hero" style="text-align:center"><div class="artbox" style="max-width:320px;margin:0 auto">${Art.svg('matrix', { q: true })}</div>
    <p style="margin:12px 0 0">Baue die <b>Fehlermatrix</b> komplett aus dem Kopf auf: beide <b>Achsen</b>, <b>P / N / P' / N'</b>, die vier <b>Felder</b> und die fünf <b>Kennwerte</b> am Rand. Tippe einen Baustein an und dann das Feld, in das er gehört.</p>
    <div class="statgrid" style="margin-top:14px"><div class="stat"><b>${s.n || 0}</b><span>Runden</span></div><div class="stat"><b>${s.n ? (s.best === 0 ? '0 🏆' : s.best) : '–'}</b><span>wenigste Fehler</span></div><div class="stat"><b>15</b><span>Bausteine</span></div></div></div>
  <button class="btn primary big block" id="pzs" style="margin-top:14px">🧩 Puzzle starten</button>`;
  $('#pzs').onclick = () => { pz = { place: {}, sel: null, err: 0, checks: 0, done: false, start: Date.now() }; go('#/puzzle/run'); };
}
function pzDraw() {
  $('#app').classList.add('focus');
  const used = new Set(Object.values(pz.place));
  if (!pz.order) pz.order = Fm.shuffle(Object.keys(PZ));
  const pool = pz.order;
  const slot = id => { const v = pz.place[id]; return `<button class="pslot${v ? ' full' : ''}${pz.mark && pz.mark[id] ? ' ' + pz.mark[id] : ''}" data-s="${id}">${v ? PZ[v] : ''}</button>`; };
  const filled = Object.keys(pz.place).length;
  view().innerHTML = `<div class="sbar"><button class="iconbtn" id="pzx">${ico('x')}</button><div class="bar"><i style="width:${filled / 15 * 100}%"></i></div><div class="cnt">${filled}/15</div></div>
    <div class="dscore"><span class="pts">🧩 Fehlermatrix bauen</span><span class="muted" style="font-size:.85rem">${pz.err ? `${pz.err} Fehler` : ''}</span></div>
    <div class="pzpool">${pool.filter(id => !used.has(id)).map(id => `<button class="pchip${pz.sel === id ? ' sel' : ''}${['tgt', 'prd'].includes(id) ? ' wide' : ''}" data-c="${id}">${PZ[id]}</button>`).join('') || '<span class="muted" style="font-size:.88rem">Alle Bausteine liegen – jetzt prüfen!</span>'}</div>
    ${mxHTML({ cls: 'puz pz15', head: slot, cell: slot, kw: slot })}
    <div class="actions" id="pza">${filled === 15 ? '<button class="btn primary big block" id="pzc">Prüfen</button>' : '<p class="muted" style="text-align:center;font-size:.85rem;margin:6px 0 0">Baustein antippen → Feld antippen. Ein belegtes Feld antippen = Baustein zurücklegen.</p>'}</div>`;
  $('#pzx').onclick = () => modal('Puzzle beenden?', 'Diese Runde wird nicht gewertet.', [['Weiterpuzzeln', 'btn', null], ['Beenden', 'btn bad', () => { pz = null; go('#/puzzle'); }]]);
  view().querySelector('.pzpool').onclick = e => { const b = e.target.closest('.pchip'); if (!b) return; pz.sel = pz.sel === b.dataset.c ? null : b.dataset.c; vib(5); pzDraw(); };
  view().querySelectorAll('.pslot').forEach(b => b.onclick = () => {
    const s = b.dataset.s;
    if (pz.mark) delete pz.mark[s];
    if (pz.place[s]) { delete pz.place[s]; vib(5); pzDraw(); return; }
    if (!pz.sel) { toast('Erst oben einen Baustein antippen', 1400); return; }
    pz.place[s] = pz.sel; pz.sel = null; vib(8); pzDraw();
  });
  const c = $('#pzc');
  if (c) c.onclick = () => {
    pz.checks++; pz.mark = {};
    let wrong = 0;
    // P/N und P'/N' dürfen nicht vertauscht sein – die Felder müssen dazu passen
    Object.keys(PZ).forEach(s => { const ok = pz.place[s] === s; pz.mark[s] = ok ? 'ok' : 'no'; if (!ok) wrong++; });
    pz.err += wrong;
    if (!wrong) return pzEnd();
    vib([30, 40, 30]);
    Object.keys(pz.mark).forEach(s => { if (pz.mark[s] === 'no') delete pz.place[s]; });
    toast(`${wrong} Baustein${wrong === 1 ? '' : 'e'} lag${wrong === 1 ? '' : 'en'} falsch – sie sind zurück im Vorrat`, 2600);
    pzDraw();
  };
}
function pzEnd() {
  const stars = pz.err === 0 ? 3 : pz.err <= 3 ? 2 : 1, secs = Math.round((Date.now() - pz.start) / 1000);
  S.puz = S.puz || { n: 0, best: null };
  S.puz.n++; S.puz.best = S.puz.best == null ? pz.err : Math.min(S.puz.best, pz.err); addXP(5 + stars * 5); logAnswer(pz.err === 0); save();
  $('#app').classList.remove('focus');
  view().innerHTML = `<div class="result"><div class="big-emoji">${stars === 3 ? '🏆' : '🧩'}</div><h2>${stars === 3 ? 'Fehlerfrei gebaut!' : 'Matrix steht!'}</h2><div class="muted">Matrix-Puzzle</div>
    <div class="fd-stars">${'★'.repeat(stars)}<i>${'★'.repeat(3 - stars)}</i></div>
    <div class="statgrid"><div class="stat"><b>${pz.err}</b><span>Fehler</span></div><div class="stat"><b>${secs} s</b><span>Zeit</span></div><div class="stat"><b>+${5 + stars * 5}</b><span>XP</span></div></div>
    <div class="card" style="margin-top:16px">${Art.svg('matrix', { kw: 'formel' })}<p class="muted" style="font-size:.85rem;margin:8px 0 0">Grün = tatsächliche Klasse (Spalten) · Blau = prognostizierte Klasse (Zeilen) · Grau = Kennwerte · Gelb = Klassifikationsgenauigkeit</p></div>
    <div class="stack" style="margin-top:18px"><button class="btn primary big block" id="pzn">Nochmal</button><button class="btn ghost block" id="pzh">Zurück zum Rechnen</button></div></div>`;
  if (stars === 3) confetti();
  $('#pzn').onclick = () => { pz = { place: {}, sel: null, err: 0, checks: 0, done: false, start: Date.now() }; go('#/puzzle/run'); };
  $('#pzh').onclick = () => { pz = null; go('#/rechnen'); };
  checkBadges();
}

// ───────────── Rechenaufgabe: Text → Häufigkeitsbaum → Fehlermatrix → Kennwerte ─────────────
let au = null;
function aufgabeView(arg) {
  if (arg === 'run') return au ? auDraw() : location.replace('#/aufgabe');
  if (arg && Fm.FIX[arg]) { auNew(Fm.FIX[arg]()); return; }
  au = null;
  const a = S.auf || {};
  view().innerHTML = `<div class="top"><button class="iconbtn" onclick="location.hash='#/rechnen'">${ico('back')}</button><h2>Rechenaufgabe</h2></div>
  <div class="card nt-hero"><div class="artbox" style="max-width:340px;margin:0 auto">${Art.svg('baum', { q: true })}</div>
    <p style="margin:12px 0 0">Wie auf den Arbeitsblättern: Du liest die Situation, stellst den <b>Häufigkeitsbaum</b> auf, trägst die Zahlen in die <b>Fehlermatrix</b> ein und berechnest <b>alle Kennwerte</b>. Die Formeln musst du selbst wissen – 💡 hilft im Notfall.</p>
    <div class="statgrid" style="margin-top:14px"><div class="stat"><b>${a.n || 0}</b><span>gerechnet</span></div><div class="stat"><b>${a.perfect || 0}</b><span>fehlerfrei</span></div><div class="stat"><b>${a.n ? Math.round((a.pts || 0) / (a.max || 1) * 100) : 0}%</b><span>Punkte-Quote</span></div></div></div>
  <div class="sec-title">Aufgabentyp</div>
  <div class="stack">
    <button class="btn primary big block" data-k="mix">🎲 Gemischt</button>
    <div class="btngrid"><button class="btn" data-k="quote">📊 Mit Prozent-Raten<br><small>wie Corona / Südkreuz</small></button><button class="btn" data-k="zahl">🔢 Mit Anzahlen<br><small>wie die Prüfungs-Übung</small></button></div>
  </div>`;
  view().querySelectorAll('[data-k]').forEach(b => b.onclick = () => auNew(Fm.task(b.dataset.k === 'mix' ? null : b.dataset.k), b.dataset.k));
}
function auNew(t, kind) {
  au = { t, kind: kind || null, step: 0, score: { baum: 0, mx: 0, kw: 0, tq: 0 }, hints: 0, tries: {}, start: Date.now() };
  // von #/aufgabe/suedkreuz aus ersetzen, damit „Zurück“ nicht wieder eine neue Aufgabe startet
  if (/^#\/aufgabe\/[a-z]+$/.test(location.hash) && location.hash !== '#/aufgabe/run') location.replace('#/aufgabe/run'); else go('#/aufgabe/run');
}
const AU_STEPS = ['Häufigkeitsbaum', 'Fehlermatrix', 'Kennwerte'];
// Beim Neuzeichnen innerhalb desselben Schritts nicht wieder einblenden (kein Flackern)
const still = key => { if (still.k === key) view().querySelectorAll('.qcard').forEach(q => { q.style.animation = 'none'; }); still.k = key; };
function auHead() {
  const t = au.t;
  return `<div class="sbar"><button class="iconbtn" id="aux">${ico('x')}</button><div class="bar"><i style="width:${au.step / 3 * 100}%"></i></div><div class="cnt">${Math.min(3, au.step + 1)}/3</div></div>
    <div class="austeps">${AU_STEPS.map((s, i) => `<span class="${i < au.step ? 'done' : i === au.step ? 'on' : ''}">${i < au.step ? '✓' : i + 1} ${s}</span>`).join('')}</div>
    <details class="card autext"${au.step === 0 ? ' open' : ''}><summary><b>${t.title}</b><span class="muted"> · Aufgabentext</span></summary>${t.text}${t.round ? '<p class="muted" style="font-size:.84rem;margin:6px 0 0">Auf ganze Fälle runden (z. B. 308,8 → 309).</p>' : ''}</details>`;
}
function auDraw() {
  $('#app').classList.add('focus');
  if (au.step >= 3) return auResult();
  ({ 0: auBaum, 1: auMatrix, 2: auKenn })[au.step]();
  $('#aux').onclick = () => modal('Aufgabe abbrechen?', 'Diese Aufgabe wird nicht gewertet.', [['Weiterrechnen', 'btn', null], ['Abbrechen', 'btn bad', () => { au = null; go('#/aufgabe'); }]]);
}
// Schritt 1: Häufigkeitsbaum
function auBaum() {
  const t = au.t, lab = t.lab, e = t.edge || {};
  const want = { P: t.P, N: t.N, TP: t.m.TP, FN: t.m.FN, TN: t.m.TN, FP: t.m.FP };
  const raw = t.raw || {};
  au.bz = au.bz || { ok: {}, tries: 0 };
  const inp = (id, ph) => { const ok = au.bz.ok[id]; return `<input class="tinp tnode${ok ? ' ok' : ''}" data-id="${id}" inputmode="numeric" autocomplete="off" placeholder="${ph || '?'}" ${ok ? `value="${Fm.deN(want[id])}" disabled` : ''}>`; };
  const leaf = (id, cap, k) => `<div class="tn-leaf ${k}"><small>${cap}</small>${inp(id)}<span class="tn-tag${au.bz.ok[id] ? ' show' : ''}">${id}</span></div>`;
  view().innerHTML = auHead() + `
    <div class="qcard"><div class="q" style="margin-bottom:6px">Stelle den <b>Häufigkeitsbaum</b> auf.</div>
    <div class="ftree">
      <svg class="ft-lines" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M50,15L25,32M50,15L75,32M25,52L12.5,64M25,52L37.5,64M75,52L62.5,64M75,52L87.5,64"/></svg>
      <div class="tn-root"><small>insgesamt</small><b>${Fm.deN(t.all)}</b></div>
      <div class="tn-mid l"><small>${lab.P} (P)</small>${inp('P')}</div><div class="tn-mid r"><small>${lab.N} (N)</small>${inp('N')}</div>
      ${[['tp', 17], ['fn', 33], ['tn', 67], ['fp', 83]].map(([k, x]) => e[k] ? `<span class="tn-rate" style="left:${x}%">${e[k]}</span>` : '').join('')}
      <div class="tn-leaves">${leaf('TP', `${lab.P} → ${lab.Pl}`, 'ok')}${leaf('FN', `${lab.P} → ${lab.Nl}`, 'bad')}${leaf('TN', `${lab.N} → ${lab.Nl}`, 'ok')}${leaf('FP', `${lab.N} → ${lab.Pl}`, 'bad')}</div>
    </div>
    <p class="muted" style="font-size:.8rem;margin:8px 0 0">Unten: links tatsächlich ${lab.P}, rechts tatsächlich ${lab.N} · Pfeil = was das System sagt${t.round ? ' · auf ganze Fälle runden' : ''}</p></div>
    <div class="actions" id="aua"><button class="btn primary big block" id="auc">Prüfen</button>${au.bz.tries ? '<button class="btn ghost block" id="aus" style="margin-top:8px">Lösung einsetzen</button>' : ''}</div>`;
  still(au.start + 'b');
  auBindX();
  const inputs = [...view().querySelectorAll('.tnode:not([disabled])')];
  inputs.forEach((el, i) => el.addEventListener('keydown', ev => { if (ev.key === 'Enter') { ev.preventDefault(); const nx = inputs[i + 1]; if (nx) nx.focus(); else $('#auc').click(); } }));
  $('#auc').onclick = () => {
    if (inputs.some(el => !el.value.trim())) { const f = inputs.find(el => !el.value.trim()); f.focus(); toast('Bitte alle Felder ausfüllen', 1500); return; }
    au.bz.tries++;
    let wrong = 0;
    inputs.forEach(el => {
      const id = el.dataset.id, v = Fm.parse(el.value, true), ok = Fm.okCnt(v, want[id], raw[id]);
      if (ok) { au.bz.ok[id] = true; if (au.bz.tries === 1) au.score.baum++; } else { wrong++; el.classList.remove('no'); void el.offsetWidth; el.classList.add('no'); }
    });
    logAnswer(!wrong); vib(wrong ? [30, 40, 30] : 14);
    if (!wrong) return auNext(`Baum stimmt! ${t.round ? '(gerundet auf ganze Fälle)' : ''}`);
    const keep = Object.fromEntries(inputs.filter(el => !au.bz.ok[el.dataset.id]).map(el => [el.dataset.id, el.value]));
    auBaum();
    Object.entries(keep).forEach(([id, v]) => { const el = view().querySelector(`.tnode[data-id="${id}"]`); if (el) { el.value = v; el.classList.add('no'); } });
    toast(`${wrong} Feld${wrong === 1 ? '' : 'er'} noch falsch – korrigieren oder Lösung einsetzen`, 2400);
  };
  const s = $('#aus'); if (s) s.onclick = () => { Object.keys(want).forEach(id => { au.bz.ok[id] = true; }); auBaumSol(); };
}
function auBaumSol() {
  const t = au.t, m = t.m, raw = t.raw, want = { P: t.P, N: t.N, ...m };
  view().querySelectorAll('.tnode').forEach(el => { el.value = Fm.deN(want[el.dataset.id]); });
  const line = id => raw && !Fm.isInt(raw[id]) ? `${id} = ${base} → ${Fm.deN(raw[id], 2)} ≈ <b>${Fm.deN(m[id])}</b>` : `${id} = <b>${Fm.deN(m[id])}</b>`;
  auNext('Lösung eingesetzt', `<div class="sol">📝 <b>So geht’s:</b> P = ${Fm.deN(t.P)}, N = ${t.all ? `${Fm.deN(t.all)} − ${Fm.deN(t.P)} = ` : ''}${Fm.deN(t.N)}<br>Unter P: TP + FN = P · Unter N: TN + FP = N<br>${['TP', 'FN', 'TN', 'FP'].map(id => line(id)).join(' · ')}</div>`);
}
function auNext(msg, extra = '') {
  au.step++;
  $('#aua').innerHTML = `<div class="fb ok"><b class="h">${msg} ✅</b>${extra}</div><button class="btn primary big block" id="aun">Weiter: ${AU_STEPS[au.step] || 'Ergebnis'} →</button>`;
  view().querySelectorAll('.tnode').forEach(el => { el.disabled = true; el.classList.add('ok'); el.classList.remove('no'); });
  view().querySelectorAll('.tn-tag').forEach(el => el.classList.add('show'));
  $('#aun').onclick = () => { auDraw(); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  setTimeout(() => $('#aun') && $('#aun').scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 60);
}
// Schritt 2: Zahlen in die Fehlermatrix legen
function auMatrix() {
  const t = au.t, m = t.m;
  au.mx = au.mx || { place: {}, sel: null, tries: 0, chips: Fm.shuffle(TERMS) };
  const used = new Set(Object.values(au.mx.place));
  const slot = id => { const v = au.mx.place[id]; return `<button class="pslot num${v ? ' full' : ''}${au.mx.mark && au.mx.mark[id] ? ' ' + au.mx.mark[id] : ''}" data-s="${id}">${v ? Fm.deN(m[v]) : ''}</button>`; };
  const filled = Object.keys(au.mx.place).length;
  view().innerHTML = auHead() + `
    <div class="qcard"><div class="q" style="margin-bottom:8px">Trage die Zahlen in die <b>Fehlermatrix</b> ein.</div>
      <div class="pzpool">${au.mx.chips.filter(c => !used.has(c)).map(c => `<button class="pchip${au.mx.sel === c ? ' sel' : ''}" data-c="${c}">${Fm.deN(m[c])}</button>`).join('') || '<span class="muted" style="font-size:.88rem">Alles eingetragen – prüfen!</span>'}</div>
      ${mxHTML({ cls: 'puz', lab: labH(t.lab), nokw: true, cell: slot })}
      <p class="muted" style="font-size:.8rem;margin:8px 0 0">Spalten = tatsächlich (grün) · Zeilen = was das System sagt (blau)</p></div>
    <div class="actions" id="aua">${filled === 4 ? '<button class="btn primary big block" id="auc">Prüfen</button>' : ''}</div>`;
  still(au.start + 'm'); auBindX();
  view().querySelector('.pzpool').onclick = e => { const b = e.target.closest('.pchip'); if (!b) return; au.mx.sel = au.mx.sel === b.dataset.c ? null : b.dataset.c; vib(5); auMatrix(); auBindX(); };
  view().querySelectorAll('.pslot').forEach(b => b.onclick = () => {
    const s = b.dataset.s;
    if (au.mx.mark) delete au.mx.mark[s];
    if (au.mx.place[s]) { delete au.mx.place[s]; auMatrix(); auBindX(); return; }
    if (!au.mx.sel) { toast('Erst oben eine Zahl antippen', 1400); return; }
    au.mx.place[s] = au.mx.sel; au.mx.sel = null; vib(8); auMatrix(); auBindX();
  });
  const c = $('#auc');
  if (c) c.onclick = () => {
    au.mx.tries++; au.mx.mark = {};
    let wrong = 0;
    ['tp', 'fp', 'fn', 'tn'].forEach(s => { const ok = m[au.mx.place[s]] === m[s.toUpperCase()]; au.mx.mark[s] = ok ? 'ok' : 'no'; if (ok && au.mx.tries === 1) au.score.mx++; if (!ok) wrong++; });
    logAnswer(!wrong); vib(wrong ? [30, 40, 30] : 14);
    if (!wrong) {
      $('#aua').innerHTML = '';
      view().querySelectorAll('.pslot').forEach(b => { b.classList.add('ok'); b.innerHTML = `<small>${b.dataset.s.toUpperCase()}</small>${b.innerHTML}`; b.disabled = true; });
      return auNext('Matrix stimmt!', '<div class="muted" style="font-size:.86rem;margin-top:4px">TP und TN auf der Diagonale = richtig klassifiziert.</div>');
    }
    Object.keys(au.mx.mark).forEach(s => { if (au.mx.mark[s] === 'no') delete au.mx.place[s]; });
    toast(`${wrong} Zahl${wrong === 1 ? '' : 'en'} im falschen Feld – zurück in den Vorrat`, 2400);
    auMatrix(); auBindX();
  };
}
function auBindX() { $('#aux').onclick = () => modal('Aufgabe abbrechen?', 'Diese Aufgabe wird nicht gewertet.', [['Weiterrechnen', 'btn', null], ['Abbrechen', 'btn bad', () => { au = null; go('#/aufgabe'); }]]); }
// Schritt 3: Kennwerte berechnen + Frage aus dem Text
function auKenn() {
  const t = au.t, m = t.m;
  au.kz = au.kz || { ok: {}, tries: 0, hint: {}, tq: null, tqOk: null };
  const kin = id => { const ok = au.kz.ok[id]; return `<label class="kin"><span class="kab">${KWI[id].ab}${au.kz.hint[id] ? `<span class="khint">${Fm.formula(id)}</span>` : `<button class="kh" data-h="${id}" title="Formel zeigen">💡</button>`}</span><input class="tinp knode${ok ? ' ok' : ''}" data-id="${id}" inputmode="decimal" autocomplete="off" placeholder="%" ${ok ? `value="${Fm.pctNum(t.k[id]).s}" disabled` : ''}></label>`; };
  view().innerHTML = auHead() + `
    <div class="qcard"><div class="q" style="margin-bottom:8px">Berechne die <b>Kennwerte</b> (in %, 2 Nachkommastellen).</div>
      ${mxHTML({ cls: 'calc', lab: labH(t.lab), cell: id => `<small>${id.toUpperCase()}</small><b>${Fm.deN(m[id.toUpperCase()])}</b>`, kw: kin })}
      <div class="tq"><div class="tq-q">📝 <b>Frage aus der Aufgabe:</b> ${t.tq.q}</div><div class="muted" style="font-size:.82rem;margin:6px 0">Welcher Kennwert beantwortet das?</div>
        <div class="tq-opts" id="tqo">${CORE.map(id => `<button class="tchip${au.kz.tq === id ? ' on' : ''}${au.kz.tqOk != null && id === t.tq.id ? ' ok' : ''}${au.kz.tqOk === false && au.kz.tq === id ? ' no' : ''}" data-q="${id}">${KWI[id].ab}</button>`).join('')}</div></div>
      <div id="ausol"></div></div>
    <div class="actions" id="aua"><button class="btn primary big block" id="auc">Prüfen</button>${au.kz.tries ? '<button class="btn ghost block" id="aus" style="margin-top:8px">Lösung zeigen</button>' : ''}</div>`;
  still(au.start + 'k'); auBindX();
  view().querySelectorAll('[data-h]').forEach(b => b.onclick = e => { e.preventDefault(); const id = b.dataset.h; au.kz.hint[id] = true; au.hints++; const vals = auKVals(); auKenn(); auKRestore(vals); toast('💡 Formel eingeblendet (zählt als Hilfe)', 1600); });
  $('#tqo').onclick = e => { const b = e.target.closest('.tchip'); if (!b || au.kz.tqOk != null) return; au.kz.tq = b.dataset.q; view().querySelectorAll('#tqo .tchip').forEach(x => x.classList.toggle('on', x === b)); vib(5); };
  const inputs = () => [...view().querySelectorAll('.knode:not([disabled])')];
  inputs().forEach((el, i, arr) => el.addEventListener('keydown', ev => { if (ev.key === 'Enter') { ev.preventDefault(); const nx = arr[i + 1]; if (nx) nx.focus(); else el.blur(); } }));
  $('#auc').onclick = () => {
    const ins = inputs();
    if (ins.some(el => !el.value.trim())) { ins.find(el => !el.value.trim()).focus(); toast('Bitte alle Kennwerte ausrechnen', 1500); return; }
    if (au.kz.tqOk == null && !au.kz.tq) { toast('Wähle noch, welcher Kennwert die Frage beantwortet', 1800); return; }
    au.kz.tries++;
    let wrong = 0;
    ins.forEach(el => { const id = el.dataset.id, ok = Fm.okPct(Fm.parse(el.value), t.k[id]); if (ok) { au.kz.ok[id] = true; if (au.kz.tries === 1 && !au.kz.hint[id]) au.score.kw++; } else wrong++; });
    if (au.kz.tqOk == null) { au.kz.tqOk = au.kz.tq === t.tq.id; if (au.kz.tqOk) au.score.tq = 1; else wrong++; }
    logAnswer(!wrong); vib(wrong ? [30, 40, 30] : 14);
    const vals = auKVals(); auKenn(); auKRestore(vals, true);
    if (!wrong || CORE.every(id => au.kz.ok[id])) return auKDone();
    toast('Noch nicht alles richtig – rot markierte korrigieren', 2200);
  };
  const s = $('#aus'); if (s) s.onclick = () => { CORE.forEach(id => { au.kz.ok[id] = au.kz.ok[id] || 'sol'; }); auKenn(); auKDone(); };
}
const auKVals = () => Object.fromEntries([...view().querySelectorAll('.knode:not([disabled])')].map(el => [el.dataset.id, el.value]));
function auKRestore(vals, mark) { Object.entries(vals).forEach(([id, v]) => { const el = view().querySelector(`.knode[data-id="${id}"]`); if (el && !el.disabled) { el.value = v; if (mark && v) el.classList.add('no'); } }); }
function auKDone() {
  const t = au.t;
  view().querySelectorAll('.knode').forEach(el => { el.disabled = true; el.value = Fm.pctNum(t.k[el.dataset.id]).s; el.classList.remove('no'); el.classList.add(au.kz.ok[el.dataset.id] === 'sol' ? 'sol' : 'ok'); });
  $('#ausol').innerHTML = `<div class="sol" style="margin-top:12px">📝 <b>Lösungsweg</b>${CORE.map(id => `<div class="calcl">${Fm.calcHtml(id, t.m)}</div>`).join('')}<div style="margin-top:8px">Frage aus der Aufgabe → <b>${KWI[t.tq.id].ab}</b> (${KWI[t.tq.id].name}) = <b>${Fm.pctStr(t.k[t.tq.id])}</b>${au.kz.tqOk === false ? ' <span class="muted">– du hattest ' + (KWI[au.kz.tq] ? KWI[au.kz.tq].ab : '–') + '</span>' : ''}</div></div>`;
  au.step = 3;
  $('#aua').innerHTML = `<button class="btn primary big block" id="aun">Auswertung ansehen →</button>`;
  $('#aun').onclick = () => auResult();
}
function auResult() {
  const t = au.t, sc = au.score, max = 6 + 4 + 5 + 1, pts = sc.baum + sc.mx + sc.kw + sc.tq, perfect = pts === max && !au.hints;
  if (!au.saved) {
    au.saved = true;
    S.auf = S.auf || { n: 0, perfect: 0, pts: 0, max: 0 };
    S.auf.n++; if (perfect) S.auf.perfect++; S.auf.pts += pts; S.auf.max += max;
    if (t.fix) { S.fix = S.fix || {}; S.fix[t.fix] = Math.max(S.fix[t.fix] || 0, pts); }
    au.xp = pts * 2 + (perfect ? 10 : 0); addXP(au.xp); save();
  }
  const pct = Math.round(pts / max * 100), mins = Math.max(1, Math.round((Date.now() - au.start) / 60000));
  $('#app').classList.remove('focus');
  view().innerHTML = `<div class="result"><div class="big-emoji">${perfect ? '🏆' : pct >= 75 ? '🧮' : '📐'}</div><h2>${perfect ? 'Perfekt gerechnet!' : pct >= 75 ? 'Stark gerechnet!' : 'Geschafft – weiter üben!'}</h2><div class="muted">${t.title}</div>
    ${ring(pct, 'Punkte', 150)}
    <div class="statgrid"><div class="stat"><b>${pts}/${max}</b><span>Punkte</span></div><div class="stat"><b>${au.hints}</b><span>💡 Hilfen</span></div><div class="stat"><b>+${au.xp}</b><span>XP</span></div></div>
    <div class="card" style="text-align:left;margin-top:14px"><div class="aupts"><span>🌳 Häufigkeitsbaum</span><b>${sc.baum}/6</b></div><div class="aupts"><span>🔲 Fehlermatrix</span><b>${sc.mx}/4</b></div><div class="aupts"><span>🧮 Kennwerte (ohne Hilfe)</span><b>${sc.kw}/5</b></div><div class="aupts"><span>📝 Frage aus dem Text</span><b>${sc.tq}/1</b></div></div>
    <div class="card" style="margin-top:12px">${Art.svg('baum', { lab: t.lab, v: { all: Fm.deN(t.all), P: Fm.deN(t.P), N: Fm.deN(t.N), TP: Fm.deN(t.m.TP), FN: Fm.deN(t.m.FN), TN: Fm.deN(t.m.TN), FP: Fm.deN(t.m.FP) }, r: t.edge })}
      ${Art.svg('matrix', { v: { TP: Fm.deN(t.m.TP), FP: Fm.deN(t.m.FP), FN: Fm.deN(t.m.FN), TN: Fm.deN(t.m.TN) }, kw: 'wert', k: Object.fromEntries(CORE.map(id => [id, Fm.pctStr(t.k[id])])), cls: { P: t.lab.P, N: t.lab.N, Pl: t.lab.Pl, Nl: t.lab.Nl } })}</div>
    <div class="stack" style="margin-top:18px"><button class="btn primary big block" id="aun2">${t.fix ? 'Neue Zufallsaufgabe' : 'Nächste Aufgabe'}</button><button class="btn ghost block" id="auh">Zurück zum Rechnen</button></div>
    <p class="muted" style="font-size:.78rem;margin-top:18px">⏱ ca. ${mins} Min</p></div>`;
  if (pct >= 80) confetti();
  const kind = au.kind;
  $('#aun2').onclick = () => auNew(Fm.task(kind && kind !== 'mix' ? kind : null), kind);
  $('#auh').onclick = () => { au = null; go('#/rechnen'); };
  checkBadges();
}

// ───────────── Kennwert-Sprint ─────────────
let sp = null;
function sprintView(arg) {
  if (arg === 'run') return sp ? spDraw() : location.replace('#/sprint');
  sp = null;
  const s = S.sprint || {};
  view().innerHTML = `<div class="top"><button class="iconbtn" onclick="location.hash='#/rechnen'">${ico('back')}</button><h2>Kennwert-Sprint</h2></div>
  <div class="card nt-hero" style="text-align:center"><div style="font-size:2.6rem">⚡</div>
    <p style="margin:6px 0 0"><b>10 kurze Rechnungen</b>: Kennwerte aus einer Fehlermatrix (TPR, TNR, PPV, NPV, ACC – mal mit Abkürzung, mal mit Namen wie <i>Spezifität</i>) und Werte für den Häufigkeitsbaum. Die Formel musst du wissen – danach siehst du den Rechenweg.</p>
    <div class="statgrid" style="margin-top:14px"><div class="stat"><b>${s.n || 0}</b><span>Runden</span></div><div class="stat"><b>${s.best || 0}/10</b><span>Bestwert</span></div><div class="stat"><b>${s.ok || 0}</b><span>richtig gesamt</span></div></div></div>
  <button class="btn primary big block" id="sps" style="margin-top:14px">⚡ Los geht’s</button>`;
  $('#sps').onclick = () => { sp = { tasks: [...Array(10)].map(() => Fm.sprintTask(fmSt('fpr').n > 0)), i: 0, ok: 0, xp: 0, streak: 0, wrong: [], start: Date.now() }; go('#/sprint/run'); };
}
function spDraw() {
  if (sp.i >= sp.tasks.length) return spResult();
  $('#app').classList.add('focus');
  const t = sp.tasks[sp.i];
  view().innerHTML = `<div class="sbar"><button class="iconbtn" id="spx">${ico('x')}</button><div class="bar"><i style="width:${sp.i / sp.tasks.length * 100}%"></i></div><div class="cnt">${sp.i + 1}/${sp.tasks.length}</div></div>
    <div class="dscore"><span class="pts">⚡ ${sp.ok} richtig</span><span>${sp.streak >= 2 ? `🔥 ${sp.streak} in Folge` : ''}</span></div>
    <div class="qcard">${t.kind === 'pct' ? mxVals(t.m) : ''}<div class="q" style="margin-top:${t.kind === 'pct' ? 12 : 0}px">${t.q}</div>
      <form class="tin num" id="spf"><input class="tinp" id="spi" inputmode="decimal" autocomplete="off" placeholder="Ergebnis" enterkeyhint="done"><span class="post">${t.kind === 'pct' ? '%' : 'Fälle'}</span></form></div>
    <div class="actions" id="spa"><button class="btn primary big block" id="spc">Prüfen</button></div>`;
  $('#spx').onclick = () => modal('Sprint beenden?', 'Die bisher gelösten Aufgaben bleiben gezählt.', [['Weiterrechnen', 'btn', null], ['Beenden', 'btn bad', () => { sp.tasks = sp.tasks.slice(0, sp.i); spResult(); }]]);
  let done = false;
  const chk = () => {
    if (done) return;
    const inp = $('#spi'), v = Fm.parse(inp.value, t.kind === 'cnt');
    if (isNaN(v)) { inp.focus(); toast('Bitte eine Zahl eingeben (Komma ist ok)', 1500); return; }
    done = true;
    const ok = t.kind === 'pct' ? Fm.okPct(v, t.ans) : Fm.okCnt(v, t.ans, t.raw);
    inp.disabled = true; inp.classList.add(ok ? 'ok' : 'no');
    S.sprint = S.sprint || { n: 0, ok: 0, best: 0 };
    if (ok) { sp.ok++; sp.streak++; S.sprint.ok++; } else { sp.streak = 0; sp.wrong.push(t); }
    if (t.kind === 'pct') fmRate(t.id, ok);
    const xp = ok ? 6 + (sp.streak >= 3 ? 2 : 0) : 1; sp.xp += xp; addXP(xp); flyXP('+' + xp); logAnswer(ok); save(); vib(ok ? 12 : [30, 40, 30]);
    const right = t.kind === 'pct' ? Fm.pctStr(t.ans) : Fm.deN(t.ans);
    $('#spa').innerHTML = `<div class="fb ${ok ? 'ok' : 'no'}"><b class="h">${ok ? pick(['Richtig gerechnet! ✅', 'Stimmt! 🎯', 'Sauber! 💪']) : 'Leider falsch'}</b>${ok ? '' : `<div>Richtig: <b>${right}</b></div>`}<div class="sol">📝 ${t.sol}</div></div><button class="btn primary big block" id="spn">${sp.i + 1 < sp.tasks.length ? 'Nächste Aufgabe' : 'Ergebnis ansehen'}</button>`;
    $('#spn').onclick = () => { sp.i++; spDraw(); window.scrollTo({ top: 0, behavior: 'smooth' }); };
    setTimeout(() => $('#spn') && $('#spn').scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 60);
  };
  $('#spc').onclick = chk;
  $('#spf').onsubmit = e => { e.preventDefault(); chk(); };
}
function spResult() {
  const n = sp.tasks.length, pct = n ? Math.round(sp.ok / n * 100) : 0;
  if (!sp.saved) { sp.saved = true; S.sprint = S.sprint || { n: 0, ok: 0, best: 0 }; if (n) { S.sprint.n++; if (n === 10) S.sprint.best = Math.max(S.sprint.best || 0, sp.ok); } save(); }
  $('#app').classList.remove('focus');
  view().innerHTML = `<div class="result"><div class="big-emoji">${pct >= 90 ? '🏆' : pct >= 70 ? '⚡' : '📐'}</div><h2>${pct >= 90 ? 'Rechenprofi!' : pct >= 70 ? 'Stark gerechnet!' : n ? 'Weiter üben – das wird!' : 'Runde beendet'}</h2><div class="muted">Kennwert-Sprint</div>
    ${ring(pct, 'richtig', 150)}
    <div class="statgrid"><div class="stat"><b>${sp.ok}/${n}</b><span>richtig</span></div><div class="stat"><b>+${sp.xp}</b><span>XP</span></div><div class="stat"><b>${(S.sprint || {}).best || 0}/10</b><span>Bestwert</span></div></div>
    <div class="stack" style="margin-top:18px"><button class="btn primary big block" id="spa2">Neue Runde</button><button class="btn ghost block" id="sph">Zurück zum Rechnen</button></div>
    ${sp.wrong.length ? `<div class="wrongs"><div class="sec-title">Rechenwege zum Nachlesen</div>${sp.wrong.map(t => `<div class="wrong"><div class="wq">${t.kind === 'pct' ? `TP ${Fm.deN(t.m.TP)} · FP ${Fm.deN(t.m.FP)} · FN ${Fm.deN(t.m.FN)} · TN ${Fm.deN(t.m.TN)} – ` : ''}${strip(t.q)}</div><div class="wa">${t.sol}</div></div>`).join('')}</div>` : ''}</div>`;
  if (pct >= 80 && n) confetti();
  $('#spa2').onclick = () => { sp = { tasks: [...Array(10)].map(() => Fm.sprintTask(fmSt('fpr').n > 0)), i: 0, ok: 0, xp: 0, streak: 0, wrong: [], start: Date.now() }; go('#/sprint/run'); };
  $('#sph').onclick = () => { sp = null; go('#/rechnen'); };
  checkBadges();
}

// ───────────── Sei die KI: Spamfilter ─────────────
let ks = null;
const KS_N = 16, KS_SEC = 5;
function kispielView(arg) {
  if (arg === 'run') return ks ? (ks.phase === 'end' ? ksEnd() : ksDraw()) : location.replace('#/kispiel');
  ks = null;
  const s = S.kis || {};
  view().innerHTML = `<div class="top"><button class="iconbtn" onclick="location.hash='#/rechnen'">${ico('back')}</button><h2>Sei die KI</h2></div>
  <div class="card nt-hero" style="text-align:center"><div class="artbox" style="max-width:200px;margin:0 auto">${Art.svg('spam')}</div>
    <p style="margin:10px 0 0">Du bist der <b>Spamfilter</b>! ${KS_N} E-Mails, je <b>${KS_SEC} Sekunden</b>. Positive Klasse <b>P = Spam</b>.</p>
    <ul class="rules" style="text-align:left"><li><b>🚫 Spam</b> = du labelst P'</li><li><b>✅ Kein Spam</b> = du labelst N'</li><li>Zeit abgelaufen = die Mail rutscht durch (N')</li></ul>
    <p style="margin:6px 0 0">Danach bekommst du <b>deine eigene Fehlermatrix</b> – und rechnest deine Kennwerte selbst aus.</p>
    <div class="statgrid" style="margin-top:14px"><div class="stat"><b>${s.n || 0}</b><span>Runden</span></div><div class="stat"><b>${s.best || 0} %</b><span>beste ACC</span></div><div class="stat"><b>${KS_N}</b><span>Mails</span></div></div></div>
  <button class="btn primary big block" id="kss" style="margin-top:14px">📧 Posteingang öffnen</button>`;
  $('#kss').onclick = ksStart;
}
function ksStart() {
  const spam = Fm.shuffle(SPAM.filter(x => x[2])), ham = Fm.shuffle(SPAM.filter(x => !x[2])), nS = R(5, 9);
  ks = { mails: Fm.shuffle([...spam.slice(0, nS), ...ham.slice(0, KS_N - nS)]), i: 0, ans: [], phase: 'run', timer: null };
  go('#/kispiel/run');
}
function ksDraw() {
  clearInterval(ks.timer);
  if (ks.i >= ks.mails.length) { ks.phase = 'end'; return ksEnd(); }
  $('#app').classList.add('focus');
  const [subj, from] = ks.mails[ks.i], end = Date.now() + KS_SEC * 1000;
  view().innerHTML = `<div class="sbar"><button class="iconbtn" id="ksx">${ico('x')}</button><div class="bar"><i style="width:${ks.i / ks.mails.length * 100}%"></i></div><div class="cnt">${ks.i + 1}/${ks.mails.length}</div></div>
    <div class="timebar"><i id="kst" style="width:100%"></i></div>
    <div class="card mail"><div class="mail-from">Von: ${escH(from)}</div><div class="mail-subj">${escH(subj)}</div></div>
    <div class="tf opts" style="margin-top:12px"><button class="opt" data-v="1" style="border-color:var(--bad)">🚫 Spam</button><button class="opt" data-v="0" style="border-color:var(--good)">✅ Kein Spam</button></div>`;
  // Solange der Dialog offen ist, läuft keine Mail ab; „Weiterspielen“ gibt der aktuellen Mail wieder volle Zeit
  $('#ksx').onclick = () => modal('Spiel abbrechen?', 'Diese Runde wird nicht gewertet.', [['Weiterspielen', 'btn', () => ksDraw()], ['Abbrechen', 'btn bad', () => { clearInterval(ks.timer); ks = null; go('#/kispiel'); }]]);
  let lock = false;
  const answer = v => { if (lock) return; lock = true; clearInterval(ks.timer); ks.ans.push(v); vib(8); ks.i++; setTimeout(ksDraw, 120); };
  view().querySelector('.opts').onclick = e => { const b = e.target.closest('.opt'); if (b) answer(b.dataset.v === '1'); };
  ks.timer = setInterval(() => {
    const left = Math.max(0, end - Date.now()), bar = $('#kst');
    if (!bar) { clearInterval(ks.timer); return; }
    bar.style.width = (left / (KS_SEC * 10)) + '%';
    if (!left && !document.querySelector('.modal-bg')) answer(false);
  }, 100);
}
function ksEnd() {
  clearInterval(ks.timer);
  $('#app').classList.remove('focus');
  const m = { TP: 0, FP: 0, FN: 0, TN: 0 };
  ks.mails.forEach((x, i) => { const p = !!ks.ans[i], t = x[2]; m[t ? (p ? 'TP' : 'FN') : (p ? 'FP' : 'TN')]++; });
  ks.m = m;
  if (!ks.ask) ks.ask = Fm.shuffle(CORE.filter(id => isFinite(Fm.val(id, m)) && id !== 'acc')).slice(0, 1).concat(['acc']);
  const acc = Math.round(Fm.val('acc', m) * 100);
  if (!ks.saved) { ks.saved = true; S.kis = S.kis || { n: 0, best: 0 }; S.kis.n++; S.kis.best = Math.max(S.kis.best || 0, acc); addXP(5); save(); }
  view().innerHTML = `<div class="top"><button class="iconbtn" onclick="location.hash='#/rechnen'">${ico('back')}</button><h2>Deine Fehlermatrix</h2></div>
    <div class="card">${mxVals(m, labH({ P: 'Spam', N: 'kein Spam', Pl: '🚫 Spam', Nl: '✅ kein' }))}
      <p class="muted" style="font-size:.84rem;margin:8px 0 0">${m.FP ? `${m.FP} echte Mail${m.FP === 1 ? '' : 's'} hast du in den Spam geschoben (FP). ` : ''}${m.FN ? `${m.FN} Spam-Mail${m.FN === 1 ? '' : 's'} ${m.FN === 1 ? 'ist' : 'sind'} durchgerutscht (FN).` : ''}${!m.FP && !m.FN ? 'Kein einziger Fehler – perfekter Filter!' : ''}</p></div>
    <div class="card" style="margin-top:12px"><b>Rechne deine Kennwerte aus</b>
      ${ks.ask.map(id => `<label class="kin row" style="margin-top:10px"><span class="kab" style="min-width:150px">${KWI[id].ab} <small>${KWI[id].name}</small></span><input class="tinp knode" data-id="${id}" inputmode="decimal" autocomplete="off" placeholder="%"></label>`).join('')}
      <div id="kssol"></div></div>
    <div class="actions" id="ksa"><button class="btn primary big block" id="ksc">Prüfen</button></div>
    <div class="wrongs"><div class="sec-title">Deine Entscheidungen</div>${ks.mails.map((x, i) => { const p = !!ks.ans[i], ok = p === x[2]; return `<div class="wrong ksrow ${ok ? 'k-ok' : 'k-no'}"><div class="wq">${ok ? '✅' : '❌'} ${escH(x[0])}</div><div class="wa">${escH(x[1])} · war ${x[2] ? '<b>Spam</b>' : '<b>kein Spam</b>'} · du: ${p ? '🚫 Spam' : '✅ kein Spam'} → <b>${x[2] ? (p ? 'TP' : 'FN') : (p ? 'FP' : 'TN')}</b></div></div>`; }).join('')}</div>
    <div class="stack" style="margin-top:16px"><button class="btn block" id="ksn">📧 Nochmal spielen</button></div>`;
  $('#ksn').onclick = ksStart;
  $('#ksc').onclick = () => {
    let right = 0;
    view().querySelectorAll('.knode').forEach(el => { const id = el.dataset.id, ok = Fm.okPct(Fm.parse(el.value), Fm.val(id, m)); el.disabled = true; el.classList.add(ok ? 'ok' : 'no'); if (ok) right++; logAnswer(ok); });
    const xp = right * 6; addXP(xp); flyXP('+' + xp); save();
    $('#kssol').innerHTML = `<div class="sol" style="margin-top:12px">📝 ${CORE.map(id => isFinite(Fm.val(id, m)) ? `<div class="calcl">${Fm.calcHtml(id, m)}</div>` : `<div class="calcl"><b>${KWI[id].ab}</b>: nicht berechenbar (Nenner 0)</div>`).join('')}</div>`;
    $('#ksa').innerHTML = `<div class="fb ${right === ks.ask.length ? 'ok' : 'no'}"><b class="h">${right === ks.ask.length ? 'Richtig gerechnet! ✅' : `${right} von ${ks.ask.length} richtig`}</b>${ks.ask.some(id => id === 'ppv') && m.TP + m.FP ? `<div>Dein PPV sagt: Von deinen 🚫-Labels waren ${Fm.pctStr(Fm.val('ppv', m))} wirklich Spam.</div>` : ''}</div>`;
    if (right === ks.ask.length) confetti();
    checkBadges();
  };
}
