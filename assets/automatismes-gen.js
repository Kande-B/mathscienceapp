/* ==========================================================================
   PROFPRO-MATHSCIENCES.FR — Générateur d'Automatismes Infinis (P17)
   Façon MathALEA spécial Lycée Professionnel (3PM, CAP, 2nde, 1ère, Term)
   12 familles paramétrées aléatoires • Entraînement Chrono • Vidéoprojection
   • Export A4 & Word (.doc) Élève / Corrigé Prof
   ========================================================================== */
(function () {
  'use strict';

  const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const round = (v, d = 2) => Math.round(v * Math.pow(10, d)) / Math.pow(10, d);
  const fmtFr = (v, maxDec = 2) => {
    const r = round(v, maxDec);
    return Number.isInteger(r) ? String(r) : r.toFixed(maxDec).replace(/\.?0+$/, '').replace('.', ',');
  };

  // =========================================================================
  // 12 FAMILLES D'EXERCICES PARAMÉTRÉS ALÉATOIRES
  // =========================================================================
  const THEMES = [
    {
      id: 'pct', label: 'Pourcentages & Évolutions', subject: 'Maths', levels: ['3pm', 'cap', 'seconde', 'premiere', 'terminale'],
      generate() {
        const variant = randInt(1, 3);
        if (variant === 1) {
          const prix = pick([40, 50, 60, 80, 120, 150, 200, 250, 300, 400]);
          const taux = pick([5, 10, 15, 20, 25, 30]);
          const baisse = Math.random() < 0.6;
          const res = baisse ? prix * (1 - taux / 100) : prix * (1 + taux / 100);
          const cm = baisse ? 1 - taux / 100 : 1 + taux / 100;
          return {
            questionHtml: `Un équipement d’atelier coûte <strong>${prix} €</strong>. Il subit une <strong>${baisse ? 'remise' : 'hausse'} de ${taux} %</strong>. Quel est son nouveau prix (en €) ?`,
            answer: round(res, 2), unit: '€', tolerance: 0.05,
            stepsHtml: `Coefficient multiplicateur : <em>CM</em> = 1 ${baisse ? '−' : '+'} ${taux}/100 = <strong>${fmtFr(cm)}</strong>.<br>Nouveau prix : ${prix} × ${fmtFr(cm)} = <strong>${fmtFr(res)} €</strong>.`
          };
        } else if (variant === 2) {
          const taux = pick([4, 6, 8, 12, 15, 20, 25, 35]);
          const hausse = Math.random() < 0.5;
          const cm = hausse ? 1 + taux / 100 : 1 - taux / 100;
          return {
            questionHtml: `Quel est le <strong>coefficient multiplicateur</strong> associé à une <strong>${hausse ? 'augmentation' : 'diminution'} de ${taux} %</strong> ?`,
            answer: round(cm, 3), unit: '', tolerance: 0.005,
            stepsHtml: `Pour une ${hausse ? 'hausse' : 'baisse'} de <em>t</em> %, <em>CM</em> = 1 ${hausse ? '+' : '−'} <em>t</em>/100 = 1 ${hausse ? '+' : '−'} ${fmtFr(taux / 100)} = <strong>${fmtFr(cm)}</strong>.`
          };
        } else {
          const ht = pick([50, 80, 100, 150, 200, 250, 300, 500]);
          const tva = pick([10, 20]);
          const ttc = ht * (1 + tva / 100);
          return {
            questionHtml: `Sur un devis professionnel, le montant hors taxes est <strong>${ht} € HT</strong> avec une TVA à <strong>${tva} %</strong>. Calculer le montant <strong>TTC</strong> (en €).`,
            answer: round(ttc, 2), unit: '€', tolerance: 0.05,
            stepsHtml: `Montant TTC = HT × (1 + ${tva}/100) = ${ht} × ${fmtFr(1 + tva / 100)} = <strong>${fmtFr(ttc)} €</strong>.`
          };
        }
      }
    },
    {
      id: 'prop', label: 'Proportionnalité & Échelles', subject: 'Maths', levels: ['3pm', 'cap', 'seconde'],
      generate() {
        const variant = randInt(1, 2);
        if (variant === 1) {
          const echelle = pick([20, 50, 100, 200]);
          const planCm = randInt(3, 18);
          const reelM = (planCm * echelle) / 100;
          return {
            questionHtml: `Sur un plan technique à l’échelle <strong>1 : ${echelle}</strong>, une pièce mesure <strong>${planCm} cm</strong>. Quelle est sa longueur réelle en <strong>mètres (m)</strong> ?`,
            answer: round(reelM, 2), unit: 'm', tolerance: 0.02,
            stepsHtml: `Longueur réelle = ${planCm} cm × ${echelle} = ${planCm * echelle} cm = <strong>${fmtFr(reelM)} m</strong>.`
          };
        } else {
          const q1 = pick([2, 3, 4, 5]);
          const pu = pick([4, 6, 8, 12, 15]);
          const q2 = pick([6, 7, 8, 9, 10, 12]);
          const p1 = q1 * pu, p2 = q2 * pu;
          return {
            questionHtml: `En atelier, <strong>${q1} bidons</strong> d’huile identiques coûtent <strong>${p1} €</strong>. Combien coûtent <strong>${q2} bidons</strong> (en €) ?`,
            answer: p2, unit: '€', tolerance: 0.05,
            stepsHtml: `Prix d’un bidon : ${p1} ÷ ${q1} = ${pu} €. Pour ${q2} bidons : ${q2} × ${pu} = <strong>${p2} €</strong>.`
          };
        }
      }
    },
    {
      id: 'conv', label: 'Conversions d’Unités SI', subject: 'Sciences', levels: ['3pm', 'cap', 'seconde', 'premiere', 'terminale'],
      generate() {
        const cases = [
          () => { const v = pick([18, 36, 54, 72, 90, 108, 126, 144]); return { q: `Convertir une vitesse de <strong>${v} km/h</strong> en <strong>m/s</strong>.`, a: v / 3.6, u: 'm/s', s: `Pour passer de km/h en m/s, on divise par 3,6 : ${v} ÷ 3,6 = <strong>${fmtFr(v / 3.6)} m/s</strong>.` }; },
          () => { const v = pick([5, 10, 15, 20, 25, 30]); return { q: `Convertir une vitesse de <strong>${v} m/s</strong> en <strong>km/h</strong>.`, a: v * 3.6, u: 'km/h', s: `Pour passer de m/s en km/h, on multiplie par 3,6 : ${v} × 3,6 = <strong>${fmtFr(v * 3.6)} km/h</strong>.` }; },
          () => { const ml = pick([50, 125, 250, 350, 500, 750, 1500]); return { q: `Convertir un volume de <strong>${ml} mL</strong> en <strong>litres (L)</strong>.`, a: ml / 1000, u: 'L', s: `1 L = 1 000 mL, donc ${ml} ÷ 1 000 = <strong>${fmtFr(ml / 1000, 3)} L</strong>.` }; },
          () => { const kw = pick([0.5, 1.2, 1.5, 2.4, 3.5, 4.8]); return { q: `Convertir une puissance de <strong>${fmtFr(kw)} kW</strong> en <strong>watts (W)</strong>.`, a: kw * 1000, u: 'W', s: `1 kW = 1 000 W, donc ${fmtFr(kw)} × 1 000 = <strong>${fmtFr(kw * 1000)} W</strong>.` }; },
          () => { const bar = pick([1.5, 2, 2.5, 3, 4, 6]); return { q: `Un pneu est gonflé à <strong>${fmtFr(bar)} bar</strong>. Exprimer cette pression en <strong>hPa</strong> (1 bar = 1 000 hPa).`, a: bar * 1000, u: 'hPa', s: `${fmtFr(bar)} × 1 000 = <strong>${fmtFr(bar * 1000)} hPa</strong>.` }; },
          () => { const min = pick([15, 30, 45, 90, 120, 150]); return { q: `Convertir une durée de <strong>${min} minutes</strong> en <strong>heures décimales (h)</strong>.`, a: min / 60, u: 'h', s: `On divise par 60 : ${min} ÷ 60 = <strong>${fmtFr(min / 60)} h</strong>.` }; }
        ];
        const c = pick(cases)();
        return { questionHtml: c.q, answer: round(c.a, 4), unit: c.u, tolerance: 0.01, stepsHtml: c.s };
      }
    },
    {
      id: 'eq1', label: 'Équations du 1er Degré', subject: 'Maths', levels: ['3pm', 'cap', 'seconde', 'premiere'],
      generate() {
        const variant = randInt(1, 2);
        const xSol = pick([-5, -4, -3, -2, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
        if (variant === 1) {
          const a = pick([2, 3, 4, 5, 6, 7]);
          const b = randInt(-15, 15) || 4;
          const c = a * xSol + b;
          const signB = b >= 0 ? `+ ${b}` : `− ${Math.abs(b)}`;
          return {
            questionHtml: `Résoudre dans ℝ l’équation : <strong>${a}<em>x</em> ${signB} = ${c}</strong>. Quelle est la valeur de <em>x</em> ?`,
            answer: xSol, unit: '', tolerance: 0.01,
            stepsHtml: `${a}<em>x</em> = ${c} ${b >= 0 ? '− ' + b : '+ ' + Math.abs(b)} = ${c - b}<br><em>x</em> = ${c - b} / ${a} = <strong>${xSol}</strong>.`
          };
        } else {
          const a = pick([5, 6, 7, 8]);
          const c = pick([2, 3, 4]);
          const b = randInt(1, 12);
          const d = (a - c) * xSol + b;
          return {
            questionHtml: `Résoudre l’équation : <strong>${a}<em>x</em> + ${b} = ${c}<em>x</em> ${d >= 0 ? '+ ' + d : '− ' + Math.abs(d)}</strong>.`,
            answer: xSol, unit: '', tolerance: 0.01,
            stepsHtml: `(${a} − ${c})<em>x</em> = ${d} − ${b} ⇒ ${a - c}<em>x</em> = ${d - b}<br><em>x</em> = ${d - b} / ${a - c} = <strong>${xSol}</strong>.`
          };
        }
      }
    },
    {
      id: 'stats', label: 'Statistiques (Moyenne, Médiane, Étendue)', subject: 'Maths', levels: ['3pm', 'cap', 'seconde'],
      generate() {
        const base = randInt(8, 16);
        const vals = [base - 4, base - 2, base, base + 1, base + 5].sort((a, b) => a - b);
        const shuffled = [...vals].sort(() => Math.random() - 0.5);
        const variant = randInt(1, 3);
        if (variant === 1) {
          const sum = vals.reduce((s, x) => s + x, 0);
          const moy = sum / vals.length;
          return {
            questionHtml: `Calculer la <strong>moyenne</strong> de la série de relevés : <strong>${shuffled.join(' ; ')}</strong>.`,
            answer: round(moy, 2), unit: '', tolerance: 0.02,
            stepsHtml: `Somme = ${vals.join(' + ')} = ${sum}. Effectif <em>N</em> = 5.<br>Moyenne = ${sum} ÷ 5 = <strong>${fmtFr(moy)}</strong>.`
          };
        } else if (variant === 2) {
          return {
            questionHtml: `Déterminer la <strong>médiane</strong> de la série suivante : <strong>${shuffled.join(' ; ')}</strong>.`,
            answer: vals[2], unit: '', tolerance: 0.01,
            stepsHtml: `On ordonne la série par ordre croissant : ${vals.join(' ≤ ')}.<br>La valeur centrale (3<sup>e</sup> sur 5) est <strong>${vals[2]}</strong>.`
          };
        } else {
          const et = vals[4] - vals[0];
          return {
            questionHtml: `Calculer l’<strong>étendue</strong> de la série suivante : <strong>${shuffled.join(' ; ')}</strong>.`,
            answer: et, unit: '', tolerance: 0.01,
            stepsHtml: `Étendue = Max − Min = ${vals[4]} − ${vals[0]} = <strong>${et}</strong>.`
          };
        }
      }
    },
    {
      id: 'geom', label: 'Pythagore, Aires & Trigonométrie', subject: 'Maths', levels: ['3pm', 'cap', 'seconde'],
      generate() {
        const variant = randInt(1, 3);
        if (variant === 1) {
          const triples = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17], [12, 16, 20]];
          const [a, b, c] = pick(triples);
          return {
            questionHtml: `Un triangle rectangle a pour côtés de l’angle droit <strong>${a} cm</strong> et <strong>${b} cm</strong>. Calculer la longueur de son hypoténuse (en cm).`,
            answer: c, unit: 'cm', tolerance: 0.05,
            stepsHtml: `D’après Pythagore : <em>c</em>² = ${a}² + ${b}² = ${a * a} + ${b * b} = ${c * c}.<br>Donc <em>c</em> = √${c * c} = <strong>${c} cm</strong>.`
          };
        } else if (variant === 2) {
          const L = randInt(4, 15), l = randInt(3, 10), h = randInt(2, 6);
          return {
            questionHtml: `Calculer le <strong>volume</strong> d’un bac parallélépipédique de dimensions <strong>${L} dm × ${l} dm × ${h} dm</strong> (en dm³, soit en litres).`,
            answer: L * l * h, unit: 'L', tolerance: 0.05,
            stepsHtml: `<em>V</em> = <em>L</em> × <em>l</em> × <em>h</em> = ${L} × ${l} × ${h} = <strong>${L * l * h} dm³ (L)</strong>.`
          };
        } else {
          const hyp = pick([10, 12, 20, 30, 40]);
          const ang = pick([30, 60]);
          const askSin = ang === 30;
          const res = hyp * 0.5;
          return {
            questionHtml: `Dans un triangle rectangle d’hypoténuse <strong>${hyp} cm</strong> et d’angle aigu <strong>${ang}°</strong>, calculer le côté <strong>${askSin ? 'opposé' : 'adjacent'}</strong> (rappel : ${askSin ? 'sin 30° = 0,5' : 'cos 60° = 0,5'}).`,
            answer: res, unit: 'cm', tolerance: 0.05,
            stepsHtml: `${askSin ? 'sin(30°) = Opposé / Hypoténuse' : 'cos(60°) = Adjacent / Hypoténuse'} ⇒ côté = ${hyp} × 0,5 = <strong>${fmtFr(res)} cm</strong>.`
          };
        }
      }
    },
    {
      id: 'ohm', label: 'Électricité : Ohm, Puissance & Énergie', subject: 'Sciences', levels: ['3pm', 'cap', 'seconde', 'premiere', 'terminale'],
      generate() {
        const variant = randInt(1, 3);
        if (variant === 1) {
          const R = pick([10, 20, 25, 40, 50, 100, 200]);
          const I = pick([0.2, 0.5, 1.5, 2, 3, 4]);
          const U = R * I;
          return {
            questionHtml: `Un résistor de résistance <strong><em>R</em> = ${R} Ω</strong> est traversé par un courant <strong><em>I</em> = ${fmtFr(I)} A</strong>. Calculer la tension <em>U</em> à ses bornes (en V).`,
            answer: round(U, 2), unit: 'V', tolerance: 0.05,
            stepsHtml: `Loi d’Ohm : <em>U</em> = <em>R</em> × <em>I</em> = ${R} × ${fmtFr(I)} = <strong>${fmtFr(U)} V</strong>.`
          };
        } else if (variant === 2) {
          const U = 230;
          const I = pick([2, 4, 5, 6, 8, 10]);
          const P = U * I;
          return {
            questionHtml: `Un appareil chauffant sous <strong>230 V</strong> absorbe une intensité de <strong>${I} A</strong>. Quelle est sa puissance électrique <em>P</em> en <strong>watts (W)</strong> ?`,
            answer: P, unit: 'W', tolerance: 1,
            stepsHtml: `<em>P</em> = <em>U</em> × <em>I</em> = 230 × ${I} = <strong>${P} W</strong> (soit ${fmtFr(P / 1000, 2)} kW).`
          };
        } else {
          const Pkw = pick([0.5, 1.2, 1.5, 2, 2.5, 3]);
          const h = pick([2, 3, 4, 5]);
          const E = Pkw * h;
          return {
            questionHtml: `Un radiateur de puissance <strong>${fmtFr(Pkw)} kW</strong> fonctionne pendant <strong>${h} heures</strong>. Calculer l’énergie consommée en <strong>kWh</strong>.`,
            answer: round(E, 2), unit: 'kWh', tolerance: 0.05,
            stepsHtml: `<em>E</em> = <em>P</em> × <em>t</em> = ${fmtFr(Pkw)} kW × ${h} h = <strong>${fmtFr(E)} kWh</strong>.`
          };
        }
      }
    },
    {
      id: 'chimie', label: 'Chimie : pH, Moles & Dilution', subject: 'Sciences', levels: ['seconde', 'premiere', 'terminale'],
      generate() {
        const variant = randInt(1, 3);
        if (variant === 1) {
          const c1 = pick([0.1, 0.2, 0.5, 1.0]);
          const f = pick([2, 4, 5, 10]);
          const c2 = c1 / f;
          const v2 = pick([50, 100, 200, 250]);
          const v1 = v2 / f;
          return {
            questionHtml: `On veut préparer <strong><em>V</em><sub>2</sub> = ${v2} mL</strong> de solution fille à <strong><em>C</em><sub>2</sub> = ${fmtFr(c2, 3)} mol/L</strong> à partir d’une solution mère à <strong><em>C</em><sub>1</sub> = ${fmtFr(c1, 2)} mol/L</strong>. Quel volume <em>V</em><sub>1</sub> prélever (en mL) ?`,
            answer: round(v1, 2), unit: 'mL', tolerance: 0.1,
            stepsHtml: `Conservation de la matière : <em>C</em><sub>1</sub><em>V</em><sub>1</sub> = <em>C</em><sub>2</sub><em>V</em><sub>2</sub> ⇒ <em>V</em><sub>1</sub> = (${fmtFr(c2, 3)} × ${v2}) / ${fmtFr(c1, 2)} = <strong>${fmtFr(v1)} mL</strong>.`
          };
        } else if (variant === 2) {
          const mols = [
            { f: 'H₂O', M: 18, m: pick([9, 18, 36, 54, 90]) },
            { f: 'NaOH', M: 40, m: pick([4, 8, 20, 40, 80]) },
            { f: 'CaCO₃', M: 100, m: pick([10, 25, 50, 150, 200]) }
          ];
          const c = pick(mols);
          const n = c.m / c.M;
          return {
            questionHtml: `Calculer la quantité de matière <em>n</em> (en <strong>mol</strong>) contenue dans <strong><em>m</em> = ${c.m} g</strong> de ${c.f} (masse molaire <em>M</em> = ${c.M} g/mol).`,
            answer: round(n, 3), unit: 'mol', tolerance: 0.01,
            stepsHtml: `<em>n</em> = <em>m</em> / <em>M</em> = ${c.m} / ${c.M} = <strong>${fmtFr(n, 3)} mol</strong>.`
          };
        } else {
          const ph = pick([1.5, 2.8, 4.2, 7.0, 9.5, 11.8, 13.0]);
          const nature = ph < 7 ? 'acide' : ph > 7 ? 'basique' : 'neutre';
          return {
            questionHtml: `Une solution aqueuse a un <strong>pH = ${fmtFr(ph)}</strong>. Est-elle <strong>acide</strong>, <strong>neutre</strong> ou <strong>basique</strong> ?`,
            answer: nature, unit: '', tolerance: 0,
            acceptedStrings: nature === 'basique' ? ['basique', 'alcaline', 'base'] : [nature],
            stepsHtml: `pH < 7 : acide • pH = 7 : neutre • pH > 7 : basique. Ici pH = ${fmtFr(ph)}, donc solution <strong>${nature}</strong>.`
          };
        }
      }
    },
    {
      id: 'suites', label: 'Suites Arithmétiques & Géométriques', subject: 'Maths', levels: ['premiere', 'terminale'],
      generate() {
        const variant = randInt(1, 2);
        if (variant === 1) {
          const u0 = randInt(5, 40);
          const r = pick([-5, -3, -2, 3, 4, 5, 6, 8, 10]);
          const n = randInt(4, 10);
          const un = u0 + n * r;
          return {
            questionHtml: `Soit (<em>u<sub>n</sub></em>) une suite <strong>arithmétique</strong> de premier terme <strong><em>u</em><sub>0</sub> = ${u0}</strong> et de raison <strong><em>r</em> = ${r}</strong>. Calculer <strong><em>u</em><sub>${n}</sub></strong>.`,
            answer: un, unit: '', tolerance: 0.01,
            stepsHtml: `Formule explicite : <em>u<sub>n</sub></em> = <em>u</em><sub>0</sub> + <em>n</em> × <em>r</em>.<br><em>u</em><sub>${n}</sub> = ${u0} + ${n} × (${r}) = <strong>${un}</strong>.`
          };
        } else {
          const u0 = pick([2, 3, 4, 5, 10, 100]);
          const q = pick([2, 3, 0.5, 1.1]);
          const n = q === 1.1 ? 2 : randInt(2, 4);
          const un = u0 * Math.pow(q, n);
          return {
            questionHtml: `Soit (<em>u<sub>n</sub></em>) une suite <strong>géométrique</strong> de premier terme <strong><em>u</em><sub>0</sub> = ${u0}</strong> et de raison <strong><em>q</em> = ${fmtFr(q)}</strong>. Calculer <strong><em>u</em><sub>${n}</sub></strong>.`,
            answer: round(un, 2), unit: '', tolerance: 0.05,
            stepsHtml: `<em>u<sub>n</sub></em> = <em>u</em><sub>0</sub> × <em>q<sup>n</sup></em> = ${u0} × (${fmtFr(q)})<sup>${n}</sup> = <strong>${fmtFr(un)}</strong>.`
          };
        }
      }
    },
    {
      id: 'deriv', label: 'Fonctions & Dérivation (f’)', subject: 'Maths', levels: ['premiere', 'terminale'],
      generate() {
        const variant = randInt(1, 2);
        if (variant === 1) {
          const a = pick([2, 3, 4, 5, -2, -3]);
          const b = pick([-6, -4, -2, 2, 3, 5, 7]);
          const c = randInt(-9, 9);
          const x0 = pick([-2, -1, 1, 2, 3, 4]);
          const fp = 2 * a * x0 + b;
          const bStr = b >= 0 ? `+ ${b}<em>x</em>` : `− ${Math.abs(b)}<em>x</em>`;
          const cStr = c === 0 ? '' : (c > 0 ? ` + ${c}` : ` − ${Math.abs(c)}`);
          return {
            questionHtml: `Soit <em>f</em>(<em>x</em>) = <strong>${a}<em>x</em>² ${bStr}${cStr}</strong>. Calculer le nombre dérivé <strong><em>f'</em>(${x0})</strong>.`,
            answer: fp, unit: '', tolerance: 0.01,
            stepsHtml: `Fonction dérivée : <em>f'</em>(<em>x</em>) = ${2 * a}<em>x</em> ${b >= 0 ? '+ ' + b : '− ' + Math.abs(b)}.<br>En <em>x</em> = ${x0} : <em>f'</em>(${x0}) = ${2 * a} × (${x0}) ${b >= 0 ? '+ ' + b : '− ' + Math.abs(b)} = <strong>${fp}</strong>.`
          };
        } else {
          const a = pick([1, 2, -1, -2]);
          const xs = pick([-3, -2, -1, 1, 2, 3, 4]);
          const b = -2 * a * xs;
          const c = randInt(1, 10);
          return {
            questionHtml: `Déterminer l’abscisse <em>x<sub>S</sub></em> de l’extremum (sommet) de la parabole <strong><em>f</em>(<em>x</em>) = ${a === 1 ? '' : a === -1 ? '−' : a}<em>x</em>² ${b >= 0 ? '+ ' + b : '− ' + Math.abs(b)}<em>x</em> + ${c}</strong>.`,
            answer: xs, unit: '', tolerance: 0.01,
            stepsHtml: `<em>f'</em>(<em>x</em>) = 0 ⇔ ${2 * a}<em>x</em> ${b >= 0 ? '+ ' + b : '− ' + Math.abs(b)} = 0 ⇒ <em>x<sub>S</sub></em> = −<em>b</em>/(2<em>a</em>) = <strong>${xs}</strong>.`
          };
        }
      }
    },
    {
      id: 'acoust', label: 'Acoustique & Décibels (SST)', subject: 'Sciences', levels: ['premiere', 'terminale'],
      generate() {
        const variant = randInt(1, 3);
        if (variant === 1) {
          const L0 = randInt(76, 94);
          const N = pick([2, 4]);
          const gain = N === 2 ? 3 : 6;
          return {
            questionHtml: `Une machine émet un niveau sonore de <strong>${L0} dB(A)</strong>. Quel niveau sonore obtient-on lorsque <strong>${N} machines identiques</strong> fonctionnent ensemble (en dB) ?`,
            answer: L0 + gain, unit: 'dB(A)', tolerance: 0.2,
            stepsHtml: `Chaque doublement du nombre de sources identiques ajoute <strong>+3 dB</strong> (${N === 4 ? '×4 ⇒ +6 dB' : '×2 ⇒ +3 dB'}).<br><em>L</em> = ${L0} + ${gain} = <strong>${L0 + gain} dB(A)</strong>.`
          };
        } else if (variant === 2) {
          const L0 = randInt(82, 98);
          return {
            questionHtml: `En champ libre, le niveau sonore mesuré à <strong>2 m</strong> d’une source vaut <strong>${L0} dB(A)</strong>. Que vaut-il à <strong>4 m</strong> (distance doublée) ?`,
            answer: L0 - 6, unit: 'dB(A)', tolerance: 0.2,
            stepsHtml: `En champ libre, doubler la distance fait chuter le niveau sonore de <strong>−6 dB</strong>.<br><em>L</em> = ${L0} − 6 = <strong>${L0 - 6} dB(A)</strong>.`
          };
        } else {
          const L = randInt(88, 102);
          const snr = pick([15, 20, 22, 25, 30]);
          return {
            questionHtml: `Dans un atelier à <strong>${L} dB(A)</strong>, un opérateur porte un casque antibruit d’atténuation <strong>SNR = ${snr} dB</strong>. Quel niveau sonore atteint son oreille (en dB) ?`,
            answer: L - snr, unit: 'dB(A)', tolerance: 0.1,
            stepsHtml: `<em>L</em><sub>oreille</sub> = <em>L</em><sub>atelier</sub> − SNR = ${L} − ${snr} = <strong>${L - snr} dB(A)</strong>.`
          };
        }
      }
    },
    {
      id: 'proba', label: 'Probabilités & Arbres Pondérés', subject: 'Maths', levels: ['3pm', 'cap', 'seconde', 'premiere', 'terminale'],
      generate() {
        const variant = randInt(1, 2);
        if (variant === 1) {
          const pPct = pick([5, 12, 15, 20, 25, 30, 35, 40, 65, 80]);
          const comp = round(1 - pPct / 100, 2);
          return {
            questionHtml: `La probabilité qu’une pièce présente un défaut est <strong><em>P</em>(<em>D</em>) = ${fmtFr(pPct / 100)}</strong>. Quelle est la probabilité <em>P</em>(<em>D̄</em>) qu’elle soit conforme ?`,
            answer: comp, unit: '', tolerance: 0.005,
            stepsHtml: `Événement contraire : <em>P</em>(<em>D̄</em>) = 1 − <em>P</em>(<em>D</em>) = 1 − ${fmtFr(pPct / 100)} = <strong>${fmtFr(comp)}</strong>.`
          };
        } else {
          const pA = pick([0.2, 0.3, 0.4, 0.5, 0.6, 0.8]);
          const pBA = pick([0.1, 0.2, 0.25, 0.5, 0.75]);
          const inter = round(pA * pBA, 3);
          return {
            questionHtml: `Sur un arbre pondéré, on a <strong><em>P</em>(<em>A</em>) = ${fmtFr(pA)}</strong> et <strong><em>P<sub>A</sub></em>(<em>B</em>) = ${fmtFr(pBA)}</strong>. Calculer <strong><em>P</em>(<em>A</em> ∩ <em>B</em>)</strong>.`,
            answer: inter, unit: '', tolerance: 0.005,
            stepsHtml: `Règle du produit sur un chemin : <em>P</em>(<em>A</em> ∩ <em>B</em>) = <em>P</em>(<em>A</em>) × <em>P<sub>A</sub></em>(<em>B</em>) = ${fmtFr(pA)} × ${fmtFr(pBA)} = <strong>${fmtFr(inter, 3)}</strong>.`
          };
        }
      }
    },
    // --- 12 NOUVEAUX THÈMES OFFICIELS BO (P28 : 3PM → BTS) ---
    {
      id: 'frac', label: 'Fractions & Quotients', subject: 'Maths', levels: ['3pm', 'cap', 'seconde'],
      generate() {
        const variant = randInt(1, 2);
        if (variant === 1) {
          const den = pick([4, 5, 8, 10]);
          const num = pick([1, 2, 3].filter(n => n < den));
          const total = den * randInt(4, 15);
          const res = (num * total) / den;
          return {
            questionHtml: `Un réservoir contient <strong>${total} L</strong>. On utilise les <strong>${num}/${den}</strong> de ce volume. Quelle quantité (en L) a été utilisée ?`,
            answer: round(res, 2), unit: 'L', tolerance: 0.02,
            stepsHtml: `On calcule (${num} ÷ ${den}) × ${total} = ${num} × (${total} ÷ ${den}) = ${num} × ${total / den} = <strong>${fmtFr(res)} L</strong>.`
          };
        } else {
          const d = pick([2, 4, 5, 10]);
          const a = randInt(1, d - 1), b = randInt(1, d - 1);
          const res = (a + b) / d;
          return {
            questionHtml: `Calculer sous forme décimale la somme : <strong>${a}/${d} + ${b}/${d}</strong>.`,
            answer: round(res, 3), unit: '', tolerance: 0.005,
            stepsHtml: `Même dénominateur : (${a} + ${b}) / ${d} = ${a + b}/${d} = <strong>${fmtFr(res, 3)}</strong>.`
          };
        }
      }
    },
    {
      id: 'puis10', label: 'Puissances de 10 & Préfixes SI', subject: 'Maths', levels: ['3pm', 'seconde', 'premiere'],
      generate() {
        const variant = randInt(1, 2);
        if (variant === 1) {
          const n1 = randInt(-4, 6), n2 = randInt(-4, 5);
          const prod = Math.random() < 0.6;
          const exp = prod ? n1 + n2 : n1 - n2;
          return {
            questionHtml: `Quel est l’<strong>exposant</strong> du résultat de <strong>10<sup>${n1}</sup> ${prod ? '×' : '÷'} 10<sup>${n2}</sup></strong> ?`,
            answer: exp, unit: '', tolerance: 0.01,
            stepsHtml: `Règle des puissances : ${prod ? 'on additionne' : 'on soustrait'} les exposants : ${n1} ${prod ? '+' : '−'} (${n2}) = <strong>${exp}</strong> (soit 10<sup>${exp}</sup>).`
          };
        } else {
          const a = pick([2, 3.5, 4.2, 5, 6.8, 7.5]);
          const k = pick([2, 3, 4]);
          const res = round(a * Math.pow(10, k), 0);
          return {
            questionHtml: `Donner l’écriture décimale du nombre scientifique <strong>${fmtFr(a)} × 10<sup>${k}</sup></strong>.`,
            answer: res, unit: '', tolerance: 0.1,
            stepsHtml: `On décale la virgule de ${k} rangs vers la droite : ${fmtFr(a)} × 10<sup>${k}</sup> = <strong>${fmtFr(res, 0)}</strong>.`
          };
        }
      }
    },
    {
      id: 'litt', label: 'Calcul Littéral & Formules', subject: 'Maths', levels: ['3pm', 'cap', 'seconde'],
      generate() {
        const variant = randInt(1, 2);
        if (variant === 1) {
          const a = pick([2, 3, 4, 5]), b = pick([-6, -4, -2, 3, 5, 7]);
          const x = pick([2, 3, 4, 5, 6]);
          const res = a * x + b;
          return {
            questionHtml: `Calculer la valeur de l’expression <strong><em>A</em> = ${a}<em>x</em> ${b >= 0 ? '+ ' + b : '− ' + Math.abs(b)}</strong> pour <strong><em>x</em> = ${x}</strong>.`,
            answer: res, unit: '', tolerance: 0.01,
            stepsHtml: `On remplace <em>x</em> par ${x} : <em>A</em> = ${a} × ${x} ${b >= 0 ? '+ ' + b : '− ' + Math.abs(b)} = ${a * x} ${b >= 0 ? '+ ' + b : '− ' + Math.abs(b)} = <strong>${res}</strong>.`
          };
        } else {
          const k = pick([2, 3, 4, 5]), a = pick([2, 3, 4]), b = pick([1, 2, 3, 5]);
          const coeff = k * b;
          return {
            questionHtml: `En développant <strong>${k}(${a}<em>x</em> + ${b}) = ${k * a}<em>x</em> + ?</strong>, quel est le nombre manquant ?`,
            answer: coeff, unit: '', tolerance: 0.01,
            stepsHtml: `Simple distributivité : ${k} × ${a}<em>x</em> + ${k} × ${b} = ${k * a}<em>x</em> + <strong>${coeff}</strong>.`
          };
        }
      }
    },
    {
      id: 'thales', label: 'Théorème de Thalès', subject: 'Maths', levels: ['3pm', 'cap', 'seconde'],
      generate() {
        const oa = pick([2, 3, 4, 5]);
        const k = pick([1.5, 2, 2.5, 3, 4]);
        const oap = round(oa * k, 1);
        const ab = pick([2, 3, 4, 6, 8]);
        const apbp = round(ab * k, 2);
        return {
          questionHtml: `Configuration de Thalès avec (<em>AB</em>) // (<em>A’B’</em>) : <em>OA</em> = ${fmtFr(oa)} cm, <em>OA’</em> = ${fmtFr(oap)} cm et <em>AB</em> = ${ab} cm. Calculer <strong><em>A’B’</em></strong> (en cm).`,
          answer: apbp, unit: 'cm', tolerance: 0.05,
          stepsHtml: `Rapport de Thalès : <em>k</em> = <em>OA’</em>/<em>OA</em> = ${fmtFr(oap)}/${fmtFr(oa)} = ${fmtFr(k)}.<br>Donc <em>A’B’</em> = ${ab} × ${fmtFr(k)} = <strong>${fmtFr(apbp)} cm</strong>.`
        };
      }
    },
    {
      id: 'vol', label: 'Aires, Volumes & Litres', subject: 'Maths', levels: ['3pm', 'cap', 'seconde'],
      generate() {
        const variant = randInt(1, 2);
        if (variant === 1) {
          const L = pick([20, 25, 30, 40, 50]), l = pick([10, 20, 25]), h = pick([10, 20, 30]);
          const Vlit = round((L * l * h) / 1000, 2);
          return {
            questionHtml: `Un bac rectangulaire mesure <strong>${L} cm × ${l} cm × ${h} cm</strong>. Quelle est sa contenance en <strong>Litres (L)</strong> ?`,
            answer: Vlit, unit: 'L', tolerance: 0.05,
            stepsHtml: `<em>V</em> = ${L} × ${l} × ${h} = ${L * l * h} cm³.<br>Comme 1 000 cm³ = 1 L : <em>V</em> = <strong>${fmtFr(Vlit)} L</strong>.`
          };
        } else {
          const b = pick([4, 6, 8, 10, 12]), h = pick([3, 5, 6, 8, 10]);
          const aire = (b * h) / 2;
          return {
            questionHtml: `Calculer l’aire d’un gousset triangulaire de base <strong>${b} cm</strong> et de hauteur <strong>${h} cm</strong> (en cm²).`,
            answer: aire, unit: 'cm²', tolerance: 0.05,
            stepsHtml: `Aire du triangle : <em>A</em> = (<em>b</em> × <em>h</em>) ÷ 2 = (${b} × ${h}) ÷ 2 = <strong>${fmtFr(aire)} cm²</strong>.`
          };
        }
      }
    },
    {
      id: 'vect', label: 'Vecteurs, Norme & Produit Scalaire', subject: 'Maths', levels: ['seconde', 'premiere', 'terminale'],
      generate() {
        const variant = randInt(1, 2);
        if (variant === 1) {
          const [a, b, c] = pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15]]);
          const s1 = pick([-1, 1]), s2 = pick([-1, 1]);
          return {
            questionHtml: `Calculer la norme <strong>||u⃗||</strong> du vecteur <strong>u⃗(${s1 * a} ; ${s2 * b})</strong> dans un repère orthonormé.`,
            answer: c, unit: '', tolerance: 0.05,
            stepsHtml: `||u⃗|| = √((${s1 * a})² + (${s2 * b})²) = √(${a * a} + ${b * b}) = √${c * c} = <strong>${c}</strong>.`
          };
        } else {
          const xu = pick([-3, -2, 1, 2, 3, 4]), yu = pick([-2, 1, 2, 3, 5]);
          const xv = pick([-2, 1, 2, 3, 4]), yv = pick([-3, -1, 2, 4]);
          const dot = xu * xv + yu * yv;
          return {
            questionHtml: `Calculer le produit scalaire <strong>u⃗ · v⃗</strong> avec <strong>u⃗(${xu} ; ${yu})</strong> et <strong>v⃗(${xv} ; ${yv})</strong>.`,
            answer: dot, unit: '', tolerance: 0.01,
            stepsHtml: `u⃗ · v⃗ = <em>x<sub>u</sub>x<sub>v</sub></em> + <em>y<sub>u</sub>y<sub>v</sub></em> = (${xu})×(${xv}) + (${yu})×(${yv}) = ${xu * xv} + (${yu * yv}) = <strong>${dot}</strong>.`
          };
        }
      }
    },
    {
      id: 'deg2', label: 'Second Degré : Δ & Sommet', subject: 'Maths', levels: ['premiere', 'terminale'],
      generate() {
        const variant = randInt(1, 2);
        if (variant === 1) {
          const a = pick([1, 2, -1, 3]), b = pick([-6, -4, -2, 2, 4, 6]), c = pick([-3, -2, -1, 1, 2, 3]);
          const delta = b * b - 4 * a * c;
          return {
            questionHtml: `Calculer le discriminant <strong>Δ = b² − 4ac</strong> de <strong>${a}<em>x</em>² ${b >= 0 ? '+ ' + b : '− ' + Math.abs(b)}<em>x</em> ${c >= 0 ? '+ ' + c : '− ' + Math.abs(c)} = 0</strong>.`,
            answer: delta, unit: '', tolerance: 0.01,
            stepsHtml: `Δ = (${b})² − 4 × (${a}) × (${c}) = ${b * b} − (${4 * a * c}) = <strong>${delta}</strong>.`
          };
        } else {
          const a = pick([1, 2, -1, -2]);
          const xs = pick([-3, -2, -1, 1, 2, 3, 4]);
          const b = -2 * a * xs;
          const c = randInt(-5, 5);
          return {
            questionHtml: `Déterminer l’abscisse <strong><em>x<sub>S</sub></em></strong> du sommet de la parabole <strong><em>f</em>(<em>x</em>) = ${a}<em>x</em>² ${b >= 0 ? '+ ' + b : '− ' + Math.abs(b)}<em>x</em> ${c >= 0 ? '+ ' + c : '− ' + Math.abs(c)}</strong>.`,
            answer: xs, unit: '', tolerance: 0.01,
            stepsHtml: `<em>x<sub>S</sub></em> = −<em>b</em> / (2<em>a</em>) = −(${b}) / (2 × ${a}) = ${-b} / ${2 * a} = <strong>${xs}</strong>.`
          };
        }
      }
    },
    {
      id: 'triph', label: 'Triphasé (U = V√3 & Puissance)', subject: 'Sciences', levels: ['terminale', 'postbac'],
      generate() {
        const variant = randInt(1, 2);
        if (variant === 1) {
          const V = pick([127, 230, 400]);
          const U = round(V * Math.sqrt(3), 0);
          return {
            questionHtml: `Sur un réseau triphasé équilibré, la tension simple phase-neutre vaut <strong><em>V</em> = ${V} V</strong>. Calculer la tension composée <strong><em>U</em> = <em>V</em>√3</strong> (arrondie au Volt).`,
            answer: U, unit: 'V', tolerance: 2,
            stepsHtml: `<em>U</em> = <em>V</em> × √3 ≈ ${V} × 1,732 ≈ <strong>${U} V</strong>.`
          };
        } else {
          const I = pick([10, 15, 20, 25, 30]);
          const cosPhi = pick([0.8, 0.85, 0.9]);
          const Pkw = round((Math.sqrt(3) * 400 * I * cosPhi) / 1000, 2);
          return {
            questionHtml: `Un moteur triphasé <strong>400 V</strong> absorbe <strong><em>I</em> = ${I} A</strong> avec <strong>cos φ = ${fmtFr(cosPhi)}</strong>. Calculer la puissance active <strong><em>P</em></strong> en <strong>kW</strong> (arrondie à 0,1).`,
            answer: round(Pkw, 1), unit: 'kW', tolerance: 0.15,
            stepsHtml: `<em>P</em> = √3 × <em>U</em> × <em>I</em> × cos φ = 1,732 × 400 × ${I} × ${fmtFr(cosPhi)} ≈ ${fmtFr(Pkw * 1000, 0)} W ≈ <strong>${fmtFr(Pkw, 1)} kW</strong>.`
          };
        }
      }
    },
    {
      id: 'therm', label: 'Thermique & Isolation (R = e/λ)', subject: 'Sciences', levels: ['seconde', 'premiere', 'terminale'],
      generate() {
        const variant = randInt(1, 2);
        if (variant === 1) {
          const eCm = pick([8, 10, 12, 16, 20]);
          const lambda = pick([0.04, 0.05]);
          const R = round((eCm / 100) / lambda, 2);
          return {
            questionHtml: `Un panneau isolant d’épaisseur <strong><em>e</em> = ${eCm} cm</strong> a une conductivité <strong>λ = ${fmtFr(lambda)} W/(m·K)</strong>. Calculer sa résistance thermique <strong><em>R</em> = <em>e</em> / λ</strong> (en m²·K/W).`,
            answer: R, unit: 'm²·K/W', tolerance: 0.05,
            stepsHtml: `On convertit <em>e</em> = ${eCm} cm = ${fmtFr(eCm / 100)} m.<br><em>R</em> = ${fmtFr(eCm / 100)} ÷ ${fmtFr(lambda)} = <strong>${fmtFr(R)} m²·K/W</strong>.`
          };
        } else {
          const S = pick([10, 15, 20, 25]), dT = pick([15, 20, 25]), R = pick([2, 2.5, 4, 5]);
          const phi = round((S * dT) / R, 1);
          return {
            questionHtml: `Un mur de surface <strong><em>S</em> = ${S} m²</strong> et de résistance <strong><em>R</em> = ${fmtFr(R)} m²·K/W</strong> sépare deux milieux avec <strong>Δ<em>T</em> = ${dT} K</strong>. Calculer le flux perdu <strong>Φ = <em>S</em>·Δ<em>T</em> / <em>R</em></strong> (en W).`,
            answer: phi, unit: 'W', tolerance: 0.5,
            stepsHtml: `Φ = (${S} × ${dT}) ÷ ${fmtFr(R)} = ${S * dT} ÷ ${fmtFr(R)} = <strong>${fmtFr(phi)} W</strong>.`
          };
        }
      }
    },
    {
      id: 'opt', label: 'Optique : Réflexion & Ondes', subject: 'Sciences', levels: ['seconde', 'terminale'],
      generate() {
        const variant = randInt(1, 2);
        if (variant === 1) {
          const angleSurface = pick([20, 25, 30, 35, 40, 50, 60]);
          const i = 90 - angleSurface;
          return {
            questionHtml: `Un rayon lumineux frappe un miroir plan en formant un angle de <strong>${angleSurface}° avec la surface du miroir</strong>. Que vaut l’angle de réflexion <strong><em>r</em></strong> par rapport à la normale (en °) ?`,
            answer: i, unit: '°', tolerance: 0.5,
            stepsHtml: `La normale est à 90° du miroir, donc <em>i</em> = 90° − ${angleSurface}° = ${i}°. Par la loi de réflexion : <em>r</em> = <em>i</em> = <strong>${i}°</strong>.`
          };
        } else {
          const fThz = pick([400, 500, 600, 750]);
          const lambdaNm = round((3e8 / (fThz * 1e12)) * 1e9, 0);
          return {
            questionHtml: `Une onde lumineuse a une fréquence <strong><em>f</em> = ${fThz} THz</strong> (${fThz} × 10<sup>12</sup> Hz). Calculer sa longueur d’onde <strong>λ = <em>c</em> / <em>f</em></strong> en <strong>nm</strong> (<em>c</em> = 3 × 10<sup>8</sup> m/s).`,
            answer: lambdaNm, unit: 'nm', tolerance: 2,
            stepsHtml: `λ = (3 × 10<sup>8</sup>) ÷ (${fThz} × 10<sup>12</sup>) = ${fmtFr(lambdaNm / 1000, 3)} µm = <strong>${lambdaNm} nm</strong>.`
          };
        }
      }
    },
    {
      id: 'cplx', label: 'Complexes & Impédances (BTS)', subject: 'Maths', levels: ['postbac'],
      generate() {
        const variant = randInt(1, 2);
        if (variant === 1) {
          const [R, X, Z] = pick([[30, 40, 50], [60, 80, 100], [50, 120, 130], [15, 20, 25], [8, 15, 17]]);
          return {
            questionHtml: `Un dipôle RL a pour impédance complexe <strong><em>Z</em> = ${R} + j${X} Ω</strong>. Calculer son module <strong>|<em>Z</em>|</strong> (en Ω).`,
            answer: Z, unit: 'Ω', tolerance: 0.1,
            stepsHtml: `|<em>Z</em>| = √(<em>R</em>² + <em>X</em>²) = √(${R}² + ${X}²) = √${Z * Z} = <strong>${Z} Ω</strong>.`
          };
        } else {
          const Lmh = pick([10, 20, 50, 100]);
          const omega = pick([100, 200, 500, 1000]);
          const XL = round((Lmh / 1000) * omega, 2);
          return {
            questionHtml: `Calculer la réactance inductive <strong><em>X<sub>L</sub></em> = <em>L</em>·ω</strong> d’une bobine <strong><em>L</em> = ${Lmh} mH</strong> à la pulsation <strong>ω = ${omega} rad/s</strong> (en Ω).`,
            answer: XL, unit: 'Ω', tolerance: 0.05,
            stepsHtml: `<em>L</em> = ${Lmh} × 10<sup>−3</sup> H, donc <em>X<sub>L</sub></em> = ${fmtFr(Lmh / 1000, 3)} × ${omega} = <strong>${fmtFr(XL)} Ω</strong>.`
          };
        }
      }
    },
    {
      id: 'trans', label: 'Transitoires RC/RL & Intégrales (BTS)', subject: 'Sciences', levels: ['postbac'],
      generate() {
        const variant = randInt(1, 2);
        if (variant === 1) {
          const Rk = pick([1, 2, 4, 5, 10]);
          const Cuf = pick([10, 20, 50, 100, 200]);
          const tauMs = round(Rk * Cuf, 1); // kOhm * uF = ms!
          const t95 = round(3 * tauMs, 1);
          return {
            questionHtml: `Un circuit RC possède <strong><em>R</em> = ${Rk} kΩ</strong> et <strong><em>C</em> = ${Cuf} µF</strong>. Calculer le temps de réponse à 95 % <strong><em>t</em><sub>5%</sub> = 3τ = 3<em>RC</em></strong> (en ms).`,
            answer: t95, unit: 'ms', tolerance: 0.5,
            stepsHtml: `τ = <em>R</em> × <em>C</em> = (${Rk} × 10³) × (${Cuf} × 10<sup>−6</sup>) = ${fmtFr(tauMs)} ms.<br>Donc <em>t</em><sub>5%</sub> = 3τ = <strong>${fmtFr(t95)} ms</strong>.`
          };
        } else {
          const k = pick([2, 4, 6, 8]);
          const a = pick([2, 3, 4, 5]);
          const res = (k * a * a) / 2;
          return {
            questionHtml: `Calculer l’intégrale définie : <strong>∫<sub>0</sub><sup>${a}</sup> (${k}<em>t</em>) d<em>t</em></strong>.`,
            answer: res, unit: '', tolerance: 0.05,
            stepsHtml: `Une primitive de ${k}<em>t</em> est ${k / 2}<em>t</em>². Donc [${k / 2}<em>t</em>²]<sub>0</sub><sup>${a}</sup> = ${k / 2} × ${a}² − 0 = <strong>${fmtFr(res)}</strong>.`
          };
        }
      }
    }
  ];

  // =========================================================================
  // VÉRIFICATION TOLÉRANTE DES RÉPONSES ÉLÈVE
  // =========================================================================
  function checkAnswer(item, rawInput) {
    const cleaned = String(rawInput || '').trim().toLowerCase();
    if (!cleaned) return false;
    if (typeof item.answer === 'string') {
      const list = (item.acceptedStrings || [item.answer]).map(s => s.toLowerCase());
      return list.includes(cleaned);
    }
    // Extraire la partie numérique (gère virgules françaises, espaces milliers et unités tapées par l'élève)
    const numMatch = cleaned.replace(/\s+/g, '').replace(',', '.').match(/-?\d+(?:\.\d+)?/);
    if (!numMatch) return false;
    const val = parseFloat(numMatch[0]);
    if (!Number.isFinite(val)) return false;
    return Math.abs(val - item.answer) <= (item.tolerance || 0.02);
  }

  function generateSeries(themeIds, count) {
    const pool = THEMES.filter(t => !themeIds || themeIds.length === 0 || themeIds.includes(t.id));
    const activePool = pool.length ? pool : THEMES;
    const out = [];
    for (let i = 0; i < count; i++) {
      const theme = activePool[i % activePool.length];
      // Mélanger après un tour complet pour varier l'ordre
      const pickedTheme = i < activePool.length ? activePool[i] : pick(activePool);
      const q = pickedTheme.generate();
      out.push({ idx: i + 1, themeId: pickedTheme.id, themeLabel: pickedTheme.label, subject: pickedTheme.subject, ...q });
    }
    // Shuffle Fisher-Yates
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out.map((q, i) => ({ ...q, idx: i + 1 }));
  }

  // =========================================================================
  // EXPORT WORD (.DOC) ÉLÈVE / CORRIGÉ PROF ANTI-TRICHE (SUJET A / B)
  // =========================================================================
  function exportSeriesToWord(series, mode, titleLabel) {
    const isTeacher = mode === 'teacher';
    const header = isTeacher
      ? `<table style="width:100%;border-collapse:collapse;border:1.5pt solid #059669;margin-bottom:14pt;">
          <tr style="background:#ecfdf5;"><td style="padding:8pt;color:#065f46;">
            <strong style="font-size:12pt;">CORRIGÉ ENSEIGNANT — ${titleLabel} (${series.length} questions)</strong><br>
            <span style="font-size:9pt;">Généré aléatoirement sur profpro-mathsciences.fr</span>
          </td></tr></table>`
      : `<table style="width:100%;border-collapse:collapse;border:1.5pt solid #1e293b;margin-bottom:14pt;">
          <tr><td style="border:1pt solid #94a3b8;padding:6pt;"><strong>Nom &amp; Prénom :</strong> ____________________________</td>
              <td style="border:1pt solid #94a3b8;padding:6pt;"><strong>Classe :</strong> ____________ &nbsp; <strong>Note :</strong> ____ / ${series.length}</td></tr>
          <tr style="background:#eef2ff;"><td colspan="2" style="border:1pt solid #94a3b8;padding:6pt;text-align:center;">
            <strong style="font-size:11.5pt;color:#1e1b4b;">Rituel Automatismes — ${titleLabel} (Sans calculatrice • ${series.length} questions)</strong>
          </td></tr></table>`;

    const rows = series.map(q => `
      <div style="border:1pt solid #cbd5e1;padding:8pt 10pt;margin-bottom:8pt;page-break-inside:avoid;">
        <p style="margin:0 0 4pt;"><strong>Question ${q.idx}</strong> <span style="color:#4f46e5;font-size:9pt;">[${q.themeLabel}]</span></p>
        <p style="margin:0 0 6pt;">${q.questionHtml}</p>
        ${isTeacher
          ? `<div style="border-left:3pt solid #059669;background:#f0fdf4;padding:5pt 8pt;color:#064e3b;font-size:10pt;"><strong>Réponse :</strong> ${typeof q.answer === 'number' ? fmtFr(q.answer, 3) : q.answer}${q.unit ? ' ' + q.unit : ''}<br>${q.stepsHtml}</div>`
          : `<p style="margin:6pt 0 0;color:#64748b;">Réponse : _____________________________________________________ ${q.unit ? '(' + q.unit + ')' : ''}</p>`}
      </div>`).join('');

    const html = `\ufeff<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">
<head><meta charset="utf-8"><title>${titleLabel}</title>
<style>@page{size:A4;margin:1.5cm;} body{font-family:Calibri,Arial,sans-serif;font-size:11pt;color:#1e293b;}</style>
</head><body>${header}${rows}
<p style="margin-top:12pt;text-align:center;font-size:8.5pt;color:#64748b;">Générateur d'Automatismes Infinis — profpro-mathsciences.fr</p>
</body></html>`;

    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([html], { type: 'application/msword;charset=utf-8' }));
    a.download = `automatismes-${isTeacher ? 'corrige-prof' : 'fiche-eleve'}.doc`;
    document.body.appendChild(a); a.click(); a.remove();
  }

  window.AutoGen = { THEMES, checkAnswer, generateSeries, exportSeriesToWord, fmtFr };
})();
