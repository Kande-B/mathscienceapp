/**
 * ProfPro Maths-Sciences — Outils du Portail (P04 Convertisseur, P05 Formulaire Officiel, P06 Simulateur CCF)
 */
(function () {
  'use strict';

  function norm(s) {
    return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  }

  function toSup(str) {
    const map = { '-': '⁻', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' };
    return String(str).split('').map(c => map[c] || c).join('');
  }

  // Formatage scientifique propre (jamais "0" pour 1e-5, notation scientifique auto pour très petits/grands nombres)
  function formatSciClean(val) {
    if (!Number.isFinite(val)) return '—';
    if (val === 0) return '0';
    const abs = Math.abs(val);
    if (abs >= 1e7 || abs < 1e-4) {
      const exp = Math.floor(Math.log10(abs));
      const mantissa = val / Math.pow(10, exp);
      const mStr = Number(mantissa.toPrecision(4)).toString().replace('.', ',');
      return `${mStr} × 10${toSup(exp)}`;
    }
    return Number(val.toPrecision(6)).toString().replace('.', ',');
  }

  // =========================================================================
  // P04 — CONVERTISSEUR D'UNITÉS INDUSTRIELLES & SCIENTIFIQUES (14 GRANDEURS)
  // =========================================================================
  const UNIT_DATA = {
    pression: {
      label: 'Pression',
      units: [
        { id: 'bar', sym: 'bar', name: 'bar', factor: 1e5 },
        { id: 'pa', sym: 'Pa', name: 'Pascal (Pa)', factor: 1 },
        { id: 'hpa', sym: 'hPa', name: 'hectoPascal (hPa)', factor: 100 },
        { id: 'kpa', sym: 'kPa', name: 'kiloPascal (kPa)', factor: 1e3 },
        { id: 'mpa', sym: 'MPa', name: 'MégaPascal (MPa)', factor: 1e6 },
        { id: 'mbar', sym: 'mbar', name: 'millibar (mbar)', factor: 100 },
        { id: 'psi', sym: 'psi', name: 'psi (lb/in²)', factor: 6894.757 },
        { id: 'mce', sym: 'mCE', name: 'mètre colonne d’eau (mCE)', factor: 9806.65 },
        { id: 'atm', sym: 'atm', name: 'atmosphère normale (atm)', factor: 101325 }
      ]
    },
    longueur: {
      label: 'Longueur',
      units: [
        { id: 'm', sym: 'm', name: 'mètre (m)', factor: 1 },
        { id: 'mm', sym: 'mm', name: 'millimètre (mm)', factor: 1e-3 },
        { id: 'cm', sym: 'cm', name: 'centimètre (cm)', factor: 1e-2 },
        { id: 'dm', sym: 'dm', name: 'décimètre (dm)', factor: 1e-1 },
        { id: 'km', sym: 'km', name: 'kilomètre (km)', factor: 1e3 },
        { id: 'um', sym: 'µm', name: 'micromètre (µm)', factor: 1e-6 },
        { id: 'in', sym: 'in', name: 'pouce / inch (in)', factor: 0.0254 }
      ]
    },
    surface: {
      label: 'Surface (Aire)',
      units: [
        { id: 'm2', sym: 'm²', name: 'mètre carré (m²)', factor: 1 },
        { id: 'mm2', sym: 'mm²', name: 'millimètre carré (mm²)', factor: 1e-6 },
        { id: 'cm2', sym: 'cm²', name: 'centimètre carré (cm²)', factor: 1e-4 },
        { id: 'dm2', sym: 'dm²', name: 'décimètre carré (dm²)', factor: 1e-2 },
        { id: 'ha', sym: 'ha', name: 'hectare (ha)', factor: 1e4 },
        { id: 'km2', sym: 'km²', name: 'kilomètre carré (km²)', factor: 1e6 }
      ]
    },
    volume: {
      label: 'Volume & Contenance',
      units: [
        { id: 'l', sym: 'L', name: 'Litre (L = dm³)', factor: 1e-3 },
        { id: 'ml', sym: 'mL', name: 'millilitre (mL = cm³)', factor: 1e-6 },
        { id: 'cl', sym: 'cL', name: 'centilitre (cL)', factor: 1e-5 },
        { id: 'm3', sym: 'm³', name: 'mètre cube (m³)', factor: 1 },
        { id: 'mm3', sym: 'mm³', name: 'millimètre cube (mm³)', factor: 1e-9 }
      ]
    },
    masse: {
      label: 'Masse',
      units: [
        { id: 'kg', sym: 'kg', name: 'kilogramme (kg)', factor: 1 },
        { id: 'g', sym: 'g', name: 'gramme (g)', factor: 1e-3 },
        { id: 'mg', sym: 'mg', name: 'milligramme (mg)', factor: 1e-6 },
        { id: 't', sym: 't', name: 'tonne (t)', factor: 1e3 }
      ]
    },
    vitesse: {
      label: 'Vitesse linéaire',
      units: [
        { id: 'kmh', sym: 'km/h', name: 'kilomètre/heure (km/h)', factor: 1 / 3.6 },
        { id: 'ms', sym: 'm/s', name: 'mètre/seconde (m/s)', factor: 1 },
        { id: 'cms', sym: 'cm/s', name: 'centimètre/seconde (cm/s)', factor: 0.01 },
        { id: 'kt', sym: 'nd', name: 'nœud (kt)', factor: 1852 / 3600 }
      ]
    },
    rotation: {
      label: 'Vitesse de rotation / angulaire',
      units: [
        { id: 'trmin', sym: 'tr/min', name: 'tours par minute (tr/min)', factor: (2 * Math.PI) / 60 },
        { id: 'rads', sym: 'rad/s', name: 'radian par seconde (rad/s)', factor: 1 },
        { id: 'trs', sym: 'tr/s', name: 'tours par seconde (tr/s = Hz)', factor: 2 * Math.PI },
        { id: 'degs', sym: '°/s', name: 'degré par seconde (°/s)', factor: Math.PI / 180 }
      ]
    },
    angle: {
      label: 'Angles',
      units: [
        { id: 'deg', sym: '°', name: 'Degré (°)', factor: Math.PI / 180 },
        { id: 'rad', sym: 'rad', name: 'Radian (rad)', factor: 1 },
        { id: 'grad', sym: 'gon', name: 'Grade (gon)', factor: Math.PI / 200 },
        { id: 'tr', sym: 'tr', name: 'Tour complet (tr)', factor: 2 * Math.PI }
      ]
    },
    force: {
      label: 'Force',
      units: [
        { id: 'n', sym: 'N', name: 'Newton (N)', factor: 1 },
        { id: 'dan', sym: 'daN', name: 'décaNewton (daN)', factor: 10 },
        { id: 'kn', sym: 'kN', name: 'kiloNewton (kN)', factor: 1e3 },
        { id: 'kgf', sym: 'kgf', name: 'kilogramme-force (kgf)', factor: 9.80665 }
      ]
    },
    puissance: {
      label: 'Puissance',
      units: [
        { id: 'kw', sym: 'kW', name: 'kiloWatt (kW)', factor: 1e3 },
        { id: 'w', sym: 'W', name: 'Watt (W)', factor: 1 },
        { id: 'mw', sym: 'mW', name: 'milliWatt (mW)', factor: 1e-3 },
        { id: 'megaw', sym: 'MW', name: 'MégaWatt (MW)', factor: 1e6 },
        { id: 'ch', sym: 'ch', name: 'Cheval-vapeur DIN (ch)', factor: 735.49875 }
      ]
    },
    energie: {
      label: 'Énergie & Travail',
      units: [
        { id: 'kwh', sym: 'kWh', name: 'kiloWatt-heure (kWh)', factor: 3.6e6 },
        { id: 'wh', sym: 'Wh', name: 'Watt-heure (Wh)', factor: 3600 },
        { id: 'j', sym: 'J', name: 'Joule (J)', factor: 1 },
        { id: 'kj', sym: 'kJ', name: 'kiloJoule (kJ)', factor: 1e3 },
        { id: 'mj', sym: 'MJ', name: 'MégaJoule (MJ)', factor: 1e6 },
        { id: 'kcal', sym: 'kcal', name: 'kilocalorie (kcal)', factor: 4184 }
      ]
    },
    debit: {
      label: 'Débit volumique',
      units: [
        { id: 'lmin', sym: 'L/min', name: 'Litres/minute (L/min)', factor: 1 / 60000 },
        { id: 'm3h', sym: 'm³/h', name: 'mètres cubes/heure (m³/h)', factor: 1 / 3600 },
        { id: 'ls', sym: 'L/s', name: 'Litres/seconde (L/s)', factor: 1e-3 },
        { id: 'lh', sym: 'L/h', name: 'Litres/heure (L/h)', factor: 1 / 3.6e6 },
        { id: 'm3s', sym: 'm³/s', name: 'mètres cubes/seconde (m³/s)', factor: 1 }
      ]
    },
    temps: {
      label: 'Temps & Durée',
      units: [
        { id: 'h', sym: 'h', name: 'heure (h)', factor: 3600 },
        { id: 'min', sym: 'min', name: 'minute (min)', factor: 60 },
        { id: 's', sym: 's', name: 'seconde (s)', factor: 1 },
        { id: 'ms', sym: 'ms', name: 'milliseconde (ms)', factor: 1e-3 },
        { id: 'j', sym: 'j', name: 'jour (24 h)', factor: 86400 }
      ]
    },
    temperature: {
      label: 'Température',
      units: [
        { id: 'c', sym: '°C', name: 'Celsius (°C)' },
        { id: 'k', sym: 'K', name: 'Kelvin (K)' },
        { id: 'f', sym: '°F', name: 'Fahrenheit (°F)' }
      ]
    }
  };

  function convertValue(type, valIn, uInId, uOutId) {
    if (type === 'temperature') {
      let c = valIn;
      if (uInId === 'k') c = valIn - 273.15;
      if (uInId === 'f') c = (valIn - 32) * (5 / 9);
      if (uOutId === 'c') return c;
      if (uOutId === 'k') return c + 273.15;
      if (uOutId === 'f') return c * (9 / 5) + 32;
      return c;
    }
    const units = UNIT_DATA[type].units;
    const uIn = units.find(u => u.id === uInId);
    const uOut = units.find(u => u.id === uOutId);
    if (!uIn || !uOut) return 0;
    return (valIn * uIn.factor) / uOut.factor;
  }

  function getFormulaHint(type, uIn, uOut) {
    if (uIn.id === uOut.id) return `Même unité : 1 ${uIn.sym} = 1 ${uOut.sym}`;
    if (type === 'temperature') {
      if (uIn.id === 'c' && uOut.id === 'k') return 'T(K) = θ(°C) + 273,15';
      if (uIn.id === 'k' && uOut.id === 'c') return 'θ(°C) = T(K) − 273,15';
      if (uIn.id === 'c' && uOut.id === 'f') return 'T(°F) = θ(°C) × 9/5 + 32';
      if (uIn.id === 'f' && uOut.id === 'c') return 'θ(°C) = (T(°F) − 32) × 5/9';
      if (uIn.id === 'k' && uOut.id === 'f') return 'T(°F) = (T(K) − 273,15) × 9/5 + 32';
      if (uIn.id === 'f' && uOut.id === 'k') return 'T(K) = (T(°F) − 32) × 5/9 + 273,15';
    }
    const ratio = uIn.factor / uOut.factor;
    return `1 ${uIn.sym} = ${formatSciClean(ratio)} ${uOut.sym}`;
  }

  const Converter = {
    UNIT_DATA,
    convertValue,
    formatSciClean,
    init() {
      const typeSel = document.getElementById('conv-type');
      if (typeSel && typeSel.options.length !== Object.keys(UNIT_DATA).length) {
        typeSel.innerHTML = Object.entries(UNIT_DATA)
          .map(([k, d]) => `<option value="${k}">${d.label} (${d.units.slice(0, 4).map(u => u.sym).join(', ')}${d.units.length > 4 ? '…' : ''})</option>`)
          .join('');
      }
      this.updateUnits();
    },
    updateUnits() {
      const type = document.getElementById('conv-type').value;
      const units = UNIT_DATA[type]?.units || [];
      const selIn = document.getElementById('conv-unit-in');
      const selOut = document.getElementById('conv-unit-out');
      selIn.innerHTML = units.map(u => `<option value="${u.id}">${u.name}</option>`).join('');
      selOut.innerHTML = units.map((u, i) => `<option value="${u.id}" ${i === 1 ? 'selected' : ''}>${u.name}</option>`).join('');
      this.run();
    },
    swap() {
      const selIn = document.getElementById('conv-unit-in');
      const selOut = document.getElementById('conv-unit-out');
      const tmp = selIn.value;
      selIn.value = selOut.value;
      selOut.value = tmp;
      this.run();
    },
    run() {
      const type = document.getElementById('conv-type').value;
      const raw = document.getElementById('conv-val-in').value;
      const valIn = raw === '' ? 0 : parseFloat(String(raw).replace(',', '.'));
      const uInId = document.getElementById('conv-unit-in').value;
      const uOutId = document.getElementById('conv-unit-out').value;
      const units = UNIT_DATA[type].units;
      const uIn = units.find(u => u.id === uInId) || units[0];
      const uOut = units.find(u => u.id === uOutId) || units[0];

      const res = convertValue(type, Number.isFinite(valIn) ? valIn : 0, uIn.id, uOut.id);
      const formatted = `${formatSciClean(res)} ${uOut.sym}`;
      document.getElementById('conv-val-out').value = formatted;

      const hintEl = document.getElementById('conv-formula-hint');
      if (hintEl) hintEl.textContent = getFormulaHint(type, uIn, uOut);

      const allBox = document.getElementById('conv-all-grid');
      if (allBox) {
        allBox.innerHTML = units
          .filter(u => u.id !== uIn.id)
          .map(u => {
            const v = convertValue(type, Number.isFinite(valIn) ? valIn : 0, uIn.id, u.id);
            const isTarget = u.id === uOut.id;
            return `<div class="px-3 py-2 rounded-xl border text-xs flex items-center justify-between ${isTarget ? 'bg-indigo-50 dark:bg-indigo-950/50 border-indigo-300 dark:border-indigo-700' : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700'}">
              <span class="text-slate-500 dark:text-slate-400 font-semibold">${u.sym}</span>
              <span class="font-mono font-bold text-slate-900 dark:text-white">${formatSciClean(v)}</span>
            </div>`;
          }).join('');
      }
    },
    copy() {
      const out = document.getElementById('conv-val-out');
      if (!out || !navigator.clipboard) return;
      navigator.clipboard.writeText(out.value).then(() => {
        const btn = document.getElementById('conv-copy-btn');
        if (!btn) return;
        const orig = btn.innerHTML;
        btn.innerHTML = '<i class="fa-solid fa-check text-emerald-500"></i> Copié';
        setTimeout(() => { btn.innerHTML = orig; }, 1400);
      });
    }
  };

  // =========================================================================
  // P05 — FORMULAIRE OFFICIEL MATHS-SCIENCES & MÉMO NUMWORKS / CASIO
  // =========================================================================
  const FORMULAS = [
    // Algèbre & Analyse
    { cat: 'algebre', title: 'Coefficient multiplicateur & Pourcentages', level: 'CAP • 2nde', formula: 'Hausse de t % : CM = 1 + t/100   |   Baisse de t % : CM = 1 − t/100   |   V<sub>f</sub> = CM × V<sub>i</sub>', note: 'Taux d’évolution : t = (V<sub>f</sub> − V<sub>i</sub>) / V<sub>i</sub> × 100' },
    { cat: 'algebre', title: 'Identités remarquables', level: '3PM • 2nde', formula: '(a + b)² = a² + 2ab + b²   |   (a − b)² = a² − 2ab + b²   |   a² − b² = (a − b)(a + b)', note: 'Utiles pour développer, factoriser et résoudre des équations produits.' },
    { cat: 'algebre', title: 'Équation du 2nd degré (ax² + bx + c = 0)', level: '1ère • Term', formula: 'Δ = b² − 4ac   •   Si Δ > 0 : x<sub>1,2</sub> = (−b ± √Δ) / (2a)   •   Sommet : x<sub>S</sub> = −b / (2a)', note: 'Si Δ = 0 : x<sub>0</sub> = −b / (2a). Si Δ < 0 : aucune racine réelle.' },
    { cat: 'algebre', title: 'Suites arithmétiques & géométriques', level: '1ère • Term', formula: 'Arithm. : u<sub>n</sub> = u<sub>0</sub> + n·r   |   Géom. : u<sub>n</sub> = u<sub>0</sub> × q<sup>n</sup>', note: 'Somme arithm. : S = N × (u<sub>1er</sub> + u<sub>dernier</sub>)/2  •  Somme géom. : u<sub>0</sub>·(1 − q<sup>n+1</sup>)/(1 − q)' },
    { cat: 'algebre', title: 'Dérivées usuelles', level: '1ère • Term • BTS', formula: '(k)\' = 0  •  (ax + b)\' = a  •  (x<sup>n</sup>)\' = n·x<sup>n−1</sup>  •  (1/x)\' = −1/x²  •  (e<sup>x</sup>)\' = e<sup>x</sup>  •  (ln x)\' = 1/x', note: 'Tangente en a : y = f\'(a)(x − a) + f(a). Signe de f\'(x) ⇒ variations de f.' },
    { cat: 'algebre', title: 'Logarithmes & Exponentielle', level: 'Term • BTS', formula: 'ln(a·b) = ln a + ln b   •   ln(a<sup>n</sup>) = n·ln a   •   log(10<sup>n</sup>) = n   •   e<sup>ln x</sup> = x', note: 'Indispensable en acoustique (dB), chimie (pH = −log[H₃O⁺]) et décroissance.' },

    // Géométrie & Trigo
    { cat: 'geometrie', title: 'Pythagore & Trigonométrie (triangle rectangle)', level: '3PM • CAP • 2nde', formula: 'BC² = AB² + AC²   •   cos(α) = Adj/Hyp  •  sin(α) = Opp/Hyp  •  tan(α) = Opp/Adj', note: 'Moyen mnémotechnique : SOH – CAH – TOA. Vérifier la calculatrice en mode DEG !' },
    { cat: 'geometrie', title: 'Théorème de Thalès', level: '3PM • 2nde', formula: 'Si (MN) ∥ (BC) : AM / AB = AN / AC = MN / BC', note: 'Permet de calculer des longueurs inaccessibles et de contrôler un parallélisme (réciproque).' },
    { cat: 'geometrie', title: 'Aires & Volumes des solides usuels', level: 'CAP • 2nde', formula: 'Disque : A = πR²  •  Cylindre : V = πR²h  •  Cône : V = (1/3)πR²h  •  Sphère : V = (4/3)πR³', note: 'Périmètre du cercle : P = 2πR = πD. Pensez à convertir en unités homogènes (1 L = 1 dm³).' },
    { cat: 'geometrie', title: 'Vecteurs & Produit scalaire', level: '1ère • Term • BTS', formula: '‖u⃗‖ = √(x² + y²)   •   u⃗ · v⃗ = x·x\' + y·y\' = ‖u⃗‖·‖v⃗‖·cos(θ)', note: 'u⃗ ⊥ v⃗ ⇔ u⃗ · v⃗ = 0. Colinéaires ⇔ x·y\' − y·x\' = 0.' },

    // Stats & Probas
    { cat: 'stats', title: 'Statistiques à 1 et 2 variables', level: 'CAP • 2nde • 1ère • Term', formula: 'Moyenne : x̄ = Σ(n<sub>i</sub>x<sub>i</sub>)/N  •  Étendue = max − min  •  Point moyen : G(x̄ ; ȳ)', note: 'Ajustement affine : y = ax + b (valide si coefficient de détermination R² proche de 1).' },
    { cat: 'stats', title: 'Probabilités & Probabilités conditionnelles', level: '2nde • 1ère • Term', formula: 'P(Ā) = 1 − P(A)  •  P(A ∪ B) = P(A) + P(B) − P(A ∩ B)  •  P<sub>A</sub>(B) = P(A ∩ B) / P(A)', note: 'Formule des probabilités totales sur arbre pondéré : P(B) = P(A∩B) + P(Ā∩B).' },

    // Électricité
    { cat: 'elec', title: 'Loi d’Ohm, Puissance & Énergie (DC)', level: '3PM • CAP • 2nde', formula: 'U = R · I   •   P = U · I = R · I²   •   E = P · t', note: 'U en V, I en A, R en Ω, P en W. Si t en s ⇒ E en J ; si P en kW et t en h ⇒ E en kWh (1 kWh = 3,6 MJ).' },
    { cat: 'elec', title: 'Courant Alternatif Sinusoïdal & Monophasé', level: '1ère • Term', formula: 'f = 1/T  •  U<sub>eff</sub> = U<sub>max</sub> / √2  •  P = U·I·cos(φ)  •  S = U·I  •  Q = U·I·sin(φ)', note: 'Réseau France : 230 V eff, f = 50 Hz (T = 20 ms). Puissance apparente S en VA, réactive Q en var.' },
    { cat: 'elec', title: 'Systèmes Triphasés Équilibrés (400 V)', level: 'Term MELEC • BTS ELT', formula: 'U = √3 · V  (400 V = √3 × 230 V)   •   P = √3 · U · I · cos(φ)', note: 'Couplage Étoile (Y) : tension simple V aux bornes d’un enroulement. Triangle (Δ) : tension composée U.' },

    // Mécanique & Fluides
    { cat: 'meca', title: 'Cinématique, Poids, Forces & Moment', level: 'CAP • 2nde • Term', formula: 'v = d / t  •  P = m · g (g ≈ 9,81 N/kg)  •  M<sub>/O</sub>(F⃗) = F × d  •  v = ω · R  (ω = 2πN/60)', note: 'Équilibre en translation : ΣF⃗ = 0⃗. Équilibre en rotation : ΣM<sub>/O</sub> = 0.' },
    { cat: 'meca', title: 'Énergies Mécaniques & Travail', level: '1ère • Term', formula: 'E<sub>c</sub> = ½ · m · v²   •   E<sub>p</sub> = m · g · h   •   E<sub>m</sub> = E<sub>c</sub> + E<sub>p</sub>   •   W = F · d · cos(α)', note: 'm en kg, v en m/s, h en m ⇒ énergies en Joules (J). Puissance mécanique : P = F·v = C·ω.' },
    { cat: 'meca', title: 'Pression, Pascal & Hydraulique', level: '1ère • Term • BTS', formula: 'p = F / S  •  Loi de Pascal : Δp = ρ · g · h  •  Débit : Q = S · v = V / t', note: '1 bar = 10⁵ Pa. Équation de continuité : S₁·v₁ = S₂·v₂.' },

    // Thermique, Optique & Acoustique
    { cat: 'physique', title: 'Thermique & Isolation des Bâtiments', level: '2nde • 1ère • Term', formula: 'Q = m · c · ΔT   •   R<sub>th</sub> = e / λ   •   Φ = S · ΔT / R<sub>th</sub> = U · S · ΔT', note: 'e en m, λ en W/(m·K), R<sub>th</sub> en m²·K/W. Plus R<sub>th</sub> est élevé, meilleur est l’isolant.' },
    { cat: 'physique', title: 'Acoustique, Décibels & Protection SST', level: '2nde • Term', formula: 'L = 10 · log(I / I<sub>0</sub>)  (I<sub>0</sub> = 10⁻¹² W/m²)   •   2 sources identiques : +3 dB   •   Distance ×2 : −6 dB', note: 'Seuils SST : 80 dB(A) mise à disposition d’EPI, 85 dB(A) port obligatoire, 120 dB seuil de douleur.' },
    { cat: 'physique', title: 'Optique Géométrique & Ondes', level: 'CAP • 1ère • Term', formula: 'n₁·sin(i₁) = n₂·sin(i₂)  •  C = 1 / f\' (δ)  •  γ = A\'B\' / AB  •  λ = c / f', note: 'Réflexion totale (fibre optique) si n₁ > n₂ et i₁ > i<sub>lim</sub> = arcsin(n₂/n₁). c ≈ 3×10⁸ m/s.' },

    // Chimie
    { cat: 'chimie', title: 'Quantité de matière, Concentration & Dilution', level: 'CAP • 2nde • 1ère • Term', formula: 'n = m / M   •   C = n / V   •   C<sub>m</sub> = m / V = C · M   •   Dilution : C₁V₁ = C₂V₂', note: 'pH = −log[H₃O⁺]. Acide : pH < 7 • Neutre : pH = 7 • Basique : pH > 7. Dosage : C<sub>A</sub>V<sub>A</sub> = C<sub>B</sub>V<sub>B</sub> (à l’équiv. 1:1).' },

    // Mémo Calculatrices Examen
    { cat: 'calc', title: 'NumWorks — Raccourcis Essentiels Bac Pro', level: 'Examen / CCF', formula: 'Stats 2 var : Régression → Tableau → Graphique  •  Suites : App Suites  •  Équations : App Équations → Résoudre', note: 'Dérivée en un point : Fonctions → Tracer → OK → Calculer → Nombre dérivé. Mode Examen : Paramètres → Mode examen (LED clignote).' },
    { cat: 'calc', title: 'Casio Graph 35+E / TI-83 — Pièges à éviter le jour J', level: 'Examen / CCF', formula: 'Vérifier le mode Degré (DEG) pour la trigo  •  Parenthèses au dénominateur : (a+b)/(c+d)  •  Touche (−) pour nombre négatif', note: 'Mode Examen obligatoire à l’épreuve ponctuelle : LED clignotante verte (Casio : éteinte puis COS + 7 + AC/ON).' }
  ];

  let activeFormulaCat = 'all';
  let formulaQuery = '';

  const Formulaire = {
    FORMULAS,
    init() {
      this.render();
    },
    setCat(cat) {
      activeFormulaCat = cat;
      document.querySelectorAll('#formulaire-cats button').forEach(b => {
        const on = b.dataset.cat === cat;
        b.className = on
          ? 'px-3 py-1.5 rounded-lg text-xs font-bold bg-indigo-600 text-white shadow-sm transition-all'
          : 'px-3 py-1.5 rounded-lg text-xs font-bold bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-indigo-400 transition-all';
      });
      this.render();
    },
    search(q) {
      formulaQuery = q || '';
      this.render();
    },
    render() {
      const grid = document.getElementById('formulaire-grid');
      if (!grid) return;
      const q = norm(formulaQuery.trim());
      const items = FORMULAS.filter(f => {
        const matchCat = activeFormulaCat === 'all' || f.cat === activeFormulaCat;
        const matchQ = !q || norm(`${f.title} ${f.formula} ${f.note} ${f.level}`).includes(q);
        return matchCat && matchQ;
      });
      if (!items.length) {
        grid.innerHTML = '<div class="col-span-full text-center py-10 text-xs text-slate-400">Aucune formule trouvée pour cette recherche.</div>';
        return;
      }
      grid.innerHTML = items.map(f => `
        <div class="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2 shadow-sm">
          <div class="flex items-center justify-between gap-2">
            <h4 class="font-bold text-sm text-slate-900 dark:text-white">${f.title}</h4>
            <span class="px-2 py-0.5 rounded-md text-[10px] font-extrabold bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 shrink-0">${f.level}</span>
          </div>
          <div class="p-2.5 rounded-xl bg-slate-900 text-emerald-300 font-mono text-xs font-bold overflow-x-auto">${f.formula}</div>
          <p class="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">${f.note}</p>
        </div>
      `).join('');
    },
    print() {
      const w = window.open('', '_blank', 'width=900,height=700');
      if (!w) return;
      const rows = FORMULAS.map(f => `
        <div style="border:1px solid #cbd5e1;border-radius:10px;padding:10px 14px;margin-bottom:10px;break-inside:avoid;">
          <div style="display:flex;justify-content:space-between;font-weight:700;font-size:13px;margin-bottom:4px;">
            <span>${f.title}</span><span style="color:#4f46e5;font-size:11px;">${f.level}</span>
          </div>
          <div style="font-family:monospace;font-size:12px;background:#f1f5f9;padding:6px 10px;border-radius:6px;margin-bottom:4px;">${f.formula}</div>
          <div style="font-size:11px;color:#475569;">${f.note}</div>
        </div>
      `).join('');
      w.document.write(`<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><title>Formulaire Officiel Maths-Sciences — ProfPro</title><style>body{font-family:Inter,Arial,sans-serif;padding:24px;color:#0f172a;}h1{font-size:20px;margin:0 0 4px;}p.sub{font-size:12px;color:#64748b;margin:0 0 18px;}@media print{body{padding:0;}}</style></head><body><h1>Formulaire Officiel Maths &amp; Physique-Chimie (CAP • Bac Pro • BTS)</h1><p class="sub">profpro-mathsciences.fr — Fiche mémo révisions &amp; CCF</p>${rows}<script>window.onload=()=>window.print();</script></body></html>`);
      w.document.close();
    }
  };

  // =========================================================================
  // P06 — SIMULATEUR CCF / EXAMENS (CAP • BAC PRO • BTS) + GRILLE C1–C5
  // =========================================================================
  const COMP_DEFAULTS = [
    { id: 'c1', code: 'C1', name: 'S’approprier', desc: 'Extraire et organiser l’information', max: 3, level: 3 },
    { id: 'c2', code: 'C2', name: 'Analyser / Raisonner', desc: 'Proposer une méthode ou un protocole', max: 4, level: 3 },
    { id: 'c3', code: 'C3', name: 'Réaliser', desc: 'Exécuter calculs, mesures et TICE', max: 6, level: 3 },
    { id: 'c4', code: 'C4', name: 'Valider', desc: 'Contrôler et critiquer un résultat', max: 4, level: 2 },
    { id: 'c5', code: 'C5', name: 'Communiquer', desc: 'Rédiger et argumenter clairement', max: 3, level: 3 }
  ];
  // Coefficient de maîtrise officiel : TI=0.15, I=0.45, S=0.75, TS=1.00
  const MASTERY = [
    { idx: 0, code: 'TI', label: 'Très insuffisant', ratio: 0.15, cls: 'bg-rose-600 text-white' },
    { idx: 1, code: 'I',  label: 'Insuffisant',      ratio: 0.45, cls: 'bg-amber-500 text-white' },
    { idx: 2, code: 'S',  label: 'Satisfaisant',     ratio: 0.75, cls: 'bg-sky-600 text-white' },
    { idx: 3, code: 'TS', label: 'Très satisfaisant',ratio: 1.00, cls: 'bg-emerald-600 text-white' }
  ];

  let ccfTab = 'notes';
  let ccfDiploma = 'bacpro';
  let compState = COMP_DEFAULTS.map(c => ({ ...c }));

  const CCF = {
    MASTERY,
    init() {
      this.switchTab(ccfTab);
      this.setDiploma(ccfDiploma);
      this.renderCompGrid();
    },
    switchTab(tab) {
      ccfTab = tab;
      document.getElementById('ccf-pane-notes')?.classList.toggle('hidden', tab !== 'notes');
      document.getElementById('ccf-pane-comp')?.classList.toggle('hidden', tab !== 'comp');
      const b1 = document.getElementById('ccf-tab-notes');
      const b2 = document.getElementById('ccf-tab-comp');
      if (b1 && b2) {
        b1.className = tab === 'notes' ? 'px-4 py-2 rounded-xl text-xs font-bold bg-emerald-600 text-white shadow-sm' : 'px-4 py-2 rounded-xl text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300';
        b2.className = tab === 'comp'  ? 'px-4 py-2 rounded-xl text-xs font-bold bg-emerald-600 text-white shadow-sm' : 'px-4 py-2 rounded-xl text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300';
      }
    },
    setDiploma(dip) {
      ccfDiploma = dip;
      const cfg = {
        bacpro: { l1: 'CCF 1 — Mathématiques (/20)', l2: 'CCF 2 — Physique-Chimie (/20)', max1: 20, max2: 20, c1: 1.5, c2: 1.5, info: 'Bac Pro : 2 situations CCF (Maths + Physique-Chimie) notées sur 20. Moyenne ≥ 10/20 validée ; entre 8 et 10 : oral de contrôle.' },
        cap:    { l1: 'Situation 1 — Mathématiques (/10)', l2: 'Situation 2 — Physique-Chimie (/10)', max1: 10, max2: 10, c1: 1, c2: 1, info: 'CAP : Épreuve EG2 composée de deux situations (Maths sur 10 pts + Sciences sur 10 pts), cumulées sur 20 points.' },
        bts:    { l1: 'Mathématiques BTS (/20)', l2: 'Physique Appliquée / STI (/20)', max1: 20, max2: 20, c1: 2, c2: 3, info: 'BTS (ELT / CRI) : pondération personnalisable (ex. Coef. 2 Maths / Coef. 3 Physique Appliquée).' }
      }[dip];

      document.querySelectorAll('#ccf-diploma-btns button').forEach(b => {
        const on = b.dataset.dip === dip;
        b.className = on
          ? 'px-3 py-1.5 rounded-lg text-xs font-bold bg-emerald-600 text-white shadow-sm'
          : 'px-3 py-1.5 rounded-lg text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300';
      });

      const n1El = document.getElementById('sim-ccf1');
      const n2El = document.getElementById('sim-ccf2');
      const c1El = document.getElementById('sim-coef1');
      const c2El = document.getElementById('sim-coef2');
      document.getElementById('sim-lbl1').textContent = cfg.l1;
      document.getElementById('sim-lbl2').textContent = cfg.l2;
      document.getElementById('sim-dip-info').textContent = cfg.info;
      n1El.max = cfg.max1;
      n2El.max = cfg.max2;
      if (parseFloat(n1El.value) > cfg.max1) n1El.value = (cfg.max1 * 0.7).toFixed(1);
      if (parseFloat(n2El.value) > cfg.max2) n2El.value = (cfg.max2 * 0.75).toFixed(1);
      c1El.value = cfg.c1;
      c2El.value = cfg.c2;
      document.getElementById('sim-coefs-row').classList.toggle('hidden', dip === 'cap');
      this.calcNotes();
    },
    calcNotes() {
      const max1 = parseFloat(document.getElementById('sim-ccf1').max) || 20;
      const max2 = parseFloat(document.getElementById('sim-ccf2').max) || 20;
      const n1 = Math.min(max1, Math.max(0, parseFloat(document.getElementById('sim-ccf1').value) || 0));
      const n2 = Math.min(max2, Math.max(0, parseFloat(document.getElementById('sim-ccf2').value) || 0));
      const c1 = Math.max(0.5, parseFloat(document.getElementById('sim-coef1').value) || 1);
      const c2 = Math.max(0.5, parseFloat(document.getElementById('sim-coef2').value) || 1);

      let avg = 0;
      if (ccfDiploma === 'cap') {
        avg = n1 + n2; // /10 + /10 = /20
      } else {
        avg = (n1 * c1 + n2 * c2) / (c1 + c2);
      }

      document.getElementById('sim-final-grade').innerText = avg.toFixed(2).replace('.', ',') + ' / 20';
      const bar = document.getElementById('sim-grade-bar');
      if (bar) {
        bar.style.width = Math.min(100, (avg / 20) * 100) + '%';
        bar.className = 'h-full rounded-full transition-all duration-300 ' + (avg >= 14 ? 'bg-emerald-500' : avg >= 10 ? 'bg-indigo-500' : avg >= 8 ? 'bg-amber-500' : 'bg-rose-500');
      }

      const mEl = document.getElementById('sim-mention');
      if (avg >= 16) { mEl.innerText = 'Mention Très Bien'; mEl.className = 'px-3 py-1 rounded-full text-xs font-extrabold bg-purple-100 text-purple-800 inline-block'; }
      else if (avg >= 14) { mEl.innerText = 'Mention Bien'; mEl.className = 'px-3 py-1 rounded-full text-xs font-extrabold bg-indigo-100 text-indigo-800 inline-block'; }
      else if (avg >= 12) { mEl.innerText = 'Mention Assez Bien'; mEl.className = 'px-3 py-1 rounded-full text-xs font-extrabold bg-blue-100 text-blue-800 inline-block'; }
      else if (avg >= 10) { mEl.innerText = 'Admis — Objectif atteint'; mEl.className = 'px-3 py-1 rounded-full text-xs font-extrabold bg-emerald-100 text-emerald-800 inline-block'; }
      else if (avg >= 8 && ccfDiploma === 'bacpro') { mEl.innerText = 'Oral de contrôle (rattrapage)'; mEl.className = 'px-3 py-1 rounded-full text-xs font-extrabold bg-amber-100 text-amber-800 inline-block'; }
      else { mEl.innerText = 'Insuffisant — À consolider'; mEl.className = 'px-3 py-1 rounded-full text-xs font-extrabold bg-rose-100 text-rose-800 inline-block'; }
    },
    setCompLevel(id, lvlIdx) {
      const c = compState.find(x => x.id === id);
      if (c) c.level = lvlIdx;
      this.renderCompGrid();
    },
    setCompMax(id, val) {
      const c = compState.find(x => x.id === id);
      if (c) c.max = Math.max(1, Math.min(10, parseFloat(val) || 1));
      this.renderCompGrid();
    },
    computeCompScore() {
      const totalMax = compState.reduce((s, c) => s + c.max, 0);
      const earned = compState.reduce((s, c) => s + c.max * MASTERY[c.level].ratio, 0);
      const on20 = totalMax > 0 ? (earned / totalMax) * 20 : 0;
      return { earned, totalMax, on20: Math.round(on20 * 2) / 2 }; // arrondi au demi-point CCF
    },
    renderCompGrid() {
      const box = document.getElementById('ccf-comp-rows');
      if (!box) return;
      box.innerHTML = compState.map(c => {
        const pts = (c.max * MASTERY[c.level].ratio).toFixed(2).replace('.', ',');
        return `
          <div class="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div class="min-w-0">
              <div class="flex items-center gap-2">
                <span class="px-2 py-0.5 rounded-md bg-indigo-100 dark:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300 text-[10px] font-black">${c.code}</span>
                <span class="font-bold text-xs text-slate-900 dark:text-white">${c.name}</span>
                <span class="text-[10px] font-mono text-slate-400">(${pts} / ${c.max} pts)</span>
              </div>
              <p class="text-[11px] text-slate-500 dark:text-slate-400 truncate">${c.desc}</p>
            </div>
            <div class="flex items-center gap-1.5 shrink-0">
              ${MASTERY.map(m => `<button type="button" onclick="HomeTools.CCF.setCompLevel('${c.id}', ${m.idx})" title="${m.label}" class="px-2.5 py-1 rounded-lg text-[11px] font-extrabold border transition-all ${c.level === m.idx ? m.cls + ' border-transparent shadow-sm' : 'bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-700 hover:border-slate-400'}">${m.code}</button>`).join('')}
              <input type="number" min="1" max="10" step="0.5" value="${c.max}" onchange="HomeTools.CCF.setCompMax('${c.id}', this.value)" title="Barème max" class="w-12 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg px-1.5 py-1 text-[11px] font-bold text-center text-slate-800 dark:text-white">
            </div>
          </div>`;
      }).join('');

      const { earned, totalMax, on20 } = this.computeCompScore();
      const scoreEl = document.getElementById('ccf-comp-score');
      const apprEl = document.getElementById('ccf-comp-appr');
      if (scoreEl) scoreEl.textContent = `${on20.toFixed(1).replace('.', ',')} / 20`;
      if (apprEl) {
        const text = on20 >= 16
          ? `Très solide maîtrise des 5 compétences (${earned.toFixed(1).replace('.', ',')} / ${totalMax} pts bruts). Démarche autonome et rigoureuse.`
          : on20 >= 12
          ? `Bonne maîtrise globale (${earned.toFixed(1).replace('.', ',')} / ${totalMax} pts bruts). Quelques justifications à consolider.`
          : on20 >= 10
          ? `Compétences essentielles acquises (${earned.toFixed(1).replace('.', ',')} / ${totalMax} pts bruts). Poursuivre l’entraînement méthodologique.`
          : `Maîtrise fragile (${earned.toFixed(1).replace('.', ',')} / ${totalMax} pts bruts). Reprendre les automatismes et méthodes guidées.`;
        apprEl.textContent = text;
      }
    },
    printGrid() {
      const { earned, totalMax, on20 } = this.computeCompScore();
      const w = window.open('', '_blank', 'width=850,height=650');
      if (!w) return;
      const rows = compState.map(c => `<tr><td style="padding:8px;border:1px solid #cbd5e1;font-weight:700;">${c.code} — ${c.name}</td><td style="padding:8px;border:1px solid #cbd5e1;font-size:12px;">${c.desc}</td><td style="padding:8px;border:1px solid #cbd5e1;text-align:center;font-weight:700;">${MASTERY[c.level].code} (${MASTERY[c.level].label})</td><td style="padding:8px;border:1px solid #cbd5e1;text-align:center;">${(c.max * MASTERY[c.level].ratio).toFixed(2).replace('.', ',')} / ${c.max}</td></tr>`).join('');
      w.document.write(`<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><title>Grille Évaluation CCF C1-C5 — ProfPro</title><style>body{font-family:Inter,Arial,sans-serif;padding:24px;color:#0f172a;}table{width:100%;border-collapse:collapse;margin-top:16px;}th{background:#f1f5f9;padding:8px;border:1px solid #cbd5e1;font-size:12px;text-align:left;}</style></head><body><h2>Grille Nationale d’Évaluation par Compétences (CCF Voie Pro)</h2><p>Élève : ___________________________ &nbsp;&nbsp; Classe : ____________ &nbsp;&nbsp; Date : ____/____/20__</p><table><thead><tr><th>Compétence</th><th>Descriptif</th><th style="text-align:center;">Niveau</th><th style="text-align:center;">Points</th></tr></thead><tbody>${rows}</tbody></table><p style="margin-top:18px;font-size:16px;"><strong>Note proposée (arrondie au 0,5 pt) : ${on20.toFixed(1).replace('.', ',')} / 20</strong> <span style="font-size:12px;color:#64748b;">(${earned.toFixed(2).replace('.', ',')} / ${totalMax} pts bruts)</span></p><p style="font-size:11px;color:#64748b;">Généré avec profpro-mathsciences.fr</p><script>window.onload=()=>window.print();</script></body></html>`);
      w.document.close();
    }
  };

  window.HomeTools = { Converter, Formulaire, CCF };
})();
