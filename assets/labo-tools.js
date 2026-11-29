/**
 * ProfPro Maths-Sciences — Module Labo Virtuel
 * P08 : 9 Pictogrammes SGH/CLP officiels en SVG + Quiz Sécurité interactif
 * P09 : 8 Calculateurs scientifiques de paillasse robustes (zéro NaN / div0)
 * P10 : Guide technique du matériel avec schémas SVG de branchement & réflexes CCF
 */
(function () {
  'use strict';

  function fmt(val, dec = 2) {
    if (!Number.isFinite(val)) return '—';
    return val.toFixed(dec).replace('.', ',');
  }

  function fmtSci(val) {
    if (!Number.isFinite(val)) return '—';
    if (val === 0) return '0';
    const abs = Math.abs(val);
    if (abs < 1e-3 || abs >= 1e6) {
      const exp = Math.floor(Math.log10(abs));
      const m = (val / Math.pow(10, exp)).toFixed(2).replace('.', ',');
      const sup = String(exp).replace(/-/g, '⁻').replace(/[0-9]/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]);
      return `${m} × 10${sup}`;
    }
    return Number(val.toPrecision(4)).toString().replace('.', ',');
  }

  // =========================================================================
  // P08 — LES 9 PICTOGRAMMES SGH / CLP OFFICIELS EN SVG VECTORIEL
  // =========================================================================
  function sghDiamond(innerSvg) {
    return `<svg viewBox="0 0 100 100" class="w-16 h-16 shrink-0" role="img" aria-hidden="true">
      <polygon points="50,5 95,50 50,95 5,50" fill="#ffffff" stroke="#dc2626" stroke-width="8" stroke-linejoin="miter"/>
      <g fill="#0f172a" stroke="#0f172a" stroke-linecap="round" stroke-linejoin="round">${innerSvg}</g>
    </svg>`;
  }

  const SGH_LIST = [
    {
      code: 'SGH01', name: 'Explosif', short: 'Matières explosibles',
      examples: 'Péroxydes organiques, munitions, poussières combustibles confinées, gaz explosifs.',
      precaution: 'Éviter tout choc, frottement, étincelle ou source de chaleur. Manipuler sous écran de protection.',
      svg: sghDiamond(`
        <circle cx="42" cy="54" r="10" stroke="none"/>
        <path d="M48,46 L55,39 M54,32 L58,24 M60,38 L71,34 M60,46 L72,49 M55,54 L65,63 M45,35 L42,24 M34,42 L26,35" fill="none" stroke-width="3.2"/>
        <circle cx="62" cy="27" r="2.2" stroke="none"/><circle cx="71" cy="42" r="2" stroke="none"/><circle cx="60" cy="64" r="2" stroke="none"/>
      `)
    },
    {
      code: 'SGH02', name: 'Inflammable', short: 'Liquides, gaz ou solides inflammables',
      examples: 'Éthanol, acétone, essence, white-spirit, acétylène, propane, peintures solvantées.',
      precaution: 'Tenir loin de toute flamme, étincelle ou surface chaude. Reboucher le flacon immédiatement après usage.',
      svg: sghDiamond(`
        <path d="M50,24 C56,34 62,40 60,51 C63,48 65,44 65,40 C70,47 71,58 63,66 C59,70 41,70 37,66 C29,58 31,45 38,39 C37,44 39,48 42,50 C40,40 45,31 50,24 Z" stroke="none"/>
        <path d="M50,48 C54,54 55,61 50,65 C45,61 46,54 50,48 Z" fill="#ffffff" stroke="none"/>
        <line x1="30" y1="72" x2="70" y2="72" stroke-width="3"/>
      `)
    },
    {
      code: 'SGH03', name: 'Comburant', short: 'Favorise ou aggrave un incendie',
      examples: 'Dioxygène (O₂), eau oxygénée concentrée (H₂O₂), eau de Javel concentrée, nitrates, permanganate.',
      precaution: 'Ne jamais stocker à proximité de matières inflammables ou réductrices. Pas de graisse sur les détendeurs O₂.',
      svg: sghDiamond(`
        <circle cx="50" cy="56" r="11" fill="none" stroke-width="4"/>
        <path d="M50,22 C55,29 58,34 56,41 C59,39 61,36 61,33 C65,38 64,45 58,48 L42,48 C36,45 36,37 41,32 C41,36 42,39 45,40 C44,33 47,27 50,22 Z" stroke="none"/>
        <line x1="30" y1="73" x2="70" y2="73" stroke-width="3"/>
      `)
    },
    {
      code: 'SGH04', name: 'Gaz sous pression', short: 'Gaz comprimé, liquéfié ou dissous',
      examples: 'Bouteilles Argon/CO₂ (soudage TIG/MIG), azote, acétylène, fluides frigorigènes, aérosols.',
      precaution: 'Arrimer solidement les bouteilles (chaîne), protéger du soleil/chaleur, porter gants cryogéniques si gaz liquéfié.',
      svg: sghDiamond(`
        <g transform="rotate(-45 50 50)">
          <rect x="24" y="42" width="44" height="16" rx="8" stroke="none"/>
          <rect x="66" y="46" width="8" height="8" rx="1.5" stroke="none"/>
          <rect x="73" y="44" width="3" height="12" rx="1" stroke="none"/>
        </g>
      `)
    },
    {
      code: 'SGH05', name: 'Corrosif', short: 'Brûlures graves peau/yeux & corrosion métaux',
      examples: 'Acide chlorhydrique (HCl), acide sulfurique (H₂SO₄ batterie), soude (NaOH), ammoniaque, décapants.',
      precaution: 'Blouse coton + lunettes EN 166 + gants nitrile obligatoires. Toujours verser l’ACIDE dans l’EAU (jamais l’inverse).',
      svg: sghDiamond(`
        <path d="M29,34 L43,26 L47,32 L33,40 Z" stroke="none"/>
        <path d="M71,34 L57,26 L53,32 L67,40 Z" stroke="none"/>
        <circle cx="38" cy="46" r="2.2" stroke="none"/><circle cx="38" cy="53" r="2.2" stroke="none"/>
        <circle cx="62" cy="46" r="2.2" stroke="none"/><circle cx="62" cy="53" r="2.2" stroke="none"/>
        <rect x="26" y="61" width="20" height="7" rx="1" stroke="none"/>
        <path d="M54,62 L72,62 C74,62 75,65 72,66 L61,66 L61,68 L54,68 Z" stroke="none"/>
      `)
    },
    {
      code: 'SGH06', name: 'Toxicité aiguë', short: 'Mortel ou toxique par ingestion, peau ou inhalation',
      examples: 'Méthanol, monoxyde de carbone (CO), sulfure d’hydrogène (H₂S), certains solvants et cyanures.',
      precaution: 'Manipulation strictement sous sorbonne aspirante, gants étanches, ne jamais pipeter à la bouche.',
      svg: sghDiamond(`
        <circle cx="50" cy="41" r="13" stroke="none"/>
        <rect x="44" y="51" width="12" height="6" rx="2" stroke="none"/>
        <circle cx="45" cy="40" r="3" fill="#ffffff" stroke="none"/>
        <circle cx="55" cy="40" r="3" fill="#ffffff" stroke="none"/>
        <polygon points="50,44 48,48 52,48" fill="#ffffff" stroke="none"/>
        <line x1="32" y1="68" x2="68" y2="57" stroke-width="4"/>
        <line x1="32" y1="57" x2="68" y2="68" stroke-width="4"/>
      `)
    },
    {
      code: 'SGH07', name: 'Nocif ou Irritant', short: 'Irrite peau, yeux, voies respiratoires ou allergène',
      examples: 'Eau de Javel diluée, vinaigre concentré, acétone, résines époxy, liquides de refroidissement.',
      precaution: 'Porter lunettes et gants, travailler dans un local ventilé, se laver les mains après manipulation.',
      svg: sghDiamond(`
        <path d="M46,27 L54,27 L52.5,56 L47.5,56 Z" stroke="none"/>
        <circle cx="50" cy="67" r="4.8" stroke="none"/>
      `)
    },
    {
      code: 'SGH08', name: 'Danger grave santé (CMR)', short: 'Cancérogène, mutagène, toxique organes/reproduction',
      examples: 'Huiles moteur usagées, poussières de bois/silice, fibres céramiques, fumées de soudage, benzène.',
      precaution: 'Captage à la source obligatoire, masque filtrant adapté (FFP3/A2P3), substitution par un produit moins dangereux.',
      svg: sghDiamond(`
        <circle cx="50" cy="31" r="6.5" stroke="none"/>
        <path d="M35,70 C35,51 41,42 50,42 C59,42 65,51 65,70 Z" stroke="none"/>
        <polygon points="50,45 52,52 59,50 54,56 60,62 52,60 50,67 48,60 40,62 46,56 41,50 48,52" fill="#ffffff" stroke="none"/>
      `)
    },
    {
      code: 'SGH09', name: 'Danger environnement', short: 'Toxique pour les organismes aquatiques',
      examples: 'Sulfate de cuivre (CuSO₄), hydrocarbures, huiles hydrauliques, acides lourds, piles/batteries.',
      precaution: 'INTERDICTION formelle de rejeter à l’évier ! Collecter dans les bidons de déchets chimiques spécialisés.',
      svg: sghDiamond(`
        <path d="M35,63 L35,44 M35,48 L28,40 M35,52 L42,43 M35,44 L31,34 M35,44 L39,35" fill="none" stroke-width="3"/>
        <path d="M25,65 Q50,60 75,65" fill="none" stroke-width="2.5"/>
        <path d="M48,57 C55,51 64,52 69,57 C64,62 55,63 48,57 Z" stroke="none"/>
        <polygon points="48,57 42,53 42,61" stroke="none"/>
        <circle cx="62" cy="56" r="1.4" fill="#ffffff" stroke="none"/>
      `)
    }
  ];

  const SAFETY_QUIZ = [
    { q: 'Que signifie ce pictogramme rouge (SGH05) ?', sgh: 'SGH05', opts: ['Corrosif : brûlures graves de la peau et attaque des métaux', 'Inflammable au contact de l’air', 'Gaz comprimé sous haute pression', 'Danger pour le milieu aquatique'], ans: 0, exp: 'SGH05 indique un produit corrosif (acide/base forte). Blouse, lunettes EN 166 et gants nitrile sont obligatoires.' },
    { q: 'Pour diluer un acide concentré avec de l’eau, quelle est la règle absolue ?', opts: ['Verser l’eau dans l’acide rapidement', 'Verser toujours l’ACIDE dans l’EAU doucement', 'Peu importe l’ordre si on porte des gants', 'Chauffer l’acide avant d’ajouter l’eau'], ans: 1, exp: 'Règle « Acide dans l’eau, c’est beau ; eau dans l’acide, c’est suicide » : évite les projections bouillantes exothermiques.' },
    { q: 'Ce pictogramme (SGH08) figure sur une huile usagée. Que signale-t-il ?', sgh: 'SGH08', opts: ['Un risque d’explosion immédiate', 'Un danger grave à long terme (CMR, organes, voies respiratoires)', 'Une simple irritation passagère', 'Un produit comburant'], ans: 1, exp: 'SGH08 alerte sur les dangers graves pour la santé (cancérogène, mutagène, toxique pour la reproduction ou les organes).' },
    { q: 'Où doit-on jeter une solution contenant des ions cuivre (Cu²⁺) portant le pictogramme SGH09 ?', sgh: 'SGH09', opts: ['Dans l’évier avec beaucoup d’eau', 'Dans la poubelle classique', 'Dans le bidon de récupération des déchets chimiques métaux lourds', 'En la laissant s’évaporer sur la paillasse'], ans: 2, exp: 'SGH09 interdit tout rejet à l’égout : les ions métalliques sont très toxiques pour la faune aquatique.' },
    { q: 'Avant de mesurer la résistance d’un dipôle à l’ohmmètre, que faut-il faire obligatoirement ?', opts: ['Mettre le circuit sous 230 V', 'Mettre le circuit HORS TENSION et isoler le composant', 'Brancher l’ohmmètre en série avec le générateur', 'Sélectionner le calibre 10 A'], ans: 1, exp: 'Un ohmmètre injecte son propre faible courant : il ne s’utilise JAMAIS sur un circuit sous tension (risque de destruction).' },
    { q: 'Que signifie ce pictogramme (SGH03) sur une bouteille de dioxygène O₂ ?', sgh: 'SGH03', opts: ['Le gaz brûle tout seul', 'C’est un COMBURANT qui peut déclencher ou activer violemment un incendie', 'Le gaz est toxique à faible dose', 'Le gaz est inerte comme l’argon'], ans: 1, exp: 'La flamme au-dessus d’un cercle (O) désigne un comburant : ne jamais graisser les raccords ni approcher d’inflammables.' },
    { q: 'Quel appareil de mesure se branche TOUJOURS en dérivation (parallèle) aux bornes d’un dipôle ?', opts: ['L’ampèremètre', 'Le voltmètre', 'L’ohmmètre sous tension', 'Le compteur de tours'], ans: 1, exp: 'Le voltmètre mesure une différence de potentiel entre deux points : il se branche en dérivation (bornes V et COM).' },
    { q: 'Quel est le seuil réglementaire d’exposition sonore à partir duquel le port d’EPI auditifs est OBLIGATOIRE ?', opts: ['60 dB(A)', '75 dB(A)', '85 dB(A)', '110 dB(A)'], ans: 2, exp: 'À 80 dB(A) l’employeur doit mettre les EPI à disposition ; à 85 dB(A) le port devient strictement obligatoire.' }
  ];

  let quizIdx = 0;
  let quizScore = 0;
  let quizAnswered = false;

  const Security = {
    SGH_LIST,
    SAFETY_QUIZ,
    render() {
      const grid = document.getElementById('sgh-pictograms-grid');
      if (grid) {
        grid.innerHTML = SGH_LIST.map(p => `
          <div class="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-rose-400 dark:hover:border-rose-500/70 transition-all shadow-sm flex flex-col gap-3">
            <div class="flex items-center gap-3">
              ${p.svg}
              <div>
                <span class="px-2 py-0.5 rounded text-[10px] font-black bg-rose-100 dark:bg-rose-950/70 text-rose-700 dark:text-rose-300">${p.code}</span>
                <h4 class="font-extrabold font-heading text-sm text-slate-900 dark:text-white mt-0.5">${p.name}</h4>
                <p class="text-[11px] font-semibold text-slate-500 dark:text-slate-400">${p.short}</p>
              </div>
            </div>
            <div class="text-[11px] text-slate-600 dark:text-slate-300 space-y-1.5 border-t border-slate-100 dark:border-slate-800 pt-2.5">
              <p><strong class="text-slate-800 dark:text-slate-100">Exemples :</strong> ${p.examples}</p>
              <p class="text-emerald-700 dark:text-emerald-400 font-medium"><i class="fa-solid fa-shield-halved mr-1"></i>${p.precaution}</p>
            </div>
          </div>
        `).join('');
      }
      this.renderQuiz();
    },
    renderQuiz() {
      const box = document.getElementById('safety-quiz-box');
      if (!box) return;
      if (quizIdx >= SAFETY_QUIZ.length) {
        const pct = Math.round((quizScore / SAFETY_QUIZ.length) * 100);
        box.innerHTML = `
          <div class="text-center py-6 space-y-3">
            <div class="text-3xl font-black font-heading ${pct >= 75 ? 'text-emerald-500' : 'text-amber-500'}">${quizScore} / ${SAFETY_QUIZ.length} (${pct} %)</div>
            <p class="text-xs text-slate-600 dark:text-slate-300 font-semibold">${pct >= 75 ? 'Excellent réflexe sécurité ! Tu es prêt pour la paillasse et le CCF.' : 'Encore quelques points à revoir sur les pictogrammes et la sécurité électrique.'}</p>
            <button type="button" onclick="LaboTools.Security.resetQuiz()" class="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-sm"><i class="fa-solid fa-rotate-right mr-1.5"></i>Recommencer le Quiz</button>
          </div>`;
        return;
      }
      const item = SAFETY_QUIZ[quizIdx];
      const picto = item.sgh ? SGH_LIST.find(x => x.code === item.sgh) : null;
      quizAnswered = false;
      box.innerHTML = `
        <div class="flex items-center justify-between text-xs font-bold text-slate-500 dark:text-slate-400">
          <span>Question ${quizIdx + 1} / ${SAFETY_QUIZ.length}</span>
          <span class="px-2.5 py-1 rounded-lg bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300">Score : ${quizScore} / ${SAFETY_QUIZ.length}</span>
        </div>
        <div class="flex items-center gap-4">
          ${picto ? picto.svg : ''}
          <p class="text-sm sm:text-base font-bold text-slate-900 dark:text-white">${item.q}</p>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5" id="sq-opts">
          ${item.opts.map((opt, idx) => `<button type="button" onclick="LaboTools.Security.answer(${idx})" class="text-left p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 hover:border-emerald-500 text-xs font-semibold text-slate-800 dark:text-slate-200 transition-all">${opt}</button>`).join('')}
        </div>
        <div id="sq-fb" class="hidden p-3.5 rounded-xl text-xs font-semibold"></div>
        <div class="flex justify-end">
          <button type="button" id="sq-next" onclick="LaboTools.Security.next()" class="hidden px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold">Question suivante <i class="fa-solid fa-arrow-right ml-1"></i></button>
        </div>`;
    },
    answer(idx) {
      if (quizAnswered) return;
      quizAnswered = true;
      const item = SAFETY_QUIZ[quizIdx];
      const ok = idx === item.ans;
      if (ok) quizScore++;
      const btns = document.querySelectorAll('#sq-opts button');
      btns.forEach((b, i) => {
        b.disabled = true;
        if (i === item.ans) b.className = 'text-left p-3 rounded-xl border-2 border-emerald-500 bg-emerald-50 dark:bg-emerald-950/60 text-xs font-bold text-emerald-800 dark:text-emerald-200';
        else if (i === idx && !ok) b.className = 'text-left p-3 rounded-xl border-2 border-rose-500 bg-rose-50 dark:bg-rose-950/60 text-xs font-bold text-rose-800 dark:text-rose-200';
      });
      const fb = document.getElementById('sq-fb');
      fb.className = ok
        ? 'p-3.5 rounded-xl text-xs font-semibold bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200'
        : 'p-3.5 rounded-xl text-xs font-semibold bg-rose-50 dark:bg-rose-950/50 border border-rose-300 dark:border-rose-800 text-rose-800 dark:text-rose-200';
      fb.innerHTML = `<i class="fa-solid ${ok ? 'fa-circle-check' : 'fa-circle-xmark'} mr-1.5"></i>${ok ? 'Bonne réponse ! ' : 'Attention : '}${item.exp}`;
      document.getElementById('sq-next')?.classList.remove('hidden');
    },
    next() { quizIdx++; this.renderQuiz(); },
    resetQuiz() { quizIdx = 0; quizScore = 0; this.renderQuiz(); }
  };

  // =========================================================================
  // P09 — 8 CALCULATEURS SCIENTIFIQUES DE PAILLASSE (ROBUSTES)
  // =========================================================================
  const Calcs = {
    ohm(R, I, tMin) {
      if (R < 0 || I < 0 || tMin < 0) return { err: 'Les valeurs doivent être positives.' };
      const U = R * I;
      const P = U * I;
      const E_Wh = P * (tMin / 60);
      const E_J = P * tMin * 60;
      return { U, P, E_Wh, E_J };
    },
    triphase(U, I, cosphi) {
      if (U < 0 || I < 0 || cosphi < 0 || cosphi > 1) return { err: 'cos(φ) doit être compris entre 0 et 1.' };
      const S = Math.sqrt(3) * U * I;
      const P = S * cosphi;
      const Q = S * Math.sqrt(Math.max(0, 1 - cosphi * cosphi));
      return { P, S, Q };
    },
    dilution(c1, c2, v2) {
      if (c1 <= 0) return { err: 'C₁ doit être strictement supérieur à 0.' };
      if (c2 < 0 || v2 < 0) return { err: 'Valeurs négatives impossibles.' };
      if (c2 > c1) return { err: 'Impossible : la solution fille (C₂) ne peut pas être plus concentrée que la solution mère (C₁) !' };
      const v1 = (c2 * v2) / c1;
      const vEau = v2 - v1;
      const facteur = c2 > 0 ? c1 / c2 : 0;
      return { v1, vEau, facteur };
    },
    moles(m, M, V_mL) {
      if (M <= 0 || V_mL <= 0 || m < 0) return { err: 'M et V doivent être strictement positifs.' };
      const V_L = V_mL / 1000;
      const n = m / M;
      const C = n / V_L;
      const Cm = m / V_L;
      return { n, C, Cm };
    },
    phFromConc(conc) {
      if (conc <= 0) return { err: 'La concentration [H₃O⁺] doit être strictement positive.' };
      const pH = -Math.log10(conc);
      const nature = pH < 6.8 ? 'Acide' : pH > 7.2 ? 'Basique' : 'Neutre';
      return { pH, nature };
    },
    concFromPh(pH) {
      if (pH < 0 || pH > 14) return { err: 'En solution aqueuse, le pH est compris entre 0 et 14.' };
      const conc = Math.pow(10, -pH);
      const nature = pH < 6.8 ? 'Acide' : pH > 7.2 ? 'Basique' : 'Neutre';
      return { conc, nature };
    },
    acoustic(L1, L2, snr) {
      const Ltot = 10 * Math.log10(Math.pow(10, L1 / 10) + Math.pow(10, L2 / 10));
      const Lpercu = Math.max(0, Ltot - Math.max(0, snr));
      const status = Lpercu >= 85 ? 'DANGER (≥ 85 dB : EPI obligatoire)' : Lpercu >= 80 ? 'VIGILANCE (≥ 80 dB : EPI à disposition)' : 'CONFORME (< 80 dB)';
      return { Ltot, Lpercu, status };
    },
    thermal(e_cm, lambda, S, dT) {
      if (e_cm <= 0 || lambda <= 0 || S <= 0) return { err: 'Épaisseur, λ et surface doivent être > 0.' };
      const e_m = e_cm / 100;
      const Rth = e_m / lambda;
      const U = 1 / Rth;
      const phi = U * S * dT;
      return { Rth, U, phi };
    },
    mechanics(m, v_kmh, h) {
      if (m < 0 || v_kmh < 0) return { err: 'Masse et vitesse doivent être positives.' };
      const v_ms = v_kmh / 3.6;
      const g = 9.81;
      const Ec = 0.5 * m * v_ms * v_ms;
      const Ep = m * g * h;
      const Em = Ec + Ep;
      return { v_ms, Ec, Ep, Em };
    },
    bindAll() {
      this.runOhm(); this.runTri(); this.runDil(); this.runMol();
      this.runPh(); this.runAc(); this.runTh(); this.runMec();
    },
    runOhm() {
      const res = this.ohm(parseFloat(document.getElementById('calc-r')?.value) || 0, parseFloat(document.getElementById('calc-i')?.value) || 0, parseFloat(document.getElementById('calc-t')?.value) || 0);
      const out = document.getElementById('out-ohm');
      if (!out) return;
      out.innerHTML = res.err ? `<span class="text-rose-500 font-bold">${res.err}</span>`
        : `<div><em>U</em> = <strong class="text-emerald-600 dark:text-emerald-400">${fmt(res.U)} V</strong> • <em>P</em> = <strong class="text-cyan-600 dark:text-cyan-400">${fmt(res.P)} W</strong></div><div class="text-[11px] opacity-80">Énergie <em>E</em> = <strong>${fmt(res.E_Wh)} Wh</strong> (${fmtSci(res.E_J)} J)</div>`;
    },
    runTri() {
      const res = this.triphase(parseFloat(document.getElementById('tri-u')?.value) || 0, parseFloat(document.getElementById('tri-i')?.value) || 0, parseFloat(document.getElementById('tri-cos')?.value) || 0);
      const out = document.getElementById('out-tri');
      if (!out) return;
      out.innerHTML = res.err ? `<span class="text-rose-500 font-bold">${res.err}</span>`
        : `<div><em>P</em> = <strong class="text-emerald-600 dark:text-emerald-400">${fmt(res.P / 1000)} kW</strong> • <em>S</em> = <strong class="text-indigo-600 dark:text-indigo-400">${fmt(res.S / 1000)} kVA</strong></div><div class="text-[11px] opacity-80">Puissance réactive <em>Q</em> = <strong>${fmt(res.Q / 1000)} kvar</strong></div>`;
    },
    runDil() {
      const res = this.dilution(parseFloat(document.getElementById('calc-c1')?.value), parseFloat(document.getElementById('calc-c2')?.value), parseFloat(document.getElementById('calc-v2')?.value));
      const out = document.getElementById('out-dil');
      if (!out) return;
      out.innerHTML = res.err ? `<span class="text-rose-500 font-bold">${res.err}</span>`
        : `<div>Prélever <em>V</em><sub>1</sub> = <strong class="text-emerald-600 dark:text-emerald-400 text-sm">${fmt(res.v1)} mL</strong></div><div class="text-[11px] opacity-80">Compléter avec <strong>${fmt(res.vEau)} mL</strong> d’eau distillée (facteur F = ${fmt(res.facteur, 1)})</div>`;
    },
    runMol() {
      const res = this.moles(parseFloat(document.getElementById('mol-m')?.value), parseFloat(document.getElementById('mol-M')?.value), parseFloat(document.getElementById('mol-v')?.value));
      const out = document.getElementById('out-mol');
      if (!out) return;
      out.innerHTML = res.err ? `<span class="text-rose-500 font-bold">${res.err}</span>`
        : `<div><em>n</em> = <strong class="text-emerald-600 dark:text-emerald-400">${fmtSci(res.n)} mol</strong> • <em>C</em> = <strong class="text-cyan-600 dark:text-cyan-400">${fmtSci(res.C)} mol/L</strong></div><div class="text-[11px] opacity-80">Concentration massique <em>C</em><sub>m</sub> = <strong>${fmt(res.Cm)} g/L</strong></div>`;
    },
    runPh() {
      const pH = parseFloat(document.getElementById('ph-val')?.value);
      const res = this.concFromPh(pH);
      const out = document.getElementById('out-ph');
      if (!out) return;
      if (res.err) { out.innerHTML = `<span class="text-rose-500 font-bold">${res.err}</span>`; return; }
      const col = res.nature === 'Acide' ? 'text-rose-500' : res.nature === 'Basique' ? 'text-indigo-500' : 'text-emerald-500';
      out.innerHTML = `<div>[H<sub>3</sub>O<sup>+</sup>] = <strong class="text-cyan-600 dark:text-cyan-400">${fmtSci(res.conc)} mol/L</strong></div><div class="text-[11px] font-bold ${col}">Solution ${res.nature}</div>`;
    },
    runAc() {
      const res = this.acoustic(parseFloat(document.getElementById('calc-l1')?.value) || 0, parseFloat(document.getElementById('calc-l2')?.value) || 0, parseFloat(document.getElementById('calc-snr')?.value) || 0);
      const out = document.getElementById('out-ac');
      if (!out) return;
      const badgeCls = res.Lpercu >= 85 ? 'text-rose-500' : res.Lpercu >= 80 ? 'text-amber-500' : 'text-emerald-500';
      out.innerHTML = `<div><em>L</em><sub>tot</sub> = <strong class="text-cyan-600 dark:text-cyan-400">${fmt(res.Ltot)} dB</strong> • Perçu (avec EPI) = <strong>${fmt(res.Lpercu)} dB(A)</strong></div><div class="text-[11px] font-extrabold ${badgeCls}">${res.status}</div>`;
    },
    runTh() {
      const res = this.thermal(parseFloat(document.getElementById('th-e')?.value), parseFloat(document.getElementById('th-lam')?.value), parseFloat(document.getElementById('th-s')?.value), parseFloat(document.getElementById('th-dt')?.value) || 0);
      const out = document.getElementById('out-th');
      if (!out) return;
      out.innerHTML = res.err ? `<span class="text-rose-500 font-bold">${res.err}</span>`
        : `<div><em>R</em><sub>th</sub> = <strong class="text-rose-600 dark:text-rose-400">${fmt(res.Rth)} m²·K/W</strong> • <em>U</em> = <strong>${fmt(res.U)} W/(m²·K)</strong></div><div class="text-[11px] opacity-80">Flux de déperdition Φ = <strong>${fmt(res.phi)} W</strong></div>`;
    },
    runMec() {
      const res = this.mechanics(parseFloat(document.getElementById('mec-m')?.value), parseFloat(document.getElementById('mec-v')?.value), parseFloat(document.getElementById('mec-h')?.value) || 0);
      const out = document.getElementById('out-mec');
      if (!out) return;
      out.innerHTML = res.err ? `<span class="text-rose-500 font-bold">${res.err}</span>`
        : `<div><em>v</em> = <strong>${fmt(res.v_ms)} m/s</strong> • <em>E</em><sub>c</sub> = <strong class="text-indigo-600 dark:text-indigo-400">${fmtSci(res.Ec)} J</strong></div><div class="text-[11px] opacity-80"><em>E</em><sub>p</sub> = <strong>${fmtSci(res.Ep)} J</strong> • <em>E</em><sub>m</sub> = <strong>${fmtSci(res.Em)} J</strong></div>`;
    }
  };

  // =========================================================================
  // P10 — GUIDE MATÉRIEL ENRICHI (6 FICHES + SCHÉMAS SVG DE BRANCHEMENT CCF)
  // =========================================================================
  const EQUIPMENT = [
    {
      name: 'Multimètre RMS (Voltmètre / Ampèremètre / Ohmmètre)',
      tag: 'Électricité • CAT III 600 V',
      color: 'blue',
      icon: 'fa-gauge-high',
      svg: `<svg viewBox="0 0 320 120" class="w-full h-28 rounded-xl bg-slate-950 border border-slate-800">
        <rect x="20" y="38" width="38" height="44" rx="6" fill="#1e293b" stroke="#60a5fa" stroke-width="2"/>
        <text x="39" y="65" text-anchor="middle" fill="#93c5fd" font-size="14" font-weight="800">G</text>
        <line x1="58" y1="48" x2="108" y2="48" stroke="#94a3b8" stroke-width="2"/>
        <circle cx="128" cy="48" r="16" fill="#0f172a" stroke="#f59e0b" stroke-width="2.5"/>
        <text x="128" y="53" text-anchor="middle" fill="#fbbf24" font-size="14" font-weight="800">A</text>
        <text x="128" y="22" text-anchor="middle" fill="#fbbf24" font-size="9" font-weight="700">SÉRIE (mA/10A-COM)</text>
        <line x1="144" y1="48" x2="195" y2="48" stroke="#94a3b8" stroke-width="2"/>
        <rect x="195" y="36" width="60" height="24" rx="4" fill="#1e293b" stroke="#34d399" stroke-width="2"/>
        <text x="225" y="52" text-anchor="middle" fill="#6ee7b7" font-size="11" font-weight="800">Dipôle R</text>
        <line x1="255" y1="48" x2="292" y2="48" stroke="#94a3b8" stroke-width="2"/>
        <line x1="292" y1="48" x2="292" y2="76" stroke="#94a3b8" stroke-width="2"/>
        <line x1="292" y1="76" x2="58" y2="76" stroke="#94a3b8" stroke-width="2"/>
        <line x1="185" y1="48" x2="185" y2="96" stroke="#38bdf8" stroke-width="1.8" stroke-dasharray="4,2"/>
        <line x1="265" y1="48" x2="265" y2="96" stroke="#38bdf8" stroke-width="1.8" stroke-dasharray="4,2"/>
        <line x1="185" y1="96" x2="209" y2="96" stroke="#38bdf8" stroke-width="1.8"/>
        <line x1="241" y1="96" x2="265" y2="96" stroke="#38bdf8" stroke-width="1.8"/>
        <circle cx="225" cy="96" r="14" fill="#0f172a" stroke="#38bdf8" stroke-width="2.5"/>
        <text x="225" y="101" text-anchor="middle" fill="#38bdf8" font-size="13" font-weight="800">V</text>
        <text x="115" y="104" text-anchor="middle" fill="#38bdf8" font-size="9" font-weight="700">DÉRIVATION (V-COM)</text>
      </svg>`,
      steps: [
        'Choisir le mode DC (⎓) ou AC (~) et toujours démarrer sur le <strong>plus grand calibre</strong>.',
        '<strong>Voltmètre</strong> : en dérivation (parallèle) entre bornes <code>V</code> et <code>COM</code>.',
        '<strong>Ampèremètre</strong> : ouvrir le circuit et insérer en série (bornes <code>10A</code> ou <code>mA</code> et <code>COM</code>).',
        '<strong>Ohmmètre</strong> : circuit strictement <strong>HORS TENSION</strong> et composant débranché.'
      ],
      ccfTip: 'Piège CCF n°1 : brancher un ampèremètre en dérivation fait fondre le fusible instantanément !'
    },
    {
      name: 'Oscilloscope Numérique',
      tag: 'Signaux AC • Base de temps & Sensibilité',
      color: 'amber',
      icon: 'fa-wave-square',
      svg: `<svg viewBox="0 0 320 120" class="w-full h-28 rounded-xl bg-slate-950 border border-slate-800">
        <g stroke="#1e293b" stroke-width="1">
          <line x1="0" y1="30" x2="320" y2="30"/><line x1="0" y1="60" x2="320" y2="60" stroke="#334155"/>
          <line x1="0" y1="90" x2="320" y2="90"/><line x1="80" y1="0" x2="80" y2="120"/>
          <line x1="160" y1="0" x2="160" y2="120" stroke="#334155"/><line x1="240" y1="0" x2="240" y2="120"/>
        </g>
        <path d="M10,60 Q45,10 80,60 T150,60 T220,60 T290,60" fill="none" stroke="#facc15" stroke-width="3"/>
        <line x1="45" y1="60" x2="45" y2="35" stroke="#34d399" stroke-width="2"/>
        <text x="51" y="47" fill="#34d399" font-size="10" font-weight="800">Umax</text>
        <line x1="80" y1="103" x2="220" y2="103" stroke="#38bdf8" stroke-width="2"/>
        <line x1="80" y1="98" x2="80" y2="108" stroke="#38bdf8" stroke-width="2"/>
        <line x1="220" y1="98" x2="220" y2="108" stroke="#38bdf8" stroke-width="2"/>
        <text x="150" y="116" text-anchor="middle" fill="#38bdf8" font-size="10" font-weight="800">Période T (en div × ms/div)</text>
      </svg>`,
      steps: [
        'Relier la masse (borne noire) à la référence du circuit et la sonde sur la voie CH1.',
        'Ajuster <strong>V/div</strong> (vertical) et <strong>s/div</strong> (horizontal) pour afficher 2 à 3 périodes nettes.',
        'Calculer <em>U</em><sub>max</sub> = nb div verticales × (V/div) ⇒ <em>U</em><sub>eff</sub> = <em>U</em><sub>max</sub> / √2.',
        'Calculer <em>T</em> = nb div horizontales × (s/div) ⇒ fréquence <em>f</em> = 1 / <em>T</em> (en Hz).'
      ],
      ccfTip: 'Ne pas confondre U_max (lue à l’oscilloscope) et U_eff (lue au voltmètre AC) !'
    },
    {
      name: 'pH-mètre & Montage de Titrage',
      tag: 'Chimie • Précision ±0,01 pH',
      color: 'emerald',
      icon: 'fa-vial',
      svg: `<svg viewBox="0 0 320 120" class="w-full h-28 rounded-xl bg-slate-950 border border-slate-800">
        <rect x="64" y="14" width="6" height="96" fill="#475569"/>
        <rect x="52" y="106" width="84" height="6" rx="2" fill="#64748b"/>
        <rect x="104" y="12" width="12" height="48" rx="2" fill="#0f172a" stroke="#38bdf8" stroke-width="2"/>
        <rect x="106" y="24" width="8" height="32" fill="#38bdf8" opacity="0.5"/>
        <line x1="110" y1="60" x2="110" y2="72" stroke="#38bdf8" stroke-width="2" stroke-dasharray="2,2"/>
        <path d="M90,74 L90,104 L132,104 L132,74" fill="none" stroke="#cbd5e1" stroke-width="2.5"/>
        <rect x="92" y="84" width="38" height="19" fill="#10b981" opacity="0.45"/>
        <rect x="103" y="99" width="16" height="3" rx="1.5" fill="#ffffff"/>
        <line x1="122" y1="54" x2="122" y2="94" stroke="#f472b6" stroke-width="3"/>
        <path d="M122,54 Q155,44 185,54" fill="none" stroke="#f472b6" stroke-width="1.8"/>
        <rect x="185" y="38" width="90" height="44" rx="8" fill="#1e293b" stroke="#10b981" stroke-width="2"/>
        <text x="230" y="57" text-anchor="middle" fill="#6ee7b7" font-size="14" font-weight="900">pH 7,00</text>
        <text x="230" y="73" text-anchor="middle" fill="#94a3b8" font-size="9">Sonde immergée</text>
        <text x="155" y="26" fill="#38bdf8" font-size="9" font-weight="700">Burette (titrant)</text>
      </svg>`,
      steps: [
        '<strong>Étalonnage</strong> : rincer la sonde à l’eau distillée, essuyer délicatement au papier doux, étalonner avec tampons <strong>pH 7,00</strong> puis <strong>pH 4,00</strong>.',
        'Rincer la burette avec la solution titrante, ajuster le <strong>zéro au bas du ménisque</strong>.',
        'Placer le barreau aimanté au fond du bécher et régler une agitation douce (sans heurter la sonde !).',
        'Relever le volume équivalent <em>V</em><sub>E</sub> au saut brutal de pH (ou changement de couleur).'
      ],
      ccfTip: 'Rincer systématiquement l’électrode à l’eau distillée entre deux solutions pour éviter toute contamination.'
    },
    {
      name: 'Banc d’Optique, Lentille & Luxmètre',
      tag: 'Optique • Rail gradué 1 m',
      color: 'purple',
      icon: 'fa-sun',
      svg: `<svg viewBox="0 0 320 120" class="w-full h-28 rounded-xl bg-slate-950 border border-slate-800">
        <line x1="14" y1="62" x2="306" y2="62" stroke="#64748b" stroke-width="1.5" stroke-dasharray="5,3"/>
        <line x1="160" y1="18" x2="160" y2="106" stroke="#a855f7" stroke-width="3"/>
        <polygon points="160,12 155,22 165,22" fill="#a855f7"/><polygon points="160,112 155,102 165,102" fill="#a855f7"/>
        <line x1="65" y1="62" x2="65" y2="32" stroke="#38bdf8" stroke-width="3"/>
        <polygon points="65,28 61,36 69,36" fill="#38bdf8"/>
        <text x="52" y="34" fill="#38bdf8" font-size="10" font-weight="800">B</text>
        <text x="52" y="75" fill="#38bdf8" font-size="10" font-weight="800">A</text>
        <circle cx="115" cy="62" r="2.5" fill="#f59e0b"/><text x="115" y="77" text-anchor="middle" fill="#fbbf24" font-size="9">F</text>
        <circle cx="205" cy="62" r="2.5" fill="#f59e0b"/><text x="205" y="77" text-anchor="middle" fill="#fbbf24" font-size="9">F'</text>
        <line x1="65" y1="32" x2="160" y2="32" stroke="#facc15" stroke-width="1.5"/>
        <line x1="160" y1="32" x2="255" y2="92" stroke="#facc15" stroke-width="1.5"/>
        <line x1="65" y1="32" x2="255" y2="92" stroke="#34d399" stroke-width="1.5"/>
        <line x1="255" y1="62" x2="255" y2="92" stroke="#f43f5e" stroke-width="3"/>
        <text x="266" y="96" fill="#f43f5e" font-size="10" font-weight="800">B'</text>
        <text x="266" y="57" fill="#f43f5e" font-size="10" font-weight="800">A'</text>
      </svg>`,
      steps: [
        'Aligner la source, l’objet <code>AB</code>, la lentille <code>O</code> et l’écran à la même hauteur (axe optique).',
        'Déplacer l’écran jusqu’à obtenir une image <code>A\'B\'</code> parfaitement <strong>nette et renversée</strong>.',
        'Mesurer <em>OA</em> (négatif) et <em>OA\'</em> (positif), calculer le grandissement γ = <em>A\'B\'</em> / <em>AB</em>.',
        'Au luxmètre : placer le capteur face à la source sans faire d’ombre et vérifier l’éclairement en <strong>lux</strong>.'
      ],
      ccfTip: 'Si l’objet est trop près de la lentille (distance < f\'), aucune image réelle ne se forme sur l’écran !'
    },
    {
      name: 'Calorimètre & Thermomètre Numérique',
      tag: 'Thermique • Résolution 0,1 °C',
      color: 'rose',
      icon: 'fa-temperature-arrow-up',
      svg: `<svg viewBox="0 0 320 120" class="w-full h-28 rounded-xl bg-slate-950 border border-slate-800">
        <rect x="85" y="24" width="90" height="82" rx="10" fill="#1e293b" stroke="#fb7185" stroke-width="2.5"/>
        <rect x="97" y="34" width="66" height="62" rx="6" fill="#0f172a" stroke="#94a3b8" stroke-width="1.5"/>
        <rect x="99" y="54" width="62" height="40" rx="4" fill="#38bdf8" opacity="0.4"/>
        <rect x="82" y="18" width="96" height="8" rx="3" fill="#64748b"/>
        <line x1="118" y1="8" x2="118" y2="82" stroke="#f43f5e" stroke-width="3.5"/>
        <circle cx="118" cy="84" r="4.5" fill="#f43f5e"/>
        <line x1="142" y1="10" x2="142" y2="80" stroke="#cbd5e1" stroke-width="2"/>
        <ellipse cx="142" cy="80" rx="12" ry="3" fill="none" stroke="#cbd5e1" stroke-width="2"/>
        <text x="200" y="42" fill="#fb7185" font-size="10" font-weight="800">Paroi adiabatique</text>
        <text x="200" y="62" fill="#f43f5e" font-size="10" font-weight="700">Sonde T (°C)</text>
        <text x="200" y="82" fill="#cbd5e1" font-size="10" font-weight="700">Agitateur manuel</text>
      </svg>`,
      steps: [
        'Peser précisément la masse d’eau <em>m</em> (en kg) à la balance tarée à 0,0 g.',
        'Fermer le couvercle isolant pour limiter les pertes par convection/rayonnement.',
        '<strong>Agiter doucement</strong> avant chaque relevé de température pour homogénéiser l’eau.',
        'Appliquer le bilan <em>Q</em> = <em>m</em> · <em>c</em> · Δ<em>T</em> (avec <em>c</em><sub>eau</sub> = 4 185 J·kg⁻¹·K⁻¹).'
      ],
      ccfTip: 'Ne jamais oublier de convertir la masse en kg (et non en g) lors du calcul de Q en Joules !'
    },
    {
      name: 'Sonomètre Intégrateur dB(A) & Dynamomètre',
      tag: 'Acoustique & Mécanique • Norme IEC 61672',
      color: 'cyan',
      icon: 'fa-volume-high',
      svg: `<svg viewBox="0 0 320 120" class="w-full h-28 rounded-xl bg-slate-950 border border-slate-800">
        <rect x="26" y="40" width="44" height="44" rx="8" fill="#1e293b" stroke="#22d3ee" stroke-width="2"/>
        <text x="48" y="66" text-anchor="middle" fill="#67e8f9" font-size="10" font-weight="800">Source</text>
        <path d="M84,42 A28,28 0 0,1 84,82" fill="none" stroke="#22d3ee" stroke-width="2"/>
        <path d="M98,32 A40,40 0 0,1 98,92" fill="none" stroke="#22d3ee" stroke-width="2" opacity="0.7"/>
        <path d="M112,24 A50,50 0 0,1 112,100" fill="none" stroke="#22d3ee" stroke-width="2" opacity="0.4"/>
        <line x1="72" y1="106" x2="210" y2="106" stroke="#94a3b8" stroke-width="1.5"/>
        <text x="141" y="101" text-anchor="middle" fill="#cbd5e1" font-size="9" font-weight="700">Distance d = 1 m (ou 2 m)</text>
        <rect x="210" y="34" width="84" height="54" rx="10" fill="#1e293b" stroke="#34d399" stroke-width="2"/>
        <text x="252" y="56" text-anchor="middle" fill="#34d399" font-size="14" font-weight="900">86,4 dB(A)</text>
        <text x="252" y="74" text-anchor="middle" fill="#fbbf24" font-size="9" font-weight="700">Pondération A • Slow</text>
      </svg>`,
      steps: [
        'Sélectionner la pondération <strong>dB(A)</strong> (sensibilité réelle de l’oreille humaine) et le mode <em>Slow</em>.',
        'Tenir le micro à bout de bras (1,5 m du sol) orienté vers la source à une distance <em>d</em> mesurée.',
        'Vérifier les seuils SST : <strong>80 dB(A)</strong> (mise à dispo EPI) et <strong>85 dB(A)</strong> (port obligatoire).',
        'Pour un <strong>dynamomètre</strong> : toujours régler le zéro à vide dans la position d’utilisation (verticale ou horizontale).'
      ],
      ccfTip: 'Doubler la distance en champ libre réduit le niveau sonore de −6 dB ; deux machines identiques ajoutent +3 dB (jamais ×2) !'
    }
  ];

  const EQ_COLORS = {
    blue:    'bg-blue-500/15 text-blue-600 dark:text-blue-400',
    amber:   'bg-amber-500/15 text-amber-600 dark:text-amber-400',
    emerald: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400',
    purple:  'bg-purple-500/15 text-purple-600 dark:text-purple-400',
    rose:    'bg-rose-500/15 text-rose-600 dark:text-rose-400',
    cyan:    'bg-cyan-500/15 text-cyan-600 dark:text-cyan-400'
  };

  const Material = {
    EQUIPMENT,
    render() {
      const grid = document.getElementById('materiel-cards-grid');
      if (!grid) return;
      grid.innerHTML = EQUIPMENT.map(eq => `
        <article class="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between space-y-4">
          <div class="space-y-3">
            <div class="flex items-center justify-between gap-2">
              <div class="flex items-center gap-2.5">
                <div class="w-10 h-10 rounded-xl ${EQ_COLORS[eq.color] || EQ_COLORS.emerald} flex items-center justify-center text-lg shrink-0"><i class="fa-solid ${eq.icon}"></i></div>
                <div>
                  <h3 class="text-sm font-extrabold font-heading text-slate-900 dark:text-white leading-tight">${eq.name}</h3>
                  <span class="text-[10px] font-bold text-emerald-600 dark:text-emerald-400">${eq.tag}</span>
                </div>
              </div>
            </div>
            ${eq.svg}
            <ol class="space-y-1.5 text-xs text-slate-600 dark:text-slate-300 list-decimal pl-4 leading-relaxed">
              ${eq.steps.map(s => `<li>${s}</li>`).join('')}
            </ol>
          </div>
          <div class="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 text-[11px] font-semibold text-amber-900 dark:text-amber-200">
            <i class="fa-solid fa-triangle-exclamation text-amber-500 mr-1.5"></i>${eq.ccfTip}
          </div>
        </article>
      `).join('');
    }
  };

  window.LaboTools = { Security, Calcs, Material };
})();
