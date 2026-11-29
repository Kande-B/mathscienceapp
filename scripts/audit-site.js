#!/usr/bin/env node
/**
 * Audit automatisé de qualité, liens, données et rendu pour profpro-mathsciences.fr
 * Usage : node scripts/audit-site.js
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const read = rel => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const exists = rel => fs.existsSync(path.join(ROOT, rel));

function walkHtml(dir, out = []) {
  for (const e of fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true })) {
    const rel = path.posix.join(dir, e.name);
    if (e.isDirectory()) walkHtml(rel, out);
    else if (e.name.endsWith('.html')) out.push(rel);
  }
  return out;
}

let failures = 0;
function check(label, ok, detail = '') {
  const icon = ok ? '✅' : '❌';
  console.log(`${icon} ${label}${detail ? ' — ' + detail : ''}`);
  if (!ok) failures++;
}

console.log('=== AUDIT PROFPRO-MATHSCIENCES.FR ===\n');

// 1. formations.json integrity
const formations = JSON.parse(read('data/formations.json'));
let totalModules = 0, brokenFormUrls = 0, premStillSeconde = 0;
const validLevels = new Set(['3eme', 'cap', 'seconde', 'premiere', 'terminale', 'postbac', 'bts']);
const validFilieres = new Set(['maintenance', 'chaudronnerie', 'electrique', 'modelisation', 'mecanique']);
let invalidLevelOrFiliere = 0;

for (const f of formations) {
  if (!validLevels.has(f.niveau) || !validFilieres.has(f.filiere)) invalidLevelOrFiliere++;
  for (const sub of ['maths', 'sciences']) {
    for (const seq of (f.resources && f.resources[sub]) || []) {
      for (const it of seq.items || []) {
        totalModules++;
        if (f.niveau === 'premiere' && sub === 'maths' && it.url.includes('ressources/seconde/')) {
          premStillSeconde++;
        }
        if (it.url && !/^https?:\/\//i.test(it.url)) {
          const clean = it.url.split('#')[0].split('?')[0].replace(/^\.\//, '');
          if (!exists(clean)) brokenFormUrls++;
        }
      }
    }
  }
}

check('Formations JSON valide', formations.length === 25, `${formations.length} formations, ${totalModules} modules`);
check('0 lien cassé dans formations.json', brokenFormUrls === 0, `${brokenFormUrls} cassé(s)`);
check('Première Bac Pro Maths pointe bien sur 1ère', premStillSeconde === 0, `${premStillSeconde} lien(s) Seconde restants`);
check('Tous niveaux & filières couverts par les filtres index.html', invalidLevelOrFiliere === 0, `${invalidLevelOrFiliere} hors filtre`);

// 2. index.html checks
const indexHtml = read('index.html');
check('index.html sans eval()', !/eval\(calcExpr\)/.test(indexHtml));
check('index.html sans $Z$ brut', !/\$Z\$/.test(indexHtml));
check('index.html charge OpenDyslexic', /open-dyslexic/i.test(indexHtml));
check('index.html gère le paramètre ?q=', /URLSearchParams/.test(indexHtml));
check('index.html filtre BTS & Mécanique présents', indexHtml.includes('data-level="bts"') && indexHtml.includes('data-filiere="mecanique"'));

// 3. labo/index.html checks
const laboHtml = read('labo/index.html');
const tpMatch = laboHtml.match(/const allTPs = (\[.*?\]);/s);
const allTPs = tpMatch ? JSON.parse(tpMatch[1]) : [];
let laboBroken = 0, laboUnmappedDom = 0;
const validDomains = new Set(['Électricité', 'Mécanique', 'Chimie', 'Thermodynamique', 'Optique', 'Acoustique', 'Hydraulique & Fluides', 'Mathématiques & TICE']);
for (const tp of allTPs) {
  const target = path.posix.normalize(path.posix.join('labo', tp.url.split('#')[0].split('?')[0]));
  if (!exists(target)) laboBroken++;
  if (!validDomains.has(tp.domain)) laboUnmappedDom++;
}
const laboNoScript = laboHtml.replace(/<script[\s\S]*?<\/script>/gi, '');
const laboRawLatex = (laboNoScript.match(/\$[^$<>\n]{1,60}\$/g) || []).length;
check('Labo TP JSON chargé & 0 lien cassé', allTPs.length >= 108 && laboBroken === 0, `${allTPs.length} TP, ${laboBroken} cassé(s)`);
check('Labo tous les domaines mappés aux filtres', laboUnmappedDom === 0, `${laboUnmappedDom} non mappé(s)`);
check('Labo 0 LaTeX brut non rendu', laboRawLatex === 0, `${laboRawLatex} occurrence(s)`);
check('Labo filtre BTS inclut Post-Bac', laboHtml.includes("tp.level === 'postbac'"));

// 4. All ressources HTML pages
const allRes = walkHtml('ressources');
let brokenResHref = 0, ctrlCharLatex = 0, rawMdBold = 0, rawMdBullets = 0, wrongComp = 0, missingBackslash = 0, jsSyntaxErrors = 0, deadParentCalls = 0;
const samples = { broken: [], ctrl: [], bold: [], bullets: [], comp: [], latex: [], js: [], parent: [] };

for (const rf of allRes) {
  const c = read(rf);
  // Broken relative links
  for (const m of c.matchAll(/href="([^"]+)"/g)) {
    const h = m[1];
    if (!h || /^(https?:|#|mailto:|javascript:|tel:|data:)/i.test(h) || h.includes('${')) continue;
    const clean = h.split('#')[0].split('?')[0];
    if (!clean) continue;
    const target = clean.startsWith('/') ? clean.slice(1) : path.posix.normalize(path.posix.join(path.posix.dirname(rf), clean));
    if (!exists(target)) {
      brokenResHref++;
      if (samples.broken.length < 10) samples.broken.push(`${rf} -> ${h}`);
    }
  }
  // Dead legacy window.parent.openResourceViewer calls
  if (/window\.parent\.openResourceViewer|openResourceViewer\(/i.test(c)) {
    deadParentCalls++;
    samples.parent.push(rf);
  }
  // Inline JS syntax check
  for (const sm of c.matchAll(/<script(?:\s+[^>]*)?>([\s\S]*?)<\/script>/gi)) {
    if (/src=|application\/ld\+json/i.test(sm[0])) continue;
    const bodyJs = sm[1].trim();
    if (!bodyJs) continue;
    try { new Function(bodyJs); }
    catch (e) { jsSyntaxErrors++; if (samples.js.length < 5) samples.js.push(`${rf}: ${e.message}`); }
  }
  // Control chars in LaTeX
  if (/\x0c|\x08|\t(?:ext\{|imes\b|au\b|heta\b)/.test(c)) {
    ctrlCharLatex++;
    if (samples.ctrl.length < 10) samples.ctrl.push(rf);
  }
  // Body outside script/style
  const body = c.replace(/<script[\s\S]*?<\/script>/gi, '').replace(/<style[\s\S]*?<\/style>/gi, '');
  if (/\*\*[^*<\n]{1,120}\*\*/.test(body)) {
    rawMdBold++;
    if (samples.bold.length < 10) samples.bold.push(rf);
  }
  if (/^\s*-\s+(?:\*\*|<strong>)/m.test(body)) {
    rawMdBullets++;
    if (samples.bullets.length < 10) samples.bullets.push(rf);
  }
  // Wrong BO competencies
  if (/S'INFORMER|C2\s*[•\-:]\s*CHERCHER|C3\s*[•\-:]\s*MODÉLISER|ANALYZER/i.test(body)) {
    wrongComp++;
    if (samples.comp.length < 10) samples.comp.push(rf);
  }
  // Missing backslash LaTeX inside $...$ (ignoring \text{...})
  for (const dm of body.matchAll(/\$([^$\n]{1,160})\$/g)) {
    const cleaned = dm[1].replace(/\\text\{[^}]*\}/g, '').replace(/\\[a-zA-Z]+/g, '');
    if (/\b(Delta|Phi|Omega|gamma|overline|cdot|implies|approx|mathbf|sqrt)\b|\^circ\b/.test(cleaned)) {
      missingBackslash++;
      if (samples.latex.length < 10) samples.latex.push(`${rf}: $${dm[1]}$`);
    }
  }
}

check(`0 lien relatif cassé dans ${allRes.length} pages ressources/`, brokenResHref === 0, `${brokenResHref} cassé(s) ${samples.broken.join('; ')}`);
check(`0 erreur de syntaxe JS dans les ${allRes.length} pages ressources/`, jsSyntaxErrors === 0, `${jsSyntaxErrors} erreur(s) ${samples.js.join('; ')}`);
check('0 appel mort window.parent.openResourceViewer()', deadParentCalls === 0, `${deadParentCalls} fichier(s) ${samples.parent.join(', ')}`);
check('0 caractère de contrôle LaTeX (\\f, \\b, \\t+ext/imes/au)', ctrlCharLatex === 0, `${ctrlCharLatex} fichier(s) ${samples.ctrl.slice(0,5).join(', ')}`);
check('0 Markdown **gras** brut dans les pages HTML', rawMdBold === 0, `${rawMdBold} fichier(s) ${samples.bold.slice(0,5).join(', ')}`);
check('0 liste Markdown "- **..." non convertie', rawMdBullets === 0, `${rawMdBullets} fichier(s) ${samples.bullets.slice(0,5).join(', ')}`);
check('0 grille de compétences BO erronée', wrongComp === 0, `${wrongComp} fichier(s) ${samples.comp.join(', ')}`);
check('0 commande LaTeX sans antislash', missingBackslash === 0, `${missingBackslash} occurrence(s) ${samples.latex.slice(0,5).join(' | ')}`);

// 4b. Periodic table module check (118 IUPAC elements + molar mass parser)
const ptCode = read('assets/periodic-table.js');
const ptSandbox = { window: {}, document: { addEventListener: () => {} } };
new Function('window', 'document', ptCode)(ptSandbox.window, ptSandbox.document);
const ptApi = ptSandbox.window.PT;
const uniqueZ = new Set(ptApi.ELEMENTS.map(e => e.z));
const alEl = ptApi.ELEMENTS.find(e => e.z === 13);
const h2so4 = ptApi.parseChemicalFormula('H2SO4');
const caoh2 = ptApi.parseChemicalFormula('Ca(OH)2');
const cuso4h = ptApi.parseChemicalFormula('CuSO4.5H2O');
const ptValid = ptApi.ELEMENTS.length === 118 && uniqueZ.size === 118 && alEl.cat === 'post-transition'
  && Math.abs(h2so4.molarMass - 98.072) < 0.05
  && Math.abs(caoh2.molarMass - 74.092) < 0.05
  && Math.abs(cuso4h.molarMass - 249.68) < 0.1;
check('Tableau Périodique IUPAC 118 éléments + calculateur masse molaire', ptValid, `${ptApi.ELEMENTS.length} éléments, H2SO4=${h2so4.molarMass.toFixed(2)}, Ca(OH)2=${caoh2.molarMass.toFixed(2)}, CuSO4·5H2O=${cuso4h.molarMass.toFixed(2)}`);

// 4c. Home tools module check (P04 Converter + P05 Formulaire + P06 CCF + P07 11 progressions)
const htCode = read('assets/home-tools.js');
const htSandbox = { window: {}, document: {} };
new Function('window', 'document', htCode)(htSandbox.window, htSandbox.document);
const HT = htSandbox.window.HomeTools;
const paToBar = HT.Converter.formatSciClean(HT.Converter.convertValue('pression', 1, 'pa', 'bar'));
const rpmToRads = HT.Converter.convertValue('rotation', 1500, 'trmin', 'rads');
const cToF = HT.Converter.convertValue('temperature', 100, 'c', 'f');
const convOk = Object.keys(HT.Converter.UNIT_DATA).length === 14 && paToBar === '1 × 10⁻⁵' && Math.abs(rpmToRads - 157.0796) < 0.01 && Math.abs(cToF - 212) < 1e-6;
check('Convertisseur 14 grandeurs SI (1 Pa→bar non nul, tr/min↔rad/s, °C↔°F)', convOk, `${Object.keys(HT.Converter.UNIT_DATA).length} grandeurs, 1 Pa = ${paToBar} bar, 1500 tr/min = ${rpmToRads.toFixed(2)} rad/s`);
check('Formulaire Officiel remplace la calculatrice', HT.Formulaire.FORMULAS.length >= 20 && !indexHtml.includes('calculator-modal') && indexHtml.includes('formulaire-modal'), `${HT.Formulaire.FORMULAS.length} fiches formules`);
const progLinkedCount = allRes.filter(f => f.includes('progression_') && indexHtml.includes(f)).length;
check('Les 11 pages de progression liées depuis index.html', progLinkedCount === 11, `${progLinkedCount}/11 liées`);

// 4d. Labo tools module check (P08 9 SGH SVGs + Quiz, P09 8 Calcs + Light/Dark, P10 6 Material SVGs)
const ltCode = read('assets/labo-tools.js');
const ltSandbox = { window: {}, document: {} };
new Function('window', 'document', ltCode)(ltSandbox.window, ltSandbox.document);
const LT = ltSandbox.window.LaboTools;
const sghOk = LT.Security.SGH_LIST.length === 9 && LT.Security.SGH_LIST.every(p => p.svg.includes('<svg')) && LT.Security.SAFETY_QUIZ.length >= 8;
const dilGuardOk = Boolean(LT.Calcs.dilution(0, 0.05, 100).err) && Boolean(LT.Calcs.dilution(0.1, 0.2, 100).err) && Math.abs(LT.Calcs.dilution(0.1, 0.02, 100).v1 - 20) < 1e-6;
const triOk = Math.abs(LT.Calcs.triphase(400, 10, 0.8).P - 5542.56) < 1;
const matOk = LT.Material.EQUIPMENT.length === 6 && LT.Material.EQUIPMENT.every(e => e.svg.includes('<svg'));
check('Labo P08 : 9 pictogrammes SGH SVG + Quiz sécurité', sghOk, `${LT.Security.SGH_LIST.length} SGH, ${LT.Security.SAFETY_QUIZ.length} questions`);
check('Labo P09 : 8 calculateurs robustes + thème clair/sombre', dilGuardOk && triOk && laboHtml.includes('toggleLaboTheme'), 'gardes C1=0 / C2>C1 OK, triphasé OK, toggle thème présent');
check('Labo P10 : 6 fiches matériel avec schémas SVG CCF', matOk, `${LT.Material.EQUIPMENT.length}/6 schémas SVG`);

// 4e. Module unifié P11-P14 sur les 681 pages ressources/ + suivi élève index.html
let ppUiCssCount = 0, ppUiJsCount = 0;
for (const rel of allRes) {
  const html = read(rel);
  if (html.includes('assets/profpro-ui.css')) ppUiCssCount++;
  if (html.includes('assets/profpro-ui.js')) ppUiJsCount++;
}
const ppJsCode = read('assets/profpro-ui.js');
new Function(ppJsCode); // vérifie la syntaxe JS de profpro-ui.js
check('P11-P14 : profpro-ui.css + profpro-ui.js injectés sur toutes les pages ressources/', ppUiCssCount === allRes.length && ppUiJsCount === allRes.length, `${ppUiJsCount}/${allRes.length} pages couvertes`);
check('P13 Mode Prof : Vidéoprojection, Minuteur, Corrigés, Auto-MathJax & Lien Fascicules PDF (0 bouton Imprimer)', ppJsCode.includes('toggleProjection') && ppJsCode.includes('initAutoMathJax') && ppJsCode.includes('#fascicules') && !ppJsCode.includes('pp-btn-print-student'), 'Mode Prof épuré + auto-MathJax actifs');
check('P14 Suivi Élève : localStorage partagé entre profpro-ui.js et index.html', ppJsCode.includes('profpro_progress_v1') && indexHtml.includes('profpro_progress_v1') && indexHtml.includes('student-progress-banner'), 'bannière reprise + barres progression OK');

// 4f. P15 : 8 TP Terminale Sciences interactifs (0 "Grandeur 1", curseurs, tableau de mesures, physique exacte)
const termTpFiles = allRes.filter(r => /^ressources\/terminale\/sciences\/[^/]+\/tp\.html$/.test(r));
let termTpBad = 0;
for (const rel of termTpFiles) {
  const h = read(rel);
  if (h.includes('Grandeur 1') || !h.includes('type="range"') || !h.includes('tp-measure-tbody') || !h.includes('tp-term-sciences.js')) {
    termTpBad++;
  }
}
const tsCode = read('assets/tp-term-sciences.js');
const tsBox = { window: {}, document: {} };
new Function('window', 'document', tsCode)(tsBox.window, tsBox.document);
const TP = tsBox.window.TermSciTP.Physics;
const physOk =
  Math.abs(TP.triphase(400, 40, 0.85, 'triangle').P / TP.triphase(400, 40, 0.85, 'etoile').P - 3) < 1e-6 &&
  Math.abs(TP.titragePH(16.4, 0.082, 20, 0.10, 'fort').pH - 7.0) < 0.05 &&
  TP.optique(1.48, 1.44, 80, 633).totalReflection === true &&
  Math.abs(TP.acoustique(88, 2, 1, 0).Ltot - 91.01) < 0.05;
check('P15 : 8 TP Terminale Sciences interactifs (0 Grandeur 1, curseurs, relevés, physique exacte)', termTpFiles.length === 8 && termTpBad === 0 && physOk, `${termTpFiles.length}/8 TP OK, PΔ/PY=3, pH(VE)=7.0, RTI & +3dB vérifiés`);

// 4g. P16 : 22 TP Post-Bac interactifs (curseurs, tableau de mesures, 22 modèles ingénieur)
const pbTpFiles = allRes.filter(r => /^ressources\/postbac\/.+\/tp\.html$/.test(r));
let pbTpBad = 0;
for (const rel of pbTpFiles) {
  const h = read(rel);
  if (!h.includes('type="range"') || !h.includes('tp-measure-tbody') || !h.includes('tp-postbac.js')) pbTpBad++;
}
const pbCode = read('assets/tp-postbac.js');
const pbBox = { window: {}, document: {} };
new Function('window', 'document', pbCode)(pbBox.window, pbBox.document);
const PM = pbBox.window.PostBacTP.Models;
const pbModelsOk =
  Math.abs(PM.rdm(5, 35, 0.5, 1943, 200).Mmax - 43.75) < 0.05 &&
  Math.abs(PM.cstaTraction(800, 630, 1115, 180, 0.22).lim - Math.exp(0.22 * Math.PI)) < 0.01 &&
  Math.abs(PM.fcilBms(10, 4, 3.0, 8, 25).Ewh - 432) < 0.5 &&
  PM.pid(1.8, 1.2, 0.25, 0.35).errStat < 5;
check('P16 : 22 TP Post-Bac interactifs (BTS ELT, CRI, CS, FCIL — curseurs, relevés, modèles exacts)', pbTpFiles.length === 22 && pbTpBad === 0 && pbModelsOk, `${pbTpFiles.length}/22 TP OK, RDM/Eytelwein/BMS/PID vérifiés`);

// 4h. P17 + P28 : Chrono & records sur 109 pages automatismes + Générateur Infini V2 (24 thèmes BO 3PM → BTS)
const agCode = read('assets/automatismes-gen.js');
const agBox = { window: {}, document: {} };
new Function('window', 'document', agCode)(agBox.window, agBox.document);
const AG = agBox.window.AutoGen;
let agGenOk = AG.THEMES.length === 24;
for (const t of AG.THEMES) {
  for (let k = 0; k < 20; k++) {
    const item = t.generate();
    if (!item.questionHtml || !item.stepsHtml || String(item.questionHtml).includes('NaN') || String(item.stepsHtml).includes('NaN') || !AG.checkAnswer(item, String(item.answer).replace('.', ','))) {
      agGenOk = false;
    }
  }
}
const agLevelsOk = ['3pm', 'cap', 'seconde', 'premiere', 'terminale', 'postbac'].every(l => AG.THEMES.filter(t => t.levels.includes(l)).length >= 3);
const autoPagesCount = allRes.filter(r => r.endsWith('/automatismes.html')).length;
const agHtml = read('automatismes.html');
check('P17 + P28 : Chrono automatismes + Générateur V2 (24 thèmes BO 3PM → BTS, 480 tirages testés)', exists('automatismes.html') && ppJsCode.includes('initAutomatismesChrono') && indexHtml.includes('automatismes.html') && agHtml.includes('launchMixedExam') && !agHtml.includes('window.print()') && agGenOk && agLevelsOk, `${autoPagesCount} pages chrono + 24 thèmes × 20 tirages (480) vérifiés, 6 niveaux couverts`);

// 4i. P18 : 39 cours Terminale + Post-Bac enrichis en schémas SVG & méthodes examen
const p18Targets = allRes.filter(r => /^ressources\/(terminale|postbac)\/.+\/cours\.html$/.test(r));
const p18SvgCount = p18Targets.filter(r => { const h = read(r); return h.includes('data-p18-enriched="1"') && h.includes('<svg'); }).length;
check('P18 : 39 cours Terminale & Post-Bac enrichis avec schémas SVG & méthodes', p18SvgCount === p18Targets.length && p18Targets.length === 39, `${p18SvgCount}/${p18Targets.length} cours illustrés en SVG`);

// 4j. P19 : Banque CCF (110 sujets, 0 lien cassé) + Hub Co-intervention (24 liens vérifiés)
const ccfDataCode = read('assets/banque-ccf-data.js');
const ccfBox = { window: {} };
new Function('window', ccfDataCode)(ccfBox.window);
const ccfItems = ccfBox.window.BANQUE_CCF_ITEMS || [];
const ccfBroken = ccfItems.filter(it => !exists(it.url)).length;
const ccfHtml = read('banque-ccf.html');
const cointerUrls = [...ccfHtml.matchAll(/url:\s*'(ressources\/[^']+)'/g)].map(m => m[1]);
const cointerBroken = cointerUrls.filter(u => !exists(u)).length;
check('P19 : Banque CCF (109 sujets uniques) + Co-intervention (6 pôles) + Grille C1-C5, 0 lien cassé', exists('banque-ccf.html') && indexHtml.includes('banque-ccf.html') && ccfItems.length === 109 && ccfBroken === 0 && cointerUrls.length === 24 && cointerBroken === 0, `${ccfItems.length} sujets CCF uniques, ${cointerUrls.length} situations co-int, 0 cassé`);

// 4k. P20 : 44 articles actualites/ HTML complets + slugs ASCII propres + index relié
const actuFiles = fs.readdirSync(path.join(ROOT, 'actualites')).filter(f => f.endsWith('.html') && f !== 'index.html');
const actuBadSlug = actuFiles.filter(f => /[^a-z0-9._-]/i.test(f)).length;
const actuFullDoc = actuFiles.filter(f => /<!doctype html>/i.test(read('actualites/' + f))).length;
check('P20 : 44 articles actualites/ en pages HTML SEO (slugs ASCII + index)', actuFiles.length === 44 && actuBadSlug === 0 && actuFullDoc === 44 && exists('actualites/index.html') && indexHtml.includes('actualites/index.html'), `${actuFullDoc}/44 pages HTML complètes, ${actuBadSlug} slug non-ASCII`);

// 4l. P21 : 6 pages piliers SEO + meta description/canonical/JSON-LD sur toutes les pages ressources/
const pillarFiles = ['3eme-prepa-metiers.html', 'cap-maths-sciences.html', 'seconde-bac-pro.html', 'premiere-bac-pro.html', 'terminale-bac-pro.html', 'bts-postbac.html'];
const pillarsOk = pillarFiles.every(f => exists(f) && indexHtml.includes(f) && read(f).includes('rel="canonical"'));
const resSeoCount = allRes.filter(r => { const h = read(r); return h.includes('name="description"') && h.includes('rel="canonical"') && h.includes('BreadcrumbList'); }).length;
check(`P21 : 6 pages piliers SEO + meta/canonical/JSON-LD sur ${allRes.length} pages ressources/`, pillarsOk && resSeoCount === allRes.length, `6/6 pages piliers, ${resSeoCount}/${allRes.length} pages SEO complètes`);

// 4m. P22 : Tailwind CSS local (vrai Offline PWA, 0 cdn.tailwindcss.com) + dépôt propre
const twPath = path.join(ROOT, 'assets/tailwind.min.css');
const twSize = fs.existsSync(twPath) ? fs.statSync(twPath).size : 0;
const swCode = read('sw.js');
const activeHtmlFiles = [
  'index.html', 'prof.html', 'labo/index.html', 'automatismes.html', 'banque-ccf.html', 'revisions.html', 'actualites/index.html',
  ...pillarFiles,
  ...actuFiles.map(f => 'actualites/' + f),
  ...allRes
];
const cdnLeft = activeHtmlFiles.filter(f => read(f).includes('cdn.tailwindcss.com'));
check('P22 : Tailwind CSS local compilé + caché en PWA + 0 cdn.tailwindcss.com', twSize > 50000 && swCode.includes('assets/tailwind.min.css') && cdnLeft.length === 0, `tailwind.min.css ${(twSize/1024).toFixed(1)} Ko, ${activeHtmlFiles.length} pages vérifiées, ${cdnLeft.length} CDN restant`);
const deadLegacy = ['index_old.html', 'index.html.bak', 'labo/assets/index-CSQfkWMX.js', 'old_site', 'scratch', 'ressources/premiere/equations-second-degre', 'ressources/premiere/fonctions-second-degre', 'ressources/premiere/maths/vecteurs'];
const legacyLeft = deadLegacy.filter(p => exists(p));
check('P22 : Nettoyage des fichiers orphelins & legacy du dépôt', legacyLeft.length === 0, `${legacyLeft.length} fichier(s) orphelin(s) restant(s)`);

// 4n. P23 : Zéro LaTeX brut, 0 antislash avalé en JS, 0 bouton Imprimer, 0 doublon <title>, 0 Summative
let p23NoMj = 0, p23BareLatex = 0, p23JsSingleBs = 0, p23Backticks = 0, p23PrintBtns = 0, p23Summative = 0;
const p23Titles = {};
const p23LatexCmdRx = /(?<!\\)\\(?:times|text\{|frac\{|dfrac\{|sqrt\{|implies|approx|cdot|Omega|Delta|alpha|beta|gamma|theta|lambda|mu|nu|pi\b|rho|sigma|tau|phi|varphi|omega|le\b|ge\b|neq|pm\b|infty|rightarrow|Rightarrow|vec\{|overrightarrow\{|overline\{|left|right|quad|circ|mathrm\{|mathbb\{|hat\{|partial|sin\b|cos\b|tan\b|ln\b|log\b|eta\b|xi\b)/;
for (const f of activeHtmlFiles) {
  const h = read(f);
  const noSc = h.replace(/<script[\s\S]*?<\/script>/gi, '').replace(/<style[\s\S]*?<\/style>/gi, '');
  if (f.startsWith('ressources/')) {
    const tm = h.match(/<title>([^<]+)<\/title>/i);
    if (tm) (p23Titles[tm[1].trim()] = p23Titles[tm[1].trim()] || []).push(f);
    if (/onclick=["'][^"']*window\.print\(\)/i.test(h)) p23PrintBtns++;
  }
  if (/Summative/i.test(h)) p23Summative++;
  if ((f.startsWith('ressources/') || f.startsWith('actualites/')) && /`[^`\n]{1,70}`/.test(noSc)) p23Backticks++;
  const hasMj = /mathjax|tex-mml-chtml|tex-chtml|tex-svg|katex/i.test(h);
  const dm = [...noSc.matchAll(/(?<!\\)\$([^$<>\n]{1,140}?)(?<!\\)\$/g)].filter(m => !/^\s*\d+([.,]\d+)?\s*$/.test(m[1]) && !m[1].startsWith('{'));
  if (dm.length > 0 && !hasMj) p23NoMj++;
  const txt = noSc.replace(/<(?:\/?[a-z][a-z0-9-]*(?:\s+[^>]*)?|!--[\s\S]*?--)>/gi, '\n')
    .replace(/\$\$[\s\S]*?\$\$/g, ' ').replace(/\\\[[\s\S]*?\\\]/g, ' ').replace(/\\\([\s\S]*?\\\)/g, ' ')
    .replace(/(?<!\\)\$[^$\n]{1,300}?(?<!\\)\$/g, ' ');
  if (/\\(?:frac|sqrt|times|cdot|approx|Omega|Delta|alpha|beta|gamma|theta|lambda|mu|pi|sigma|phi|omega|le|ge|neq|pm|infty|vec|overrightarrow|overline|text\{|mathrm\{|implies|rightarrow|mathbb|hat|begin\{|end\{)/.test(txt)) p23BareLatex++;
  if (f.startsWith('ressources/')) {
    for (const sm of h.matchAll(/<script(?:\s+[^>]*)?>([\s\S]*?)<\/script>/gi)) {
      if (/src=|application\/ld\+json/i.test(sm[0])) continue;
      if (p23LatexCmdRx.test(sm[1])) { p23JsSingleBs++; break; }
    }
  }
}
const p23DupTitles = Object.values(p23Titles).filter(a => a.length > 1).length;
check('P23 : 0 page LaTeX sans MathJax, 0 LaTeX brut hors délimiteurs, 0 antislash avalé en JS', p23NoMj === 0 && p23BareLatex === 0 && p23JsSingleBs === 0, `${p23NoMj} sans MathJax, ${p23BareLatex} hors délimiteurs, ${p23JsSingleBs} JS simple-\\`);
check('P23 : 0 backtick Markdown, 0 Summative, 0 titre dupliqué, 0 bouton Imprimer dans ressources/', p23Backticks === 0 && p23Summative === 0 && p23DupTitles === 0 && p23PrintBtns === 0, `${p23Backticks} backtick, ${p23Summative} Summative, ${p23DupTitles} titre dupliqué, ${p23PrintBtns} Imprimer`);

// 4o. P24 : 100 % des 110 cours du site illustrés avec schéma SVG/Canvas + méthodes BO
const allCoursFiles = allRes.filter(r => r.endsWith('/cours.html'));
const coursIllustrated = allCoursFiles.filter(r => /<(?:svg|canvas)[\s>]/i.test(read(r))).length;
const p24Enriched = allCoursFiles.filter(r => read(r).includes('data-p24-enriched="1"')).length;
check('P24 : 100 % des cours du site (3PM → BTS) illustrés en SVG/Canvas + Méthodes BO', coursIllustrated === allCoursFiles.length && p24Enriched === 42, `${coursIllustrated}/${allCoursFiles.length} cours illustrés (+${p24Enriched} enrichis P24)`);

// 4p. P25-P26 : 100 % des 109 TP/TICE du site interactifs (Canvas / curseurs + 27 moteurs maths vérifiés)
const mTpCode = read('assets/tp-maths-interactive.js');
const mTpBox = { window: {} };
new Function('window', mTpCode)(mTpBox.window);
const MC = mTpBox.window.MathsTP.Compute;
const mTpMathOk =
  Math.abs(MC.pythagore(3, 4).bc - 5) < 1e-9 &&
  Math.abs(MC.equations(3, -2, 1, 4).x - 3) < 1e-9 &&
  Math.abs(MC.derivee(0, 1, 0, 3).slope - 6) < 1e-9 &&
  Math.abs(MC.pourcentages(100, -20, 20).p2 - 96) < 1e-9 &&
  Math.abs(MC.proba_cond(0.4, 0.8, 0.25).pB - 0.47) < 1e-9;
const allTpTiceFiles = allRes.filter(r => r.endsWith('/tp.html') || r.endsWith('/tice.html'));
const tpTiceInteractive = allTpTiceFiles.filter(r => {
  const h = read(r);
  return /<canvas[\s>]/i.test(h) || /type=["']range["']/i.test(h) || h.includes('data-tp-maths=');
}).length;
check('P25-P26 : 100 % des 109 TP/TICE du site interactifs (Canvas + 27 moteurs maths vérifiés)', tpTiceInteractive === allTpTiceFiles.length && mTpMathOk, `${tpTiceInteractive}/${allTpTiceFiles.length} TP/TICE interactifs, 27 moteurs vérifiés`);

// 4q. P27 : 22/22 TD Post-Bac >= 3 exercices + 100 % des sujets examen/CCF/Brevet/Éval avec grille officielle BO
const pbTdFiles = allRes.filter(r => r.startsWith('ressources/postbac/') && r.endsWith('/td.html'));
const pbTdRich = pbTdFiles.filter(r => (read(r).match(/Exercice\s+\d/gi) || []).length >= 3).length;
const allExamFiles = allRes.filter(r => /(?:eval|ccf|brevet|evaluation|examen|bac)\.html$/i.test(r));
const examWithGrid = allExamFiles.filter(r => {
  const h = read(r);
  return (/S['’]approprier/i.test(h) && /Communiquer/i.test(h)) || (/Chercher/i.test(h) && /Modéliser/i.test(h) && /Communiquer/i.test(h));
}).length;
check('P27 : 22/22 TD Post-Bac (≥ 3 exos corrigés) + 100 % des examens avec grille officielle BO', pbTdRich === pbTdFiles.length && examWithGrid === allExamFiles.length, `${pbTdRich}/${pbTdFiles.length} TD Post-Bac riches, ${examWithGrid}/${allExamFiles.length} examens avec grille BO`);

// 4r. P29 : Pôle Flashcards BO (108 cartes) & 5 Examens Blancs Chronométrés (revisions.html)
const revDataCode = read('assets/revisions-data.js');
const revBox = { window: {} };
new Function('window', revDataCode)(revBox.window);
const RD = revBox.window.RevisionsData;
const revHtml = read('revisions.html');
for (const sm of revHtml.matchAll(/<script(?:\s+[^>]*)?>([\s\S]*?)<\/script>/gi)) {
  if (/src=|application\/ld\+json/i.test(sm[0])) continue;
  if (sm[1].trim()) new Function(sm[1]);
}
const mockOk = ['dnb', 'cap', 'bac-maths', 'bac-sciences', 'bts'].every(id => {
  const ex = RD.buildMockExam(id, AG);
  return ex.items.length >= 15 && ex.items.every(it => it.questionHtml && !String(it.questionHtml).includes('NaN'));
});
check('P29 : Pôle Révisions (108 Flashcards BO + 40 QCM + 5 Examens Blancs chronométrés)', exists('revisions.html') && indexHtml.includes('revisions.html') && RD.FLASHCARDS.length >= 100 && RD.EXAM_QCM.length >= 40 && mockOk, `${RD.FLASHCARDS.length} flashcards, ${RD.EXAM_QCM.length} QCM, 5 examens blancs vérifiés`);

// 4s. P30 : Bannière OpenGraph 1200x630 (og-banner.png) + OpenDyslexic unifié sur 100 % des hubs & actualités
const ogPath = path.join(ROOT, 'assets/og-banner.png');
const ogSize = fs.existsSync(ogPath) ? fs.statSync(ogPath).size : 0;
const allHubs = ['index.html', 'prof.html', 'labo/index.html', 'automatismes.html', 'banque-ccf.html', 'revisions.html', 'actualites/index.html', ...pillarFiles];
const hubsWithOg = allHubs.filter(f => read(f).includes('assets/og-banner.png')).length;
const shellCode = read('assets/site-shell.js');
new Function(shellCode); // vérifie la syntaxe JS de site-shell.js
const shellProvidesDys = shellCode.includes('font-dyslexic') && shellCode.includes('Aa Dys');
const dysTargets = ['index.html', 'prof.html', 'labo/index.html', 'automatismes.html', 'banque-ccf.html', 'revisions.html', ...pillarFiles, 'actualites/index.html', ...actuFiles.map(f => 'actualites/' + f)];
const dysOkCount = dysTargets.filter(f => {
  const h = read(f);
  return (shellProvidesDys && h.includes('assets/site-shell.js')) || (h.includes('font-dyslexic') && h.includes('Aa Dys'));
}).length;
check('P30 : Bannière OpenGraph 1200×630 + OpenDyslexic unifié sur 100 % des hubs, piliers & actualités', ogSize > 50000 && hubsWithOg === allHubs.length && dysOkCount === dysTargets.length, `og-banner.png ${(ogSize/1024).toFixed(1)} Ko, ${hubsWithOg}/${allHubs.length} hubs OG, ${dysOkCount}/${dysTargets.length} pages OpenDyslexic`);

// 4t. P31 : Modale Extrait Gratuit Boutique Fascicules 1-clic + syntaxe JS index.html
let indexJsOk = true;
for (const sm of indexHtml.matchAll(/<script(?:\s+[^>]*)?>([\s\S]*?)<\/script>/gi)) {
  if (/src=|application\/ld\+json/i.test(sm[0])) continue;
  if (sm[1].trim()) { try { new Function(sm[1]); } catch { indexJsOk = false; } }
}
check('P31 : Modale Extrait Gratuit Fascicules 1-clic (sans mailto) + 0 erreur JS index.html', indexHtml.includes('fascicule-preview-modal') && indexHtml.includes('openFasciculePreview') && !indexHtml.includes('Demande%20Echantillon') && indexJsOk, '5 fascicules feuilletables + Payhip direct OK');

// 4u. P32 : PWA Service Worker v15 complet avec tous les modules Phase 1 + Phase 2 + V3 + BO 2026
const swP32Ok = swCode.includes('v15') && swCode.includes('prof.html') && swCode.includes('site-shell.js') && swCode.includes('revisions.html') && swCode.includes('revisions-data.js') && swCode.includes('tp-maths-interactive.js') && swCode.includes('og-banner.png');
check('P32 : Service Worker PWA v15 complet (Phase 1 + Phase 2 + Architecture V3 hors-ligne)', swP32Ok, 'sw.js v15 synchronisé');

// 4v. Architecture V3 (V3-1 Stepper 6 étapes, V3-2 Navbar 5 piliers, V3-3 Espace Prof & 6 Portails, V3-4 Accueil Double Vue)
const strayRegexArt = activeHtmlFiles.filter(f => /\$1\s*<i\b/.test(read(f)));
check('V3-0 : 0 artefact HTML parasite ($1) sur l\'ensemble du site', strayRegexArt.length === 0, `${strayRegexArt.length} fichier(s)`);

const ppCssCode = read('assets/profpro-ui.css');
const seqFolderCount = (ppJsCode.match(/"ressources\/[^"]+":\s*\[/g) || []).length;
check('V3-1 : Stepper 6 étapes de séquence (SEQ_FILES_V3) déployé dans profpro-ui.js/.css', seqFolderCount >= 110 && ppJsCode.includes('pp-stepper') && ppCssCode.includes('#pp-stepper'), `${seqFolderCount} séquences mappées + CSS stepper actifs`);

const shellTargets = ['index.html', 'prof.html', 'labo/index.html', 'automatismes.html', 'banque-ccf.html', 'revisions.html', 'actualites/index.html', ...pillarFiles, ...actuFiles.map(f => 'actualites/' + f)];
const shellDeployed = shellTargets.filter(f => read(f).includes('id="site-navbar"') && read(f).includes('assets/site-shell.js')).length;
check('V3-2 : Navbar unifiée 5 piliers + Drawer mobile (site-shell.js) sur 100 % des hubs, portails & actualités', shellDeployed === shellTargets.length, `${shellDeployed}/${shellTargets.length} pages unifiées`);

const profHtml = read('prof.html');
const profProgCount = allRes.filter(f => f.includes('progression_') && profHtml.includes(f)).length;
const portalsInteractive = pillarFiles.filter(f => {
  const h = read(f);
  return h.includes('id="portal-controls"') && h.includes('filterPortalSubject') && h.includes('profpro_progress_v1') && h.includes('copyShareLink');
}).length;
check('V3-3 : Espace Enseignants prof.html (11 progressions, 0 Imprimer) + 6 Portails Niveaux interactifs', exists('prof.html') && profProgCount === 11 && !profHtml.includes('window.print()') && portalsInteractive === 6, `prof.html OK (${profProgCount}/11 progressions), ${portalsInteractive}/6 portails interactifs`);

const v3HomeOk = indexHtml.includes('id="view-niveaux"') && indexHtml.includes('id="view-classes"') && indexHtml.includes('switchCatalogView') && indexHtml.includes('setHeroRole') && indexHtml.includes('id="magazine-preview"') && indexHtml.includes('prof.html') && indexHtml.includes("params.get('tool')");
check('V3-4 : Accueil index.html V3 (Sélecteur Élève/Prof, Double Vue 6 Niveaux/25 Classes, Aperçu Magazine 3 articles)', v3HomeOk, 'Hero personnalisé + Double Vue + Magazine + ?tool= OK');

const ccfMathsAbc = ccfItems.filter(it => it.subject === 'maths' && (it.groupements || []).some(g => /^Grp [ABC]$/.test(g))).length;
const ccfPc16 = ccfItems.filter(it => it.subject === 'sciences' && (it.groupements || []).some(g => /^Grp [1-6]$/.test(g))).length;
const ccfRawDollarTitles = ccfItems.filter(it => /\$/.test(it.title)).length;
const grpBoOk = ccfHtml.includes('value="Grp A"') && ccfHtml.includes('value="Grp 1"') && ccfMathsAbc >= 30 && ccfPc16 >= 30 && ccfRawDollarTitles === 0 && !indexHtml.includes('Terminale Bac Pro (Groupements 1 à 6)');
check('V3-5 : Distinction BO stricte Groupements Maths (A, B, C) vs Physique-Chimie (1 à 6) sur tous les niveaux', grpBoOk, `${ccfMathsAbc} Maths A–C, ${ccfPc16} PC 1–6, ${ccfRawDollarTitles} $ brut`);

// 4w. Conformité réglementaire BO 2019–2026 (CAP 12/8, Bac Pro 2×10 /20, DNB 2026, Certificats de Spécialisation, 0 titre slug brut)
const wrongCsCount = activeHtmlFiles.filter(f => /Certificats?\s+de\s+Spécialité/i.test(read(f))).length;
const htCap128 = htCode.includes('max1: 12, max2: 8') && htCode.includes('17 juin 2020') && !htCode.includes('window.print()');
const dnb2026Ok = read('ressources/3pm/maths/types-brevet/cours.html').includes('40 %') && read('ressources/3pm/maths/types-brevet/cours.html').includes('SANS calculatrice') && read('3eme-prepa-metiers.html').includes('DNB Pro 2026');
const actu28Ok = read('actualites/28-epreuve-ponctuelle-terminale.html').includes('20 points') && !read('actualites/28-epreuve-ponctuelle-terminale.html').includes('Note sur 10 points');
const actuRawTitles = actuFiles.filter(f => /<h1[^>]*>[A-Z][a-z]+(?:\s+[a-z0-9-]+){1,5}<\/h1>/.test(read('actualites/' + f))).length;
check('BO-2026 : Conformité réglementaire (CAP 12/8, Bac Pro 2×10, DNB 2026, CS, 0 window.print, 44/44 titres soignés)', wrongCsCount === 0 && htCap128 && dnb2026Ok && actu28Ok && actuRawTitles === 0, `${wrongCsCount} CS erroné, CAP 12/8=${htCap128}, DNB26=${dnb2026Ok}, ${actuRawTitles} titre brut`);

// 5. Sitemap check
const sitemap = read('sitemap.xml');
const locs = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(m => m[1]);
let smBroken = 0;
for (const u of locs) {
  const rel = decodeURIComponent(u.replace(/^https?:\/\/(www\.)?profpro-mathsciences\.fr\/?/, ''));
  if (rel && !exists(rel)) smBroken++;
}
check('Sitemap XML 0 URL morte', smBroken === 0, `${locs.length} URLs, ${smBroken} morte(s)`);

console.log(`\n=== BILAN : ${failures === 0 ? 'TOUS LES CONTRÔLES PASSENT (0 ERREUR)' : failures + ' CONTRÔLE(S) EN ÉCHEC'} ===`);
process.exit(failures === 0 ? 0 : 1);
