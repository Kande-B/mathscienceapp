/* ==========================================================================
   PROFPRO-MATHSCIENCES.FR — Module UI Unifié (P11, P12, P13, P14)
   Injecté sur l'ensemble des 681 pages de ressources/
   - P11 : Barre unifiée Accueil + Fil d'Ariane + Progression + Prev/Next
   - P12 : Mode Sombre synchronisé + OpenDyslexic (localStorage partagé)
   - P13 : Mode Prof (Vidéoprojection, Minuteur rituel, Afficher/Masquer
           tous les corrigés, Impression Élève vs Corrigé, Export Word .doc)
   - P14 : Suivi de progression élève local (RGPD, 0 compte requis)
   ========================================================================== */
(function () {
  'use strict';

  const STORAGE_PROGRESS = 'profpro_progress_v1';
  const STORAGE_PROF_OPEN = 'profpro_teacher_mode';
  const DYSLEXIC_CSS_URL = 'https://cdn.jsdelivr.net/npm/open-dyslexic@1.0.3/open-dyslexic-regular.min.css';

  const LEVEL_PORTALS = {
    '3pm': '3eme-prepa-metiers.html',
    'cap': 'cap-maths-sciences.html',
    'seconde': 'seconde-bac-pro.html',
    'premiere': 'premiere-bac-pro.html',
    'terminale': 'terminale-bac-pro.html',
    'postbac': 'bts-postbac.html'
  };

  const STEP_META = {
    'automatismes.html': { icon: '⚡', short: 'Automatismes' },
    'activites.html': { icon: '🔎', short: 'Activité' },
    'cours.html': { icon: '📖', short: 'Cours' },
    'td.html': { icon: '✏️', short: 'Exercices' },
    'tp.html': { icon: '🧪', short: 'TP' },
    'tice.html': { icon: '💻', short: 'TICE' },
    'eval.html': { icon: '🎯', short: 'Évaluation' },
    'ccf.html': { icon: '🎯', short: 'CCF' },
    'brevet.html': { icon: '🎯', short: 'Brevet' },
    'bac.html': { icon: '🎯', short: 'Bac Pro' },
    'examen.html': { icon: '🎯', short: 'Examen' }
  };

  const SEQ_FILES_V3 = {"ressources/3pm/maths/agrandissement-reduction":["automatismes.html","activites.html","cours.html","td.html","tp.html","brevet.html"],"ressources/3pm/maths/aires-volumes-conversions":["automatismes.html","activites.html","cours.html","td.html","tp.html","brevet.html"],"ressources/3pm/maths/algorithmique":["automatismes.html","activites.html","cours.html","td.html","tp.html","brevet.html"],"ressources/3pm/maths/calcul-litteral":["automatismes.html","activites.html","cours.html","td.html","tp.html","brevet.html"],"ressources/3pm/maths/divisibilite-nombres-premiers":["automatismes.html","activites.html","cours.html","td.html","tp.html","brevet.html"],"ressources/3pm/maths/equations":["automatismes.html","activites.html","cours.html","td.html","tp.html","brevet.html"],"ressources/3pm/maths/fonctions-affines":["automatismes.html","activites.html","cours.html","td.html","tp.html","brevet.html"],"ressources/3pm/maths/operations-nombres-rationnels":["automatismes.html","activites.html","cours.html","td.html","tp.html","brevet.html"],"ressources/3pm/maths/probabilites":["automatismes.html","activites.html","cours.html","td.html","tp.html","brevet.html"],"ressources/3pm/maths/proportionnalite":["automatismes.html","activites.html","cours.html","td.html","tp.html","brevet.html"],"ressources/3pm/maths/puissances":["automatismes.html","activites.html","cours.html","td.html","tp.html","brevet.html"],"ressources/3pm/maths/pythagore":["automatismes.html","activites.html","cours.html","td.html","tp.html","brevet.html"],"ressources/3pm/maths/reperage":["automatismes.html","activites.html","cours.html","td.html","tp.html","brevet.html"],"ressources/3pm/maths/statistiques-1-variable":["automatismes.html","activites.html","cours.html","td.html","tp.html","brevet.html"],"ressources/3pm/maths/thales":["automatismes.html","activites.html","cours.html","td.html","tp.html","brevet.html"],"ressources/3pm/maths/trigonometrie":["automatismes.html","activites.html","cours.html","td.html","tp.html","brevet.html"],"ressources/3pm/maths/types-brevet":["cours.html","td.html"],"ressources/3pm/sciences/actions-forces-poids-masse":["automatismes.html","activites.html","cours.html","td.html","tp.html","brevet.html"],"ressources/3pm/sciences/circuits-electriques-loi-ohm":["automatismes.html","activites.html","cours.html","td.html","tp.html","brevet.html"],"ressources/3pm/sciences/constitution-matiere-atomes":["automatismes.html","activites.html","cours.html","td.html","tp.html","brevet.html"],"ressources/3pm/sciences/mouvement-trajectoire-vitesse":["automatismes.html","activites.html","cours.html","td.html","tp.html","brevet.html"],"ressources/3pm/sciences/puissance-energie-electrique":["automatismes.html","activites.html","cours.html","td.html","tp.html","brevet.html"],"ressources/3pm/sciences/signaux-sonores-lumineux":["automatismes.html","activites.html","cours.html","td.html","tp.html","brevet.html"],"ressources/3pm/sciences/solutions-aqueuses-ions-ph":["automatismes.html","activites.html","cours.html","td.html","tp.html","brevet.html"],"ressources/3pm/sciences/sources-conversions-energie":["automatismes.html","activites.html","cours.html","td.html","tp.html","brevet.html"],"ressources/cap/maths/equations-1er-degre":["automatismes.html","activites.html","cours.html","td.html","tp.html","ccf.html"],"ressources/cap/maths/geometrie-plane-perimetres-aires":["automatismes.html","activites.html","cours.html","td.html","tp.html","ccf.html"],"ressources/cap/maths/pourcentages-simples":["automatismes.html","activites.html","cours.html","td.html","tp.html","ccf.html"],"ressources/cap/maths/probabilites":["automatismes.html","activites.html","cours.html","td.html","tp.html","ccf.html"],"ressources/cap/maths/proportionnalite":["automatismes.html","activites.html","cours.html","td.html","tp.html","ccf.html"],"ressources/cap/maths/pythagore":["automatismes.html","activites.html","cours.html","td.html","tp.html","ccf.html"],"ressources/cap/maths/statistiques-1-variable":["automatismes.html","activites.html","cours.html","td.html","tp.html","ccf.html"],"ressources/cap/maths/volumes-solides":["automatismes.html","activites.html","cours.html","td.html","tp.html","ccf.html"],"ressources/cap/sciences/acoustique-bruit-optique":["automatismes.html","activites.html","cours.html","td.html","tice.html","eval.html"],"ressources/cap/sciences/electricite-tension-intensite":["automatismes.html","activites.html","cours.html","td.html","tice.html","eval.html"],"ressources/cap/sciences/equilibre-solide":["automatismes.html","activites.html","cours.html","td.html","tice.html","eval.html"],"ressources/cap/sciences/mouvement-vitesse":["automatismes.html","activites.html","cours.html","td.html","tice.html","eval.html"],"ressources/cap/sciences/poids-masse-forces":["automatismes.html","activites.html","cours.html","td.html","tice.html","eval.html"],"ressources/cap/sciences/puissance-energie-electrique":["automatismes.html","activites.html","cours.html","td.html","tice.html","eval.html"],"ressources/cap/sciences/securite-produits-chimiques":["automatismes.html","activites.html","cours.html","td.html","tice.html","eval.html"],"ressources/cap/sciences/solutions-acides-bases-ph":["automatismes.html","activites.html","cours.html","td.html","tice.html","eval.html"],"ressources/postbac/bts-cri/maths/calcul-vectoriel-geometrie-3d":["automatismes.html","activites.html","cours.html","td.html","tp.html","examen.html"],"ressources/postbac/bts-cri/maths/fonctions-plusieurs-variables":["automatismes.html","activites.html","cours.html","td.html","tp.html","examen.html"],"ressources/postbac/bts-cri/sciences/mecanique-fluides-hydraulique":["automatismes.html","activites.html","cours.html","td.html","tp.html","examen.html"],"ressources/postbac/bts-cri/sciences/metallurgie-chimie-soudage":["automatismes.html","activites.html","cours.html","td.html","tp.html","examen.html"],"ressources/postbac/bts-cri/sciences/rdm-poutres-assemblages":["automatismes.html","activites.html","cours.html","td.html","tp.html","examen.html"],"ressources/postbac/bts-cri/sciences/thermodynamique-echangeurs":["automatismes.html","activites.html","cours.html","td.html","tp.html","examen.html"],"ressources/postbac/bts-elt/maths/equations-differentielle-transitoires":["automatismes.html","activites.html","cours.html","td.html","tp.html","examen.html"],"ressources/postbac/bts-elt/maths/nombres-complexes-impedances":["automatismes.html","activites.html","cours.html","td.html","tp.html","examen.html"],"ressources/postbac/bts-elt/maths/series-fourier-harmoniques":["automatismes.html","activites.html","cours.html","td.html","tp.html","examen.html"],"ressources/postbac/bts-elt/maths/transformee-laplace-asservissements":["automatismes.html","activites.html","cours.html","td.html","tp.html","examen.html"],"ressources/postbac/bts-elt/sciences/asservissements-regulation-pid":["automatismes.html","activites.html","cours.html","td.html","tp.html","examen.html"],"ressources/postbac/bts-elt/sciences/electronique-puissance-convertisseurs":["automatismes.html","activites.html","cours.html","td.html","tp.html","examen.html"],"ressources/postbac/bts-elt/sciences/machines-electriques-entrainements":["automatismes.html","activites.html","cours.html","td.html","tp.html","examen.html"],"ressources/postbac/csmiop/diagnostic-proprete-huiles":["automatismes.html","activites.html","cours.html","td.html","tp.html","examen.html"],"ressources/postbac/csmiop/hydraulique-proportationnelle-puissance":["automatismes.html","activites.html","cours.html","td.html","tp.html","examen.html"],"ressources/postbac/csta/electrotechnique-variateurs-securite":["automatismes.html","activites.html","cours.html","td.html","tp.html","examen.html"],"ressources/postbac/csta/hydraulique-verins-centrales":["automatismes.html","activites.html","cours.html","td.html","tp.html","examen.html"],"ressources/postbac/csta/statique-dynamique-traction":["automatismes.html","activites.html","cours.html","td.html","tp.html","examen.html"],"ressources/postbac/cstt/geometrie-3d-piquages-tuyauterie":["automatismes.html","activites.html","cours.html","td.html","tp.html","examen.html"],"ressources/postbac/cstt/rdm-dilatation-thermique":["automatismes.html","activites.html","cours.html","td.html","tp.html","examen.html"],"ressources/postbac/fcil-mu/batteries-bms-lithium":["automatismes.html","activites.html","cours.html","td.html","tp.html","examen.html"],"ressources/postbac/fcil-mu/motorisation-bldc-foc":["automatismes.html","activites.html","cours.html","td.html","tp.html","examen.html"],"ressources/premiere/maths/derivation-variations":["automatismes.html","activites.html","cours.html","td.html","tice.html","eval.html"],"ressources/premiere/maths/fonctions-second-degre":["automatismes.html","activites.html","cours.html","td.html","tice.html","eval.html"],"ressources/premiere/maths/probabilites-conditionnelles":["automatismes.html","activites.html","cours.html","td.html","tice.html","eval.html"],"ressources/premiere/maths/statistiques-2-variables":["automatismes.html","activites.html","cours.html","td.html","tice.html","eval.html"],"ressources/premiere/maths/suites-arithmetiques":["automatismes.html","activites.html","cours.html","td.html","tice.html","eval.html"],"ressources/premiere/maths/suites-geometriques":["automatismes.html","activites.html","cours.html","td.html","tice.html","eval.html"],"ressources/premiere/maths/vecteurs-geometrie":["automatismes.html","activites.html","cours.html","td.html","tice.html","eval.html"],"ressources/premiere/sciences/chimie-dosages-oxydoreduction":["automatismes.html","activites.html","cours.html","td.html","tice.html","eval.html"],"ressources/premiere/sciences/electricite-alternatif":["automatismes.html","activites.html","cours.html","td.html","tice.html","eval.html"],"ressources/premiere/sciences/mecanique-energie":["automatismes.html","activites.html","cours.html","td.html","tice.html","eval.html"],"ressources/premiere/sciences/optique-lentilles":["automatismes.html","activites.html","cours.html","td.html","tice.html","eval.html"],"ressources/premiere/sciences/thermique-isolation":["automatismes.html","activites.html","cours.html","td.html","tice.html","eval.html"],"ressources/seconde/maths/equations-1er-degre":["automatismes.html","activites.html","cours.html","td.html","tice.html","eval.html"],"ressources/seconde/maths/fonctions-reference":["automatismes.html","activites.html","cours.html","td.html","tice.html","eval.html"],"ressources/seconde/maths/geometrie-espace-volumes":["automatismes.html","activites.html","cours.html","td.html","tice.html","eval.html"],"ressources/seconde/maths/geometrie-plane-trigonometrie":["automatismes.html","activites.html","cours.html","td.html","tice.html","eval.html"],"ressources/seconde/maths/pourcentages-proportions":["automatismes.html","activites.html","cours.html","td.html","tice.html","eval.html"],"ressources/seconde/maths/probabilites-fluctuation":["automatismes.html","activites.html","cours.html","td.html","tice.html","eval.html"],"ressources/seconde/maths/statistiques-1-variable":["automatismes.html","activites.html","cours.html","td.html","tice.html","eval.html"],"ressources/seconde/maths/vecteurs-plan":["automatismes.html","activites.html","cours.html","td.html","tice.html","eval.html"],"ressources/seconde/sciences/acoustique-bruit":["automatismes.html","activites.html","cours.html","td.html","tice.html","eval.html"],"ressources/seconde/sciences/electricite-circuit-continu":["automatismes.html","activites.html","cours.html","td.html","tice.html","eval.html"],"ressources/seconde/sciences/equilibre-solide-moment":["automatismes.html","activites.html","cours.html","td.html","tice.html","eval.html"],"ressources/seconde/sciences/mouvement-vitesse":["automatismes.html","activites.html","cours.html","td.html","tice.html","eval.html"],"ressources/seconde/sciences/optique-propagation-reflexion":["automatismes.html","activites.html","cours.html","td.html","tice.html","eval.html"],"ressources/seconde/sciences/poids-masse-forces":["automatismes.html","activites.html","cours.html","td.html","tice.html","eval.html"],"ressources/seconde/sciences/puissance-energie-electrique":["automatismes.html","activites.html","cours.html","td.html","tice.html","eval.html"],"ressources/seconde/sciences/securite-produits-chimiques":["automatismes.html","activites.html","cours.html","td.html","tice.html","eval.html"],"ressources/seconde/sciences/solutions-acides-bases-ph":["automatismes.html","activites.html","cours.html","td.html","tice.html","eval.html"],"ressources/seconde/sciences/thermique-transferts-isolants":["automatismes.html","activites.html","cours.html","td.html","tice.html","eval.html"],"ressources/terminale/maths/derivation-optimisation":["automatismes.html","activites.html","cours.html","td.html","tp.html","bac.html"],"ressources/terminale/maths/fonctions-degre-3":["automatismes.html","activites.html","cours.html","td.html","tp.html","bac.html"],"ressources/terminale/maths/fonctions-exponentielles":["automatismes.html","activites.html","cours.html","td.html","tp.html","bac.html"],"ressources/terminale/maths/fonctions-logarithmes":["automatismes.html","activites.html","cours.html","td.html","tp.html","bac.html"],"ressources/terminale/maths/fonctions-second-degre":["automatismes.html","activites.html","cours.html","td.html","tp.html","bac.html"],"ressources/terminale/maths/probabilites-conditionnelles":["automatismes.html","activites.html","cours.html","td.html","tp.html","bac.html"],"ressources/terminale/maths/statistiques-2-variables":["automatismes.html","activites.html","cours.html","td.html","tp.html","bac.html"],"ressources/terminale/maths/suites-numeriques":["automatismes.html","activites.html","cours.html","td.html","tp.html","bac.html"],"ressources/terminale/maths/vecteurs-produit-scalaire":["automatismes.html","activites.html","cours.html","td.html","tp.html","bac.html"],"ressources/terminale/sciences/acoustique-bruit-protection":["automatismes.html","activites.html","cours.html","td.html","tp.html","bac.html"],"ressources/terminale/sciences/chimie-oxydoreduction-combustion":["automatismes.html","activites.html","cours.html","td.html","tp.html","bac.html"],"ressources/terminale/sciences/chimie-solutions-ph-dosage":["automatismes.html","activites.html","cours.html","td.html","tp.html","bac.html"],"ressources/terminale/sciences/electricite-monophase":["automatismes.html","activites.html","cours.html","td.html","tp.html","bac.html"],"ressources/terminale/sciences/electricite-triphase":["automatismes.html","activites.html","cours.html","td.html","tp.html","bac.html"],"ressources/terminale/sciences/mecanique-dynamique-energie":["automatismes.html","activites.html","cours.html","td.html","tp.html","bac.html"],"ressources/terminale/sciences/optique-ondes-eclairagisme":["automatismes.html","activites.html","cours.html","td.html","tp.html","bac.html"],"ressources/terminale/sciences/thermique-transferts-isolation":["automatismes.html","activites.html","cours.html","td.html","tp.html","bac.html"]};

  const LEVEL_LABELS = {
    '3pm': '3ème Prépa-Métiers',
    'cap': 'CAP',
    'seconde': 'Seconde Bac Pro',
    'premiere': 'Première Bac Pro',
    'terminale': 'Terminale Bac Pro',
    'postbac': 'BTS & Post-Bac'
  };

  const SUBJECT_LABELS = {
    'maths': 'Mathématiques',
    'sciences': 'Physique-Chimie',
    'bts-elt': 'BTS Électrotechnique',
    'bts-cri': 'BTS CRI',
    'csta': 'CS Ascensoriste',
    'cstt': 'CS Tuyauterie',
    'csmiop': 'CS Oléo-Hydraulique',
    'fcil-mu': 'FCIL Mobilité Urbaine'
  };

  const MODULE_LABELS = {
    'automatismes.html': 'Automatismes',
    'activites.html': 'Activités',
    'cours.html': 'Cours',
    'td.html': 'TD & Exercices',
    'tp.html': 'TP Numérique',
    'tice.html': 'TP / TICE',
    'eval.html': 'Évaluation',
    'evaluation.html': 'Évaluation',
    'bac.html': 'Vers le Bac',
    'ccf.html': 'Sujet CCF',
    'brevet.html': 'Vers le Brevet',
    'examen.html': 'Sujet Examen',
    'progression_maths.html': 'Progression Maths',
    'progression_sciences.html': 'Progression Sciences',
    'progression_postbac.html': 'Progression Post-Bac'
  };

  const SEQ_MAP = {
    "ressources/3pm/maths":[{"d":"ressources/3pm/maths/statistiques-1-variable","t":"Statistiques à 1 variable","f":"cours.html"},{"d":"ressources/3pm/maths/divisibilite-nombres-premiers","t":"Divisibilité & Nombres Premiers","f":"cours.html"},{"d":"ressources/3pm/maths/operations-nombres-rationnels","t":"Fractions & Opérations Rationnelles","f":"cours.html"},{"d":"ressources/3pm/maths/reperage","t":"Repérage dans le Plan et l'Espace","f":"cours.html"},{"d":"ressources/3pm/maths/puissances","t":"Puissances de 10 & Écriture Scientifique","f":"cours.html"},{"d":"ressources/3pm/maths/calcul-litteral","t":"Calcul Littéral & Expressions","f":"cours.html"},{"d":"ressources/3pm/maths/equations","t":"Équations du 1er Degré","f":"cours.html"},{"d":"ressources/3pm/maths/proportionnalite","t":"Proportionnalité, Pourcentages & Ratios","f":"cours.html"},{"d":"ressources/3pm/maths/pythagore","t":"Théorème de Pythagore & Réciproque","f":"cours.html"},{"d":"ressources/3pm/maths/thales","t":"Théorème de Thalès & Réciproque","f":"cours.html"},{"d":"ressources/3pm/maths/fonctions-affines","t":"Fonctions Affines & Linéaires","f":"cours.html"},{"d":"ressources/3pm/maths/trigonometrie","t":"Trigonométrie dans le Triangle Rectangle","f":"cours.html"},{"d":"ressources/3pm/maths/agrandissement-reduction","t":"Agrandissement, Réduction & Transformations","f":"cours.html"},{"d":"ressources/3pm/maths/aires-volumes-conversions","t":"Aires, Volumes & Conversions d'Unités","f":"cours.html"},{"d":"ressources/3pm/maths/probabilites","t":"Probabilités & Événements","f":"cours.html"},{"d":"ressources/3pm/maths/algorithmique","t":"Algorithmique & Programmation Scratch","f":"cours.html"}],
    "ressources/3pm/sciences":[{"d":"ressources/3pm/sciences/constitution-matiere-atomes","t":"Constitution de la Matière & Modèle de l'Atome","f":"cours.html"},{"d":"ressources/3pm/sciences/solutions-aqueuses-ions-ph","t":"Solutions Aqueuses, Ions & Mesure du pH","f":"cours.html"},{"d":"ressources/3pm/sciences/mouvement-trajectoire-vitesse","t":"Mouvement, Trajectoire & Vitesse Moyenne","f":"cours.html"},{"d":"ressources/3pm/sciences/actions-forces-poids-masse","t":"Actions Mécaniques, Forces & Poids","f":"cours.html"},{"d":"ressources/3pm/sciences/circuits-electriques-loi-ohm","t":"Circuits Électriques & Loi d'Ohm","f":"cours.html"},{"d":"ressources/3pm/sciences/puissance-energie-electrique","t":"Puissance & Énergie Électrique","f":"cours.html"},{"d":"ressources/3pm/sciences/sources-conversions-energie","t":"Sources, Formes & Conversions d'Énergie","f":"cours.html"},{"d":"ressources/3pm/sciences/signaux-sonores-lumineux","t":"Signaux Sonores, Optique & Ondes","f":"cours.html"}],
    "ressources/cap/maths":[{"d":"ressources/cap/maths/statistiques-1-variable","t":"Statistiques à une variable","f":"cours.html"},{"d":"ressources/cap/maths/proportionnalite","t":"Proportionnalité & Ratios","f":"cours.html"},{"d":"ressources/cap/maths/pourcentages-simples","t":"Pourcentages & Évolutions Simples","f":"cours.html"},{"d":"ressources/cap/maths/equations-1er-degre","t":"Équations du 1er Degré","f":"cours.html"},{"d":"ressources/cap/maths/pythagore","t":"Théorème de Pythagore","f":"cours.html"},{"d":"ressources/cap/maths/geometrie-plane-perimetres-aires","t":"Géométrie Plane, Périmètres & Aires","f":"cours.html"},{"d":"ressources/cap/maths/volumes-solides","t":"Volumes des Solides Usuels","f":"cours.html"},{"d":"ressources/cap/maths/probabilites","t":"Probabilités & Chance","f":"cours.html"}],
    "ressources/cap/sciences":[{"d":"ressources/cap/sciences/securite-produits-chimiques","t":"Sécurité des produits chimiques","f":"cours.html"},{"d":"ressources/cap/sciences/solutions-acides-bases-ph","t":"Solutions aqueuses, acides & pH","f":"cours.html"},{"d":"ressources/cap/sciences/mouvement-vitesse","t":"Mouvement & Vitesse Moyenne","f":"cours.html"},{"d":"ressources/cap/sciences/poids-masse-forces","t":"Poids, Masse & Forces","f":"cours.html"},{"d":"ressources/cap/sciences/equilibre-solide","t":"Équilibre d'un Solide","f":"cours.html"},{"d":"ressources/cap/sciences/electricite-tension-intensite","t":"Électricité : Tension & Intensité","f":"cours.html"},{"d":"ressources/cap/sciences/puissance-energie-electrique","t":"Puissance & Énergie Électrique","f":"cours.html"},{"d":"ressources/cap/sciences/acoustique-bruit-optique","t":"Acoustique, Bruit & Optique","f":"cours.html"}],
    "ressources/seconde/maths":[{"d":"ressources/seconde/maths/statistiques-1-variable","t":"Statistiques à une variable","f":"cours.html"},{"d":"ressources/seconde/maths/pourcentages-proportions","t":"Pourcentages, Proportions & Variations","f":"cours.html"},{"d":"ressources/seconde/maths/equations-1er-degre","t":"Équations & Inéquations du 1er Degré","f":"cours.html"},{"d":"ressources/seconde/maths/fonctions-reference","t":"Fonctions Linéaires & Affines","f":"cours.html"},{"d":"ressources/seconde/maths/geometrie-plane-trigonometrie","t":"Thalès, Pythagore & Trigonométrie","f":"cours.html"},{"d":"ressources/seconde/maths/geometrie-espace-volumes","t":"Solides Usuels, Aires & Volumes","f":"cours.html"},{"d":"ressources/seconde/maths/vecteurs-plan","t":"Vecteurs du Plan & Translation","f":"cours.html"},{"d":"ressources/seconde/maths/probabilites-fluctuation","t":"Probabilités & Échantillonnage","f":"cours.html"}],
    "ressources/seconde/sciences":[{"d":"ressources/seconde/sciences/securite-produits-chimiques","t":"Sécurité des Produits Chimiques (T1.1)","f":"cours.html"},{"d":"ressources/seconde/sciences/solutions-acides-bases-ph","t":"Solutions Aqueuses, Acides, Bases et pH (T1.2)","f":"cours.html"},{"d":"ressources/seconde/sciences/mouvement-vitesse","t":"Mouvement et Vitesse (T2.1)","f":"cours.html"},{"d":"ressources/seconde/sciences/poids-masse-forces","t":"Poids, Masse et Forces (T2.2)","f":"cours.html"},{"d":"ressources/seconde/sciences/equilibre-solide-moment","t":"Équilibre d'un Solide & Moment d'une Force (T2.3)","f":"cours.html"},{"d":"ressources/seconde/sciences/electricite-circuit-continu","t":"Circuits Électriques en Courant Continu (T3.1)","f":"cours.html"},{"d":"ressources/seconde/sciences/puissance-energie-electrique","t":"Puissance et Énergie Électrique (T3.2)","f":"cours.html"},{"d":"ressources/seconde/sciences/acoustique-bruit","t":"Acoustique, Signaux Sonores et Bruit (T4.1)","f":"cours.html"},{"d":"ressources/seconde/sciences/optique-propagation-reflexion","t":"Optique - Propagation Rectiligne et Réflexion (T4.2)","f":"cours.html"},{"d":"ressources/seconde/sciences/thermique-transferts-isolants","t":"Transferts Thermiques et Isolation (T4.3)","f":"cours.html"}],
    "ressources/premiere/maths":[{"d":"ressources/premiere/maths/statistiques-2-variables","t":"Statistiques à deux variables","f":"cours.html"},{"d":"ressources/premiere/maths/probabilites-conditionnelles","t":"Probabilités conditionnelles","f":"cours.html"},{"d":"ressources/premiere/maths/suites-arithmetiques","t":"Suites arithmétiques","f":"cours.html"},{"d":"ressources/premiere/maths/suites-geometriques","t":"Suites géométriques","f":"cours.html"},{"d":"ressources/premiere/maths/fonctions-second-degre","t":"Fonctions polynômes du second degré","f":"cours.html"},{"d":"ressources/premiere/maths/derivation-variations","t":"Dérivation et étude des variations","f":"cours.html"},{"d":"ressources/premiere/maths/vecteurs-geometrie","t":"Vecteurs du plan & géométrie","f":"cours.html"}],
    "ressources/premiere/sciences":[{"d":"ressources/premiere/sciences/chimie-dosages-oxydoreduction","t":"Chimie des Solutions & Oxydoréduction","f":"cours.html"},{"d":"ressources/premiere/sciences/electricite-alternatif","t":"Électricité en Courant Alternatif Sinusoïdal","f":"cours.html"},{"d":"ressources/premiere/sciences/mecanique-energie","t":"Mécanique & Énergie Cinétique / Potentielle","f":"cours.html"},{"d":"ressources/premiere/sciences/optique-lentilles","t":"Optique Géométrique & Lentilles Minces","f":"cours.html"},{"d":"ressources/premiere/sciences/thermique-isolation","t":"Thermique & Isolation des Bâtiments","f":"cours.html"}],
    "ressources/terminale/maths":[{"d":"ressources/terminale/maths/statistiques-2-variables","t":"Statistiques à deux variables","f":"cours.html"},{"d":"ressources/terminale/maths/probabilites-conditionnelles","t":"Probabilités conditionnelles & Arbres pondérés","f":"cours.html"},{"d":"ressources/terminale/maths/suites-numeriques","t":"Suites numériques (Arithmétiques & Géométriques)","f":"cours.html"},{"d":"ressources/terminale/maths/fonctions-degre-3","t":"Fonctions Polynômes de Degré 3 & Optimisation","f":"cours.html"},{"d":"ressources/terminale/maths/derivation-optimisation","t":"Dérivation & Optimisation","f":"cours.html"},{"d":"ressources/terminale/maths/fonctions-exponentielles","t":"Fonctions Exponentielles","f":"cours.html"},{"d":"ressources/terminale/maths/fonctions-logarithmes","t":"Fonctions Logarithmes","f":"cours.html"},{"d":"ressources/terminale/maths/vecteurs-produit-scalaire","t":"Vecteurs & Produit Scalaire","f":"cours.html"}],
    "ressources/terminale/sciences":[{"d":"ressources/terminale/sciences/electricite-monophase","t":"Régime Sinusoïdal Monophasé, Puissances & Incertitudes","f":"cours.html"},{"d":"ressources/terminale/sciences/thermique-transferts-isolation","t":"Transferts Thermiques, Isolation & RE2020","f":"cours.html"},{"d":"ressources/terminale/sciences/mecanique-dynamique-energie","t":"Cinématique, Dynamique & Énergie Mécanique","f":"cours.html"},{"d":"ressources/terminale/sciences/chimie-oxydoreduction-combustion","t":"Oxydoréduction, Piles/Batteries & Combustion","f":"cours.html"},{"d":"ressources/terminale/sciences/acoustique-bruit-protection","t":"Acoustique Physique, Décibels & Protection SST","f":"cours.html"},{"d":"ressources/terminale/sciences/electricite-triphase","t":"Réseaux & Systèmes Triphasés Équilibrés","f":"cours.html"},{"d":"ressources/terminale/sciences/optique-ondes-eclairagisme","t":"Ondes Électromagnétiques, Fibre Optique & Éclairagisme","f":"cours.html"},{"d":"ressources/terminale/sciences/chimie-solutions-ph-dosage","t":"Solutions Aqueuses, pH & Dosages Acido-Basiques","f":"cours.html"}],
    "ressources/postbac/csta":[{"d":"ressources/postbac/csta/statique-dynamique-traction","t":"Statique, Dynamique & Sécurité des Chaînes de Traction","f":"cours.html"},{"d":"ressources/postbac/csta/hydraulique-verins-centrales","t":"Hydraulique des Vérins & Centrales Oléodynamiques","f":"cours.html"},{"d":"ressources/postbac/csta/electrotechnique-variateurs-securite","t":"Électrotechnique, Variateurs VVVF & Sécurité","f":"cours.html"}],
    "ressources/postbac/cstt":[{"d":"ressources/postbac/cstt/geometrie-3d-piquages-tuyauterie","t":"Géométrie 3D, Tracé & Piquages de Tuyauterie","f":"cours.html"},{"d":"ressources/postbac/cstt/rdm-dilatation-thermique","t":"RDM & Dilatation Thermique des Réseaux Sous Pression","f":"cours.html"}],
    "ressources/postbac/csmiop":[{"d":"ressources/postbac/csmiop/hydraulique-proportationnelle-puissance","t":"Hydraulique Proportionnelle, Centrales & Pompes de Puissance","f":"cours.html"},{"d":"ressources/postbac/csmiop/diagnostic-proprete-huiles","t":"Diagnostic, Filtration & Propreté ISO 4406","f":"cours.html"}],
    "ressources/postbac/fcil-mu":[{"d":"ressources/postbac/fcil-mu/batteries-bms-lithium","t":"Batteries Lithium-Ion, BMS & Diagnostic de Charge","f":"cours.html"},{"d":"ressources/postbac/fcil-mu/motorisation-bldc-foc","t":"Motorisation Brushless BLDC & Contrôleur FOC","f":"cours.html"}],
    "ressources/postbac/bts-cri/maths":[{"d":"ressources/postbac/bts-cri/maths/calcul-vectoriel-geometrie-3d","t":"Calcul Vectoriel & Géométrie 3D dans l'Espace","f":"cours.html"},{"d":"ressources/postbac/bts-cri/maths/fonctions-plusieurs-variables","t":"Fonctions à Plusieurs Variables & Dérivées Partielles","f":"cours.html"}],
    "ressources/postbac/bts-cri/sciences":[{"d":"ressources/postbac/bts-cri/sciences/rdm-poutres-assemblages","t":"Statique & Résistance des Matériaux (RDM)","f":"cours.html"},{"d":"ressources/postbac/bts-cri/sciences/mecanique-fluides-hydraulique","t":"Mécanique des Fluides & Pertes de Charge","f":"cours.html"},{"d":"ressources/postbac/bts-cri/sciences/thermodynamique-echangeurs","t":"Thermodynamique & Échangeurs Thermiques","f":"cours.html"},{"d":"ressources/postbac/bts-cri/sciences/metallurgie-chimie-soudage","t":"Métallurgie, Chimie des Matériaux & Corrosion","f":"cours.html"}],
    "ressources/postbac/bts-elt/maths":[{"d":"ressources/postbac/bts-elt/maths/nombres-complexes-impedances","t":"Nombres Complexes & Impédances Complexes","f":"cours.html"},{"d":"ressources/postbac/bts-elt/maths/equations-differentielle-transitoires","t":"Équations Différentielles & Régimes Transitoires R-L-C","f":"cours.html"},{"d":"ressources/postbac/bts-elt/maths/series-fourier-harmoniques","t":"Séries de Fourier & Harmoniques","f":"cours.html"},{"d":"ressources/postbac/bts-elt/maths/transformee-laplace-asservissements","t":"Transformée de Laplace & Fonctions de Transfert","f":"cours.html"}],
    "ressources/postbac/bts-elt/sciences":[{"d":"ressources/postbac/bts-elt/sciences/electronique-puissance-convertisseurs","t":"Électronique de Puissance & Convertisseurs Statiques","f":"cours.html"},{"d":"ressources/postbac/bts-elt/sciences/machines-electriques-entrainements","t":"Machines Électriques & Entraînements Industriels","f":"cours.html"},{"d":"ressources/postbac/bts-elt/sciences/asservissements-regulation-pid","t":"Automatique & Régulation PID","f":"cours.html"}]
  };

  function escHtml(s) {
    return String(s || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // ---------- RÉSOLUTION DU CHEMIN & MÉTADONNÉES DE LA PAGE ----------
  function detectRootRel() {
    const scripts = document.querySelectorAll('script[src]');
    for (let i = 0; i < scripts.length; i++) {
      const src = scripts[i].getAttribute('src') || '';
      const idx = src.indexOf('assets/profpro-ui.js');
      if (idx !== -1) return src.slice(0, idx);
    }
    const p = decodeURIComponent(window.location.pathname || '').replace(/\\/g, '/');
    const m = p.match(/(ressources\/.+)$/i);
    if (m) {
      const depth = m[1].split('/').length - 1;
      return '../'.repeat(depth);
    }
    return '../../';
  }

  function getPageMeta() {
    const rootRel = detectRootRel();
    const rawPath = decodeURIComponent(window.location.pathname || '').replace(/\\/g, '/');
    const m = rawPath.match(/(ressources\/.+)$/i);
    const relPath = m ? m[1] : '';
    const parts = relPath.split('/');
    const file = parts[parts.length - 1] || '';
    const levelSlug = parts[1] || '';
    const subSlug = parts[2] || '';

    const levelLabel = LEVEL_LABELS[levelSlug] || levelSlug.toUpperCase();
    let subjectLabel = SUBJECT_LABELS[subSlug] || '';
    if (levelSlug === 'postbac' && (parts[3] === 'maths' || parts[3] === 'sciences')) {
      subjectLabel = `${SUBJECT_LABELS[subSlug] || subSlug} • ${SUBJECT_LABELS[parts[3]]}`;
    }

    // URL de progression correspondante
    let progressionRel = '';
    if (levelSlug === 'postbac') {
      progressionRel = 'ressources/postbac/progression_postbac.html';
    } else if (levelSlug && (subSlug === 'maths' || subSlug === 'sciences')) {
      progressionRel = `ressources/${levelSlug}/progression_${subSlug}.html`;
    } else if (levelSlug && file.startsWith('progression_')) {
      progressionRel = relPath;
    }

    // Recherche dans SEQ_MAP pour titre propre + Séquence Précédente / Suivante
    const seqDir = parts.length >= 4 ? parts.slice(0, -1).join('/') : '';
    const parentKey = parts.length >= 4 ? parts.slice(0, -2).join('/') : '';
    const siblings = SEQ_MAP[parentKey] || [];
    const seqIdx = siblings.findIndex(s => s.d === seqDir);
    const currentSeq = seqIdx >= 0 ? siblings[seqIdx] : null;
    const prevSeq = seqIdx > 0 ? siblings[seqIdx - 1] : null;
    const nextSeq = (seqIdx >= 0 && seqIdx < siblings.length - 1) ? siblings[seqIdx + 1] : null;

    const moduleLabel = MODULE_LABELS[file] || file.replace(/\.html$/i, '');
    const pageTitle = (document.querySelector('h1')?.textContent || document.title || moduleLabel).trim();

    return {
      rootRel,
      relPath,
      file,
      levelSlug,
      levelLabel,
      subSlug,
      subjectLabel,
      progressionRel,
      seqDir,
      seqTitle: currentSeq ? currentSeq.t : '',
      prevSeq,
      nextSeq,
      moduleLabel,
      pageTitle,
      isProgression: file.startsWith('progression_')
    };
  }

  // ---------- P14 : SUIVI DE PROGRESSION LOCAL (RGPD) ----------
  const Progress = {
    load() {
      try {
        const raw = localStorage.getItem(STORAGE_PROGRESS);
        const data = raw ? JSON.parse(raw) : {};
        return {
          completed: data.completed && typeof data.completed === 'object' ? data.completed : {},
          scores: data.scores && typeof data.scores === 'object' ? data.scores : {},
          recent: Array.isArray(data.recent) ? data.recent : []
        };
      } catch (_) {
        return { completed: {}, scores: {}, recent: [] };
      }
    },
    save(data) {
      try {
        localStorage.setItem(STORAGE_PROGRESS, JSON.stringify(data));
      } catch (_) {}
    },
    isCompleted(relPath) {
      if (!relPath) return false;
      return Boolean(this.load().completed[relPath]);
    },
    toggle(meta) {
      if (!meta.relPath) return false;
      const data = this.load();
      let nowDone = false;
      if (data.completed[meta.relPath]) {
        delete data.completed[meta.relPath];
        nowDone = false;
      } else {
        data.completed[meta.relPath] = {
          ts: Date.now(),
          title: meta.seqTitle ? `${meta.moduleLabel} — ${meta.seqTitle}` : meta.pageTitle,
          level: meta.levelLabel,
          module: meta.moduleLabel
        };
        nowDone = true;
      }
      this.save(data);
      return nowDone;
    },
    recordVisit(meta) {
      if (!meta.relPath || meta.isProgression) return;
      const data = this.load();
      const entry = {
        url: meta.relPath,
        title: meta.seqTitle ? `${meta.moduleLabel} • ${meta.seqTitle}` : meta.pageTitle,
        level: meta.levelLabel,
        subject: meta.subjectLabel,
        type: meta.moduleLabel,
        ts: Date.now()
      };
      data.recent = [entry, ...data.recent.filter(r => r && r.url !== meta.relPath)].slice(0, 6);
      this.save(data);
    },
    recordScore(relPath, score, total) {
      if (!relPath || !total) return;
      const data = this.load();
      const prev = data.scores[relPath];
      const pct = Math.round((score / total) * 100);
      if (!prev || pct >= (prev.pct || 0)) {
        data.scores[relPath] = { best: score, total, pct, ts: Date.now() };
      }
      this.save(data);
    }
  };

  // ---------- P12 : MODE SOMBRE + OPENDYSLEXIC ----------
  function ensureDyslexicFont() {
    if (document.getElementById('pp-dyslexic-css')) return;
    const link = document.createElement('link');
    link.id = 'pp-dyslexic-css';
    link.rel = 'stylesheet';
    link.href = DYSLEXIC_CSS_URL;
    document.head.appendChild(link);
  }

  function detectNativeDark() {
    const body = document.body;
    if (!body) return false;
    const cls = body.className || '';
    if (/\bbg-(?:slate|gray|zinc|neutral)-9(?:00|50)\b/.test(cls)) return true;
    try {
      const bg = window.getComputedStyle(body).backgroundColor || '';
      const m = bg.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
      if (m) {
        const lum = (0.299 * +m[1] + 0.587 * +m[2] + 0.114 * +m[3]) / 255;
        if (lum < 0.22 && !document.documentElement.classList.contains('profpro-dark')) return true;
      }
    } catch (_) {}
    return false;
  }

  function applyThemeFromStorage() {
    const saved = localStorage.getItem('theme');
    const isDark = saved === 'dark' || (!saved && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.classList.toggle('profpro-dark', isDark);
    document.documentElement.classList.toggle('dark', isDark);
    updateThemeBtn(isDark);
  }

  function toggleTheme() {
    const isDark = !document.documentElement.classList.contains('profpro-dark');
    document.documentElement.classList.toggle('profpro-dark', isDark);
    document.documentElement.classList.toggle('dark', isDark);
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
    updateThemeBtn(isDark);
    showToast(isDark ? 'Mode sombre activé' : 'Mode clair activé');
  }

  function updateThemeBtn(isDark) {
    const btn = document.getElementById('pp-btn-theme');
    if (!btn) return;
    btn.innerHTML = isDark ? '☀️ <span class="pp-lbl">Clair</span>' : '🌙 <span class="pp-lbl">Sombre</span>';
  }

  function applyDyslexicFromStorage() {
    const active = localStorage.getItem('font-dyslexic') === '1';
    if (active) ensureDyslexicFont();
    if (document.body) document.body.classList.toggle('font-dyslexic', active);
    const btn = document.getElementById('pp-btn-dys');
    if (btn) btn.classList.toggle('pp-active', active);
  }

  function toggleDyslexic() {
    const active = !document.body.classList.contains('font-dyslexic');
    if (active) ensureDyslexicFont();
    document.body.classList.toggle('font-dyslexic', active);
    localStorage.setItem('font-dyslexic', active ? '1' : '0');
    const btn = document.getElementById('pp-btn-dys');
    if (btn) btn.classList.toggle('pp-active', active);
    showToast(active ? 'Police OpenDyslexic activée' : 'Police standard rétablie');
  }

  // ---------- P13 : DÉTECTION & CONTRÔLE UNIVERSEL DES CORRIGÉS ----------
  function tagSolutions() {
    const tagged = new Set();
    const mark = (el) => {
      if (!el || el.nodeType !== 1 || el.closest('#pp-topbar') || el.closest('#pp-bottom-nav')) return;
      el.setAttribute('data-pp-solution', '1');
      tagged.add(el);
    };

    // 1. Classes dédiées
    document.querySelectorAll('.print-correction, .solution-block, .eval-correction').forEach(mark);

    // 2. IDs de corrigés / solutions / indices (excluant solutionStatus)
    document.querySelectorAll('[id]').forEach(el => {
      if (/^(sol|corrig|rep|ans|hint)[-_]/i.test(el.id) || el.id === 'sol-bac') mark(el);
    });

    // 3. Boutons onclick="this.nextElementSibling.classList.toggle('hidden')"
    document.querySelectorAll('[onclick]').forEach(btn => {
      const oc = btn.getAttribute('onclick') || '';
      if (/nextElementSibling\.classList\.toggle/.test(oc) && btn.nextElementSibling) {
        mark(btn.nextElementSibling);
      }
      const mToggle = oc.match(/toggleCorrection\(\s*['"]([^'"]+)['"]\s*\)/);
      if (mToggle) mark(document.getElementById(mToggle[1]));

      const mHint = oc.match(/toggleHint\(\s*['"]([^'"]+)['"]\s*\)/);
      if (mHint) mark(document.getElementById(mHint[1]));

      const mById = oc.match(/getElementById\(\s*['"]([^'"]+)['"]\s*\)\.classList\.toggle/);
      if (mById) {
        const target = document.getElementById(mById[1]);
        if (target && /sol|corrig|rep|ans|hint|aide/i.test(mById[1] + ' ' + (btn.textContent || ''))) {
          mark(target);
        }
      }
    });

    return tagged.size;
  }

  let solutionsVisible = false;

  function setSolutionsVisible(show) {
    tagSolutions();
    solutionsVisible = Boolean(show);

    document.querySelectorAll('[data-pp-solution="1"]').forEach(el => {
      if (show) {
        el.classList.remove('hidden');
        if (el.style.display === 'none') el.style.display = 'block';
      } else {
        el.classList.add('hidden');
        if (el.style.display === 'block') el.style.display = '';
      }
    });

    document.querySelectorAll('main details, section details').forEach(det => {
      det.open = show;
    });

    // Retourner aussi les flashcards 3D si la page est une fiche Automatismes
    document.querySelectorAll('.card-flip').forEach(card => {
      card.classList.toggle('flipped', show);
    });

    const btn = document.getElementById('pp-btn-sols');
    if (btn) {
      btn.classList.toggle('pp-active', show);
      btn.innerHTML = show ? '🙈 Masquer corrigés' : '👁️ Afficher corrigés';
    }
  }

  function toggleAllSolutions() {
    setSolutionsVisible(!solutionsVisible);
    showToast(solutionsVisible ? 'Tous les corrigés sont affichés' : 'Tous les corrigés sont masqués');
  }

  // ---------- P13 : IMPRESSION ÉLÈVE vs CORRIGÉ PROF ----------
  function ensurePrintHeader(mode, meta) {
    let hdr = document.getElementById('pp-print-header');
    if (!hdr) {
      hdr = document.createElement('div');
      hdr.id = 'pp-print-header';
      const target = document.querySelector('main') || document.body;
      target.insertBefore(hdr, target.firstChild);
    }
    const title = escHtml(meta.seqTitle || meta.pageTitle);
    if (mode === 'student') {
      hdr.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #94a3b8;padding-bottom:6px;margin-bottom:8px;">
          <strong>${escHtml(meta.levelLabel)}${meta.subjectLabel ? ' • ' + escHtml(meta.subjectLabel) : ''} — ${escHtml(meta.moduleLabel)}</strong>
          <span style="font-size:9.5pt;color:#475569;">profpro-mathsciences.fr</span>
        </div>
        <div style="display:flex;justify-content:space-between;gap:14px;flex-wrap:wrap;font-size:10.5pt;">
          <span><strong>Nom :</strong> __________________________</span>
          <span><strong>Prénom :</strong> ________________________</span>
          <span><strong>Classe :</strong> ____________</span>
          <span><strong>Date :</strong> ___ / ___ / 202__</span>
        </div>
        <div style="margin-top:6px;font-size:10pt;color:#334155;"><strong>Séquence :</strong> ${title}</div>`;
    } else {
      hdr.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <div>
            <span style="display:inline-block;background:#059669;color:#fff;font-weight:800;padding:2px 8px;border-radius:4px;font-size:9pt;margin-right:8px;">CORRIGÉ ENSEIGNANT</span>
            <strong>${escHtml(meta.levelLabel)}${meta.subjectLabel ? ' • ' + escHtml(meta.subjectLabel) : ''} — ${title}</strong>
          </div>
          <span style="font-size:9.5pt;color:#475569;">profpro-mathsciences.fr</span>
        </div>`;
    }
  }

  function printMode(mode) {
    const meta = getPageMeta();
    tagSolutions();
    ensurePrintHeader(mode, meta);

    const prevDetails = Array.from(document.querySelectorAll('details')).map(d => [d, d.open]);
    const prevSols = Array.from(document.querySelectorAll('[data-pp-solution="1"]')).map(el => [
      el,
      el.classList.contains('hidden'),
      el.style.display
    ]);

    document.body.classList.remove('pp-print-student', 'pp-print-teacher');
    if (mode === 'student') {
      document.body.classList.add('pp-print-student');
      prevDetails.forEach(([d]) => { d.open = false; });
    } else {
      document.body.classList.add('pp-print-teacher');
      prevDetails.forEach(([d]) => { d.open = true; });
      prevSols.forEach(([el]) => { el.classList.remove('hidden'); });
    }

    const cleanup = () => {
      document.body.classList.remove('pp-print-student', 'pp-print-teacher');
      prevDetails.forEach(([d, wasOpen]) => { d.open = wasOpen; });
      prevSols.forEach(([el, wasHidden, prevDisp]) => {
        el.classList.toggle('hidden', wasHidden);
        el.style.display = prevDisp;
      });
      window.removeEventListener('afterprint', cleanup);
    };
    window.addEventListener('afterprint', cleanup);
    window.print();
    setTimeout(cleanup, 1500);
  }

  // ---------- P13 : EXPORT WORD MODIFIABLE (.DOC) ----------
  function mathmlToHtml(node) {
    if (!node) return '';
    if (node.nodeType === 3) return escHtml(node.textContent || '');
    if (node.nodeType !== 1) return '';
    const tag = node.tagName.toLowerCase().replace(/^.*:/, '');
    const kids = Array.from(node.children || []);
    const joinKids = () => Array.from(node.childNodes).map(mathmlToHtml).join('');

    switch (tag) {
      case 'math':
      case 'mrow':
      case 'mstyle':
      case 'mpadded':
      case 'mphantom':
      case 'semantics':
        return kids.filter(k => k.tagName.toLowerCase() !== 'annotation').map(mathmlToHtml).join('');
      case 'mi': {
        const txt = (node.textContent || '').trim();
        return txt.length === 1 ? `<i>${escHtml(txt)}</i>` : escHtml(txt);
      }
      case 'mn':
      case 'mtext':
        return escHtml(node.textContent || '');
      case 'mo': {
        const op = (node.textContent || '').trim();
        if (/^[=+\-−×÷<>≤≥≠≈±→⇒⇔]$/.test(op)) return ` ${escHtml(op)} `;
        return escHtml(op);
      }
      case 'msup':
        return `${mathmlToHtml(kids[0])}<sup>${mathmlToHtml(kids[1])}</sup>`;
      case 'msub':
        return `${mathmlToHtml(kids[0])}<sub>${mathmlToHtml(kids[1])}</sub>`;
      case 'msubsup':
        return `${mathmlToHtml(kids[0])}<sub>${mathmlToHtml(kids[1])}</sub><sup>${mathmlToHtml(kids[2])}</sup>`;
      case 'mfrac': {
        const n = mathmlToHtml(kids[0]);
        const d = mathmlToHtml(kids[1]);
        const nPlain = (kids[0]?.textContent || '').trim();
        const dPlain = (kids[1]?.textContent || '').trim();
        const nWrap = nPlain.length > 2 && /[+\-−\s]/.test(nPlain) ? `(${n})` : n;
        const dWrap = dPlain.length > 2 && /[+\-−\s]/.test(dPlain) ? `(${d})` : d;
        return `<span style="white-space:nowrap;">${nWrap} / ${dWrap}</span>`;
      }
      case 'msqrt':
        return `√(${joinKids()})`;
      case 'mroot':
        return `<sup>${mathmlToHtml(kids[1])}</sup>√(${mathmlToHtml(kids[0])})`;
      case 'mover': {
        const base = mathmlToHtml(kids[0]);
        const over = (kids[1]?.textContent || '').trim();
        if (over === '¯' || over === '−' || over === '-' || over === '‾') {
          return `<span style="text-decoration:overline;">${base}</span>`;
        }
        if (over === '→' || over === '⃗') {
          return `<b>${base}</b>&#x20D7;`;
        }
        return base;
      }
      case 'munder':
      case 'munderover':
        return `${mathmlToHtml(kids[0])}<sub>${mathmlToHtml(kids[1])}</sub>${kids[2] ? `<sup>${mathmlToHtml(kids[2])}</sup>` : ''}`;
      case 'mtable':
        return `<table style="border-collapse:collapse;display:inline-table;margin:4px 0;">${kids.map(mathmlToHtml).join('')}</table>`;
      case 'mtr':
        return `<tr>${kids.map(mathmlToHtml).join('')}</tr>`;
      case 'mtd':
        return `<td style="border:1px solid #cbd5e1;padding:2px 6px;">${joinKids()}</td>`;
      default:
        return joinKids();
    }
  }

  function rasterizeSvgToPng(svgEl) {
    return new Promise((resolve) => {
      try {
        const clone = svgEl.cloneNode(true);
        if (!clone.getAttribute('xmlns')) clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
        const rect = svgEl.getBoundingClientRect();
        const vb = (svgEl.getAttribute('viewBox') || '').trim().split(/[\s,]+/).map(Number);
        const w = Math.round(rect.width || vb[2] || 420);
        const h = Math.round(rect.height || vb[3] || 220);
        if (w < 10 || h < 10) return resolve(null);
        clone.setAttribute('width', String(w));
        clone.setAttribute('height', String(h));
        const svgStr = new XMLSerializer().serializeToString(clone);
        const blob = new Blob([svgStr], { type: 'image/svg+xml;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const img = new Image();
        img.onload = () => {
          try {
            const canvas = document.createElement('canvas');
            const scale = 2;
            canvas.width = w * scale;
            canvas.height = h * scale;
            const ctx = canvas.getContext('2d');
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.scale(scale, scale);
            ctx.drawImage(img, 0, 0, w, h);
            URL.revokeObjectURL(url);
            resolve({ dataUrl: canvas.toDataURL('image/png'), width: Math.min(w, 560), height: Math.round(h * Math.min(w, 560) / w) });
          } catch (_) {
            URL.revokeObjectURL(url);
            resolve(null);
          }
        };
        img.onerror = () => { URL.revokeObjectURL(url); resolve(null); };
        img.src = url;
      } catch (_) {
        resolve(null);
      }
    });
  }

  async function exportWord(mode) {
    const meta = getPageMeta();
    tagSolutions();
    showToast(mode === 'student' ? 'Préparation du fichier Word Élève (.doc)...' : 'Préparation du fichier Word Corrigé (.doc)...');

    const source = document.querySelector('main') || document.body;

    // Pré-rasteriser les SVG schémas depuis le DOM réel (pour qu'ils aient des dimensions réelles)
    const realSvgs = Array.from(source.querySelectorAll('svg'));
    const svgPngs = await Promise.all(realSvgs.map(svg => rasterizeSvgToPng(svg)));

    const clone = source.cloneNode(true);

    // Remplacer les SVG dans le clone par des images PNG compatibles Word
    const clonedSvgs = Array.from(clone.querySelectorAll('svg'));
    clonedSvgs.forEach((svg, idx) => {
      const png = svgPngs[idx];
      if (png && png.dataUrl) {
        const img = document.createElement('img');
        img.src = png.dataUrl;
        img.width = png.width;
        img.height = png.height;
        img.style.cssText = 'display:block;margin:8px auto;border:1px solid #cbd5e1;';
        svg.replaceWith(img);
      } else {
        svg.remove();
      }
    });

    // Supprimer les éléments non pertinents dans Word
    clone.querySelectorAll('#pp-topbar, #pp-profbar, #pp-bottom-nav, #pp-print-header, #pp-timer-widget, #pp-toast, .no-print, .pp-no-print, script, style, iframe, button, input[type="range"]').forEach(el => el.remove());

    // Remplacer les simulateurs Canvas par un encadré propre
    clone.querySelectorAll('canvas').forEach(cv => {
      const box = document.createElement('p');
      box.style.cssText = 'border:1px dashed #64748b;background:#f8fafc;padding:10px;text-align:center;color:#334155;font-style:italic;';
      box.textContent = '[Simulation interactive HTML5 disponible en ligne sur profpro-mathsciences.fr]';
      cv.replaceWith(box);
    });

    // Aplatir les Flashcards 3D pour Word
    clone.querySelectorAll('.card-flip').forEach(flip => {
      const faces = flip.querySelectorAll('.backface-hidden');
      if (faces.length >= 2) {
        const box = document.createElement('div');
        box.style.cssText = 'border:1px solid #cbd5e1;padding:8px 12px;margin:8px 0;background:#ffffff;';
        const q = document.createElement('p');
        q.innerHTML = '<strong>Question :</strong> ' + faces[0].innerHTML;
        box.appendChild(q);
        if (mode === 'teacher') {
          const r = document.createElement('p');
          r.style.cssText = 'border-left:3px solid #059669;padding-left:8px;color:#065f46;margin-top:6px;';
          r.innerHTML = '<strong>Réponse :</strong> ' + faces[1].innerHTML;
          box.appendChild(r);
        } else {
          const line = document.createElement('p');
          line.style.cssText = 'color:#94a3b8;margin-top:6px;';
          line.textContent = 'Réponse : ____________________________________________________________';
          box.appendChild(line);
        }
        const wrapper = flip.closest('.perspective-1000') || flip;
        wrapper.replaceWith(box);
      }
    });

    // Traitement des corrigés (Élève vs Corrigé Prof)
    if (mode === 'student') {
      clone.querySelectorAll('[data-pp-solution="1"], .print-correction, .solution-block, .eval-correction').forEach(el => el.remove());
      clone.querySelectorAll('details').forEach(det => {
        const sum = (det.querySelector('summary')?.textContent || '').toLowerCase();
        if (/corrig|solut|r[eé]pons|aide|indice|bar[eè]me/.test(sum)) det.remove();
      });
    } else {
      clone.querySelectorAll('[data-pp-solution="1"], .print-correction, .solution-block, .eval-correction').forEach(el => {
        el.classList.remove('hidden');
        el.removeAttribute('hidden');
        el.style.cssText = 'display:block;border-left:4px solid #059669;background:#f0fdf4;padding:8px 12px;margin:8px 0;color:#064e3b;';
      });
      clone.querySelectorAll('details').forEach(det => {
        const div = document.createElement('div');
        div.style.cssText = 'border-left:4px solid #059669;background:#f0fdf4;padding:8px 12px;margin:8px 0;';
        div.innerHTML = det.innerHTML.replace(/<\/?summary[^>]*>/gi, (m) => m.startsWith('</') ? '</strong></p>' : '<p><strong>');
        det.replaceWith(div);
      });
    }

    // Conversion propre des formules MathJax en HTML éditable Word
    clone.querySelectorAll('mjx-container').forEach(mjx => {
      const mml = mjx.querySelector('mjx-assistive-mml math') || mjx.querySelector('math');
      const isDisplay = mjx.getAttribute('display') === 'true';
      const wrapper = document.createElement(isDisplay ? 'p' : 'span');
      if (isDisplay) wrapper.style.cssText = 'text-align:center;font-weight:bold;margin:8px 0;';
      if (mml) {
        wrapper.innerHTML = mathmlToHtml(mml);
      } else {
        wrapper.textContent = (mjx.textContent || '').trim();
      }
      mjx.replaceWith(wrapper);
    });

    // Nettoyage des icônes FontAwesome (inutiles dans Word)
    clone.querySelectorAll('i.fa-solid, i.fa-regular, i.fa-brands').forEach(i => i.remove());

    const docTitle = `${meta.levelLabel}${meta.subjectLabel ? ' - ' + meta.subjectLabel : ''} - ${meta.seqTitle || meta.pageTitle}`;
    const headerTable = mode === 'student'
      ? `<table style="width:100%;border-collapse:collapse;margin-bottom:14pt;border:1.5pt solid #1e293b;">
          <tr>
            <td style="border:1pt solid #94a3b8;padding:6pt;width:50%;"><strong>Établissement / Lycée :</strong> ___________________________</td>
            <td style="border:1pt solid #94a3b8;padding:6pt;width:50%;"><strong>Enseignant :</strong> __________________________________</td>
          </tr>
          <tr>
            <td style="border:1pt solid #94a3b8;padding:6pt;"><strong>Nom &amp; Prénom :</strong> ________________________________</td>
            <td style="border:1pt solid #94a3b8;padding:6pt;"><strong>Classe :</strong> _______________ &nbsp;&nbsp; <strong>Date :</strong> ___/___/202__</td>
          </tr>
          <tr style="background:#eef2ff;">
            <td colspan="2" style="border:1pt solid #94a3b8;padding:6pt;text-align:center;">
              <strong style="font-size:12pt;color:#1e1b4b;">${escHtml(docTitle)} (${escHtml(meta.moduleLabel)})</strong>
            </td>
          </tr>
        </table>`
      : `<table style="width:100%;border-collapse:collapse;margin-bottom:14pt;border:1.5pt solid #059669;">
          <tr style="background:#ecfdf5;">
            <td style="padding:8pt;color:#065f46;">
              <strong style="font-size:12pt;">CORRIGÉ ENSEIGNANT — ${escHtml(docTitle)}</strong><br>
              <span style="font-size:9pt;color:#047857;">Document modifiable Word généré depuis profpro-mathsciences.fr</span>
            </td>
          </tr>
        </table>`;

    const wordHtml = `\ufeff<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">
<head>
  <meta charset="utf-8">
  <title>${escHtml(docTitle)}</title>
  <!--[if gte mso 9]><xml><w:WordDocument><w:View>Print</w:View><w:Zoom>100</w:Zoom><w:DoNotOptimizeForBrowser/></w:WordDocument></xml><![endif]-->
  <style>
    @page { size: A4; margin: 1.6cm 1.6cm 1.6cm 1.6cm; }
    body { font-family: Calibri, Arial, sans-serif; font-size: 11pt; color: #1e293b; line-height: 1.45; }
    h1 { font-size: 16pt; color: #0f172a; margin: 10pt 0 6pt; }
    h2 { font-size: 13.5pt; color: #1e3a8a; border-bottom: 1pt solid #cbd5e1; padding-bottom: 3pt; margin: 14pt 0 6pt; }
    h3 { font-size: 11.5pt; color: #0f172a; margin: 10pt 0 4pt; }
    p { margin: 4pt 0; }
    ul, ol { margin: 4pt 0 6pt 18pt; }
    table { width: 100%; border-collapse: collapse; margin: 8pt 0; }
    th, td { border: 1pt solid #94a3b8; padding: 4pt 6pt; text-align: left; }
    th { background: #f1f5f9; font-weight: bold; }
    .definition-box { border-left: 4pt solid #3b82f6; background: #eff6ff; padding: 6pt 10pt; margin: 8pt 0; }
    .propriete-box { border-left: 4pt solid #10b981; background: #ecfdf5; padding: 6pt 10pt; margin: 8pt 0; }
    .methode-box { border-left: 4pt solid #8b5cf6; background: #f5f3ff; padding: 6pt 10pt; margin: 8pt 0; }
    .exemple-box { border-left: 4pt solid #f59e0b; background: #fffbeb; padding: 6pt 10pt; margin: 8pt 0; }
    section, article { margin-bottom: 10pt; }
  </style>
</head>
<body>
  ${headerTable}
  ${clone.innerHTML}
  <p style="margin-top:18pt;border-top:1pt solid #cbd5e1;padding-top:6pt;font-size:8.5pt;color:#64748b;text-align:center;">
    Ressource pédagogique libre — profpro-mathsciences.fr • Librement modifiable pour usage en classe
  </p>
</body>
</html>`;

    const slug = (meta.seqDir.split('/').pop() || meta.file.replace(/\.html$/i, '') || 'fiche')
      .replace(/[^a-z0-9_-]+/gi, '-');
    const filename = `${slug}-${meta.file.replace(/\.html$/i, '')}-${mode === 'student' ? 'eleve' : 'corrige-prof'}.doc`;

    const blob = new Blob([wordHtml], { type: 'application/msword;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    showToast(`Fichier téléchargé : ${filename}`);
  }

  // ---------- P13 : MINUTEUR RITUEL ----------
  const Timer = {
    seconds: 300,
    initial: 300,
    interval: null,
    open() {
      const w = document.getElementById('pp-timer-widget');
      if (w) w.classList.toggle('pp-open');
      this.render();
    },
    set(sec) {
      this.stop();
      this.initial = sec;
      this.seconds = sec;
      this.render();
    },
    add(delta) {
      this.seconds = Math.max(0, this.seconds + delta);
      this.render();
    },
    toggle() {
      if (this.interval) this.stop();
      else this.start();
    },
    start() {
      if (this.seconds <= 0) this.seconds = this.initial;
      if (this.interval) return;
      this.interval = setInterval(() => {
        this.seconds--;
        this.render();
        if (this.seconds <= 0) {
          this.stop();
          this.beep();
          showToast('⏱️ Temps écoulé !');
        }
      }, 1000);
      this.render();
    },
    stop() {
      if (this.interval) {
        clearInterval(this.interval);
        this.interval = null;
      }
      this.render();
    },
    reset() {
      this.stop();
      this.seconds = this.initial;
      this.render();
    },
    beep() {
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        const ctx = new AC();
        [0, 0.25, 0.5].forEach(offset => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.value = offset === 0.5 ? 880 : 660;
          gain.gain.setValueAtTime(0.18, ctx.currentTime + offset);
          gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + offset + 0.22);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(ctx.currentTime + offset);
          osc.stop(ctx.currentTime + offset + 0.22);
        });
      } catch (_) {}
    },
    render() {
      const disp = document.getElementById('pp-timer-display');
      const btn = document.getElementById('pp-timer-play');
      const box = document.getElementById('pp-timer-widget');
      if (disp) {
        const mm = String(Math.floor(this.seconds / 60)).padStart(2, '0');
        const ss = String(this.seconds % 60).padStart(2, '0');
        disp.textContent = `${mm}:${ss}`;
      }
      if (btn) btn.textContent = this.interval ? '⏸ Pause' : '▶ Démarrer';
      if (box) box.classList.toggle('pp-warning', this.seconds > 0 && this.seconds <= 30 && Boolean(this.interval));
    }
  };

  // ---------- TOAST & VIDÉOPROJECTION & MODE PROF ----------
  let toastTimer = null;
  function showToast(msg) {
    let t = document.getElementById('pp-toast');
    if (!t) {
      t = document.createElement('div');
      t.id = 'pp-toast';
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.classList.add('pp-show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('pp-show'), 2600);
  }

  function toggleProfBar() {
    const bar = document.getElementById('pp-profbar');
    const btn = document.getElementById('pp-btn-prof');
    if (!bar) return;
    const open = bar.classList.toggle('pp-open');
    if (btn) btn.classList.toggle('pp-active', open);
    localStorage.setItem(STORAGE_PROF_OPEN, open ? '1' : '0');
  }

  function toggleProjection() {
    const active = document.documentElement.classList.toggle('pp-projection');
    const btn = document.getElementById('pp-btn-proj');
    if (btn) btn.classList.toggle('pp-active', active);
    showToast(active ? 'Mode Vidéoprojection activé (texte agrandi)' : 'Mode Vidéoprojection désactivé');
  }

  // ---------- RENDU DES COMPOSANTS DOM ----------
  function buildStepperHtml(meta) {
    if (!meta || meta.isProgression || !meta.seqDir) return '';
    const files = SEQ_FILES_V3[meta.seqDir];
    if (!files || files.length < 2) return '';
    const completed = Progress.load().completed || {};
    const items = files.map((f, idx) => {
      const info = STEP_META[f] || { icon: '•', short: f.replace('.html', '') };
      const isCur = f === meta.file;
      const isDone = Boolean(completed[meta.seqDir + '/' + f]);
      const cls = 'pp-step' + (isCur ? ' pp-step-current' : '') + (isDone ? ' pp-step-done' : '');
      const check = isDone ? '<span class="pp-step-chk">✓</span>' : `<span class="pp-step-num">${idx + 1}</span>`;
      return `<a href="${escHtml(f)}" class="${cls}"${isCur ? ' aria-current="page"' : ''} title="${escHtml(info.short)}">${check}<span>${info.icon} ${escHtml(info.short)}</span></a>`;
    }).join('<span class="pp-step-arrow" aria-hidden="true">›</span>');
    return `<div class="pp-stepper-inner"><span class="pp-stepper-lbl">Parcours séquence</span>${items}</div>`;
  }

  function refreshStepper(meta) {
    const el = document.getElementById('pp-stepper');
    if (el) el.innerHTML = buildStepperHtml(meta);
  }

  function refreshCompletedUI(meta) {
    refreshStepper(meta);
    const done = Progress.isCompleted(meta.relPath);
    const topBtn = document.getElementById('pp-btn-done');
    if (topBtn) {
      topBtn.classList.toggle('pp-completed', done);
      topBtn.innerHTML = done ? '✓ Maîtrisé' : '○ Maîtrisé ?';
    }
    const card = document.getElementById('pp-completion-card');
    if (card) {
      card.classList.toggle('pp-is-done', done);
      const title = card.querySelector('.pp-completion-title');
      const sub = card.querySelector('.pp-completion-sub');
      const cta = card.querySelector('.pp-completion-cta');
      if (title) title.textContent = done ? 'Module maîtrisé ! Bravo 🎉' : 'Tu as terminé cette séance ?';
      if (sub) sub.textContent = done
        ? 'Ta progression est enregistrée localement sur cet appareil (sans compte).'
        : 'Marque ce module comme maîtrisé pour suivre ton avancement sur l’accueil.';
      if (cta) cta.textContent = done ? '✓ Marqué comme maîtrisé (Annuler)' : '✓ Marquer comme maîtrisé';
    }
  }

  function toggleCompleted() {
    const meta = getPageMeta();
    const nowDone = Progress.toggle(meta);
    refreshCompletedUI(meta);
    showToast(nowDone ? '✓ Module marqué comme maîtrisé !' : 'Module retiré de tes acquis');
  }

  function injectUI(meta) {
    // 1. Topbar unifiée (P11 + P12 + P13 + P14)
    const homeHref = `${meta.rootRel}index.html`;
    const laboHref = `${meta.rootRel}labo/index.html`;
    const progHref = meta.progressionRel ? `${meta.rootRel}${meta.progressionRel}` : homeHref;

    const levelPortalHref = LEVEL_PORTALS[meta.levelSlug] ? `${meta.rootRel}${LEVEL_PORTALS[meta.levelSlug]}` : progHref;
    const bcParts = [];
    if (meta.levelLabel) {
      bcParts.push(`<a href="${escHtml(levelPortalHref)}">${escHtml(meta.levelLabel)}</a>`);
    }
    if (meta.subjectLabel && !meta.isProgression) {
      bcParts.push(`<span class="pp-bc-sep">›</span><a href="${escHtml(progHref)}">${escHtml(meta.subjectLabel)}</a>`);
    }
    if (meta.seqTitle) {
      bcParts.push(`<span class="pp-bc-sep">›</span><span class="pp-bc-current" title="${escHtml(meta.seqTitle)}">${escHtml(meta.seqTitle)}</span>`);
    } else if (meta.moduleLabel) {
      bcParts.push(`<span class="pp-bc-sep">›</span><span class="pp-bc-current">${escHtml(meta.moduleLabel)}</span>`);
    }

    const topbar = document.createElement('div');
    topbar.id = 'pp-topbar';
    topbar.className = 'no-print pp-no-print';
    topbar.innerHTML = `
      <div class="pp-topbar-inner">
        <div class="pp-left">
          <a href="${escHtml(homeHref)}" class="pp-home-link" title="Retour au portail ProfPro Maths-Sciences">
            🏠 Accueil
          </a>
          <nav class="pp-breadcrumb" aria-label="Fil d'Ariane">
            ${bcParts.join('')}
          </nav>
        </div>
        <div class="pp-right">
          ${!meta.isProgression ? `<a href="${escHtml(progHref)}" class="pp-btn" title="Voir toute la progression">📋 Progression</a>` : ''}
          <a href="${escHtml(laboHref)}" class="pp-btn" title="Ouvrir le Labo Virtuel (108 TP)">🧪 Labo</a>
          ${!meta.isProgression ? `<button type="button" id="pp-btn-done" class="pp-btn pp-btn-done" onclick="ProfProUI.toggleCompleted()" title="Enregistrer ce module dans ma progression">○ Maîtrisé ?</button>` : ''}
          <button type="button" id="pp-btn-prof" class="pp-btn pp-btn-prof" onclick="ProfProUI.toggleProfBar()" title="Outils Enseignant : Vidéoprojection, Minuteur, Corrigés &amp; Fascicules PDF">👨‍🏫 Mode Prof</button>
          <button type="button" id="pp-btn-dys" class="pp-btn" onclick="ProfProUI.toggleDyslexic()" title="Activer la police OpenDyslexic">Aa Dys</button>
          <button type="button" id="pp-btn-theme" class="pp-btn" onclick="ProfProUI.toggleTheme()" title="Basculer Clair / Sombre">🌙 Sombre</button>
        </div>
      </div>
      <div id="pp-profbar">
        <div class="pp-profbar-inner">
          <div class="pp-prof-group">
            <span class="pp-prof-label">Outils Prof</span>
            <button type="button" id="pp-btn-proj" class="pp-btn" onclick="ProfProUI.toggleProjection()" title="Agrandir le texte pour le tableau / vidéoprojecteur">📽️ Vidéoprojection</button>
            <button type="button" class="pp-btn" onclick="ProfProUI.Timer.open()" title="Minuteur de rituel (5 / 10 / 15 min)">⏱️ Minuteur</button>
            <button type="button" id="pp-btn-sols" class="pp-btn" onclick="ProfProUI.toggleAllSolutions()" title="Afficher ou masquer tous les corrigés de la page">👁️ Afficher corrigés</button>
          </div>
          <div class="pp-prof-group">
            <a href="${escHtml(meta.rootRel)}prof.html" class="pp-btn" title="Ouvrir l'Espace Enseignant">👨‍🏫 Espace Prof</a>
            <a href="${escHtml(meta.rootRel)}banque-ccf.html" class="pp-btn" title="Ouvrir la Banque CCF &amp; Grille C1–C5">🎯 Banque CCF</a>
            <a href="${escHtml(meta.rootRel)}revisions.html" class="pp-btn" title="Flashcards &amp; Examens Blancs">🧠 Révisions</a>
            <a href="${escHtml(homeHref)}#fascicules" class="pp-btn" style="background:linear-gradient(135deg,#f59e0b,#ea580c);color:#ffffff;border-color:transparent;" title="Accéder aux Fascicules PDF mis en page pour l'impression en classe">📚 Fascicules PDF</a>
          </div>
        </div>
      </div>
      ${!meta.isProgression && SEQ_FILES_V3[meta.seqDir] ? `<nav id="pp-stepper" aria-label="Étapes de la séquence">${buildStepperHtml(meta)}</nav>` : ''}`;

    document.body.insertBefore(topbar, document.body.firstChild);

    // 2. Minuteur Rituel flottant
    const timerEl = document.createElement('div');
    timerEl.id = 'pp-timer-widget';
    timerEl.className = 'no-print pp-no-print';
    timerEl.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
        <strong style="font-size:11px;text-transform:uppercase;letter-spacing:0.06em;color:#a5b4fc;">⏱️ Minuteur Rituel</strong>
        <button type="button" onclick="ProfProUI.Timer.open()" class="pp-btn" style="padding:2px 6px;">✕</button>
      </div>
      <div id="pp-timer-display" class="pp-timer-display">05:00</div>
      <div class="pp-timer-row" style="margin-bottom:6px;">
        <button type="button" class="pp-btn" onclick="ProfProUI.Timer.set(300)">5 min</button>
        <button type="button" class="pp-btn" onclick="ProfProUI.Timer.set(600)">10 min</button>
        <button type="button" class="pp-btn" onclick="ProfProUI.Timer.set(900)">15 min</button>
        <button type="button" class="pp-btn" onclick="ProfProUI.Timer.add(60)">+1m</button>
      </div>
      <div class="pp-timer-row">
        <button type="button" id="pp-timer-play" class="pp-btn pp-active" onclick="ProfProUI.Timer.toggle()">▶ Démarrer</button>
        <button type="button" class="pp-btn" onclick="ProfProUI.Timer.reset()">↺ Reset</button>
      </div>`;
    document.body.appendChild(timerEl);

    // 3. Pied de page Validation Élève + Séquences Précédente / Suivante (hors pages progression)
    if (!meta.isProgression) {
      const bottom = document.createElement('section');
      bottom.id = 'pp-bottom-nav';
      bottom.className = 'no-print pp-no-print';

      const prevHtml = meta.prevSeq
        ? `<a class="pp-seq-link" href="${escHtml(meta.rootRel + meta.prevSeq.d + '/' + meta.prevSeq.f)}">
            <span class="pp-seq-kicker">← Séquence précédente</span>
            <span class="pp-seq-title">${escHtml(meta.prevSeq.t)}</span>
          </a>`
        : `<a class="pp-seq-link" href="${escHtml(homeHref)}">
            <span class="pp-seq-kicker">← Portail principal</span>
            <span class="pp-seq-title">Toutes les formations</span>
          </a>`;

      const centerHtml = `<a class="pp-seq-link pp-seq-center" href="${escHtml(progHref)}">
          <span class="pp-seq-kicker">📋 Repère annuel</span>
          <span class="pp-seq-title">Progression ${escHtml(meta.levelLabel)}</span>
        </a>`;

      const nextHtml = meta.nextSeq
        ? `<a class="pp-seq-link" href="${escHtml(meta.rootRel + meta.nextSeq.d + '/' + meta.nextSeq.f)}" style="text-align:right;">
            <span class="pp-seq-kicker">Séquence suivante →</span>
            <span class="pp-seq-title">${escHtml(meta.nextSeq.t)}</span>
          </a>`
        : `<a class="pp-seq-link" href="${escHtml(laboHref)}" style="text-align:right;">
            <span class="pp-seq-kicker">Expérimentation →</span>
            <span class="pp-seq-title">Ouvrir le Labo Virtuel (108 TP)</span>
          </a>`;

      bottom.innerHTML = `
        <div id="pp-completion-card" class="pp-completion-card">
          <div>
            <p class="pp-completion-title">Tu as terminé cette séance ?</p>
            <p class="pp-completion-sub">Marque ce module comme maîtrisé pour suivre ton avancement sur l’accueil.</p>
          </div>
          <button type="button" class="pp-completion-cta" onclick="ProfProUI.toggleCompleted()">✓ Marquer comme maîtrisé</button>
        </div>
        <div class="pp-seq-nav">${prevHtml}${centerHtml}${nextHtml}</div>`;

      document.body.appendChild(bottom);
    }

    // Restaurer l'ouverture de la barre Prof si l'enseignant l'avait laissée active
    if (localStorage.getItem(STORAGE_PROF_OPEN) === '1') {
      document.getElementById('pp-profbar')?.classList.add('pp-open');
      document.getElementById('pp-btn-prof')?.classList.add('pp-active');
    }

    document.body.classList.add('pp-ui-ready');
    refreshCompletedUI(meta);
  }

  // ---------- P17 : CHRONO RÉGLABLE & RECORD SUR LES 110 PAGES AUTOMATISMES ----------
  function initAutomatismesChrono(meta) {
    if (meta.file !== 'automatismes.html' || document.getElementById('pp-auto-chrono')) return;

    const quizEl = document.getElementById('quiz-container')
      || document.getElementById('qcmOptions')
      || document.getElementById('global-score')
      || document.getElementById('score-display')
      || document.getElementById('scoreDisplay')
      || document.getElementById('score-total');
    const hostSection = quizEl ? quizEl.closest('section') : null;
    const main = document.querySelector('main') || document.body;

    let sec = 300, initSec = 300, timer = null;
    const genHref = `${meta.rootRel}automatismes.html`;

    const bar = document.createElement('div');
    bar.id = 'pp-auto-chrono';
    bar.className = 'no-print pp-no-print';
    bar.innerHTML = `
      <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;">
        <div id="pp-ac-clock" class="pp-ac-clock">05:00</div>
        <div>
          <div style="font-size:10px;font-weight:800;text-transform:uppercase;letter-spacing:0.08em;color:#a5b4fc;">Challenge Chrono Automatismes</div>
          <div style="display:flex;align-items:center;gap:5px;margin-top:4px;flex-wrap:wrap;">
            <button type="button" class="pp-btn" data-ac-set="180">3 min</button>
            <button type="button" class="pp-btn pp-active" data-ac-set="300">5 min</button>
            <button type="button" class="pp-btn" data-ac-set="600">10 min</button>
            <button type="button" id="pp-ac-play" class="pp-btn" style="background:#059669;border-color:#10b981;color:#fff;">▶ Lancer</button>
            <button type="button" id="pp-ac-reset" class="pp-btn">↺ Reset</button>
          </div>
        </div>
      </div>
      <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
        <span id="pp-ac-best" class="pp-ac-best">🏆 Record : —</span>
        <a href="${escHtml(genHref)}" class="pp-ac-gen" title="Ouvrir le générateur d'exercices aléatoires infinis">⚡ Générateur Infini</a>
      </div>`;

    if (hostSection) hostSection.insertBefore(bar, hostSection.firstChild);
    else main.insertBefore(bar, main.firstChild);

    const clockEl = document.getElementById('pp-ac-clock');
    const playBtn = document.getElementById('pp-ac-play');
    const bestEl = document.getElementById('pp-ac-best');

    function renderClock() {
      const m = String(Math.floor(sec / 60)).padStart(2, '0');
      const s = String(sec % 60).padStart(2, '0');
      if (clockEl) clockEl.textContent = `${m}:${s}`;
      if (playBtn) playBtn.textContent = timer ? '⏸ Pause' : '▶ Lancer';
      bar.classList.toggle('pp-warn', sec > 0 && sec <= 30 && Boolean(timer));
    }

    function stop() {
      if (timer) { clearInterval(timer); timer = null; }
      renderClock();
    }

    bar.querySelectorAll('[data-ac-set]').forEach(btn => {
      btn.addEventListener('click', () => {
        stop();
        initSec = Number(btn.getAttribute('data-ac-set')) || 300;
        sec = initSec;
        bar.querySelectorAll('[data-ac-set]').forEach(b => b.classList.toggle('pp-active', b === btn));
        renderClock();
      });
    });

    playBtn?.addEventListener('click', () => {
      if (timer) { stop(); return; }
      if (sec <= 0) sec = initSec;
      timer = setInterval(() => {
        sec--;
        renderClock();
        if (sec <= 0) {
          stop();
          Timer.beep();
          showToast('⏱️ Challenge Chrono terminé !');
        }
      }, 1000);
      renderClock();
    });

    document.getElementById('pp-ac-reset')?.addEventListener('click', () => {
      stop();
      sec = initSec;
      renderClock();
    });

    function renderBest() {
      const saved = Progress.load().scores[meta.relPath];
      if (bestEl) {
        bestEl.textContent = saved ? `🏆 Record : ${saved.best}/${saved.total} (${saved.pct}%)` : '🏆 Record : aucun encore';
      }
    }
    renderBest();

    const scoreTargets = ['score-display', 'global-score', 'scoreDisplay', 'score-total', 'quiz-result']
      .map(id => document.getElementById(id))
      .filter(Boolean);

    const checkScores = () => {
      for (const el of scoreTargets) {
        const txt = (el.textContent || '').replace(/\s+/g, ' ');
        const m = txt.match(/(\d+)\s*\/\s*(\d+)/);
        if (m) {
          const sc = Number(m[1]), tot = Number(m[2]);
          if (tot > 0 && sc > 0 && sc <= tot) {
            const prev = Progress.load().scores[meta.relPath];
            const pct = Math.round((sc / tot) * 100);
            Progress.recordScore(meta.relPath, sc, tot);
            renderBest();
            if (!prev || pct > prev.pct) {
              showToast(`🏆 Nouveau record enregistré : ${sc}/${tot} !`);
            }
          }
        }
      }
    };

    if (typeof MutationObserver !== 'undefined' && scoreTargets.length > 0) {
      const obs = new MutationObserver(checkScores);
      scoreTargets.forEach(t => obs.observe(t, { childList: true, subtree: true, characterData: true }));
    }
  }

  // ---------- P23 : AUTO-TYPESET MATHJAX SUR TOUT CONTENU DYNAMIQUE ----------
  function initAutoMathJax() {
    if (typeof MutationObserver === 'undefined' || !document.body) return;
    let pending = new Set();
    let timer = null;
    const flush = () => {
      timer = null;
      if (!window.MathJax || typeof window.MathJax.typesetPromise !== 'function') {
        pending.clear();
        return;
      }
      const nodes = [...pending].filter(el => el && el.isConnected && !el.closest('mjx-container'));
      pending.clear();
      if (!nodes.length) return;
      try {
        window.MathJax.typesetPromise(nodes).catch(() => {});
      } catch (_) {}
    };
    const obs = new MutationObserver(mutations => {
      for (const m of mutations) {
        const target = m.target && m.target.nodeType === 1 ? m.target : (m.target && m.target.parentElement);
        if (!target || target.closest('mjx-container') || target.closest('#pp-topbar') || target.closest('#pp-timer-widget')) continue;
        const txt = target.textContent || '';
        if (/(?:\$[^$\n]+\$|\\\([\s\S]+?\\\)|\\\[[\s\S]+?\\\])/.test(txt)) {
          pending.add(target);
        }
      }
      if (pending.size > 0 && !timer) {
        timer = setTimeout(flush, 60);
      }
    });
    obs.observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  function init() {
    if (document.getElementById('pp-topbar')) return;
    const meta = getPageMeta();

    // Charger la feuille CSS si pas déjà présente dans <head>
    if (!document.querySelector('link[href*="profpro-ui.css"]')) {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = `${meta.rootRel}assets/profpro-ui.css`;
      document.head.appendChild(link);
    }

    // Détecter les 4 TP nativement sombres avant d'appliquer profpro-dark
    if (detectNativeDark()) {
      document.documentElement.dataset.ppNativeDark = '1';
    }
    applyThemeFromStorage();
    applyDyslexicFromStorage();
    initAutoMathJax();

    // En iframe (ex: visionneuse du Labo), synchroniser thème/dys sans encombrer le canvas
    let inIframe = false;
    try { inIframe = window.self !== window.top; } catch (_) { inIframe = true; }
    if (inIframe) return;

    injectUI(meta);
    initAutomatismesChrono(meta);
    tagSolutions();
    Progress.recordVisit(meta);
  }

  window.ProfProUI = {
    getPageMeta,
    Progress,
    Timer,
    toggleTheme,
    toggleDyslexic,
    toggleProfBar,
    toggleProjection,
    toggleAllSolutions,
    setSolutionsVisible,
    printMode,
    exportWord,
    toggleCompleted,
    recordScore(score, total) {
      const meta = getPageMeta();
      Progress.recordScore(meta.relPath, score, total);
    },
    tagSolutions
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
