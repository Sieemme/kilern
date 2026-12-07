'use strict';
/* Skizzen für KILern (Künstliche Intelligenz: Grundlagen, Maschinelles Lernen, Fehlermatrix).
   Alle Farben kommen aus CSS-Klassen (.art …), damit Hell/Dunkel automatisch passt.
   Farben wie auf dem Arbeitsblatt: Tatsächliche Klasse = grün, Prognostizierte Klasse = blau,
   Kennwerte = grau, Klassifikationsgenauigkeit = gelb.
   Art.svg(name, o) → SVG-String
     o.q   = true → Beschriftungen werden zu Nummern bzw. „?“ (zum Abfragen) */
const Art = (() => {
  const f = n => Math.round(n * 10) / 10;
  const esc = s => String(s).replace(/&(?![a-z#0-9]+;)/gi, '&amp;').replace(/</g, '&lt;');
  const svg = (w, h, inner, cls = '') => `<svg class="art ${cls}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg" role="img">${inner}</svg>`;
  const T = (x, y, s, cls = '', a = 'middle') => `<text x="${f(x)}" y="${f(y)}" text-anchor="${a}" class="${cls}">${esc(s)}</text>`;
  const TL = (x, y, s, cls = '', a = 'middle', lh = 12) => String(s).split('|').map((l, i) => T(x, y + i * lh, l, cls, a)).join('');
  const ah = (x, y, ang, cls = 'ahd', L = 8, W = 4.2) => {
    const c = Math.cos(ang), s = Math.sin(ang), bx = x - c * L, by = y - s * L;
    return `<path class="${cls}" d="M${f(x)},${f(y)}L${f(bx - s * W)},${f(by + c * W)}L${f(bx + s * W)},${f(by - c * W)}Z"/>`;
  };
  const arrow = (x1, y1, x2, y2, cls = 'ln', hcls = 'ahd', L = 8) => {
    const a = Math.atan2(y2 - y1, x2 - x1);
    return `<path class="${cls}" d="M${f(x1)},${f(y1)}L${f(x2 - Math.cos(a) * L * 0.7)},${f(y2 - Math.sin(a) * L * 0.7)}"/>` + ah(x2, y2, a, hcls, L, L * 0.5);
  };
  const fat = (x1, y, x2) => `<path class="fat" d="M${x1},${y - 3.5}H${x2 - 9}V${y - 8}L${x2},${y}L${x2 - 9},${y + 8}V${y + 3.5}H${x1}Z"/>`;
  const box = (x, y, w, h, cls = 'bx', r = 8) => `<rect class="${cls}" x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" rx="${r}"/>`;
  const num = (x, y, n, cls = '') => `<g class="lbn${cls}"><circle cx="${f(x)}" cy="${f(y)}" r="8.5"/><text x="${f(x)}" y="${f(y + 3.8)}" text-anchor="middle">${n}</text></g>`;
  const frac = (x, y, top, bot, cls = 't9', w = 0) => {
    const L = w || Math.max(top.length, bot.length) * 5.2 + 6;
    return T(x, y - 3, top, cls) + `<path class="ln1" d="M${f(x - L / 2)},${f(y)}H${f(x + L / 2)}"/>` + T(x, y + 9, bot, cls);
  };
  const D = {};

  // ── Agent: Ziele in einer Vielzahl von Umgebungen ──
  D.agent = () => {
    let s = '<g class="c3"><circle class="solid" cx="56" cy="70" r="30"/></g>';
    s += '<rect class="icw" x="42" y="58" width="28" height="22" rx="6"/><circle class="dotw" cx="51" cy="68" r="2.6"/><circle class="dotw" cx="61" cy="68" r="2.6"/><path class="icw" d="M56,58V51M52,49H60M50,75H62"/>';
    s += T(56, 116, 'Agent', 'tb t11');
    const env = [[160, 22, '🏭', 'Fabrik'], [160, 70, '🚗', 'Straße'], [160, 118, '🏠', 'Wohnung']];
    env.forEach(([x, y, e, l], i) => {
      s += arrow(90, 70, x - 34, y, 'ln', 'ahd', 7);
      s += box(x - 32, y - 17, 92, 34, 'bx2', 9) + T(x - 16, y + 5, e, 't13') + T(x + 4, y + 4, l, 't10', 'start');
      s += `<g class="c5"><path class="flag" d="M${x + 50},${y - 10}V${y + 10}"/><path class="solid" d="M${x + 50},${y - 10}L${x + 60},${y - 6}L${x + 50},${y - 2}Z"/></g>`;
    });
    s += T(132, 158, 'Ziele in einer Vielzahl von Umgebungen erreichen', 't9 tm');
    return svg(250, 166, s);
  };

  // ── Begriffs-Zwiebel: Informatik ⊃ KI ⊃ ML ⊃ KNN ⊃ Deep Learning ──
  const ZW = [['Informatik', 'Computer Science'], ['Künstliche Intelligenz', 'KI / AI'], ['Maschinelles Lernen', 'ML'], ['Künstl. neuronale Netze', 'KNN / ANN'], ['Deep Learning', 'DL']];
  D.zwiebel = (o) => {
    const W = 330, H = 236, by = 226;
    let s = '';
    const R = [[158, 110], [134, 90], [110, 71], [84, 52], [56, 33]];
    R.forEach(([rx, ry], i) => {
      const cy = by - ry;
      s += `<ellipse class="zw z${i}" cx="${W / 2}" cy="${f(cy)}" rx="${rx}" ry="${ry}"/>`;
    });
    R.forEach(([rx, ry], i) => {
      const cy = by - ry, ty = i < 4 ? cy - ry + 16 : cy + 2;
      const ask = o.ask === i;
      if (o.q || ask) {
        if (ask) s += `<rect class="qbox" x="${W / 2 - 22}" y="${f(ty - 12)}" width="44" height="18" rx="6"/>` + T(W / 2, ty + 1.5, '?', 'qt t13');
        else if (o.q) s += num(W / 2, ty - 3, i + 1);
      } else {
        s += T(W / 2, ty, ZW[i][0], `tb ${i === 4 ? 't11' : 't11'}`) + (i < 4 ? T(W / 2, ty + 11, ZW[i][1], 't8 tm') : T(W / 2, ty + 11, ZW[i][1], 't8 tm'));
      }
    });
    return svg(W, H + 4, s);
  };

  // ── Klassische Programmierung vs. Maschinelles Lernen ──
  D.vergleich = (o) => {
    const rows = [['Regeln', 'Daten', 'klassische|Programmierung', 'Antworten', 'c4'], ['Daten', 'Antworten', 'Maschinelles|Lernen (ML)', 'Regeln', 'c3']];
    const only = o.only;
    let s = '', y0 = 8;
    rows.forEach((r, k) => {
      if (only != null && only !== k) return;
      const y = only != null ? 8 : y0 + k * 88;
      const q = o.q && (o.qrow == null || o.qrow === k);
      s += T(6, y + 2, k ? '▶ Maschinelles Lernen' : '▶ klassische Programmierung', 'tb t10', 'start');
      s += box(4, y + 10, 72, 26, 'bx', 6) + box(4, y + 42, 72, 26, 'bx', 6);
      s += T(40, y + 27, q ? '?' : r[0], q ? 'qt t12' : 'tb t11') + T(40, y + 59, q ? '?' : r[1], q ? 'qt t12' : 'tb t11');
      s += fat(82, y + 23, 116) + fat(82, y + 55, 116);
      s += `<g class="${r[4]}"><rect class="soft" x="122" y="${y + 12}" width="106" height="54" rx="10"/></g>` + TL(175, y + 36, r[2], 'tb t11', 'middle', 13);
      s += fat(234, y + 39, 268);
      s += box(272, y + 26, 74, 26, 'bxh', 6) + T(309, y + 43, q ? '?' : r[3], q ? 'qt t12' : 'tb t11');
    });
    return svg(350, only != null ? 84 : 180, s);
  };

  // ── Temperatur-Beispiel (°F → °C) ──
  D.temp = (o) => {
    const ml = o.ml;
    let s = '';
    s += T(8, 14, ml ? 'Eingabe (Beispiele)' : 'Eingabe', 'tb t10', 'start');
    s += box(6, 22, 86, ml ? 62 : 40, 'bx', 8);
    if (ml) s += T(49, 40, 'x₁ = 50', 't11') + T(49, 56, 'x₂ = 32', 't11') + T(49, 72, 'x₃ = 100', 't11');
    else s += T(49, 40, 'x = 50', 'tb t12') + T(49, 54, 'Temp in °F', 't9 tm');
    const my = ml ? 53 : 42;
    s += fat(96, my, 122);
    s += `<g class="${ml ? 'c3' : 'c4'}"><rect class="soft" x="126" y="${ml ? 8 : 14}" width="118" height="${ml ? 92 : 56}" rx="10"/></g>`;
    if (ml) s += T(185, 24, 'Verarbeitung / Lernprozess', 'tb t9') + T(185, 44, 'Modell  y = m·x + t', 'tb t11') + T(185, 62, 'frei wählbare Parameter:', 't9 tm') + T(185, 76, '1. Multiplikator m', 't9') + T(185, 89, '2. Summand t', 't9');
    else s += T(185, 30, 'festes Regelwerk', 'tb t10') + T(185, 50, 'y = 5 · (x − 32) / 9', 'tb t11') + T(185, 63, 'z. B.', 't8 tm');
    s += fat(248, my, 274);
    s += T(318, 14, ml ? 'Sollwerte (Beispiel)' : 'Ausgabe', 'tb t10');
    s += box(278, 22, 82, ml ? 62 : 40, 'bxh', 8);
    if (ml) s += T(319, 40, 'y₁ = 10', 't11') + T(319, 56, 'y₂ = 0', 't11') + T(319, 72, 'y₃ = 38', 't11');
    else s += T(319, 40, 'y = 10', 'tb t12') + T(319, 54, 'Temp in °C', 't9 tm');
    return svg(366, ml ? 106 : 76, s);
  };

  // ── 7 Phasen der KI-Entwicklung ──
  const PH = ['Datensammlung', 'Daten aufbereiten', 'KI-System entwerfen & parametrieren', 'KI mit bekannten Daten trainieren', 'KI testen & bewerten', 'KI-System optimieren', 'KI produktiv einsetzen'];
  D.phasen = (o) => {
    let s = '';
    PH.forEach((p, i) => {
      const y = 4 + i * 30, hl = o.hl === i;
      s += box(30, y, 230, 24, hl ? 'bxh' : 'bx', 7) + `<g class="c${[4, 4, 3, 3, 5, 5, 1][i]}"><circle class="solid" cx="16" cy="${y + 12}" r="10"/></g>` + T(16, y + 16, i + 1, 'tw tb t11');
      s += T(40, y + 16, o.q && !hl ? '…' : p, `t10${hl ? ' tb' : ''}`, 'start');
      if (i < PH.length - 1) s += `<path class="ahd" d="M141,${y + 25}H151L146,${y + 29}Z"/>`;
    });
    return svg(266, 214, s);
  };

  // ── Klassifikation: Zuordnung zu vorher festgelegten Klassen ──
  D.klassen = () => {
    let s = '';
    const items = [['🧍', 22], ['🐕', 52], ['🚗', 82], ['🐈', 112], ['🚲', 142]];
    s += box(8, 8, 74, 152, 'bx2', 10) + T(45, 24, 'Daten', 'tb t10');
    items.forEach(([e, y]) => { s += T(45, y + 20, e, 't15'); });
    s += `<g class="c3"><rect class="soft" x="104" y="60" width="66" height="48" rx="10"/></g>` + T(137, 82, 'KI', 'tb t13') + T(137, 96, 'ordnet zu', 't8 tm');
    s += arrow(84, 84, 102, 84);
    const cls = [['Klasse 1', 'Mensch', '🧍', 10, 'c5'], ['Klasse 2', 'Tier', '🐕 🐈', 62, 'c1'], ['Klasse 3', 'Fahrzeug', '🚗 🚲', 114, 'c4']];
    cls.forEach(([k, n, e, y, c]) => {
      s += arrow(172, 84, 196, y + 22);
      s += `<g class="${c}"><rect class="soft" x="198" y="${y}" width="98" height="44" rx="9"/></g>` + T(206, y + 16, `${k}: ${n}`, 'tb t9', 'start') + T(206, y + 35, e, 't12', 'start');
    });
    s += T(150, 174, 'Klassen sind vorher festgelegt', 't9 tm');
    return svg(302, 180, s);
  };

  // ── Häufigkeitsbaum ──
  // o.v = { all, P, N, TP, FN, TN, FP } · o.lab = { P, N } · o.r = { tp, fn, tn, fp } (Kantenbeschriftung) · o.q = Nummern/Fragezeichen
  D.baum = (o) => {
    const v = o.v || {}, lab = o.lab || { P: 'positiv (P)', N: 'negativ (N)' }, r = o.r || {};
    const W = 360;
    let s = '';
    const bx = (cx, y, w, h, top, val, cls = 'bx') => box(cx - w / 2, y, w, h, cls, 8) + (val != null && val !== '' ? T(cx, y + (top ? 15 : 19), val, 'tb t12') : '') + (top ? T(cx, y + 29, top, 't8 tm') : '');
    s += bx(W / 2, 4, 128, 36, 'insgesamt', v.all != null ? v.all : '?', 'bx');
    const mid = [[95, lab.P, v.P, 'c5'], [265, lab.N, v.N, 'c1']];
    mid.forEach(([cx, l, val]) => { s += `<path class="ln" d="M${W / 2},40L${cx},66"/>`; s += bx(cx, 66, 118, 36, l, val != null ? val : '?'); });
    const leaf = [[40, 95, 'TP', v.TP, r.tp, 'ok'], [150, 95, 'FN', v.FN, r.fn, 'bad'], [210, 265, 'TN', v.TN, r.tn, 'ok'], [320, 265, 'FP', v.FP, r.fp, 'bad']];
    leaf.forEach(([cx, px, tag, val, rate, k], i) => {
      s += `<path class="ln" d="M${px},102L${cx},134"/>`;
      if (rate) s += T((px + cx) / 2 + (cx < px ? -8 : 8), 121, rate, 't8 tb tacc');
      s += box(cx - 34, 134, 68, 42, `cell ${k}`, 8) + T(cx, 152, val != null ? val : '?', 'tb t11') + T(cx, 168, o.q ? '?' : tag, `tb t10 ${k === 'ok' ? 'tgood' : 'tbad'}`);
    });
    return svg(W, 182, s);
  };

  // ── Fehlermatrix ──
  // o.v = { TP, FP, FN, TN } Werte · o.cls = { P, N, Pl, Nl } Klassen-Beschriftung
  // o.names = false → keine TP/FP-Namen · o.kw = 'name' | 'formel' | 'wert' | false · o.k = { tpr, tnr, ppv, npv, acc } Werte
  // o.q = true → Felder nummeriert (① TP … ④ TN, ⑤ TPR …) · o.hl = 'tp' | 'ppv' … hervorheben
  D.matrix = (o) => {
    const v = o.v || {}, c = o.cls || {}, kwm = o.kw === undefined ? 'name' : o.kw, k = o.k || {};
    const X0 = 56, Y0 = 50, CW = 92, CH = 62, KW = 84;
    let s = '';
    // Kopf: Tatsächliche Klasse (grün)
    s += `<rect class="tgt" x="${X0}" y="2" width="${2 * CW}" height="${Y0 - 2}" rx="4"/>` + T(X0 + CW, 16, 'Tatsächliche Klasse', 'tb t11 thd') + T(X0 + CW, 27, '(Target Class)', 't8 thd');
    s += T(X0 + CW / 2, 43, c.P || 'Klasse [P]', 'tb t9 thd') + T(X0 + CW * 1.5, 43, c.N || 'Klasse [N]', 'tb t9 thd');
    s += `<path class="ln1 thdl" d="M${X0 + CW},32V${Y0}"/>`;
    // Seite: Prognostizierte Klasse (blau)
    s += `<rect class="prd" x="2" y="${Y0}" width="${X0 - 2}" height="${2 * CH}" rx="4"/>`;
    s += `<text class="tb t10 thd" transform="translate(15 ${Y0 + CH}) rotate(-90)" text-anchor="middle">Prognostizierte Klasse</text><text class="t8 thd" transform="translate(25 ${Y0 + CH}) rotate(-90)" text-anchor="middle">(Predicted Class)</text>`;
    s += `<text class="tb t9 thd" transform="translate(45 ${Y0 + CH / 2}) rotate(-90)" text-anchor="middle">${esc(c.Pl || "Label [P']")}</text><text class="tb t9 thd" transform="translate(45 ${Y0 + CH * 1.5}) rotate(-90)" text-anchor="middle">${esc(c.Nl || "Label [N']")}</text>`;
    s += `<path class="ln1 thdl" d="M32,${Y0 + CH}H${X0}"/>`;
    // Felder
    const cells = [['tp', 'TP', 0, 0, 'ok', 1], ['fp', 'FP', 1, 0, 'bad', 2], ['fn', 'FN', 0, 1, 'bad', 3], ['tn', 'TN', 1, 1, 'ok', 4]];
    cells.forEach(([id, n, cx, cy, kk, no]) => {
      const x = X0 + cx * CW, y = Y0 + cy * CH, val = v[n];
      s += `<rect class="cell ${kk}${o.hl === id ? ' hl' : ''}" x="${x}" y="${y}" width="${CW}" height="${CH}"/>`;
      if (o.q) s += num(x + CW / 2, y + CH / 2, no);
      else {
        if (o.names !== false) s += T(x + CW / 2, y + (val != null ? 24 : 36), n, `tb t14 ${kk === 'ok' ? 'tgood' : 'tbad'}`);
        if (val != null) s += T(x + CW / 2, y + (o.names !== false ? 44 : 37), val, 'tb t13');
      }
    });
    // Kennwerte
    const kws = [['ppv', 'PPV', 'Positiver|Vorhersagewert', ['TP', 'TP + FP'], 2 * CW, 0, 'kwc', 5], ['npv', 'NPV', 'Negativer|Vorhersagewert', ['TN', 'TN + FN'], 2 * CW, 1, 'kwc', 6],
      ['tpr', 'TPR', 'Richtig-|Positiv-Rate', ['TP', 'TP + FN'], 0, 2, 'kwc', 7], ['tnr', 'TNR', 'Richtig-|Negativ-Rate', ['TN', 'TN + FP'], CW, 2, 'kwc', 8], ['acc', 'ACC', 'Klassifikations-|genauigkeit', ['TP + TN', 'TP+TN+FP+FN'], 2 * CW, 2, 'accc', 9]];
    if (kwm !== false) kws.forEach(([id, ab, nm, fr, dx, row, cls, no]) => {
      const x = X0 + dx, y = Y0 + row * CH, w = dx === 2 * CW ? KW : CW, cx = x + w / 2;
      s += `<rect class="${cls}${o.hl === id ? ' hl' : ''}" x="${x}" y="${y}" width="${w}" height="${CH}"/>`;
      if (o.q) { s += num(cx, y + CH / 2, no); return; }
      s += T(cx, y + 15, ab, 'tb t11');
      if (kwm === 'name') s += TL(cx, y + 31, nm, 't8', 'middle', 10);
      else if (kwm === 'formel') s += frac(cx, y + 37, fr[0], fr[1], 't9', id === 'acc' ? 70 : 0);
      else if (kwm === 'wert') s += T(cx, y + 40, k[id] != null ? k[id] : '?', 'tb t12');
    });
    return svg(X0 + 2 * CW + (kwm !== false ? KW : 0) + 2, Y0 + (kwm !== false ? 3 : 2) * CH + 2, s);
  };

  // ── Formel als Bild (Thema Kennwerte) ──
  D.formel = () => {
    let s = box(4, 4, 172, 96, 'bx2', 12);
    s += T(30, 58, 'PPV =', 'tb t13');
    s += T(110, 44, 'TP', 'tb t15 tgood') + '<path class="ln2" d="M64,52H158"/>' + T(110, 74, 'TP + FP', 'tb t15');
    return svg(180, 104, s);
  };

  // ── Beispiel-Icons ──
  D.kamera = () => {
    let s = '<g class="c4"><rect class="solid" x="30" y="40" width="80" height="44" rx="10"/></g><circle class="lens" cx="70" cy="62" r="15"/><circle class="dotw" cx="70" cy="62" r="6"/><path class="ln2" d="M70,40V24H120"/>';
    s += '<g class="c1"><circle class="solid" cx="140" cy="44" r="12"/></g>' + T(140, 49, '!', 'tw tb t15');
    s += T(70, 108, 'Gesichtserkennung', 't9 tm');
    return svg(170, 116, s);
  };
  D.test = () => {
    let s = '<rect class="bx2" x="20" y="34" width="132" height="44" rx="12" transform="rotate(-12 86 56)"/>';
    s += '<g transform="rotate(-12 86 56)"><rect class="bx" x="70" y="46" width="34" height="18" rx="4"/><path class="tln" d="M80,48V62M92,48V62"/><circle class="bx" cx="128" cy="56" r="7"/>' + T(80, 44, 'C', 't8 tm') + T(92, 44, 'T', 't8 tm') + '</g>';
    s += T(86, 108, 'Schnelltest', 't9 tm');
    return svg(172, 116, s);
  };
  D.pruefung = () => {
    let s = box(40, 8, 84, 104, 'bx', 8) + '<path class="ln" d="M52,30H110M52,44H110M52,58H96M52,72H110M52,86H90"/>';
    s += '<g class="c5"><circle class="solid" cx="124" cy="92" r="18"/></g><path class="icw" d="M115,92l6,6 11,-12"/>';
    return svg(160, 120, s);
  };
  D.rechner = () => {
    let s = '<rect class="bx" x="34" y="6" width="104" height="138" rx="14"/><rect class="hdr" x="46" y="18" width="80" height="32" rx="6"/>' + T(120, 40, 'PPV = 85 %', 't11 tb', 'end');
    [0, 1, 2].forEach(r => [0, 1, 2].forEach(c => { s += `<rect class="bx2" x="${48 + c * 26}" y="${60 + r * 26}" width="20" height="20" rx="5"/>`; }));
    s += '<g class="c3"><circle class="solid" cx="142" cy="126" r="20"/></g>' + T(142, 132, '÷', 'tw tb t20');
    return svg(170, 150, s);
  };
  D.kreuz = () => {
    const W = [['FEHLER', 2], ['KLASSE', 0], ['MODELL', 1], ['DATEN', 0], ['REGELN', 2]], cs = 20, x0 = 64;
    let s = '';
    W.forEach(([w, k], r) => {
      [...w].forEach((ch, j) => {
        const x = x0 + (j - k) * cs, y = 6 + r * (cs + 3), sol = j === k;
        s += `<rect class="${sol ? 'bxh' : 'bx'}" x="${x}" y="${y}" width="${cs}" height="${cs}" rx="3"/>` + T(x + cs / 2, y + 14.5, ch, `tb t11${sol ? '' : ' tm'}`);
      });
    });
    return svg(220, 122, s);
  };
  D.spam = () => {
    let s = '<rect class="bx" x="20" y="24" width="110" height="72" rx="8"/><path class="ln" d="M22,28L75,64L128,28"/>';
    s += '<g class="c1"><circle class="solid" cx="128" cy="30" r="16"/></g>' + T(128, 35, '?', 'tw tb t15');
    return svg(160, 110, s);
  };
  D.abk = () => {
    let s = '';
    [['KI', 10, 12, 'c3'], ['ML', 70, 12, 'c4'], ['TP', 10, 56, 'c5'], ['PPV', 70, 56, 'c1']].forEach(([t, x, y, c]) => {
      s += `<g class="${c}"><rect class="soft" x="${x}" y="${y}" width="54" height="34" rx="9"/></g>` + T(x + 27, y + 22, t, 'tb t13');
    });
    return svg(134, 100, s);
  };
  D.puzzle = () => D.matrix({ names: true, kw: false, v: {} });

  return { svg: (name, o) => (D[name] ? D[name](o || {}) : ''), names: () => Object.keys(D), PH, ZW };
})();
