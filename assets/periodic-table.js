/**
 * ProfPro Maths-Sciences — Tableau Périodique IUPAC Complet (118 éléments)
 * Grille officielle 18 colonnes × 7 périodes + Lanthanides (57–71) & Actinides (89–103),
 * 10 familles chimiques exactes, fiche détaillée avec modèle de Bohr SVG,
 * filtre Programme LP/Bac Pro et calculateur de masse molaire moléculaire.
 */
(function () {
  'use strict';

  const FAMILIES = {
    'alkali':          { label: 'Alcalins',              bg: 'bg-rose-100 dark:bg-rose-950/70',      border: 'border-rose-300 dark:border-rose-700',      text: 'text-rose-800 dark:text-rose-200',      dot: '#e11d48' },
    'alkaline-earth':  { label: 'Alcalino-terreux',      bg: 'bg-orange-100 dark:bg-orange-950/70',  border: 'border-orange-300 dark:border-orange-700',  text: 'text-orange-800 dark:text-orange-200',  dot: '#ea580c' },
    'transition':      { label: 'Métaux de transition',  bg: 'bg-sky-100 dark:bg-sky-950/70',        border: 'border-sky-300 dark:border-sky-700',        text: 'text-sky-800 dark:text-sky-200',        dot: '#0284c7' },
    'post-transition': { label: 'Métaux pauvres',        bg: 'bg-teal-100 dark:bg-teal-950/70',      border: 'border-teal-300 dark:border-teal-700',      text: 'text-teal-800 dark:text-teal-200',      dot: '#0d9488' },
    'metalloid':       { label: 'Métalloïdes',           bg: 'bg-amber-100 dark:bg-amber-950/70',    border: 'border-amber-300 dark:border-amber-700',    text: 'text-amber-900 dark:text-amber-200',    dot: '#d97706' },
    'non-metal':       { label: 'Non-métaux',            bg: 'bg-emerald-100 dark:bg-emerald-950/70',border: 'border-emerald-300 dark:border-emerald-700',text: 'text-emerald-800 dark:text-emerald-200',dot: '#059669' },
    'halogen':         { label: 'Halogènes',             bg: 'bg-cyan-100 dark:bg-cyan-950/70',      border: 'border-cyan-300 dark:border-cyan-700',      text: 'text-cyan-800 dark:text-cyan-200',      dot: '#0891b2' },
    'noble-gas':       { label: 'Gaz nobles',            bg: 'bg-violet-100 dark:bg-violet-950/70',  border: 'border-violet-300 dark:border-violet-700',  text: 'text-violet-800 dark:text-violet-200',  dot: '#7c3aed' },
    'lanthanide':      { label: 'Lanthanides',           bg: 'bg-pink-100 dark:bg-pink-950/70',      border: 'border-pink-300 dark:border-pink-700',      text: 'text-pink-800 dark:text-pink-200',      dot: '#db2777' },
    'actinide':        { label: 'Actinides',             bg: 'bg-fuchsia-100 dark:bg-fuchsia-950/70',border: 'border-fuchsia-300 dark:border-fuchsia-700',text: 'text-fuchsia-800 dark:text-fuchsia-200',dot: '#c026d3' }
  };

  // Éléments clés des programmes CAP / Bac Pro / BTS
  const LP_CORE_Z = new Set([1,2,3,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,22,24,25,26,27,28,29,30,35,47,50,53,74,78,79,80,82,92]);

  // Métadonnées pédagogiques enrichies (ions usuels + usage industriel / LP)
  const EXTRA = {
    1:  { ion: 'H⁺', config: '1s¹', use: 'Piles à combustible, acides (pH), hydrogène décarboné.' },
    2:  { ion: 'Aucun (stable)', config: '1s²', use: 'Soudage TIG/MIG (gaz protecteur), cryogénie IRM.' },
    3:  { ion: 'Li⁺', config: '[He] 2s¹', use: 'Batteries Li-ion (véhicules électriques, mobilité urbaine).' },
    4:  { ion: 'Be²⁺', config: '[He] 2s²', use: 'Alliages aéronautiques cuivre-béryllium non étincelants.' },
    5:  { ion: '—', config: '[He] 2s² 2p¹', use: 'Verres borosilicatés (Pyrex de laboratoire), fibre de verre.' },
    6:  { ion: 'Covalent (4 liaisons)', config: '[He] 2s² 2p²', use: 'Aciers, polymères, composites carbone, combustion.' },
    7:  { ion: 'N³⁻ / NH₄⁺ / NO₃⁻', config: '[He] 2s² 2p³', use: '78 % de l’air, soudage, ammoniac, engrais, inertage.' },
    8:  { ion: 'O²⁻', config: '[He] 2s² 2p⁴', use: '21 % de l’air, combustion, oxydation/corrosion, chalumeau oxyacétylénique.' },
    9:  { ion: 'F⁻', config: '[He] 2s² 2p⁵', use: 'Téflon (PTFE), fluides frigorigènes, dentifrice.' },
    10: { ion: 'Aucun (stable)', config: '[He] 2s² 2p⁶', use: 'Enseignes lumineuses, lasers He-Ne (TP optique).' },
    11: { ion: 'Na⁺', config: '[Ne] 3s¹', use: 'Sel NaCl, soude NaOH, lampes à vapeur de sodium.' },
    12: { ion: 'Mg²⁺', config: '[Ne] 3s²', use: 'Alliages légers auto/aéro, anodes sacrificielles anticorrosion.' },
    13: { ion: 'Al³⁺', config: '[Ne] 3s² 3p¹', use: 'Menuiserie, carrosserie, câbles HT, chaudronnerie légère.' },
    14: { ion: 'Covalent', config: '[Ne] 3s² 3p²', use: 'Semi-conducteurs, puces électroniques, panneaux photovoltaïques, verre.' },
    15: { ion: 'PO₄³⁻', config: '[Ne] 3s² 3p³', use: 'Engrais, acide phosphorique (dérouillant), LED.' },
    16: { ion: 'S²⁻ / SO₄²⁻', config: '[Ne] 3s² 3p⁴', use: 'Acide sulfurique (batteries au plomb), vulcanisation du caoutchouc.' },
    17: { ion: 'Cl⁻', config: '[Ne] 3s² 3p⁵', use: 'Eau de Javel, PVC, acide chlorhydrique HCl, traitement de l’eau.' },
    18: { ion: 'Aucun (stable)', config: '[Ne] 3s² 3p⁶', use: 'Gaz de protection en soudage TIG/MIG-MAG, double vitrage isolant.' },
    19: { ion: 'K⁺', config: '[Ar] 4s¹', use: 'Potasse KOH, engrais, permanganate de potassium (titrages).' },
    20: { ion: 'Ca²⁺', config: '[Ar] 4s²', use: 'Calcaire CaCO₃, ciment, plâtre, dureté de l’eau.' },
    22: { ion: 'Ti⁴⁺', config: '[Ar] 3d² 4s²', use: 'Aéronautique, prothèses médicales, haute résistance corrosion.' },
    24: { ion: 'Cr³⁺', config: '[Ar] 3d⁵ 4s¹', use: 'Aciers inoxydables (>10,5 % Cr), chromage anticorrosion.' },
    25: { ion: 'Mn²⁺ / MnO₄⁻', config: '[Ar] 3d⁵ 4s²', use: 'Aciers résistants à l’usure, piles alcalines, dosages redox.' },
    26: { ion: 'Fe²⁺ / Fe³⁺', config: '[Ar] 3d⁶ 4s²', use: 'Aciers, fontes, tôles magnétiques de transformateurs et moteurs.' },
    27: { ion: 'Co²⁺', config: '[Ar] 3d⁷ 4s²', use: 'Cathodes batteries Li-ion, outils de coupe HSS-Co, aimants.' },
    28: { ion: 'Ni²⁺', config: '[Ar] 3d⁸ 4s²', use: 'Aciers inox austénitiques (304L/316L), accumulateurs NiMH.' },
    29: { ion: 'Cu²⁺', config: '[Ar] 3d¹⁰ 4s¹', use: 'Conducteurs électriques (MELEC), bobinages moteurs, tuyauterie, laiton.' },
    30: { ion: 'Zn²⁺', config: '[Ar] 3d¹⁰ 4s²', use: 'Galvanisation de l’acier, anodes sacrificielles, piles salines/alcalines.' },
    35: { ion: 'Br⁻', config: '[Ar] 3d¹⁰ 4s² 4p⁵', use: 'Retardateurs de flamme, seul non-métal liquide à 20 °C.' },
    47: { ion: 'Ag⁺', config: '[Kr] 4d¹⁰ 5s¹', use: 'Meilleur conducteur électrique/thermique, contacts relais, brasure.' },
    50: { ion: 'Sn²⁺ / Sn⁴⁺', config: '[Kr] 4d¹⁰ 5s² 5p²', use: 'Brasure électronique (sans plomb), bronze (Cu-Sn), fer-blanc.' },
    53: { ion: 'I⁻', config: '[Kr] 4d¹⁰ 5s² 5p⁵', use: 'Détection d’amidon, dosages redox (diiode I₂), lampes halogènes.' },
    74: { ion: '—', config: '[Xe] 4f¹⁴ 5d⁴ 6s²', use: 'Électrodes de soudage TIG, carbure de tungstène (outils d’usinage).' },
    78: { ion: 'Pt²⁺', config: '[Xe] 4f¹⁴ 5d⁹ 6s¹', use: 'Pots catalytiques, sondes de température Pt100, piles à combustible.' },
    79: { ion: 'Au⁺ / Au³⁺', config: '[Xe] 4f¹⁴ 5d¹⁰ 6s¹', use: 'Connectique électronique inoxydable, microélectronique.' },
    80: { ion: 'Hg²⁺', config: '[Xe] 4f¹⁴ 5d¹⁰ 6s²', use: 'Seul métal liquide à 20 °C (toxique, réglementé RoHS).' },
    82: { ion: 'Pb²⁺', config: '[Xe] 4f¹⁴ 5d¹⁰ 6s² 6p²', use: 'Batteries de démarrage automobile 12 V, radioprotection.' },
    92: { ion: 'U⁴⁺', config: '[Rn] 5f³ 6d¹ 7s²', use: 'Combustible nucléaire (production d’électricité bas carbone).' }
  };

  // [z, symbol, nameFr, atomicMass, cat, col(1-18), row(1-10), period(1-7), group(1-18|0), state('S'|'L'|'G'|'X'), en(Pauling|null), meltC(num|null), boilC(num|null), shells]
  const RAW = [
    [1,'H','Hydrogène',1.008,'non-metal',1,1,1,1,'G',2.20,-259.2,-252.9,[1]],
    [2,'He','Hélium',4.0026,'noble-gas',18,1,1,18,'G',null,-272.2,-268.9,[2]],

    [3,'Li','Lithium',6.94,'alkali',1,2,2,1,'S',0.98,180.5,1342,[2,1]],
    [4,'Be','Béryllium',9.0122,'alkaline-earth',2,2,2,2,'S',1.57,1287,2469,[2,2]],
    [5,'B','Bore',10.81,'metalloid',13,2,2,13,'S',2.04,2076,3927,[2,3]],
    [6,'C','Carbone',12.011,'non-metal',14,2,2,14,'S',2.55,3550,4027,[2,4]],
    [7,'N','Azote',14.007,'non-metal',15,2,2,15,'G',3.04,-210.0,-195.8,[2,5]],
    [8,'O','Oxygène',15.999,'non-metal',16,2,2,16,'G',3.44,-218.8,-183.0,[2,6]],
    [9,'F','Fluor',18.998,'halogen',17,2,2,17,'G',3.98,-219.7,-188.1,[2,7]],
    [10,'Ne','Néon',20.180,'noble-gas',18,2,2,18,'G',null,-248.6,-246.1,[2,8]],

    [11,'Na','Sodium',22.990,'alkali',1,3,3,1,'S',0.93,97.8,883,[2,8,1]],
    [12,'Mg','Magnésium',24.305,'alkaline-earth',2,3,3,2,'S',1.31,650,1091,[2,8,2]],
    [13,'Al','Aluminium',26.982,'post-transition',13,3,3,13,'S',1.61,660.3,2519,[2,8,3]],
    [14,'Si','Silicium',28.085,'metalloid',14,3,3,14,'S',1.90,1414,3265,[2,8,4]],
    [15,'P','Phosphore',30.974,'non-metal',15,3,3,15,'S',2.19,44.2,280.5,[2,8,5]],
    [16,'S','Soufre',32.06,'non-metal',16,3,3,16,'S',2.58,115.2,444.6,[2,8,6]],
    [17,'Cl','Chlore',35.45,'halogen',17,3,3,17,'G',3.16,-101.5,-34.0,[2,8,7]],
    [18,'Ar','Argon',39.948,'noble-gas',18,3,3,18,'G',null,-189.3,-185.8,[2,8,8]],

    [19,'K','Potassium',39.098,'alkali',1,4,4,1,'S',0.82,63.5,759,[2,8,8,1]],
    [20,'Ca','Calcium',40.078,'alkaline-earth',2,4,4,2,'S',1.00,842,1484,[2,8,8,2]],
    [21,'Sc','Scandium',44.956,'transition',3,4,4,3,'S',1.36,1541,2836,[2,8,9,2]],
    [22,'Ti','Titane',47.867,'transition',4,4,4,4,'S',1.54,1668,3287,[2,8,10,2]],
    [23,'V','Vanadium',50.942,'transition',5,4,4,5,'S',1.63,1910,3407,[2,8,11,2]],
    [24,'Cr','Chrome',51.996,'transition',6,4,4,6,'S',1.66,1907,2671,[2,8,13,1]],
    [25,'Mn','Manganèse',54.938,'transition',7,4,4,7,'S',1.55,1246,2061,[2,8,13,2]],
    [26,'Fe','Fer',55.845,'transition',8,4,4,8,'S',1.83,1538,2862,[2,8,14,2]],
    [27,'Co','Cobalt',58.933,'transition',9,4,4,9,'S',1.88,1495,2927,[2,8,15,2]],
    [28,'Ni','Nickel',58.693,'transition',10,4,4,10,'S',1.91,1455,2913,[2,8,16,2]],
    [29,'Cu','Cuivre',63.546,'transition',11,4,4,11,'S',1.90,1084.6,2562,[2,8,18,1]],
    [30,'Zn','Zinc',65.38,'transition',12,4,4,12,'S',1.65,419.5,907,[2,8,18,2]],
    [31,'Ga','Gallium',69.723,'post-transition',13,4,4,13,'S',1.81,29.8,2400,[2,8,18,3]],
    [32,'Ge','Germanium',72.630,'metalloid',14,4,4,14,'S',2.01,938.3,2833,[2,8,18,4]],
    [33,'As','Arsenic',74.922,'metalloid',15,4,4,15,'S',2.18,817,614,[2,8,18,5]],
    [34,'Se','Sélénium',78.971,'non-metal',16,4,4,16,'S',2.55,221,685,[2,8,18,6]],
    [35,'Br','Brome',79.904,'halogen',17,4,4,17,'L',2.96,-7.2,58.8,[2,8,18,7]],
    [36,'Kr','Krypton',83.798,'noble-gas',18,4,4,18,'G',3.00,-157.4,-153.2,[2,8,18,8]],

    [37,'Rb','Rubidium',85.468,'alkali',1,5,5,1,'S',0.82,39.3,688,[2,8,18,8,1]],
    [38,'Sr','Strontium',87.62,'alkaline-earth',2,5,5,2,'S',0.95,777,1382,[2,8,18,8,2]],
    [39,'Y','Yttrium',88.906,'transition',3,5,5,3,'S',1.22,1526,3336,[2,8,18,9,2]],
    [40,'Zr','Zirconium',91.224,'transition',4,5,5,4,'S',1.33,1855,4409,[2,8,18,10,2]],
    [41,'Nb','Niobium',92.906,'transition',5,5,5,5,'S',1.60,2477,4744,[2,8,18,12,1]],
    [42,'Mo','Molybdène',95.95,'transition',6,5,5,6,'S',2.16,2623,4639,[2,8,18,13,1]],
    [43,'Tc','Technétium',98,'transition',7,5,5,7,'S',1.90,2157,4265,[2,8,18,13,2]],
    [44,'Ru','Ruthénium',101.07,'transition',8,5,5,8,'S',2.20,2334,4150,[2,8,18,15,1]],
    [45,'Rh','Rhodium',102.91,'transition',9,5,5,9,'S',2.28,1964,3695,[2,8,18,16,1]],
    [46,'Pd','Palladium',106.42,'transition',10,5,5,10,'S',2.20,1554.9,2963,[2,8,18,18]],
    [47,'Ag','Argent',107.87,'transition',11,5,5,11,'S',1.93,961.8,2162,[2,8,18,18,1]],
    [48,'Cd','Cadmium',112.41,'transition',12,5,5,12,'S',1.69,321.1,767,[2,8,18,18,2]],
    [49,'In','Indium',114.82,'post-transition',13,5,5,13,'S',1.78,156.6,2072,[2,8,18,18,3]],
    [50,'Sn','Étain',118.71,'post-transition',14,5,5,14,'S',1.96,231.9,2602,[2,8,18,18,4]],
    [51,'Sb','Antimoine',121.76,'metalloid',15,5,5,15,'S',2.05,630.6,1587,[2,8,18,18,5]],
    [52,'Te','Tellure',127.60,'metalloid',16,5,5,16,'S',2.10,449.5,988,[2,8,18,18,6]],
    [53,'I','Iode',126.90,'halogen',17,5,5,17,'S',2.66,113.7,184.3,[2,8,18,18,7]],
    [54,'Xe','Xénon',131.29,'noble-gas',18,5,5,18,'G',2.60,-111.8,-108.1,[2,8,18,18,8]],

    [55,'Cs','Césium',132.91,'alkali',1,6,6,1,'S',0.79,28.5,671,[2,8,18,18,8,1]],
    [56,'Ba','Baryum',137.33,'alkaline-earth',2,6,6,2,'S',0.89,727,1897,[2,8,18,18,8,2]],

    [57,'La','Lanthane',138.91,'lanthanide',4,9,6,3,'S',1.10,920,3464,[2,8,18,18,9,2]],
    [58,'Ce','Cérium',140.12,'lanthanide',5,9,6,0,'S',1.12,795,3443,[2,8,18,19,9,2]],
    [59,'Pr','Praséodyme',140.91,'lanthanide',6,9,6,0,'S',1.13,935,3520,[2,8,18,21,8,2]],
    [60,'Nd','Néodyme',144.24,'lanthanide',7,9,6,0,'S',1.14,1024,3074,[2,8,18,22,8,2]],
    [61,'Pm','Prométhium',145,'lanthanide',8,9,6,0,'S',1.13,1042,3000,[2,8,18,23,8,2]],
    [62,'Sm','Samarium',150.36,'lanthanide',9,9,6,0,'S',1.17,1072,1794,[2,8,18,24,8,2]],
    [63,'Eu','Europium',151.96,'lanthanide',10,9,6,0,'S',1.20,826,1529,[2,8,18,25,8,2]],
    [64,'Gd','Gadolinium',157.25,'lanthanide',11,9,6,0,'S',1.20,1312,3273,[2,8,18,25,9,2]],
    [65,'Tb','Terbium',158.93,'lanthanide',12,9,6,0,'S',1.20,1356,3230,[2,8,18,27,8,2]],
    [66,'Dy','Dysprosium',162.50,'lanthanide',13,9,6,0,'S',1.22,1407,2567,[2,8,18,28,8,2]],
    [67,'Ho','Holmium',164.93,'lanthanide',14,9,6,0,'S',1.23,1461,2700,[2,8,18,29,8,2]],
    [68,'Er','Erbium',167.26,'lanthanide',15,9,6,0,'S',1.24,1529,2868,[2,8,18,30,8,2]],
    [69,'Tm','Thulium',168.93,'lanthanide',16,9,6,0,'S',1.25,1545,1950,[2,8,18,31,8,2]],
    [70,'Yb','Ytterbium',173.05,'lanthanide',17,9,6,0,'S',1.10,824,1196,[2,8,18,32,8,2]],
    [71,'Lu','Lutécium',174.97,'lanthanide',18,9,6,0,'S',1.27,1652,3402,[2,8,18,32,9,2]],

    [72,'Hf','Hafnium',178.49,'transition',4,6,6,4,'S',1.30,2233,4603,[2,8,18,32,10,2]],
    [73,'Ta','Tantale',180.95,'transition',5,6,6,5,'S',1.50,3017,5458,[2,8,18,32,11,2]],
    [74,'W','Tungstène',183.84,'transition',6,6,6,6,'S',2.36,3422,5555,[2,8,18,32,12,2]],
    [75,'Re','Rhénium',186.21,'transition',7,6,6,7,'S',1.90,3186,5596,[2,8,18,32,13,2]],
    [76,'Os','Osmium',190.23,'transition',8,6,6,8,'S',2.20,3033,5012,[2,8,18,32,14,2]],
    [77,'Ir','Iridium',192.22,'transition',9,6,6,9,'S',2.20,2446,4428,[2,8,18,32,15,2]],
    [78,'Pt','Platine',195.08,'transition',10,6,6,10,'S',2.28,1768.3,3825,[2,8,18,32,17,1]],
    [79,'Au','Or',196.97,'transition',11,6,6,11,'S',2.54,1064.2,2856,[2,8,18,32,18,1]],
    [80,'Hg','Mercure',200.59,'transition',12,6,6,12,'L',2.00,-38.8,356.7,[2,8,18,32,18,2]],
    [81,'Tl','Thallium',204.38,'post-transition',13,6,6,13,'S',1.62,304,1473,[2,8,18,32,18,3]],
    [82,'Pb','Plomb',207.2,'post-transition',14,6,6,14,'S',2.33,327.5,1749,[2,8,18,32,18,4]],
    [83,'Bi','Bismuth',208.98,'post-transition',15,6,6,15,'S',2.02,271.4,1564,[2,8,18,32,18,5]],
    [84,'Po','Polonium',209,'metalloid',16,6,6,16,'S',2.00,254,962,[2,8,18,32,18,6]],
    [85,'At','Astate',210,'halogen',17,6,6,17,'S',2.20,302,337,[2,8,18,32,18,7]],
    [86,'Rn','Radon',222,'noble-gas',18,6,6,18,'G',2.20,-71,-61.7,[2,8,18,32,18,8]],

    [87,'Fr','Francium',223,'alkali',1,7,7,1,'S',0.70,27,677,[2,8,18,32,18,8,1]],
    [88,'Ra','Radium',226,'alkaline-earth',2,7,7,2,'S',0.90,700,1737,[2,8,18,32,18,8,2]],

    [89,'Ac','Actinium',227,'actinide',4,10,7,3,'S',1.10,1050,3200,[2,8,18,32,18,9,2]],
    [90,'Th','Thorium',232.04,'actinide',5,10,7,0,'S',1.30,1750,4788,[2,8,18,32,18,10,2]],
    [91,'Pa','Protactinium',231.04,'actinide',6,10,7,0,'S',1.50,1568,4027,[2,8,18,32,20,9,2]],
    [92,'U','Uranium',238.03,'actinide',7,10,7,0,'S',1.38,1132.2,4131,[2,8,18,32,21,9,2]],
    [93,'Np','Neptunium',237,'actinide',8,10,7,0,'S',1.36,644,3902,[2,8,18,32,22,9,2]],
    [94,'Pu','Plutonium',244,'actinide',9,10,7,0,'S',1.28,639.4,3228,[2,8,18,32,24,8,2]],
    [95,'Am','Américium',243,'actinide',10,10,7,0,'S',1.30,1176,2011,[2,8,18,32,25,8,2]],
    [96,'Cm','Curium',247,'actinide',11,10,7,0,'S',1.30,1340,3110,[2,8,18,32,25,9,2]],
    [97,'Bk','Berkélium',247,'actinide',12,10,7,0,'S',1.30,986,2627,[2,8,18,32,27,8,2]],
    [98,'Cf','Californium',251,'actinide',13,10,7,0,'S',1.30,900,1470,[2,8,18,32,28,8,2]],
    [99,'Es','Einsteinium',252,'actinide',14,10,7,0,'S',1.30,860,996,[2,8,18,32,29,8,2]],
    [100,'Fm','Fermium',257,'actinide',15,10,7,0,'S',1.30,1527,null,[2,8,18,32,30,8,2]],
    [101,'Md','Mendélévium',258,'actinide',16,10,7,0,'S',1.30,827,null,[2,8,18,32,31,8,2]],
    [102,'No','Nobélium',259,'actinide',17,10,7,0,'S',1.30,827,null,[2,8,18,32,32,8,2]],
    [103,'Lr','Lawrencium',266,'actinide',18,10,7,0,'S',1.30,1627,null,[2,8,18,32,32,8,3]],

    [104,'Rf','Rutherfordium',267,'transition',4,7,7,4,'X',null,null,null,[2,8,18,32,32,10,2]],
    [105,'Db','Dubnium',268,'transition',5,7,7,5,'X',null,null,null,[2,8,18,32,32,11,2]],
    [106,'Sg','Seaborgium',269,'transition',6,7,7,6,'X',null,null,null,[2,8,18,32,32,12,2]],
    [107,'Bh','Bohrium',270,'transition',7,7,7,7,'X',null,null,null,[2,8,18,32,32,13,2]],
    [108,'Hs','Hassium',277,'transition',8,7,7,8,'X',null,null,null,[2,8,18,32,32,14,2]],
    [109,'Mt','Meitnérium',278,'transition',9,7,7,9,'X',null,null,null,[2,8,18,32,32,15,2]],
    [110,'Ds','Darmstadtium',281,'transition',10,7,7,10,'X',null,null,null,[2,8,18,32,32,17,1]],
    [111,'Rg','Roentgenium',282,'transition',11,7,7,11,'X',null,null,null,[2,8,18,32,32,18,1]],
    [112,'Cn','Copernicium',285,'transition',12,7,7,12,'X',null,null,null,[2,8,18,32,32,18,2]],
    [113,'Nh','Nihonium',286,'post-transition',13,7,7,13,'X',null,null,null,[2,8,18,32,32,18,3]],
    [114,'Fl','Flérovium',289,'post-transition',14,7,7,14,'X',null,null,null,[2,8,18,32,32,18,4]],
    [115,'Mc','Moscovium',290,'post-transition',15,7,7,15,'X',null,null,null,[2,8,18,32,32,18,5]],
    [116,'Lv','Livermorium',293,'post-transition',16,7,7,16,'X',null,null,null,[2,8,18,32,32,18,6]],
    [117,'Ts','Tennesse',294,'halogen',17,7,7,17,'X',null,null,null,[2,8,18,32,32,18,7]],
    [118,'Og','Oganesson',294,'noble-gas',18,7,7,18,'X',null,null,null,[2,8,18,32,32,18,8]]
  ];

  const ELEMENTS = RAW.map(r => ({
    z: r[0], s: r[1], n: r[2], m: r[3], cat: r[4],
    col: r[5], row: r[6], period: r[7], group: r[8],
    state: r[9], en: r[10], melt: r[11], boil: r[12], shells: r[13]
  }));

  const BY_SYMBOL = Object.fromEntries(ELEMENTS.map(e => [e.s, e]));
  const BY_Z = Object.fromEntries(ELEMENTS.map(e => [e.z, e]));
  const STATE_LABELS = { S: 'Solide (20 °C)', L: 'Liquide (20 °C)', G: 'Gaz (20 °C)', X: 'Synthétique (radioactif)' };
  const SHELL_NAMES = ['K', 'L', 'M', 'N', 'O', 'P', 'Q'];

  let activeFamily = 'all';
  let lpCoreOnly = false;
  let searchQuery = '';
  let selectedZ = 29; // Cuivre par défaut (très parlant en LP)

  function norm(str) {
    return String(str || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  }

  function formatFr(num, decimals) {
    if (num === null || num === undefined) return '—';
    return (decimals !== undefined ? num.toFixed(decimals) : String(num)).replace('.', ',');
  }

  function buildShellNotation(shells) {
    return shells.map((count, i) => `(${SHELL_NAMES[i]})<sup>${count}</sup>`).join(' ');
  }

  function buildBohrSVG(el) {
    const fam = FAMILIES[el.cat];
    const nShells = el.shells.length;
    const size = 148;
    const cx = size / 2;
    const cy = size / 2;
    const maxR = 64;
    const minR = 22;
    let svg = `<svg viewBox="0 0 ${size} ${size}" class="w-32 h-32 shrink-0" aria-label="Modèle de Bohr de ${el.n}">`;
    svg += `<circle cx="${cx}" cy="${cy}" r="14" fill="${fam.dot}" opacity="0.92"/>`;
    svg += `<text x="${cx}" y="${cy + 4}" text-anchor="middle" fill="#ffffff" font-size="11" font-weight="800" font-family="Outfit, sans-serif">${el.s}</text>`;

    el.shells.forEach((electrons, idx) => {
      const r = nShells === 1 ? 42 : minR + ((maxR - minR) * (idx + 1)) / nShells;
      svg += `<circle cx="${cx}" cy="${cy}" r="${r.toFixed(1)}" fill="none" stroke="currentColor" stroke-opacity="0.22" stroke-width="1"/>`;
      const showDots = Math.min(electrons, 18);
      for (let k = 0; k < showDots; k++) {
        const angle = (2 * Math.PI * k) / showDots - Math.PI / 2;
        const ex = cx + r * Math.cos(angle);
        const ey = cy + r * Math.sin(angle);
        const isValence = idx === nShells - 1;
        svg += `<circle cx="${ex.toFixed(1)}" cy="${ey.toFixed(1)}" r="${isValence ? 3 : 2.1}" fill="${isValence ? fam.dot : '#64748b'}"/>`;
      }
    });
    svg += '</svg>';
    return svg;
  }

  // Parseur récursif de formule chimique (gère parenthèses Ca(OH)2, Fe2(SO4)3 et hydrates CuSO4.5H2O)
  function parseChemicalFormula(input) {
    const cleaned = String(input || '').trim().replace(/\s+/g, '');
    if (!cleaned) return null;
    // Découpe sur les hydrates (. ou ·)
    const parts = cleaned.split(/[·.]/);
    const totalCounts = {};

    function parseGroup(str, start) {
      const counts = {};
      let i = start;
      while (i < str.length) {
        if (str[i] === '(' || str[i] === '[') {
          const closeChar = str[i] === '(' ? ')' : ']';
          const inner = parseGroup(str, i + 1);
          i = inner.next;
          if (str[i] !== closeChar) throw new Error('Parenthèse non fermée');
          i++;
          let numStr = '';
          while (i < str.length && /[0-9]/.test(str[i])) numStr += str[i++];
          const mult = numStr ? parseInt(numStr, 10) : 1;
          for (const [sym, cnt] of Object.entries(inner.counts)) {
            counts[sym] = (counts[sym] || 0) + cnt * mult;
          }
        } else if (str[i] === ')' || str[i] === ']') {
          break;
        } else if (/[A-Z]/.test(str[i])) {
          let sym = str[i++];
          while (i < str.length && /[a-z]/.test(str[i])) sym += str[i++];
          if (!BY_SYMBOL[sym]) throw new Error(`Élément inconnu : "${sym}"`);
          let numStr = '';
          while (i < str.length && /[0-9]/.test(str[i])) numStr += str[i++];
          const mult = numStr ? parseInt(numStr, 10) : 1;
          counts[sym] = (counts[sym] || 0) + mult;
        } else {
          throw new Error(`Caractère inattendu : "${str[i]}"`);
        }
      }
      return { counts, next: i };
    }

    for (const part of parts) {
      if (!part) continue;
      let idx = 0;
      let coefStr = '';
      while (idx < part.length && /[0-9]/.test(part[idx])) coefStr += part[idx++];
      const coef = coefStr ? parseInt(coefStr, 10) : 1;
      const res = parseGroup(part, idx);
      if (res.next !== part.length) throw new Error('Syntaxe de formule invalide');
      for (const [sym, cnt] of Object.entries(res.counts)) {
        totalCounts[sym] = (totalCounts[sym] || 0) + cnt * coef;
      }
    }

    const entries = Object.entries(totalCounts).map(([sym, count]) => {
      const el = BY_SYMBOL[sym];
      return { sym, name: el.n, count, unitMass: el.m, subTotal: el.m * count };
    });
    const molarMass = entries.reduce((sum, e) => sum + e.subTotal, 0);
    return { formula: cleaned, molarMass, entries };
  }

  function matchesFilter(el) {
    if (activeFamily !== 'all' && el.cat !== activeFamily) return false;
    if (lpCoreOnly && !LP_CORE_Z.has(el.z)) return false;
    if (searchQuery) {
      const q = norm(searchQuery);
      const hit = norm(el.n).includes(q) || norm(el.s) === q || norm(el.s).startsWith(q) || String(el.z) === q;
      if (!hit) return false;
    }
    return true;
  }

  function renderFamilyBar() {
    const bar = document.getElementById('pt-family-filters');
    if (!bar) return;
    let html = `<button type="button" onclick="PT.setFamily('all')" class="px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-all ${activeFamily === 'all' ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 border-slate-900 dark:border-white shadow-sm' : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-slate-400'}">Toutes (118)</button>`;
    for (const [key, fam] of Object.entries(FAMILIES)) {
      const isActive = activeFamily === key;
      html += `<button type="button" onclick="PT.setFamily('${key}')" class="px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-all flex items-center gap-1.5 ${isActive ? fam.bg + ' ' + fam.border + ' ' + fam.text + ' ring-2 ring-offset-1 ring-indigo-500 dark:ring-offset-slate-900' : fam.bg + ' ' + fam.border + ' ' + fam.text + ' opacity-80 hover:opacity-100'}"><span class="w-2 h-2 rounded-full" style="background:${fam.dot}"></span>${fam.label}</button>`;
    }
    bar.innerHTML = html;
  }

  function renderDetailPanel() {
    const panel = document.getElementById('pt-element-detail');
    if (!panel) return;
    const el = BY_Z[selectedZ] || ELEMENTS[0];
    const fam = FAMILIES[el.cat];
    const ext = EXTRA[el.z] || {};
    const prevZ = el.z > 1 ? el.z - 1 : 118;
    const nextZ = el.z < 118 ? el.z + 1 : 1;
    const valence = el.shells[el.shells.length - 1];
    const isLpCore = LP_CORE_Z.has(el.z);

    panel.innerHTML = `
      <div class="rounded-2xl border ${fam.border} bg-white dark:bg-slate-900 p-4 sm:p-5 shadow-sm">
        <div class="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
          <div class="flex items-center gap-4">
            <div class="w-20 h-20 rounded-2xl border-2 ${fam.bg} ${fam.border} ${fam.text} flex flex-col items-center justify-center shrink-0 shadow-inner">
              <span class="text-[10px] font-extrabold opacity-80">Z = ${el.z}</span>
              <span class="text-3xl font-black font-heading leading-none my-0.5">${el.s}</span>
              <span class="text-[10px] font-bold">${formatFr(el.m)}</span>
            </div>
            <div class="space-y-1">
              <div class="flex flex-wrap items-center gap-2">
                <h4 class="text-xl font-extrabold font-heading text-slate-900 dark:text-white">${el.n}</h4>
                <span class="px-2 py-0.5 rounded-md text-[10px] font-extrabold uppercase ${fam.bg} ${fam.text} border ${fam.border}">${fam.label}</span>
                ${isLpCore ? '<span class="px-2 py-0.5 rounded-md text-[10px] font-extrabold uppercase bg-indigo-100 dark:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-700">Programme LP / BTS</span>' : ''}
              </div>
              <p class="text-xs text-slate-600 dark:text-slate-300 font-medium">
                Période <strong>${el.period}</strong> • ${el.group ? `Groupe <strong>${el.group}</strong>` : (el.cat === 'lanthanide' ? 'Bloc f (Lanthanides)' : 'Bloc f (Actinides)')} • <strong>${STATE_LABELS[el.state]}</strong>
              </p>
              <p class="text-xs text-slate-500 dark:text-slate-400">
                Couches : <span class="font-mono font-bold text-slate-800 dark:text-slate-200">${buildShellNotation(el.shells)}</span>
                ${ext.config ? ` • Sous-couches : <span class="font-mono text-indigo-600 dark:text-indigo-400 font-bold">${ext.config}</span>` : ''}
                • Électrons de valence : <strong>${valence}</strong>
              </p>
              ${ext.use ? `<p class="text-xs text-slate-600 dark:text-slate-300 pt-0.5"><i class="fa-solid fa-industry text-teal-500 mr-1"></i><strong>Applications :</strong> ${ext.use}</p>` : ''}
            </div>
          </div>

          <div class="flex items-center gap-4 w-full lg:w-auto justify-between lg:justify-end">
            <div class="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-2 text-xs flex-1 lg:flex-initial">
              <div class="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
                <div class="text-[10px] uppercase font-bold text-slate-400">Masse molaire</div>
                <div class="font-extrabold text-slate-900 dark:text-white">${formatFr(el.m)} g/mol</div>
              </div>
              <div class="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
                <div class="text-[10px] uppercase font-bold text-slate-400">Électronégativité</div>
                <div class="font-extrabold text-slate-900 dark:text-white">${el.en !== null ? formatFr(el.en, 2) : '—'}</div>
              </div>
              <div class="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
                <div class="text-[10px] uppercase font-bold text-slate-400">Fusion / Ébullition</div>
                <div class="font-extrabold text-slate-900 dark:text-white">${el.melt !== null ? formatFr(el.melt) + ' °C' : '—'} / ${el.boil !== null ? formatFr(el.boil) + ' °C' : '—'}</div>
              </div>
              <div class="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
                <div class="text-[10px] uppercase font-bold text-slate-400">Ion(s) usuel(s)</div>
                <div class="font-extrabold text-teal-600 dark:text-teal-400">${ext.ion || '—'}</div>
              </div>
            </div>

            <div class="hidden sm:flex flex-col items-center">
              ${buildBohrSVG(el)}
              <div class="flex items-center gap-1.5 -mt-1">
                <button type="button" onclick="PT.select(${prevZ})" class="px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-teal-600 hover:text-white text-[10px] font-bold transition-colors" title="Élément précédent (←)">← Z−1</button>
                <button type="button" onclick="PT.select(${nextZ})" class="px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-teal-600 hover:text-white text-[10px] font-bold transition-colors" title="Élément suivant (→)">Z+1 →</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function renderGrid() {
    const container = document.getElementById('periodic-elements-grid');
    if (!container) return;

    const matchedCount = ELEMENTS.filter(matchesFilter).length;
    const countBadge = document.getElementById('pt-match-count');
    if (countBadge) countBadge.textContent = `${matchedCount} / 118 éléments`;

    // Wrapper CSS Grid 19 colonnes (col 1 = numéro de période, cols 2..19 = groupes 1..18)
    let html = '<div class="min-w-[960px] grid gap-1" style="grid-template-columns: 24px repeat(18, minmax(46px, 1fr));">';

    // En-tête des 18 groupes IUPAC
    html += '<div></div>';
    for (let g = 1; g <= 18; g++) {
      html += `<div class="text-center text-[10px] font-extrabold text-slate-400 dark:text-slate-500 pb-1">${g}</div>`;
    }

    // Index des cellules (row 1..7, 9, 10) × (col 1..18)
    const cellMap = {};
    ELEMENTS.forEach(el => { cellMap[`${el.row}-${el.col}`] = el; });

    function renderRow(rowNum, rowLabel) {
      let rowHtml = `<div class="flex items-center justify-center text-[10px] font-extrabold text-slate-400 dark:text-slate-500">${rowLabel}</div>`;
      for (let col = 1; col <= 18; col++) {
        // Connecteurs 57-71 et 89-103 en colonne 3 des périodes 6 et 7
        if (rowNum === 6 && col === 3) {
          rowHtml += `<button type="button" onclick="PT.setFamily('lanthanide')" class="rounded-lg border border-dashed border-pink-300 dark:border-pink-700 bg-pink-50/70 dark:bg-pink-950/40 text-pink-700 dark:text-pink-300 flex flex-col items-center justify-center p-1 text-[9px] font-extrabold leading-tight hover:scale-105 transition-transform" title="Voir les Lanthanides (57 à 71)"><span>57–71</span><span class="opacity-75">La–Lu</span></button>`;
          continue;
        }
        if (rowNum === 7 && col === 3) {
          rowHtml += `<button type="button" onclick="PT.setFamily('actinide')" class="rounded-lg border border-dashed border-fuchsia-300 dark:border-fuchsia-700 bg-fuchsia-50/70 dark:bg-fuchsia-950/40 text-fuchsia-700 dark:text-fuchsia-300 flex flex-col items-center justify-center p-1 text-[9px] font-extrabold leading-tight hover:scale-105 transition-transform" title="Voir les Actinides (89 à 103)"><span>89–103</span><span class="opacity-75">Ac–Lr</span></button>`;
          continue;
        }
        if ((rowNum === 9 || rowNum === 10) && col <= 3) {
          if (col === 1) {
            rowHtml += `<div class="col-span-3 flex items-center justify-end pr-2 text-[10px] font-extrabold ${rowNum === 9 ? 'text-pink-600 dark:text-pink-400' : 'text-fuchsia-600 dark:text-fuchsia-400'}">${rowNum === 9 ? 'Lanthanides (57–71) →' : 'Actinides (89–103) →'}</div>`;
          }
          continue;
        }

        const el = cellMap[`${rowNum}-${col}`];
        if (!el) {
          rowHtml += '<div></div>';
          continue;
        }

        const fam = FAMILIES[el.cat];
        const hit = matchesFilter(el);
        const isSelected = el.z === selectedZ;
        const stateDot = el.state === 'G' ? 'text-rose-500' : (el.state === 'L' ? 'text-blue-500' : '');

        rowHtml += `
          <button type="button" onclick="PT.select(${el.z})"
            class="relative rounded-lg border p-1 text-left transition-all flex flex-col justify-between h-[56px] ${fam.bg} ${fam.border} ${fam.text} ${hit ? 'opacity-100 hover:scale-110 hover:z-20 hover:shadow-lg' : 'opacity-20 grayscale'} ${isSelected ? 'ring-2 ring-slate-900 dark:ring-white scale-105 z-10 shadow-md' : ''}"
            title="${el.n} (${el.s}) — Z=${el.z}, M=${formatFr(el.m)} g/mol — ${fam.label}">
            <div class="flex items-center justify-between text-[9px] font-extrabold leading-none">
              <span>${el.z}</span>
              ${stateDot ? `<span class="${stateDot}" title="${STATE_LABELS[el.state]}">●</span>` : `<span class="opacity-60 text-[8px]">${Math.round(el.m)}</span>`}
            </div>
            <div class="text-sm font-black font-heading text-center leading-none">${el.s}</div>
            <div class="text-[8px] font-bold text-center truncate leading-none opacity-85">${el.n}</div>
          </button>`;
      }
      return rowHtml;
    }

    for (let p = 1; p <= 7; p++) html += renderRow(p, String(p));
    // Séparateur avant le bloc f
    html += '<div class="col-span-19 h-2" style="grid-column: 1 / -1;"></div>';
    html += renderRow(9, '6*');
    html += renderRow(10, '7*');
    html += '</div>';

    container.innerHTML = html;
  }

  function runMolarCalc(formulaStr) {
    const inp = document.getElementById('pt-molar-input');
    const out = document.getElementById('pt-molar-result');
    if (!out) return;
    const raw = formulaStr !== undefined ? formulaStr : (inp ? inp.value : '');
    if (formulaStr !== undefined && inp) inp.value = formulaStr;
    if (!raw.trim()) {
      out.innerHTML = '<span class="text-slate-400">Exemples : H2O, H2SO4, CaCO3, NaOH, Ca(OH)2, CuSO4.5H2O</span>';
      return;
    }
    try {
      const res = parseChemicalFormula(raw);
      const breakdown = res.entries.map(e => {
        const pct = ((e.subTotal / res.molarMass) * 100).toFixed(1).replace('.', ',');
        return `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[11px]"><strong>${e.count}×${e.sym}</strong> = ${formatFr(e.subTotal, 2)} g/mol <span class="text-slate-400">(${pct}%)</span></span>`;
      }).join(' ');
      out.innerHTML = `
        <div class="flex flex-wrap items-center gap-2">
          <span class="px-2.5 py-1 rounded-lg bg-teal-600 text-white font-extrabold text-xs">M(${res.formula}) = ${formatFr(res.molarMass, 2)} g/mol</span>
          <div class="flex flex-wrap gap-1.5">${breakdown}</div>
        </div>`;
    } catch (err) {
      out.innerHTML = `<span class="text-rose-600 dark:text-rose-400 font-bold"><i class="fa-solid fa-triangle-exclamation mr-1"></i>${err.message} (respectez les majuscules, ex: NaCl, H2SO4, Ca(OH)2)</span>`;
    }
  }

  function renderAll() {
    renderFamilyBar();
    renderDetailPanel();
    renderGrid();
  }

  // API publique
  window.PT = {
    ELEMENTS,
    FAMILIES,
    parseChemicalFormula,
    init() {
      renderAll();
      runMolarCalc('H2SO4');
    },
    select(z) {
      selectedZ = z;
      renderDetailPanel();
      renderGrid();
    },
    setFamily(fam) {
      activeFamily = (activeFamily === fam && fam !== 'all') ? 'all' : fam;
      renderFamilyBar();
      renderGrid();
    },
    toggleLpCore() {
      lpCoreOnly = !lpCoreOnly;
      const btn = document.getElementById('pt-lp-toggle');
      if (btn) {
        btn.classList.toggle('bg-indigo-600', lpCoreOnly);
        btn.classList.toggle('text-white', lpCoreOnly);
        btn.classList.toggle('border-indigo-600', lpCoreOnly);
      }
      renderGrid();
    },
    search(q) {
      searchQuery = q || '';
      const trimmed = searchQuery.trim();
      if (trimmed) {
        const firstMatch = ELEMENTS.find(matchesFilter);
        if (firstMatch) selectedZ = firstMatch.z;
      }
      renderDetailPanel();
      renderGrid();
    },
    calcMolar: runMolarCalc
  };

  // Navigation clavier ← / → quand la modale est ouverte
  document.addEventListener('keydown', e => {
    const modal = document.getElementById('periodic-table-modal');
    if (!modal || modal.classList.contains('hidden')) return;
    if (document.activeElement && document.activeElement.tagName === 'INPUT') return;
    if (e.key === 'ArrowRight') { e.preventDefault(); window.PT.select(selectedZ < 118 ? selectedZ + 1 : 1); }
    if (e.key === 'ArrowLeft')  { e.preventDefault(); window.PT.select(selectedZ > 1 ? selectedZ - 1 : 118); }
  });
})();
