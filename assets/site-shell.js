/**
 * ProfPro Maths-Sciences — Architecture V3 Unified Shell (Navbar 5 Piliers + Mobile Drawer)
 * Fonctionne à la racine (data-root="") et en sous-dossier (data-root="../").
 * Aucune dépendance externe, compatible Tailwind local + Mode Sombre + OpenDyslexic.
 */
(function () {
  'use strict';

  function getHost() {
    return document.getElementById('site-navbar');
  }

  function getRootPrefix() {
    const host = getHost();
    return (host && host.getAttribute('data-root')) || '';
  }

  function getActiveKey() {
    const host = getHost();
    return (host && host.getAttribute('data-active')) || '';
  }

  function injectStyles() {
    if (document.getElementById('ss-shell-style')) return;
    const style = document.createElement('style');
    style.id = 'ss-shell-style';
    style.textContent = `
      body.font-dyslexic, body.font-dyslexic * {
        font-family: 'OpenDyslexicRegular', 'OpenDyslexic', 'Inter', sans-serif !important;
        letter-spacing: 0.04em;
        line-height: 1.7;
      }
      .ss-dd-menu { display: none; }
      .ss-dd.is-open > .ss-dd-menu { display: block; animation: ssFadeIn 0.14s ease-out; }
      .ss-dd.is-open .ss-chevron { transform: rotate(180deg); }
      @keyframes ssFadeIn {
        from { opacity: 0; transform: translateY(-4px); }
        to { opacity: 1; transform: translateY(0); }
      }
      @media print { #site-navbar, #ss-mobile-backdrop, #ss-mobile-drawer { display: none !important; } }
    `;
    document.head.appendChild(style);
  }

  function initThemeAndDys() {
    try {
      const savedTheme = localStorage.getItem('theme');
      if (savedTheme === 'dark' || (!savedTheme && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
      if (localStorage.getItem('font-dyslexic') === '1' && document.body) {
        document.body.classList.add('font-dyslexic');
      }
    } catch (_) {}
  }

  function syncDysButtons() {
    const active = document.body && document.body.classList.contains('font-dyslexic');
    document.querySelectorAll('[data-ss-dys]').forEach((btn) => {
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      if (active) {
        btn.classList.add('bg-emerald-600', 'text-white', 'border-emerald-600');
        btn.classList.remove('bg-slate-100', 'dark:bg-slate-800', 'text-slate-700', 'dark:text-slate-200');
      } else {
        btn.classList.remove('bg-emerald-600', 'text-white', 'border-emerald-600');
        btn.classList.add('bg-slate-100', 'dark:bg-slate-800', 'text-slate-700', 'dark:text-slate-200');
      }
    });
  }

  function toggleTheme() {
    const isDark = document.documentElement.classList.toggle('dark');
    try { localStorage.setItem('theme', isDark ? 'dark' : 'light'); } catch (_) {}
  }

  function toggleDys() {
    const active = document.body.classList.toggle('font-dyslexic');
    try { localStorage.setItem('font-dyslexic', active ? '1' : '0'); } catch (_) {}
    syncDysButtons();
  }

  function closeDropdowns(exceptId) {
    document.querySelectorAll('.ss-dd.is-open').forEach((el) => {
      if (exceptId && el.id === exceptId) return;
      el.classList.remove('is-open');
      const btn = el.querySelector('button[aria-expanded]');
      if (btn) btn.setAttribute('aria-expanded', 'false');
    });
  }

  function toggleDropdown(id, ev) {
    if (ev) ev.stopPropagation();
    const el = document.getElementById(id);
    if (!el) return;
    const willOpen = !el.classList.contains('is-open');
    closeDropdowns(willOpen ? id : null);
    el.classList.toggle('is-open', willOpen);
    const btn = el.querySelector('button[aria-expanded]');
    if (btn) btn.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
  }

  function toggleMobileMenu(force) {
    const drawer = document.getElementById('ss-mobile-drawer');
    const backdrop = document.getElementById('ss-mobile-backdrop');
    if (!drawer || !backdrop) return;
    const open = typeof force === 'boolean' ? force : drawer.classList.contains('hidden');
    drawer.classList.toggle('hidden', !open);
    backdrop.classList.toggle('hidden', !open);
    document.body.style.overflow = open ? 'hidden' : '';
  }

  function openTool(tool) {
    closeDropdowns();
    toggleMobileMenu(false);
    const R = getRootPrefix();
    const map = {
      periodic: 'openPeriodicTableModal',
      formulaire: 'openFormulaireModal',
      converter: 'openConverterModal',
      ccf: 'openGradeSimulatorModal'
    };
    const fnName = map[tool];
    if (fnName && typeof window[fnName] === 'function') {
      window[fnName]();
      return;
    }
    window.location.href = `${R}index.html?tool=${encodeURIComponent(tool)}`;
  }

  function openSearch() {
    closeDropdowns();
    toggleMobileMenu(false);
    const R = getRootPrefix();
    if (typeof window.openSpotlightSearch === 'function') {
      window.openSpotlightSearch();
      return;
    }
    window.location.href = `${R}index.html?search=1`;
  }

  function copyShareLink(btn, customMsg) {
    const url = window.location.href;
    const done = () => {
      if (!btn) return;
      const prev = btn.innerHTML;
      btn.innerHTML = '<i class="fa-solid fa-check mr-1.5"></i> ' + (customMsg || 'Lien Pronote copié !');
      btn.classList.add('bg-emerald-600', 'text-white');
      setTimeout(() => {
        btn.innerHTML = prev;
        btn.classList.remove('bg-emerald-600', 'text-white');
      }, 2200);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(done).catch(() => {
        window.prompt('Copiez ce lien pour Pronote / ENT :', url);
      });
    } else {
      window.prompt('Copiez ce lien pour Pronote / ENT :', url);
    }
  }

  function pillarClass(isActive) {
    return isActive
      ? 'px-3 py-2 rounded-xl text-xs font-extrabold bg-indigo-50 dark:bg-indigo-950/80 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 inline-flex items-center gap-1.5 transition-colors whitespace-nowrap'
      : 'px-3 py-2 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 inline-flex items-center gap-1.5 transition-colors whitespace-nowrap';
  }

  function renderNavbar() {
    const host = getHost();
    if (!host) return;
    const R = getRootPrefix();
    const active = getActiveKey();

    host.className = 'sticky top-0 z-50 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200/90 dark:border-slate-800 shadow-sm transition-colors';

    host.innerHTML = `
      <div class="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-2">
        <!-- BRAND -->
        <a href="${R}index.html" class="flex items-center gap-2.5 group shrink-0">
          <div class="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 via-blue-600 to-cyan-500 flex items-center justify-center text-white text-base shadow-md shadow-indigo-500/20 group-hover:scale-105 transition-transform">
            <i class="fa-solid fa-atom"></i>
          </div>
          <div class="leading-tight">
            <div class="font-heading text-base font-extrabold text-slate-900 dark:text-white tracking-tight flex items-center gap-1.5">
              ProfPro
              <span class="hidden sm:inline-block px-1.5 py-0.5 text-[9px] font-extrabold uppercase tracking-wider rounded bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300">BO 3PM→BTS</span>
            </div>
            <div class="text-[10px] font-semibold text-slate-500 dark:text-slate-400 hidden sm:block">Maths &amp; Physique-Chimie Pro</div>
          </div>
        </a>

        <!-- 5 PILIERS DESKTOP -->
        <nav aria-label="Navigation principale ProfPro" class="hidden lg:flex items-center gap-1">
          <!-- 1. Cours & Niveaux -->
          <div id="ss-dd-cours" class="ss-dd relative">
            <button type="button" onclick="window.SiteShell.toggleDropdown('ss-dd-cours', event)" aria-expanded="false" class="${pillarClass(active === 'cours')}">
              <i class="fa-solid fa-graduation-cap text-indigo-500"></i>
              <span>Cours &amp; Niveaux</span>
              <i class="fa-solid fa-chevron-down text-[9px] opacity-60 transition-transform ss-chevron"></i>
            </button>
            <div class="ss-dd-menu absolute left-0 mt-2 w-72 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl p-2 space-y-0.5 z-50">
              <div class="px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">6 Niveaux Nationaux BO</div>
              <a href="${R}3eme-prepa-metiers.html" class="flex items-center justify-between px-3 py-2 rounded-xl hover:bg-emerald-50 dark:hover:bg-emerald-950/50 text-xs font-bold text-slate-700 dark:text-slate-200">
                <span><i class="fa-solid fa-compass text-emerald-500 w-5"></i> 3ème Prépa-Métiers</span>
                <span class="text-[10px] text-slate-400 font-semibold">DNB Pro</span>
              </a>
              <a href="${R}cap-maths-sciences.html" class="flex items-center justify-between px-3 py-2 rounded-xl hover:bg-amber-50 dark:hover:bg-amber-950/50 text-xs font-bold text-slate-700 dark:text-slate-200">
                <span><i class="fa-solid fa-wrench text-amber-500 w-5"></i> CAP (Toutes spécialités)</span>
                <span class="text-[10px] text-slate-400 font-semibold">CCF</span>
              </a>
              <a href="${R}seconde-bac-pro.html" class="flex items-center justify-between px-3 py-2 rounded-xl hover:bg-sky-50 dark:hover:bg-sky-950/50 text-xs font-bold text-slate-700 dark:text-slate-200">
                <span><i class="fa-solid fa-layer-group text-sky-500 w-5"></i> Seconde Bac Pro</span>
                <span class="text-[10px] text-slate-400 font-semibold">A–C / 1–6</span>
              </a>
              <a href="${R}premiere-bac-pro.html" class="flex items-center justify-between px-3 py-2 rounded-xl hover:bg-indigo-50 dark:hover:bg-indigo-950/50 text-xs font-bold text-slate-700 dark:text-slate-200">
                <span><i class="fa-solid fa-bolt text-indigo-500 w-5"></i> Première Bac Pro</span>
                <span class="text-[10px] text-slate-400 font-semibold">A–C / 1–6</span>
              </a>
              <a href="${R}terminale-bac-pro.html" class="flex items-center justify-between px-3 py-2 rounded-xl hover:bg-rose-50 dark:hover:bg-rose-950/50 text-xs font-bold text-slate-700 dark:text-slate-200">
                <span><i class="fa-solid fa-award text-rose-500 w-5"></i> Terminale Bac Pro</span>
                <span class="text-[10px] text-slate-400 font-semibold">A–C / 1–6</span>
              </a>
              <a href="${R}bts-postbac.html" class="flex items-center justify-between px-3 py-2 rounded-xl hover:bg-purple-50 dark:hover:bg-purple-950/50 text-xs font-bold text-slate-700 dark:text-slate-200">
                <span><i class="fa-solid fa-microchip text-purple-500 w-5"></i> BTS / CS / FCIL</span>
                <span class="text-[10px] text-slate-400 font-semibold">Post-Bac</span>
              </a>
              <div class="my-1 border-t border-slate-100 dark:border-slate-800"></div>
              <a href="${R}index.html#classes-pro" class="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/80 hover:bg-indigo-600 hover:text-white text-xs font-extrabold text-indigo-600 dark:text-indigo-300 transition-colors">
                <i class="fa-solid fa-table-cells-large"></i> Explorer les 25 Classes par Spécialité →
              </a>
            </div>
          </div>

          <!-- 2. Labo 109 TP -->
          <a href="${R}labo/index.html" class="${pillarClass(active === 'labo')}">
            <i class="fa-solid fa-flask-vial text-emerald-500"></i>
            <span>Labo <span class="text-[10px] opacity-75">(109 TP)</span></span>
          </a>

          <!-- 3. S'entraîner -->
          <div id="ss-dd-entrainer" class="ss-dd relative">
            <button type="button" onclick="window.SiteShell.toggleDropdown('ss-dd-entrainer', event)" aria-expanded="false" class="${pillarClass(active === 'entrainer')}">
              <i class="fa-solid fa-bolt text-amber-500"></i>
              <span>S'entraîner</span>
              <i class="fa-solid fa-chevron-down text-[9px] opacity-60 transition-transform ss-chevron"></i>
            </button>
            <div class="ss-dd-menu absolute left-0 mt-2 w-72 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl p-2 space-y-1 z-50">
              <a href="${R}automatismes.html" class="block px-3 py-2.5 rounded-xl hover:bg-amber-50 dark:hover:bg-amber-950/50 transition-colors">
                <div class="text-xs font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                  <i class="fa-solid fa-bolt text-amber-500"></i> Automatismes Infinis
                  <span class="px-1.5 py-0.5 rounded bg-amber-100 dark:bg-amber-900/70 text-amber-700 dark:text-amber-300 text-[9px]">24 thèmes</span>
                </div>
                <div class="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">Chrono élève, Mode Mixte Examen &amp; Vidéoprojection</div>
              </a>
              <a href="${R}revisions.html" class="block px-3 py-2.5 rounded-xl hover:bg-emerald-50 dark:hover:bg-emerald-950/50 transition-colors">
                <div class="text-xs font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                  <i class="fa-solid fa-clone text-emerald-500"></i> Flashcards BO (108 cartes)
                </div>
                <div class="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">Formules Maths-Sciences, unités SI &amp; SGH</div>
              </a>
              <a href="${R}revisions.html#exam" class="block px-3 py-2.5 rounded-xl hover:bg-indigo-50 dark:hover:bg-indigo-950/50 transition-colors">
                <div class="text-xs font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                  <i class="fa-solid fa-stopwatch text-indigo-500"></i> 5 Examens Blancs (/20)
                </div>
                <div class="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">Brevet Pro, CAP, Bac Pro Maths/Sciences &amp; BTS</div>
              </a>
            </div>
          </div>

          <!-- 4. Espace Prof -->
          <div id="ss-dd-prof" class="ss-dd relative">
            <button type="button" onclick="window.SiteShell.toggleDropdown('ss-dd-prof', event)" aria-expanded="false" class="${pillarClass(active === 'prof')}">
              <i class="fa-solid fa-chalkboard-user text-purple-500"></i>
              <span>Espace Prof</span>
              <i class="fa-solid fa-chevron-down text-[9px] opacity-60 transition-transform ss-chevron"></i>
            </button>
            <div class="ss-dd-menu absolute left-0 mt-2 w-72 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl p-2 space-y-1 z-50">
              <a href="${R}prof.html" class="block px-3 py-2.5 rounded-xl hover:bg-purple-50 dark:hover:bg-purple-950/50 transition-colors">
                <div class="text-xs font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                  <i class="fa-solid fa-compass text-purple-500"></i> Hub Enseignants &amp; 11 Progressions
                </div>
                <div class="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">Progressions BO, Mode Prof &amp; Kit de rentrée</div>
              </a>
              <a href="${R}banque-ccf.html" class="block px-3 py-2.5 rounded-xl hover:bg-indigo-50 dark:hover:bg-indigo-950/50 transition-colors">
                <div class="text-xs font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                  <i class="fa-solid fa-file-signature text-indigo-500"></i> Banque CCF (109 sujets) &amp; Co-int.
                </div>
                <div class="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">Grilles C1–C5, 6 pôles métiers &amp; corrigés</div>
              </a>
              <a href="${R}actualites/index.html" class="block px-3 py-2.5 rounded-xl hover:bg-sky-50 dark:hover:bg-sky-950/50 transition-colors">
                <div class="text-xs font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                  <i class="fa-solid fa-newspaper text-sky-500"></i> Magazine &amp; Guides (44 dossiers)
                </div>
                <div class="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">CCF, Projet (ex-Chef-d'œuvre), PIX, Sécurité &amp; Méthodes</div>
              </a>
              <div class="my-1 border-t border-slate-100 dark:border-slate-800"></div>
              <a href="${R}index.html#fascicules" class="block px-3 py-2 rounded-xl bg-amber-50 dark:bg-amber-950/40 hover:bg-amber-100 dark:hover:bg-amber-950/70 text-xs font-extrabold text-amber-800 dark:text-amber-300 transition-colors">
                <i class="fa-solid fa-book-open mr-1.5"></i> Fascicules Annuels PDF Clés en Main →
              </a>
            </div>
          </div>

          <!-- 5. Boîte à Outils -->
          <div id="ss-dd-outils" class="ss-dd relative">
            <button type="button" onclick="window.SiteShell.toggleDropdown('ss-dd-outils', event)" aria-expanded="false" class="${pillarClass(active === 'outils')}">
              <i class="fa-solid fa-toolbox text-cyan-500"></i>
              <span>Outils</span>
              <i class="fa-solid fa-chevron-down text-[9px] opacity-60 transition-transform ss-chevron"></i>
            </button>
            <div class="ss-dd-menu absolute right-0 mt-2 w-72 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl p-2 space-y-1 z-50">
              <div class="px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">Boîte à Outils Scientifique</div>
              <button type="button" onclick="window.SiteShell.openTool('periodic')" class="w-full text-left px-3 py-2 rounded-xl hover:bg-emerald-50 dark:hover:bg-emerald-950/50 transition-colors">
                <div class="text-xs font-extrabold text-slate-900 dark:text-white"><i class="fa-solid fa-atom text-emerald-500 w-5"></i> Tableau Périodique (118)</div>
                <div class="text-[11px] text-slate-500 dark:text-slate-400 pl-5">IUPAC + Calculateur de masse molaire</div>
              </button>
              <button type="button" onclick="window.SiteShell.openTool('formulaire')" class="w-full text-left px-3 py-2 rounded-xl hover:bg-indigo-50 dark:hover:bg-indigo-950/50 transition-colors">
                <div class="text-xs font-extrabold text-slate-900 dark:text-white"><i class="fa-solid fa-square-root-variable text-indigo-500 w-5"></i> Formulaire Officiel BO</div>
                <div class="text-[11px] text-slate-500 dark:text-slate-400 pl-5">Maths &amp; Physique-Chimie CAP → BTS</div>
              </button>
              <button type="button" onclick="window.SiteShell.openTool('converter')" class="w-full text-left px-3 py-2 rounded-xl hover:bg-cyan-50 dark:hover:bg-cyan-950/50 transition-colors">
                <div class="text-xs font-extrabold text-slate-900 dark:text-white"><i class="fa-solid fa-right-left text-cyan-500 w-5"></i> Convertisseur SI (14)</div>
                <div class="text-[11px] text-slate-500 dark:text-slate-400 pl-5">Pa/bar, tr/min↔rad/s, °C/K/°F, Wh/J</div>
              </button>
              <button type="button" onclick="window.SiteShell.openTool('ccf')" class="w-full text-left px-3 py-2 rounded-xl hover:bg-amber-50 dark:hover:bg-amber-950/50 transition-colors">
                <div class="text-xs font-extrabold text-slate-900 dark:text-white"><i class="fa-solid fa-chart-simple text-amber-500 w-5"></i> Simulateur Note CCF</div>
                <div class="text-[11px] text-slate-500 dark:text-slate-400 pl-5">Grille officielle C1 à C5 sur /20</div>
              </button>
            </div>
          </div>
        </nav>

        <!-- RIGHT ACTIONS -->
        <div class="flex items-center gap-1.5 shrink-0">
          <button type="button" onclick="window.SiteShell.openSearch()" class="h-9 px-2.5 sm:px-3 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 text-xs font-bold inline-flex items-center gap-1.5 transition-colors" title="Rechercher un cours, un TP ou une classe (Ctrl+K)">
            <i class="fa-solid fa-magnifying-glass text-indigo-500"></i>
            <span class="hidden md:inline text-[11px] text-slate-500 dark:text-slate-400">Rechercher</span>
            <kbd class="hidden xl:inline-block px-1.5 py-0.5 text-[9px] font-mono rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-400">Ctrl K</kbd>
          </button>

          <button type="button" data-ss-dys="1" onclick="window.SiteShell.toggleDys()" class="h-9 px-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 text-xs font-extrabold transition-colors" title="Activer la police OpenDyslexic (accessibilité DYS)">Aa Dys</button>

          <button type="button" onclick="window.SiteShell.toggleTheme()" class="w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 flex items-center justify-center transition-colors" title="Basculer Clair / Sombre">
            <i class="fa-solid fa-moon dark:hidden"></i>
            <i class="fa-solid fa-sun hidden dark:block text-amber-400"></i>
          </button>

          <a href="${R}index.html#fascicules" class="hidden xl:inline-flex items-center gap-1.5 h-9 px-3 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-white text-xs font-extrabold shadow-sm transition-all whitespace-nowrap">
            <i class="fa-solid fa-book-open"></i> Fascicules
          </a>

          <button type="button" onclick="window.SiteShell.toggleMobileMenu(true)" class="lg:hidden w-9 h-9 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white flex items-center justify-center shadow-sm" aria-label="Ouvrir le menu">
            <i class="fa-solid fa-bars"></i>
          </button>
        </div>
      </div>
    `;

    // Inject Mobile Slide-Over Drawer once
    if (!document.getElementById('ss-mobile-drawer')) {
      const backdrop = document.createElement('div');
      backdrop.id = 'ss-mobile-backdrop';
      backdrop.className = 'hidden fixed inset-0 z-[70] bg-slate-950/60 backdrop-blur-sm';
      backdrop.onclick = () => toggleMobileMenu(false);

      const drawer = document.createElement('aside');
      drawer.id = 'ss-mobile-drawer';
      drawer.className = 'hidden fixed top-0 right-0 bottom-0 z-[80] w-80 max-w-[88vw] bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col overflow-hidden';
      drawer.innerHTML = `
        <div class="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div class="flex items-center gap-2 font-heading font-extrabold text-slate-900 dark:text-white">
            <span class="w-8 h-8 rounded-lg bg-gradient-to-tr from-indigo-600 to-cyan-500 text-white flex items-center justify-center text-sm"><i class="fa-solid fa-atom"></i></span>
            ProfPro Maths-Sciences
          </div>
          <button type="button" onclick="window.SiteShell.toggleMobileMenu(false)" class="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-500 flex items-center justify-center" aria-label="Fermer">
            <i class="fa-solid fa-xmark"></i>
          </button>
        </div>
        <div class="flex-1 overflow-y-auto p-4 space-y-5 text-xs">
          <div class="space-y-1.5">
            <div class="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 px-2">1. Cours &amp; Niveaux BO</div>
            <div class="grid grid-cols-2 gap-1.5">
              <a href="${R}3eme-prepa-metiers.html" class="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 font-bold text-slate-800 dark:text-slate-100">3ème PM</a>
              <a href="${R}cap-maths-sciences.html" class="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 font-bold text-slate-800 dark:text-slate-100">CAP Pro</a>
              <a href="${R}seconde-bac-pro.html" class="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 font-bold text-slate-800 dark:text-slate-100">Seconde Pro</a>
              <a href="${R}premiere-bac-pro.html" class="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 font-bold text-slate-800 dark:text-slate-100">Première Pro</a>
              <a href="${R}terminale-bac-pro.html" class="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 font-bold text-slate-800 dark:text-slate-100">Terminale Pro</a>
              <a href="${R}bts-postbac.html" class="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 font-bold text-slate-800 dark:text-slate-100">BTS / Post-Bac</a>
            </div>
            <a href="${R}index.html#classes-pro" onclick="window.SiteShell.toggleMobileMenu(false)" class="block px-3 py-2 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 font-extrabold text-center">🗂️ Voir les 25 Classes par Spécialité</a>
          </div>

          <div class="space-y-1.5">
            <div class="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 px-2">2. Labo &amp; Entraînement</div>
            <a href="${R}labo/index.html" class="flex items-center gap-2.5 px-3 py-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 font-extrabold text-emerald-700 dark:text-emerald-300"><i class="fa-solid fa-flask-vial w-4"></i> Labo Virtuel (109 TP)</a>
            <a href="${R}automatismes.html" class="flex items-center gap-2.5 px-3 py-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/50 font-extrabold text-amber-700 dark:text-amber-300"><i class="fa-solid fa-bolt w-4"></i> Automatismes Infinis (24 thèmes)</a>
            <a href="${R}revisions.html" class="flex items-center gap-2.5 px-3 py-2.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/50 font-extrabold text-indigo-700 dark:text-indigo-300"><i class="fa-solid fa-brain w-4"></i> Flashcards (108) &amp; 5 Examens Blancs</a>
          </div>

          <div class="space-y-1.5">
            <div class="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 px-2">3. Espace Enseignants</div>
            <a href="${R}prof.html" class="flex items-center gap-2.5 px-3 py-2.5 rounded-xl bg-purple-50 dark:bg-purple-950/50 font-extrabold text-purple-700 dark:text-purple-300"><i class="fa-solid fa-chalkboard-user w-4"></i> Hub Prof &amp; 11 Progressions BO</a>
            <a href="${R}banque-ccf.html" class="flex items-center gap-2.5 px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 font-bold text-slate-800 dark:text-slate-100"><i class="fa-solid fa-file-signature text-indigo-500 w-4"></i> Banque CCF (109) &amp; Co-intervention</a>
            <a href="${R}actualites/index.html" class="flex items-center gap-2.5 px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 font-bold text-slate-800 dark:text-slate-100"><i class="fa-solid fa-newspaper text-sky-500 w-4"></i> Magazine &amp; Guides (44 dossiers)</a>
          </div>

          <div class="space-y-1.5">
            <div class="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 px-2">4. Boîte à Outils Scientifique</div>
            <div class="grid grid-cols-2 gap-1.5">
              <button type="button" onclick="window.SiteShell.openTool('periodic')" class="px-2.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 font-bold text-left text-slate-700 dark:text-slate-200">🧪 Tableau (118)</button>
              <button type="button" onclick="window.SiteShell.openTool('formulaire')" class="px-2.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 font-bold text-left text-slate-700 dark:text-slate-200">📐 Formulaire BO</button>
              <button type="button" onclick="window.SiteShell.openTool('converter')" class="px-2.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 font-bold text-left text-slate-700 dark:text-slate-200">🔄 Convertisseur</button>
              <button type="button" onclick="window.SiteShell.openTool('ccf')" class="px-2.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 font-bold text-left text-slate-700 dark:text-slate-200">📊 Grille CCF</button>
            </div>
          </div>

          <a href="${R}index.html#fascicules" onclick="window.SiteShell.toggleMobileMenu(false)" class="block w-full py-3 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 text-white font-extrabold text-center shadow-md">
            <i class="fa-solid fa-book-open mr-1.5"></i> Découvrir les Fascicules Annuels PDF
          </a>
        </div>
      `;
      document.body.appendChild(backdrop);
      document.body.appendChild(drawer);
    }

    syncDysButtons();
  }

  function bindGlobalEvents() {
    document.addEventListener('click', (e) => {
      if (!e.target.closest('.ss-dd')) closeDropdowns();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeDropdowns();
        toggleMobileMenu(false);
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        const tag = (e.target && e.target.tagName) || '';
        if (tag !== 'INPUT' && tag !== 'TEXTAREA') {
          e.preventDefault();
          openSearch();
        }
      }
    });
  }

  window.SiteShell = {
    toggleTheme,
    toggleDys,
    toggleDropdown,
    closeDropdowns,
    toggleMobileMenu,
    openTool,
    openSearch,
    copyShareLink,
    renderNavbar
  };

  injectStyles();
  initThemeAndDys();
  bindGlobalEvents();

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      initThemeAndDys();
      renderNavbar();
    });
  } else {
    renderNavbar();
  }
})();
