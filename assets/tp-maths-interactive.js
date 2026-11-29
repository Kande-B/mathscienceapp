/**
 * ProfPro Maths-Sciences — Moteur d'Ateliers Interactifs Canvas (P25 + P26)
 * Équipe les 40 pages TP / TICE (3PM, CAP, Seconde, Première) avec des simulateurs
 * graphiques et géométriques en temps réel (100 % offline, zéro dépendance externe).
 */
(function () {
  'use strict';

  function fmt(v, d = 2) {
    if (!Number.isFinite(v)) return '—';
    const r = Math.abs(v) < 1e-10 ? 0 : v;
    return Number(r.toFixed(d)).toLocaleString('fr-FR', { maximumFractionDigits: d });
  }

  function gcd(a, b) {
    a = Math.abs(Math.round(a));
    b = Math.abs(Math.round(b));
    while (b) { const t = b; b = a % b; a = t; }
    return a || 1;
  }

  function primeFactors(n) {
    let x = Math.max(2, Math.round(n));
    const f = [];
    for (let d = 2; d * d <= x; d++) {
      let c = 0;
      while (x % d === 0) { x /= d; c++; }
      if (c) f.push(c > 1 ? `${d}^${c}` : `${d}`);
    }
    if (x > 1) f.push(`${x}`);
    return f;
  }

  // ---------- MOTEURS DE CALCUL (TESTABLES AUTOMATIQUEMENT) ----------
  const Compute = {
    scale(k, L, l) {
      return { Lp: k * L, lp: k * l, A: L * l, Ap: k * k * L * l, ratioA: k * k, ratioV: k * k * k };
    },
    volumes(shape, r, h) {
      let Vcm3 = 0, Scm2 = 0;
      if (shape === 'pave') { Vcm3 = r * r * h; Scm2 = 2 * (r * r + 2 * r * h); }
      else if (shape === 'cylindre') { Vcm3 = Math.PI * r * r * h; Scm2 = 2 * Math.PI * r * (r + h); }
      else if (shape === 'cone') { const g = Math.hypot(r, h); Vcm3 = (Math.PI * r * r * h) / 3; Scm2 = Math.PI * r * (r + g); }
      else { Vcm3 = (4 / 3) * Math.PI * r * r * r; Scm2 = 4 * Math.PI * r * r; }
      return { Vcm3, Vdm3: Vcm3 / 1000, Litres: Vcm3 / 1000, Scm2 };
    },
    scratch(sides, step, repeats) {
      const turn = 360 / sides;
      const inner = 180 - turn;
      return { turn, inner, perim: sides * step, totalSteps: sides * step * repeats };
    },
    litteral(k, a, b) {
      return { ka: k * a, kb: k * b, total: k * (a + b), sumAB: a + b };
    },
    divisibilite(n, b) {
      n = Math.round(n); b = Math.max(1, Math.round(b));
      const divs = [];
      for (let i = 1; i <= n; i++) if (n % i === 0) divs.push(i);
      return { q: Math.floor(n / b), r: n % b, isPrime: divs.length === 2, divs, factors: primeFactors(n).join(' × ') };
    },
    equations(a, b, c, d) {
      const denom = a - c;
      if (Math.abs(denom) < 1e-9) return { status: Math.abs(d - b) < 1e-9 ? 'inf' : 'none', x: NaN, y: NaN };
      const x = (d - b) / denom;
      return { status: 'unique', x, y: a * x + b };
    },
    affine(a, b, x0) {
      return { fx0: a * x0 + b, root: Math.abs(a) < 1e-9 ? NaN : -b / a, sense: a > 0 ? 'Croissante (↗)' : a < 0 ? 'Décroissante (↘)' : 'Constante (→)' };
    },
    rationnels(a, b, c, d) {
      const num = a * d + c * b, den = b * d;
      const g = gcd(num, den);
      return { num: num / g, den: den / g, dec: num / den, pct: (num / den) * 100 };
    },
    proportion(k, x1, x2) {
      return { y1: k * x1, y2: k * x2, ratio: k };
    },
    puissances(a, n) {
      const val = a * Math.pow(10, n);
      const prefixes = { '-9': 'nano (n)', '-6': 'micro (µ)', '-3': 'milli (m)', '0': 'unité', '3': 'kilo (k)', '6': 'Méga (M)', '9': 'Giga (G)' };
      return { val, prefix: prefixes[String(n)] || `10^${n}` };
    },
    pythagore(ab, ac) {
      const bc = Math.hypot(ab, ac);
      return { ab2: ab * ab, ac2: ac * ac, bc2: ab * ab + ac * ac, bc };
    },
    reperage(xa, ya, xb, yb) {
      return { mx: (xa + xb) / 2, my: (ya + yb) / 2, dx: xb - xa, dy: yb - ya, dist: Math.hypot(xb - xa, yb - ya) };
    },
    stats1(counts) {
      const vals = [6, 9, 12, 15, 18];
      const N = counts.reduce((s, c) => s + c, 0);
      if (!N) return { N: 0, mean: 0, med: 0, sigma: 0, range: 0 };
      const flat = [];
      counts.forEach((c, i) => { for (let k = 0; k < c; k++) flat.push(vals[i]); });
      const mean = flat.reduce((s, v) => s + v, 0) / N;
      const med = N % 2 ? flat[(N - 1) / 2] : (flat[N / 2 - 1] + flat[N / 2]) / 2;
      const variance = flat.reduce((s, v) => s + (v - mean) * (v - mean), 0) / N;
      return { N, mean, med, sigma: Math.sqrt(variance), range: flat[flat.length - 1] - flat[0] };
    },
    thales(oa, ob, k, ab) {
      return { oap: oa * k, obp: ob * k, apbp: ab * k, ratio: k };
    },
    trigo(deg, hyp) {
      const rad = (deg * Math.PI) / 180;
      const opp = hyp * Math.sin(rad), adj = hyp * Math.cos(rad);
      return { opp, adj, sin: Math.sin(rad), cos: Math.cos(rad), tan: Math.tan(rad) };
    },
    aires(shape, L, l) {
      if (shape === 'rectangle') return { P: 2 * (L + l), A: L * l };
      if (shape === 'triangle') return { P: L + 2 * Math.hypot(L / 2, l), A: (L * l) / 2 };
      if (shape === 'disque') return { P: 2 * Math.PI * L, A: Math.PI * L * L };
      return { P: L + l + 2 * Math.hypot((L - l) / 2, l), A: ((L + l) * l) / 2 };
    },
    pourcentages(p0, t1, t2) {
      const cm1 = 1 + t1 / 100, cm2 = 1 + t2 / 100;
      const p1 = p0 * cm1, p2 = p1 * cm2;
      const cmGlob = cm1 * cm2;
      return { p1, p2, cmGlob, tauxGlob: (cmGlob - 1) * 100 };
    },
    fonctions_ref(kind, a, c, x0) {
      const evalF = x => {
        if (kind === 'carre') return a * x * x + c;
        if (kind === 'cube') return a * x * x * x + c;
        if (kind === 'inverse') return Math.abs(x) < 0.05 ? NaN : a / x + c;
        return x < 0 ? NaN : a * Math.sqrt(x) + c;
      };
      return { evalF, fx0: evalF(x0) };
    },
    vecteurs(xu, yu, xv, yv) {
      const nu = Math.hypot(xu, yu), nv = Math.hypot(xv, yv);
      const det = xu * yv - yu * xv;
      const dot = xu * xv + yu * yv;
      const ang = (nu > 1e-6 && nv > 1e-6) ? (Math.acos(Math.max(-1, Math.min(1, dot / (nu * nv)))) * 180) / Math.PI : 0;
      return { sx: xu + xv, sy: yu + yv, nu, nv, det, dot, ang, colinear: Math.abs(det) < 1e-6 };
    },
    derivee(a, b, c, x0) {
      const f = x => a * x * x * x + b * x * x + c * x;
      const fp = x => 3 * a * x * x + 2 * b * x + c;
      const y0 = f(x0), slope = fp(x0);
      return { f, fp, y0, slope, sense: slope > 0.05 ? 'Croissante (f’ > 0)' : slope < -0.05 ? 'Décroissante (f’ < 0)' : 'Extremum local (f’ ≈ 0)' };
    },
    second_degre(a, b, c) {
      const delta = b * b - 4 * a * c;
      const xs = Math.abs(a) > 1e-9 ? -b / (2 * a) : 0;
      const ys = a * xs * xs + b * xs + c;
      let roots = [];
      if (Math.abs(a) > 1e-9 && delta > 1e-9) roots = [(-b - Math.sqrt(delta)) / (2 * a), (-b + Math.sqrt(delta)) / (2 * a)].sort((u, v) => u - v);
      else if (Math.abs(a) > 1e-9 && Math.abs(delta) <= 1e-9) roots = [xs];
      return { delta, xs, ys, roots };
    },
    proba_cond(pA, pBgivenA, pBgivenNotA) {
      const pNotA = 1 - pA;
      const pAB = pA * pBgivenA;
      const pNotAB = pNotA * pBgivenNotA;
      const pB = pAB + pNotAB;
      const pAgivenB = pB > 1e-9 ? pAB / pB : 0;
      return { pNotA, pAB, pNotAB, pB, pAgivenB };
    },
    stats2(slope, offset, noise, xPred) {
      const xs = [1, 2, 3, 4, 5, 6, 7, 8];
      const deltas = [0.6, -0.8, 0.5, -0.4, 0.9, -0.7, 0.4, -0.5];
      const ys = xs.map((x, i) => offset + slope * x + deltas[i] * noise);
      const n = xs.length;
      const mx = xs.reduce((s, v) => s + v, 0) / n;
      const my = ys.reduce((s, v) => s + v, 0) / n;
      let cov = 0, vx = 0, vy = 0;
      for (let i = 0; i < n; i++) {
        cov += (xs[i] - mx) * (ys[i] - my);
        vx += (xs[i] - mx) ** 2;
        vy += (ys[i] - my) ** 2;
      }
      const a = cov / vx, b = my - a * mx;
      const r = (vx > 0 && vy > 0) ? cov / Math.sqrt(vx * vy) : 1;
      return { xs, ys, mx, my, a, b, r2: r * r, yPred: a * xPred + b };
    },
    suites_arith(u0, r, n) {
      const un = u0 + n * r;
      const sn = ((n + 1) * (u0 + un)) / 2;
      return { un, sn };
    },
    suites_geom(u0, q, n) {
      const un = u0 * Math.pow(q, n);
      const sn = Math.abs(q - 1) < 1e-9 ? u0 * (n + 1) : u0 * (1 - Math.pow(q, n + 1)) / (1 - q);
      return { un, sn };
    },
    redox(c1, v1, c2, vb) {
      const ve = (c1 * v1) / c2;
      const ratio = vb / ve;
      const E = ratio < 1 ? 0.42 + 0.059 * Math.log10(Math.max(0.01, ratio / (1 - ratio))) : 1.15 + 0.03 * Math.log10(Math.max(0.01, ratio - 1));
      return { ve, E, done: vb >= ve };
    }
  };

  // ---------- UTILITAIRES DE DESSIN CANVAS ----------
  function setupCanvas(canvas) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const W = 640, H = 310;
    if (canvas.width !== W * dpr || canvas.height !== H * dpr) {
      canvas.width = W * dpr;
      canvas.height = H * dpr;
    }
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, W, H);
    return { ctx, W, H };
  }

  function drawAxes(ctx, ox, oy, sx, sy, W, H) {
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 1;
    for (let x = ox % sx; x < W; x += sx) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
    for (let y = oy % sy; y < H; y += sy) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(12, oy); ctx.lineTo(W - 12, oy); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(ox, H - 12); ctx.lineTo(ox, 12); ctx.stroke();
  }

  function drawArrow(ctx, x1, y1, x2, y2, color, lw = 3) {
    ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = lw;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    const ang = Math.atan2(y2 - y1, x2 - x1);
    const hl = 10;
    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - hl * Math.cos(ang - 0.42), y2 - hl * Math.sin(ang - 0.42));
    ctx.lineTo(x2 - hl * Math.cos(ang + 0.42), y2 - hl * Math.sin(ang + 0.42));
    ctx.closePath();
    ctx.fill();
  }

  // ---------- DÉFINITION DES 26 ATELIERS INTERACTIFS ----------
  const ENGINES = {
    scale: {
      title: 'Simulateur Agrandissement / Réduction (k, k², k³)',
      controls: [
        { id: 'k', label: 'Coefficient k', min: 0.4, max: 2.5, step: 0.1, value: 1.8 },
        { id: 'L', label: 'Longueur initiale L (cm)', min: 2, max: 10, step: 1, value: 5 },
        { id: 'l', label: 'Largeur initiale l (cm)', min: 2, max: 8, step: 1, value: 3 }
      ],
      render(canvas, v) {
        const { ctx, W, H } = setupCanvas(canvas);
        const r = Compute.scale(v.k, v.L, v.l);
        const sc = 14;
        ctx.fillStyle = '#dbeafe'; ctx.strokeStyle = '#2563eb'; ctx.lineWidth = 2.5;
        ctx.fillRect(50, 110, v.L * sc, v.l * sc); ctx.strokeRect(50, 110, v.L * sc, v.l * sc);
        ctx.fillStyle = '#1e40af'; ctx.font = 'bold 13px Inter, sans-serif';
        ctx.fillText(`Initiale (${v.L}×${v.l} cm)`, 50, 96);
        const w2 = Math.min(280, r.Lp * sc), h2 = Math.min(185, r.lp * sc);
        ctx.fillStyle = v.k >= 1 ? '#dcfce7' : '#fef3c7';
        ctx.strokeStyle = v.k >= 1 ? '#059669' : '#d97706';
        ctx.fillRect(260, 75, w2, h2); ctx.strokeRect(260, 75, w2, h2);
        ctx.fillStyle = v.k >= 1 ? '#065f46' : '#92400e';
        ctx.fillText(v.k >= 1 ? `Agrandissement (×${fmt(v.k, 1)})` : `Réduction (×${fmt(v.k, 1)})`, 260, 62);
        ctx.fillText(`L' = ${fmt(r.Lp, 1)} cm  •  l' = ${fmt(r.lp, 1)} cm`, 260, 75 + h2 + 22);
        return [
          { k: 'Nature', v: v.k > 1 ? 'Agrandissement' : v.k < 1 ? 'Réduction' : 'Identique' },
          { k: 'Longueur L’ = k·L', v: `${fmt(r.Lp)} cm` },
          { k: 'Aire A’ = k²·A', v: `${fmt(r.Ap)} cm² (×${fmt(r.ratioA)})` },
          { k: 'Facteur Volume k³', v: `× ${fmt(r.ratioV)}` }
        ];
      }
    },
    volumes: {
      title: 'Atelier 3D — Solides, Volumes & Conversion en Litres',
      controls: [
        { id: 'shape', type: 'select', label: 'Solide', value: 'cylindre', options: [['cylindre', 'Cylindre'], ['pave', 'Pavé droit (base carrée)'], ['cone', 'Cône'], ['sphere', 'Boule / Sphère']] },
        { id: 'r', label: 'Rayon R ou Côté c (cm)', min: 2, max: 20, step: 1, value: 8 },
        { id: 'h', label: 'Hauteur h (cm)', min: 4, max: 30, step: 1, value: 15 }
      ],
      render(canvas, v) {
        const { ctx, W, H } = setupCanvas(canvas);
        const r = Compute.volumes(v.shape, v.r, v.h);
        const cx = 210, cy = 160;
        ctx.strokeStyle = '#4f46e5'; ctx.fillStyle = '#eef2ff'; ctx.lineWidth = 2.5;
        const rw = 28 + v.r * 3.5, rh = 32 + v.h * 3.6;
        if (v.shape === 'cylindre') {
          ctx.fillRect(cx - rw, cy - rh / 2, rw * 2, rh);
          ctx.beginPath(); ctx.ellipse(cx, cy - rh / 2, rw, 16, 0, 0, Math.PI * 2); ctx.fillStyle = '#c7d2fe'; ctx.fill(); ctx.stroke();
          ctx.beginPath(); ctx.ellipse(cx, cy + rh / 2, rw, 16, 0, 0, Math.PI * 2); ctx.fillStyle = '#eef2ff'; ctx.fill(); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(cx - rw, cy - rh / 2); ctx.lineTo(cx - rw, cy + rh / 2); ctx.moveTo(cx + rw, cy - rh / 2); ctx.lineTo(cx + rw, cy + rh / 2); ctx.stroke();
        } else if (v.shape === 'cone') {
          ctx.beginPath(); ctx.moveTo(cx, cy - rh / 2); ctx.lineTo(cx - rw, cy + rh / 2); ctx.lineTo(cx + rw, cy + rh / 2); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.beginPath(); ctx.ellipse(cx, cy + rh / 2, rw, 15, 0, 0, Math.PI * 2); ctx.fillStyle = '#c7d2fe'; ctx.fill(); ctx.stroke();
        } else if (v.shape === 'sphere') {
          const rad = Math.min(115, 35 + v.r * 3.8);
          ctx.beginPath(); ctx.arc(cx, cy, rad, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.setLineDash([5, 4]); ctx.beginPath(); ctx.ellipse(cx, cy, rad, rad * 0.32, 0, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
        } else {
          const w = Math.min(140, 40 + v.r * 4.5), hh = Math.min(150, 40 + v.h * 3.5);
          ctx.fillRect(cx - w / 2, cy - hh / 2, w, hh); ctx.strokeRect(cx - w / 2, cy - hh / 2, w, hh);
          ctx.fillStyle = '#c7d2fe';
          ctx.beginPath(); ctx.moveTo(cx - w / 2, cy - hh / 2); ctx.lineTo(cx - w / 2 + 28, cy - hh / 2 - 22); ctx.lineTo(cx + w / 2 + 28, cy - hh / 2 - 22); ctx.lineTo(cx + w / 2, cy - hh / 2); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(cx + w / 2, cy - hh / 2); ctx.lineTo(cx + w / 2 + 28, cy - hh / 2 - 22); ctx.lineTo(cx + w / 2 + 28, cy + hh / 2 - 22); ctx.lineTo(cx + w / 2, cy + hh / 2); ctx.closePath(); ctx.fill(); ctx.stroke();
        }
        ctx.fillStyle = '#0f172a'; ctx.font = 'bold 14px Inter, sans-serif';
        ctx.fillText('Rappel : 1 000 cm³ = 1 dm³ = 1 Litre', 355, 110);
        ctx.fillStyle = '#059669'; ctx.font = 'bold 22px Inter, sans-serif';
        ctx.fillText(`V = ${fmt(r.Litres, 3)} L`, 355, 155);
        ctx.fillStyle = '#475569'; ctx.font = '600 13px Inter, sans-serif';
        ctx.fillText(`soit ${fmt(r.Vcm3, 1)} cm³`, 355, 184);
        return [
          { k: 'Volume (cm³)', v: `${fmt(r.Vcm3, 1)} cm³` },
          { k: 'Volume (dm³)', v: `${fmt(r.Vdm3, 3)} dm³` },
          { k: 'Contenance (Litres)', v: `${fmt(r.Litres, 3)} L` },
          { k: 'Surface totale', v: `${fmt(r.Scm2, 1)} cm²` }
        ];
      }
    },
    scratch: {
      title: 'Simulateur de Lutin Scratch / Python (Polygones & Rosaces)',
      controls: [
        { id: 'sides', label: 'Nombre de côtés n', min: 3, max: 12, step: 1, value: 6 },
        { id: 'step', label: 'Longueur côté (pas)', min: 25, max: 85, step: 5, value: 60 },
        { id: 'repeats', label: 'Répétitions (Rosace)', min: 1, max: 12, step: 1, value: 4 }
      ],
      render(canvas, v) {
        const { ctx, W, H } = setupCanvas(canvas);
        const r = Compute.scratch(v.sides, v.step, v.repeats);
        drawAxes(ctx, 210, 155, 25, 25, 420, H);
        const colors = ['#4f46e5', '#059669', '#dc2626', '#d97706', '#0284c7', '#7c3aed'];
        const scale = Math.min(1, 95 / (v.step * v.sides / 4.2));
        for (let rep = 0; rep < v.repeats; rep++) {
          let x = 210, y = 155, ang = (rep * 360 / v.repeats) * Math.PI / 180;
          ctx.strokeStyle = colors[rep % colors.length];
          ctx.lineWidth = 2.2;
          ctx.beginPath(); ctx.moveTo(x, y);
          for (let s = 0; s < v.sides; s++) {
            x += v.step * scale * Math.cos(ang);
            y -= v.step * scale * Math.sin(ang);
            ctx.lineTo(x, y);
            ang += (r.turn * Math.PI) / 180;
          }
          ctx.stroke();
        }
        ctx.fillStyle = '#0f172a'; ctx.fillRect(435, 16, 192, 276);
        ctx.fillStyle = '#fbbf24'; ctx.font = 'bold 12px monospace';
        ctx.fillText('# Code Python équivalent', 447, 42);
        ctx.fillStyle = '#e2e8f0'; ctx.font = '12px monospace';
        const code = [
          `for j in range(${v.repeats}):`,
          `  for i in range(${v.sides}):`,
          `    forward(${v.step})`,
          `    left(${fmt(r.turn, 1)})`,
          `  left(${fmt(360 / v.repeats, 1)})`
        ];
        code.forEach((line, idx) => ctx.fillText(line, 447, 74 + idx * 24));
        ctx.fillStyle = '#34d399'; ctx.fillText(`# Angle = 360 / ${v.sides}`, 447, 218);
        ctx.fillText(`# = ${fmt(r.turn, 1)}°`, 447, 240);
        return [
          { k: 'Angle de rotation (360/n)', v: `${fmt(r.turn, 1)}°` },
          { k: 'Angle intérieur', v: `${fmt(r.inner, 1)}°` },
          { k: 'Périmètre 1 motif', v: `${r.perim} pas` },
          { k: 'Distance totale lutin', v: `${r.totalSteps} pas` }
        ];
      }
    },
    litteral: {
      title: 'Laboratoire Visuel de Distributivité : k(a + b) = ka + kb',
      controls: [
        { id: 'k', label: 'Facteur k', min: 1, max: 10, step: 1, value: 4 },
        { id: 'a', label: 'Longueur a', min: 1, max: 12, step: 1, value: 7 },
        { id: 'b', label: 'Longueur b', min: 1, max: 10, step: 1, value: 5 }
      ],
      render(canvas, v) {
        const { ctx, W, H } = setupCanvas(canvas);
        const r = Compute.litteral(v.k, v.a, v.b);
        const sc = Math.min(26, 480 / (v.a + v.b));
        const h = Math.min(170, v.k * 18);
        const x0 = 75, y0 = 65;
        ctx.fillStyle = '#dbeafe'; ctx.strokeStyle = '#2563eb'; ctx.lineWidth = 2.5;
        ctx.fillRect(x0, y0, v.a * sc, h); ctx.strokeRect(x0, y0, v.a * sc, h);
        ctx.fillStyle = '#dcfce7'; ctx.strokeStyle = '#059669';
        ctx.fillRect(x0 + v.a * sc, y0, v.b * sc, h); ctx.strokeRect(x0 + v.a * sc, y0, v.b * sc, h);
        ctx.fillStyle = '#0f172a'; ctx.font = 'bold 14px Inter, sans-serif';
        ctx.fillText(`k = ${v.k}`, 22, y0 + h / 2 + 5);
        ctx.fillText(`a = ${v.a}`, x0 + (v.a * sc) / 2 - 18, y0 - 12);
        ctx.fillText(`b = ${v.b}`, x0 + v.a * sc + (v.b * sc) / 2 - 18, y0 - 12);
        ctx.fillStyle = '#1e40af'; ctx.fillText(`${v.k}×${v.a} = ${r.ka}`, x0 + (v.a * sc) / 2 - 28, y0 + h / 2 + 5);
        ctx.fillStyle = '#065f46'; ctx.fillText(`${v.k}×${v.b} = ${r.kb}`, x0 + v.a * sc + (v.b * sc) / 2 - 28, y0 + h / 2 + 5);
        ctx.fillStyle = '#4f46e5'; ctx.font = 'bold 15px Inter, sans-serif';
        ctx.fillText(`${v.k} × (${v.a} + ${v.b}) = ${v.k} × ${r.sumAB} = ${r.total}  =  ${r.ka} + ${r.kb}`, 75, y0 + h + 42);
        return [
          { k: 'Forme factorisée', v: `${v.k}(${v.a} + ${v.b}) = ${r.total}` },
          { k: 'Terme k·a', v: `${r.ka}` },
          { k: 'Terme k·b', v: `${r.kb}` },
          { k: 'Forme développée', v: `${r.ka} + ${r.kb} = ${r.total}` }
        ];
      }
    },
    divisibilite: {
      title: 'Crible & Décomposition en Facteurs Premiers (N = b × q + r)',
      controls: [
        { id: 'n', label: 'Entier N à analyser', min: 2, max: 120, step: 1, value: 60 },
        { id: 'b', label: 'Diviseur testé b', min: 2, max: 20, step: 1, value: 7 }
      ],
      render(canvas, v) {
        const { ctx, W, H } = setupCanvas(canvas);
        const r = Compute.divisibilite(v.n, v.b);
        const divSet = new Set(r.divs);
        const cols = 12, cw = 44, ch = 26;
        for (let k = 1; k <= 120; k++) {
          const col = (k - 1) % cols, row = Math.floor((k - 1) / cols);
          const x = 56 + col * cw, y = 20 + row * ch;
          const isN = k === v.n, isDiv = divSet.has(k);
          ctx.fillStyle = isN ? '#4f46e5' : isDiv ? '#dcfce7' : '#f8fafc';
          ctx.strokeStyle = isDiv ? '#059669' : '#e2e8f0';
          ctx.lineWidth = isN ? 2 : 1;
          ctx.fillRect(x, y, cw - 3, ch - 3); ctx.strokeRect(x, y, cw - 3, ch - 3);
          ctx.fillStyle = isN ? '#ffffff' : isDiv ? '#065f46' : '#94a3b8';
          ctx.font = isDiv ? 'bold 11px Inter, sans-serif' : '10px Inter, sans-serif';
          ctx.fillText(String(k), x + 10, y + 16);
        }
        return [
          { k: 'Division euclidienne', v: `${v.n} = ${v.b} × ${r.q} + ${r.r}` },
          { k: 'Nombre premier ?', v: r.isPrime ? 'OUI (2 diviseurs)' : `NON (${r.divs.length} diviseurs)` },
          { k: 'Facteurs premiers', v: r.factors },
          { k: 'Diviseurs', v: r.divs.slice(0, 8).join(', ') + (r.divs.length > 8 ? '…' : '') }
        ];
      }
    },
    equations: {
      title: 'Solveur Graphique & Balance : ax + b = cx + d',
      controls: [
        { id: 'a', label: 'Coefficient a (gauche)', min: -5, max: 5, step: 0.5, value: 3 },
        { id: 'b', label: 'Constante b (gauche)', min: -8, max: 8, step: 1, value: -2 },
        { id: 'c', label: 'Coefficient c (droite)', min: -5, max: 5, step: 0.5, value: 1 },
        { id: 'd', label: 'Constante d (droite)', min: -8, max: 8, step: 1, value: 4 }
      ],
      render(canvas, v) {
        const { ctx, W, H } = setupCanvas(canvas);
        const r = Compute.equations(v.a, v.b, v.c, v.d);
        const ox = W / 2, oy = H / 2, sc = 24;
        drawAxes(ctx, ox, oy, sc, sc, W, H);
        const plotLine = (m, p, color) => {
          ctx.strokeStyle = color; ctx.lineWidth = 2.8; ctx.beginPath();
          const x1 = -13, x2 = 13;
          ctx.moveTo(ox + x1 * sc, oy - (m * x1 + p) * sc);
          ctx.lineTo(ox + x2 * sc, oy - (m * x2 + p) * sc);
          ctx.stroke();
        };
        plotLine(v.a, v.b, '#2563eb');
        plotLine(v.c, v.d, '#059669');
        if (r.status === 'unique') {
          const px = ox + r.x * sc, py = oy - r.y * sc;
          ctx.setLineDash([4, 4]); ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 1.6;
          ctx.beginPath(); ctx.moveTo(px, oy); ctx.lineTo(px, py); ctx.lineTo(ox, py); ctx.stroke(); ctx.setLineDash([]);
          ctx.fillStyle = '#dc2626'; ctx.beginPath(); ctx.arc(px, py, 6, 0, Math.PI * 2); ctx.fill();
          ctx.font = 'bold 12px Inter, sans-serif';
          ctx.fillText(`Solution x = ${fmt(r.x, 2)}`, Math.min(W - 140, Math.max(16, px + 10)), Math.max(24, Math.min(H - 16, py - 10)));
        }
        return [
          { k: 'Équation', v: `${v.a}x ${v.b >= 0 ? '+' : '−'} ${Math.abs(v.b)} = ${v.c}x ${v.d >= 0 ? '+' : '−'} ${Math.abs(v.d)}` },
          { k: 'Étape (a−c)x = d−b', v: `${fmt(v.a - v.c, 1)}x = ${fmt(v.d - v.b, 1)}` },
          { k: 'Solution x', v: r.status === 'unique' ? `x = ${fmt(r.x, 3)}` : r.status === 'inf' ? 'Infinité de solutions' : 'Aucune solution' },
          { k: 'Vérification y', v: r.status === 'unique' ? `y = ${fmt(r.y, 2)}` : 'Droites parallèles' }
        ];
      }
    },
    affine: {
      title: 'Explorateur de Fonction Affine : f(x) = a·x + b',
      controls: [
        { id: 'a', label: 'Coefficient directeur a', min: -4, max: 4, step: 0.5, value: 1.5 },
        { id: 'b', label: 'Ordonnée à l’origine b', min: -5, max: 5, step: 0.5, value: -1.5 },
        { id: 'x0', label: 'Point lu x₀', min: -5, max: 5, step: 0.5, value: 2 }
      ],
      render(canvas, v) {
        const { ctx, W, H } = setupCanvas(canvas);
        const r = Compute.affine(v.a, v.b, v.x0);
        const ox = W / 2, oy = H / 2, sc = 26;
        drawAxes(ctx, ox, oy, sc, sc, W, H);
        ctx.strokeStyle = '#4f46e5'; ctx.lineWidth = 3; ctx.beginPath();
        ctx.moveTo(ox - 12 * sc, oy - (v.a * -12 + v.b) * sc);
        ctx.lineTo(ox + 12 * sc, oy - (v.a * 12 + v.b) * sc);
        ctx.stroke();
        // Triangle de pente +1 / +a
        ctx.strokeStyle = '#d97706'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(ox, oy - v.b * sc); ctx.lineTo(ox + sc, oy - v.b * sc); ctx.lineTo(ox + sc, oy - (v.b + v.a) * sc); ctx.stroke();
        // Point M(x0, f(x0))
        const px = ox + v.x0 * sc, py = oy - r.fx0 * sc;
        ctx.fillStyle = '#059669'; ctx.beginPath(); ctx.arc(px, py, 6, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#dc2626'; ctx.beginPath(); ctx.arc(ox, oy - v.b * sc, 5, 0, Math.PI * 2); ctx.fill();
        return [
          { k: 'Expression', v: `f(x) = ${fmt(v.a, 1)}x ${v.b >= 0 ? '+' : '−'} ${fmt(Math.abs(v.b), 1)}` },
          { k: 'Image f(x₀)', v: `f(${fmt(v.x0, 1)}) = ${fmt(r.fx0, 2)}` },
          { k: 'Racine f(x) = 0', v: Number.isFinite(r.root) ? `x = ${fmt(r.root, 2)}` : 'Aucune' },
          { k: 'Variation', v: r.sense }
        ];
      }
    },
    rationnels: {
      title: 'Atelier Visuel des Fractions : a/b + c/d',
      controls: [
        { id: 'a', label: 'Numérateur a', min: 1, max: 9, step: 1, value: 1 },
        { id: 'b', label: 'Dénominateur b', min: 2, max: 10, step: 1, value: 3 },
        { id: 'c', label: 'Numérateur c', min: 1, max: 9, step: 1, value: 1 },
        { id: 'd', label: 'Dénominateur d', min: 2, max: 10, step: 1, value: 4 }
      ],
      render(canvas, v) {
        const { ctx, W, H } = setupCanvas(canvas);
        const r = Compute.rationnels(v.a, v.b, v.c, v.d);
        const drawBar = (y, num, den, color, label) => {
          ctx.fillStyle = '#0f172a'; ctx.font = 'bold 13px Inter, sans-serif'; ctx.fillText(label, 30, y - 8);
          const unitW = 240;
          const totalUnits = Math.max(1, Math.ceil(num / den));
          const wUnit = Math.min(unitW, 540 / totalUnits);
          for (let u = 0; u < totalUnits; u++) {
            for (let k = 0; k < den; k++) {
              const idx = u * den + k;
              const x = 30 + u * (wUnit + 10) + (k * wUnit) / den;
              ctx.fillStyle = idx < num ? color : '#f1f5f9';
              ctx.strokeStyle = '#64748b'; ctx.lineWidth = 1.2;
              ctx.fillRect(x, y, wUnit / den, 34); ctx.strokeRect(x, y, wUnit / den, 34);
            }
          }
        };
        drawBar(48, v.a, v.b, '#60a5fa', `Fraction 1 : ${v.a}/${v.b}`);
        drawBar(132, v.c, v.d, '#34d399', `Fraction 2 : ${v.c}/${v.d}`);
        drawBar(216, r.num, r.den, '#818cf8', `Somme simplifiée : ${r.num}/${r.den}  (≈ ${fmt(r.dec, 3)})`);
        return [
          { k: 'Dénominateur commun', v: `${v.b * v.d}` },
          { k: 'Somme simplifiée', v: `${r.num} / ${r.den}` },
          { k: 'Valeur décimale', v: fmt(r.dec, 4) },
          { k: 'En pourcentage', v: `${fmt(r.pct, 1)} %` }
        ];
      }
    },
    proba: {
      title: 'Simulateur Monte-Carlo — Loi des Grands Nombres & Fluctuation',
      controls: [
        { id: 'n', label: 'Nombre de lancers N', min: 20, max: 1000, step: 20, value: 200 },
        { id: 'p', label: 'Probabilité théorique p', min: 0.1, max: 0.9, step: 0.05, value: 0.5 },
        { id: 'seed', label: 'N° de simulation (tirage)', min: 1, max: 50, step: 1, value: 1 }
      ],
      render(canvas, v) {
        const { ctx, W, H } = setupCanvas(canvas);
        let s = (v.seed * 2654435761) >>> 0;
        const rand = () => { s = (1664525 * s + 1013904223) >>> 0; return s / 4294967296; };
        let hits = 0;
        const freqs = [];
        for (let i = 1; i <= v.n; i++) {
          if (rand() < v.p) hits++;
          freqs.push(hits / i);
        }
        const padL = 54, padR = 24, padT = 26, padB = 38;
        const pw = W - padL - padR, ph = H - padT - padB;
        ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 1;
        ctx.strokeRect(padL, padT, pw, ph);
        // Bande de fluctuation [p - 1/sqrt(N), p + 1/sqrt(N)]
        const margin = 1 / Math.sqrt(v.n);
        const yTop = padT + (1 - Math.min(1, v.p + margin)) * ph;
        const yBot = padT + (1 - Math.max(0, v.p - margin)) * ph;
        ctx.fillStyle = 'rgba(16, 185, 129, 0.14)';
        ctx.fillRect(padL, yTop, pw, yBot - yTop);
        // Ligne théorique p
        const yp = padT + (1 - v.p) * ph;
        ctx.strokeStyle = '#059669'; ctx.lineWidth = 2; ctx.setLineDash([6, 4]);
        ctx.beginPath(); ctx.moveTo(padL, yp); ctx.lineTo(padL + pw, yp); ctx.stroke(); ctx.setLineDash([]);
        // Courbe fréquence empirique
        ctx.strokeStyle = '#4f46e5'; ctx.lineWidth = 2.4; ctx.beginPath();
        freqs.forEach((f, idx) => {
          const x = padL + (idx / Math.max(1, freqs.length - 1)) * pw;
          const y = padT + (1 - f) * ph;
          if (idx === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        });
        ctx.stroke();
        ctx.fillStyle = '#0f172a'; ctx.font = 'bold 11px Inter, sans-serif';
        ctx.fillText('1,0', 22, padT + 6); ctx.fillText('0,5', 22, padT + ph / 2 + 4); ctx.fillText('0,0', 22, padT + ph);
        ctx.fillText(`Lancers : 1 → ${v.n}`, padL + pw / 2 - 42, H - 12);
        const fFinal = freqs[freqs.length - 1];
        return [
          { k: 'Succès observés', v: `${hits} / ${v.n}` },
          { k: 'Fréquence observée f', v: `${fmt(fFinal, 3)} (${fmt(fFinal * 100, 1)} %)` },
          { k: 'Probabilité théorique p', v: `${fmt(v.p, 2)} (${fmt(v.p * 100, 0)} %)` },
          { k: 'Intervalle 95 %', v: `[${fmt(Math.max(0, v.p - margin), 2)} ; ${fmt(Math.min(1, v.p + margin), 2)}]` }
        ];
      }
    },
    proportion: {
      title: 'Atelier Proportionnalité — Droite passant par O(0;0) & Produit en croix',
      controls: [
        { id: 'k', label: 'Coefficient de proportionnalité k', min: 0.5, max: 5, step: 0.25, value: 2.5 },
        { id: 'x1', label: 'Valeur x₁', min: 1, max: 8, step: 1, value: 3 },
        { id: 'x2', label: 'Valeur x₂', min: 2, max: 10, step: 1, value: 7 }
      ],
      render(canvas, v) {
        const { ctx, W, H } = setupCanvas(canvas);
        const r = Compute.proportion(v.k, v.x1, v.x2);
        const ox = 62, oy = 265, sx = 48, sy = 4.5;
        drawAxes(ctx, ox, oy, sx, 45, W, H);
        ctx.strokeStyle = '#059669'; ctx.lineWidth = 3; ctx.beginPath();
        ctx.moveTo(ox, oy); ctx.lineTo(ox + 11 * sx, oy - 11 * v.k * sy); ctx.stroke();
        [[0, 0, '#0f172a', 'O(0;0)'], [v.x1, r.y1, '#2563eb', `A(${v.x1}; ${fmt(r.y1, 1)})`], [v.x2, r.y2, '#dc2626', `B(${v.x2}; ${fmt(r.y2, 1)})`]].forEach(([x, y, col, lbl]) => {
          const px = ox + x * sx, py = oy - y * sy;
          ctx.fillStyle = col; ctx.beginPath(); ctx.arc(px, py, 6, 0, Math.PI * 2); ctx.fill();
          ctx.font = 'bold 12px Inter, sans-serif'; ctx.fillText(lbl, px + 8, py - 8);
        });
        return [
          { k: 'Coefficient k = y/x', v: fmt(v.k, 2) },
          { k: 'y₁ = k × x₁', v: fmt(r.y1, 2) },
          { k: 'y₂ = k × x₂', v: fmt(r.y2, 2) },
          { k: 'Alignement avec O', v: 'OUI (Proportionnel ✓)' }
        ];
      }
    },
    puissances: {
      title: 'Échelle des Puissances de 10 & Préfixes SI (a × 10ⁿ)',
      controls: [
        { id: 'a', label: 'Mantisse a (1 ≤ a < 10)', min: 1, max: 9.9, step: 0.1, value: 3.4 },
        { id: 'n', label: 'Exposant n (puissance de 10)', min: -9, max: 9, step: 1, value: 3 }
      ],
      render(canvas, v) {
        const { ctx, W, H } = setupCanvas(canvas);
        const r = Compute.puissances(v.a, v.n);
        ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(45, 140); ctx.lineTo(595, 140); ctx.stroke();
        const marks = [[-9, '10⁻⁹ (nano)'], [-6, '10⁻⁶ (micro)'], [-3, '10⁻³ (milli)'], [0, '10⁰ (1)'], [3, '10³ (kilo)'], [6, '10⁶ (Méga)'], [9, '10⁹ (Giga)']];
        marks.forEach(([m, lbl]) => {
          const x = 45 + ((m + 9) / 18) * 550;
          ctx.fillStyle = '#475569'; ctx.fillRect(x - 1, 130, 2, 20);
          ctx.font = 'bold 10.5px Inter, sans-serif'; ctx.textAlign = 'center'; ctx.fillText(lbl, x, 174);
        });
        const px = 45 + ((v.n + 9) / 18) * 550;
        ctx.fillStyle = '#4f46e5'; ctx.beginPath(); ctx.arc(px, 140, 11, 0, Math.PI * 2); ctx.fill();
        ctx.font = 'bold 26px Inter, sans-serif'; ctx.fillStyle = '#1e293b';
        ctx.fillText(`${fmt(v.a, 1)} × 10^(${v.n})`, W / 2, 72);
        ctx.font = '600 14px Inter, sans-serif'; ctx.fillStyle = '#059669';
        const decStr = v.n >= -4 && v.n <= 6 ? fmt(r.val, Math.max(0, -v.n + 1)) : r.val.toExponential(2);
        ctx.fillText(`Écriture décimale : ${decStr}`, W / 2, 240);
        ctx.textAlign = 'left';
        return [
          { k: 'Écriture scientifique', v: `${fmt(v.a, 1)} × 10^(${v.n})` },
          { k: 'Préfixe SI', v: r.prefix },
          { k: 'Ordre de grandeur', v: `10^(${v.a >= 5 ? v.n + 1 : v.n})` },
          { k: 'Décalage virgule', v: v.n >= 0 ? `${v.n} rang(s) à droite` : `${-v.n} rang(s) à gauche` }
        ];
      }
    },
    pythagore: {
      title: 'Démonstration Visuelle de Pythagore (AB² + AC² = BC²)',
      controls: [
        { id: 'ab', label: 'Côté AB (cm)', min: 2, max: 10, step: 0.5, value: 3 },
        { id: 'ac', label: 'Côté AC (cm)', min: 2, max: 10, step: 0.5, value: 4 }
      ],
      render(canvas, v) {
        const { ctx, W, H } = setupCanvas(canvas);
        const r = Compute.pythagore(v.ab, v.ac);
        const sc = Math.min(18, 170 / Math.max(v.ab, v.ac));
        const ax = 175, ay = 200;
        const bx = ax, by = ay - v.ab * sc;
        const cx = ax + v.ac * sc, cy = ay;
        // Carré sur AB
        ctx.fillStyle = 'rgba(37, 99, 235, 0.16)'; ctx.strokeStyle = '#2563eb'; ctx.lineWidth = 2;
        ctx.fillRect(ax - v.ab * sc, by, v.ab * sc, v.ab * sc); ctx.strokeRect(ax - v.ab * sc, by, v.ab * sc, v.ab * sc);
        // Carré sur AC
        ctx.fillStyle = 'rgba(5, 150, 105, 0.16)'; ctx.strokeStyle = '#059669';
        ctx.fillRect(ax, ay, v.ac * sc, Math.min(95, v.ac * sc)); ctx.strokeRect(ax, ay, v.ac * sc, Math.min(95, v.ac * sc));
        // Triangle ABC
        ctx.fillStyle = '#eef2ff'; ctx.strokeStyle = '#4f46e5'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.lineTo(cx, cy); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 2; ctx.strokeRect(ax, ay - 14, 14, 14);
        ctx.fillStyle = '#0f172a'; ctx.font = 'bold 13px Inter, sans-serif';
        ctx.fillText(`AB² = ${fmt(r.ab2, 1)}`, Math.max(10, ax - v.ab * sc + 8), by + (v.ab * sc) / 2);
        ctx.fillText(`AC² = ${fmt(r.ac2, 1)}`, ax + 8, ay + 24);
        ctx.fillStyle = '#dc2626'; ctx.font = 'bold 16px Inter, sans-serif';
        ctx.fillText(`Hypoténuse BC = √(${fmt(r.bc2, 1)}) = ${fmt(r.bc, 2)} cm`, 350, 120);
        ctx.fillStyle = '#334155'; ctx.font = '600 13px Inter, sans-serif';
        ctx.fillText(`${fmt(r.ab2, 1)} + ${fmt(r.ac2, 1)} = ${fmt(r.bc2, 1)} ✓`, 350, 152);
        return [
          { k: 'AB²', v: fmt(r.ab2, 2) },
          { k: 'AC²', v: fmt(r.ac2, 2) },
          { k: 'BC² = AB² + AC²', v: fmt(r.bc2, 2) },
          { k: 'Hypoténuse BC', v: `${fmt(r.bc, 2)} cm` }
        ];
      }
    },
    reperage: {
      title: 'Repérage dans le Plan — Coordonnées, Milieu & Distance AB',
      controls: [
        { id: 'xa', label: 'x_A', min: -6, max: 6, step: 1, value: -3 },
        { id: 'ya', label: 'y_A', min: -4, max: 4, step: 1, value: -1 },
        { id: 'xb', label: 'x_B', min: -6, max: 6, step: 1, value: 5 },
        { id: 'yb', label: 'y_B', min: -4, max: 4, step: 1, value: 3 }
      ],
      render(canvas, v) {
        const { ctx, W, H } = setupCanvas(canvas);
        const r = Compute.reperage(v.xa, v.ya, v.xb, v.yb);
        const ox = W / 2, oy = H / 2, sc = 28;
        drawAxes(ctx, ox, oy, sc, sc, W, H);
        const ax = ox + v.xa * sc, ay = oy - v.ya * sc;
        const bx = ox + v.xb * sc, by = oy - v.yb * sc;
        const mx = ox + r.mx * sc, my = oy - r.my * sc;
        ctx.strokeStyle = '#94a3b8'; ctx.setLineDash([4, 4]); ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, ay); ctx.lineTo(bx, by); ctx.stroke(); ctx.setLineDash([]);
        ctx.strokeStyle = '#4f46e5'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
        [[ax, ay, '#2563eb', `A(${v.xa};${v.ya})`], [bx, by, '#059669', `B(${v.xb};${v.yb})`], [mx, my, '#dc2626', `M(${fmt(r.mx, 1)};${fmt(r.my, 1)})`]].forEach(([x, y, col, lbl]) => {
          ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, 6, 0, Math.PI * 2); ctx.fill();
          ctx.font = 'bold 12px Inter, sans-serif'; ctx.fillText(lbl, x + 8, y - 8);
        });
        return [
          { k: 'Milieu M', v: `(${fmt(r.mx, 1)} ; ${fmt(r.my, 1)})` },
          { k: 'Écarts (Δx ; Δy)', v: `(${r.dx} ; ${r.dy})` },
          { k: 'Distance AB', v: fmt(r.dist, 2) },
          { k: 'AB²', v: fmt(r.dist * r.dist, 0) }
        ];
      }
    },
    stats1: {
      title: 'Laboratoire Statistiques 1 Variable (Moyenne, Médiane, Écart-type)',
      controls: [
        { id: 'n1', label: 'Effectif note 6/20', min: 0, max: 12, step: 1, value: 2 },
        { id: 'n2', label: 'Effectif note 9/20', min: 0, max: 12, step: 1, value: 4 },
        { id: 'n3', label: 'Effectif note 12/20', min: 0, max: 12, step: 1, value: 7 },
        { id: 'n4', label: 'Effectif note 15/20', min: 0, max: 12, step: 1, value: 5 },
        { id: 'n5', label: 'Effectif note 18/20', min: 0, max: 12, step: 1, value: 2 }
      ],
      render(canvas, v) {
        const { ctx, W, H } = setupCanvas(canvas);
        const counts = [v.n1, v.n2, v.n3, v.n4, v.n5];
        const vals = [6, 9, 12, 15, 18];
        const r = Compute.stats1(counts);
        const maxC = Math.max(1, ...counts);
        const base = 255;
        ctx.strokeStyle = '#334155'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(60, base); ctx.lineTo(580, base); ctx.stroke();
        counts.forEach((c, i) => {
          const x = 95 + i * 95;
          const bh = (c / maxC) * 185;
          ctx.fillStyle = '#4f46e5'; ctx.fillRect(x, base - bh, 52, bh);
          ctx.fillStyle = '#0f172a'; ctx.font = 'bold 12px Inter, sans-serif';
          ctx.fillText(`${vals[i]}/20`, x + 10, base + 20);
          ctx.fillStyle = '#3730a3'; ctx.fillText(String(c), x + 22, base - bh - 8);
        });
        if (r.N > 0) {
          const mx = 121 + ((r.mean - 6) / 12) * 380;
          ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 2.5; ctx.setLineDash([5, 4]);
          ctx.beginPath(); ctx.moveTo(mx, 30); ctx.lineTo(mx, base); ctx.stroke(); ctx.setLineDash([]);
          ctx.fillStyle = '#dc2626'; ctx.font = 'bold 12px Inter, sans-serif';
          ctx.fillText(`Moyenne x̄ = ${fmt(r.mean, 2)}`, Math.min(460, mx + 6), 44);
        }
        return [
          { k: 'Effectif total N', v: `${r.N} élèves` },
          { k: 'Moyenne x̄', v: `${fmt(r.mean, 2)} / 20` },
          { k: 'Médiane Me', v: `${fmt(r.med, 1)} / 20` },
          { k: 'Écart-type σ / Étendue', v: `σ=${fmt(r.sigma, 2)} • e=${r.range}` }
        ];
      }
    },
    thales: {
      title: 'Configuration Interactive du Théorème de Thalès ((AB) // (A’B’))',
      controls: [
        { id: 'oa', label: 'Longueur OA (cm)', min: 2, max: 10, step: 0.5, value: 4 },
        { id: 'ob', label: 'Longueur OB (cm)', min: 2, max: 10, step: 0.5, value: 5 },
        { id: 'k', label: 'Rapport k = OA’/OA', min: 1.2, max: 3, step: 0.2, value: 2 },
        { id: 'ab', label: 'Base AB (cm)', min: 2, max: 10, step: 0.5, value: 3 }
      ],
      render(canvas, v) {
        const { ctx, W, H } = setupCanvas(canvas);
        const r = Compute.thales(v.oa, v.ob, v.k, v.ab);
        const ox = 75, oy = 155;
        const maxLen = Math.max(r.oap, r.obp, 10);
        const sc = 450 / maxLen;
        const ax = ox + v.oa * sc * 0.92, ay = oy - v.oa * sc * 0.36;
        const bx = ox + v.ob * sc * 0.92, by = oy + v.ob * sc * 0.36;
        const apx = ox + r.oap * sc * 0.92, apy = oy - r.oap * sc * 0.36;
        const bpx = ox + r.obp * sc * 0.92, bpy = oy + r.obp * sc * 0.36;
        ctx.strokeStyle = '#334155'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(apx, apy); ctx.moveTo(ox, oy); ctx.lineTo(bpx, bpy); ctx.stroke();
        ctx.strokeStyle = '#2563eb'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
        ctx.strokeStyle = '#059669'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(apx, apy); ctx.lineTo(bpx, bpy); ctx.stroke();
        ctx.fillStyle = '#0f172a'; ctx.font = 'bold 12px Inter, sans-serif';
        ctx.fillText('O', ox - 18, oy + 5);
        ctx.fillText('A', ax - 6, ay - 10); ctx.fillText('B', bx - 6, by + 18);
        ctx.fillText("A'", apx - 6, apy - 10); ctx.fillText("B'", bpx - 6, bpy + 18);
        ctx.fillStyle = '#4f46e5'; ctx.fillText(`OA'/OA = OB'/OB = A'B'/AB = ${fmt(v.k, 2)}`, 180, 290);
        return [
          { k: 'OA’ = k·OA', v: `${fmt(r.oap, 2)} cm` },
          { k: 'OB’ = k·OB', v: `${fmt(r.obp, 2)} cm` },
          { k: 'A’B’ = k·AB', v: `${fmt(r.apbp, 2)} cm` },
          { k: 'Rapport de Thalès', v: fmt(r.ratio, 2) }
        ];
      }
    },
    trigo: {
      title: 'Laboratoire Trigonométrique SOHCAHTOA (Triangle Rectangle)',
      controls: [
        { id: 'deg', label: 'Angle α (degrés)', min: 10, max: 80, step: 1, value: 35 },
        { id: 'hyp', label: 'Hypoténuse H (m)', min: 2, max: 20, step: 0.5, value: 10 }
      ],
      render(canvas, v) {
        const { ctx, W, H } = setupCanvas(canvas);
        const r = Compute.trigo(v.deg, v.hyp);
        const sc = 210 / v.hyp;
        const x0 = 90, y0 = 250;
        const x1 = x0 + r.adj * sc, y1 = y0;
        const x2 = x1, y2 = y0 - r.opp * sc;
        ctx.fillStyle = '#eef2ff'; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.lineTo(x2, y2); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#059669'; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
        ctx.strokeStyle = '#dc2626'; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
        ctx.strokeStyle = '#4f46e5'; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x2, y2); ctx.stroke();
        ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 1.8; ctx.strokeRect(x1 - 14, y1 - 14, 14, 14);
        ctx.fillStyle = '#059669'; ctx.font = 'bold 13px Inter, sans-serif'; ctx.fillText(`Adjacent = ${fmt(r.adj, 2)} m`, x0 + 25, y0 + 22);
        ctx.fillStyle = '#dc2626'; ctx.fillText(`Opposé = ${fmt(r.opp, 2)} m`, x1 + 12, (y1 + y2) / 2);
        ctx.fillStyle = '#4f46e5'; ctx.fillText(`Hyp = ${fmt(v.hyp, 1)} m`, (x0 + x2) / 2 - 65, (y0 + y2) / 2 - 10);
        ctx.fillStyle = '#d97706'; ctx.fillText(`α = ${v.deg}°`, x0 + 24, y0 - 10);
        return [
          { k: 'cos(α) = Adj / Hyp', v: fmt(r.cos, 3) },
          { k: 'sin(α) = Opp / Hyp', v: fmt(r.sin, 3) },
          { k: 'tan(α) = Opp / Adj', v: fmt(r.tan, 3) },
          { k: 'Côtés (Adj ; Opp)', v: `${fmt(r.adj, 2)} m ; ${fmt(r.opp, 2)} m` }
        ];
      }
    },
    aires: {
      title: 'Calculateur Graphique d’Aires et de Périmètres (Figures Planes)',
      controls: [
        { id: 'shape', type: 'select', label: 'Figure plane', value: 'rectangle', options: [['rectangle', 'Rectangle (L × l)'], ['triangle', 'Triangle (b × h / 2)'], ['disque', 'Disque (rayon R)'], ['trapeze', 'Trapèze (B, b=h)']] },
        { id: 'L', label: 'Base L ou Rayon R (m)', min: 2, max: 14, step: 0.5, value: 8 },
        { id: 'l', label: 'Largeur / Hauteur l (m)', min: 2, max: 10, step: 0.5, value: 5 }
      ],
      render(canvas, v) {
        const { ctx, W, H } = setupCanvas(canvas);
        const r = Compute.aires(v.shape, v.L, v.l);
        const sc = 18;
        ctx.fillStyle = '#dbeafe'; ctx.strokeStyle = '#2563eb'; ctx.lineWidth = 3;
        if (v.shape === 'rectangle') {
          ctx.fillRect(100, 65, v.L * sc, v.l * sc); ctx.strokeRect(100, 65, v.L * sc, v.l * sc);
        } else if (v.shape === 'triangle') {
          ctx.beginPath(); ctx.moveTo(100, 240); ctx.lineTo(100 + v.L * sc, 240); ctx.lineTo(100 + (v.L * sc) / 2, 240 - v.l * sc); ctx.closePath(); ctx.fill(); ctx.stroke();
        } else if (v.shape === 'disque') {
          const rad = Math.min(115, v.L * 9);
          ctx.beginPath(); ctx.arc(210, 155, rad, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.strokeStyle = '#dc2626'; ctx.beginPath(); ctx.moveTo(210, 155); ctx.lineTo(210 + rad, 155); ctx.stroke();
        } else {
          ctx.beginPath(); ctx.moveTo(100, 240); ctx.lineTo(100 + v.L * sc, 240); ctx.lineTo(100 + v.L * sc - 25, 240 - v.l * sc); ctx.lineTo(125, 240 - v.l * sc); ctx.closePath(); ctx.fill(); ctx.stroke();
        }
        ctx.fillStyle = '#0f172a'; ctx.font = 'bold 18px Inter, sans-serif';
        ctx.fillText(`Aire = ${fmt(r.A, 2)} m²`, 410, 125);
        ctx.fillStyle = '#059669'; ctx.font = 'bold 15px Inter, sans-serif';
        ctx.fillText(`Périmètre = ${fmt(r.P, 2)} m`, 410, 162);
        return [
          { k: 'Aire (m²)', v: `${fmt(r.A, 2)} m²` },
          { k: 'Aire (cm²)', v: `${fmt(r.A * 10000, 0)} cm²` },
          { k: 'Périmètre (m)', v: `${fmt(r.P, 2)} m` },
          { k: 'Dimensions', v: `L=${fmt(v.L, 1)} m • l=${fmt(v.l, 1)} m` }
        ];
      }
    },
    pourcentages: {
      title: 'Simulateur Remises, TVA & Évolutions Successives',
      controls: [
        { id: 'p0', label: 'Prix initial (€)', min: 20, max: 500, step: 10, value: 120 },
        { id: 't1', label: '1ère évolution t₁ (%)', min: -50, max: 50, step: 5, value: -20 },
        { id: 't2', label: '2ème évolution t₂ (TVA %)', min: -30, max: 30, step: 5, value: 20 }
      ],
      render(canvas, v) {
        const { ctx, W, H } = setupCanvas(canvas);
        const r = Compute.pourcentages(v.p0, v.t1, v.t2);
        const maxV = Math.max(v.p0, r.p1, r.p2, 1);
        const bars = [
          { lbl: 'Prix Initial', val: v.p0, col: '#4f46e5' },
          { lbl: `Après ${v.t1 >= 0 ? '+' : ''}${v.t1} %`, val: r.p1, col: v.t1 >= 0 ? '#059669' : '#f59e0b' },
          { lbl: `Final (${v.t2 >= 0 ? '+' : ''}${v.t2} %)`, val: r.p2, col: '#0284c7' }
        ];
        bars.forEach((b, i) => {
          const x = 90 + i * 175, h = (b.val / maxV) * 180;
          ctx.fillStyle = b.col; ctx.fillRect(x, 245 - h, 100, h);
          ctx.fillStyle = '#0f172a'; ctx.font = 'bold 14px Inter, sans-serif';
          ctx.fillText(`${fmt(b.val, 2)} €`, x + 12, 236 - h);
          ctx.font = 'bold 12px Inter, sans-serif'; ctx.fillText(b.lbl, x + 2, 270);
        });
        return [
          { k: 'Prix intermédiaire', v: `${fmt(r.p1, 2)} €` },
          { k: 'Prix final', v: `${fmt(r.p2, 2)} €` },
          { k: 'Coeff. global CM', v: fmt(r.cmGlob, 4) },
          { k: 'Taux global réel', v: `${r.tauxGlob >= 0 ? '+' : ''}${fmt(r.tauxGlob, 2)} %` }
        ];
      }
    },
    fonctions_ref: {
      title: 'Traceur Interactif des Fonctions de Référence (x², x³, 1/x, √x)',
      controls: [
        { id: 'kind', type: 'select', label: 'Fonction', value: 'carre', options: [['carre', 'Carré : a·x² + c'], ['cube', 'Cube : a·x³ + c'], ['inverse', 'Inverse : a/x + c'], ['racine', 'Racine : a·√x + c']] },
        { id: 'a', label: 'Coefficient a', min: -3, max: 3, step: 0.5, value: 1 },
        { id: 'c', label: 'Décalage vertical c', min: -4, max: 4, step: 0.5, value: 0 },
        { id: 'x0', label: 'Abscisse lue x₀', min: -4, max: 4, step: 0.5, value: 2 }
      ],
      render(canvas, v) {
        const { ctx, W, H } = setupCanvas(canvas);
        const r = Compute.fonctions_ref(v.kind, v.a, v.c, v.x0);
        const ox = W / 2, oy = H / 2, sc = 28;
        drawAxes(ctx, ox, oy, sc, sc, W, H);
        ctx.strokeStyle = '#4f46e5'; ctx.lineWidth = 3;
        let started = false; ctx.beginPath();
        for (let px = 16; px <= W - 16; px += 2) {
          const x = (px - ox) / sc;
          const y = r.evalF(x);
          const py = oy - y * sc;
          if (!Number.isFinite(y) || py < -40 || py > H + 40) { started = false; continue; }
          if (!started) { ctx.moveTo(px, py); started = true; } else ctx.lineTo(px, py);
        }
        ctx.stroke();
        if (Number.isFinite(r.fx0)) {
          const px = ox + v.x0 * sc, py = oy - r.fx0 * sc;
          ctx.setLineDash([4, 4]); ctx.strokeStyle = '#059669'; ctx.lineWidth = 1.6;
          ctx.beginPath(); ctx.moveTo(px, oy); ctx.lineTo(px, py); ctx.lineTo(ox, py); ctx.stroke(); ctx.setLineDash([]);
          ctx.fillStyle = '#dc2626'; ctx.beginPath(); ctx.arc(px, py, 6, 0, Math.PI * 2); ctx.fill();
        }
        return [
          { k: 'Abscisse x₀', v: fmt(v.x0, 1) },
          { k: 'Image f(x₀)', v: Number.isFinite(r.fx0) ? fmt(r.fx0, 2) : 'Non définie' },
          { k: 'Coefficient a', v: fmt(v.a, 1) },
          { k: 'Translation c', v: fmt(v.c, 1) }
        ];
      }
    },
    vecteurs: {
      title: 'Laboratoire Vectoriel 2D — Somme, Normes, Colinéarité & Produit Scalaire',
      controls: [
        { id: 'xu', label: 'u : x_u', min: -5, max: 5, step: 1, value: 4 },
        { id: 'yu', label: 'u : y_u', min: -4, max: 4, step: 1, value: 2 },
        { id: 'xv', label: 'v : x_v', min: -5, max: 5, step: 1, value: 1 },
        { id: 'yv', label: 'v : y_v', min: -4, max: 4, step: 1, value: 3 }
      ],
      render(canvas, v) {
        const { ctx, W, H } = setupCanvas(canvas);
        const r = Compute.vecteurs(v.xu, v.yu, v.xv, v.yv);
        const ox = W / 2, oy = H / 2 + 25, sc = 26;
        drawAxes(ctx, ox, oy, sc, sc, W, H);
        drawArrow(ctx, ox, oy, ox + v.xu * sc, oy - v.yu * sc, '#2563eb', 3.2);
        drawArrow(ctx, ox, oy, ox + v.xv * sc, oy - v.yv * sc, '#059669', 3.2);
        ctx.setLineDash([4, 4]);
        drawArrow(ctx, ox + v.xu * sc, oy - v.yu * sc, ox + r.sx * sc, oy - r.sy * sc, '#94a3b8', 1.8);
        ctx.setLineDash([]);
        drawArrow(ctx, ox, oy, ox + r.sx * sc, oy - r.sy * sc, '#dc2626', 3.2);
        ctx.font = 'bold 12px Inter, sans-serif';
        ctx.fillStyle = '#2563eb'; ctx.fillText(`u(${v.xu};${v.yu})`, ox + v.xu * sc + 6, oy - v.yu * sc);
        ctx.fillStyle = '#059669'; ctx.fillText(`v(${v.xv};${v.yv})`, ox + v.xv * sc + 6, oy - v.yv * sc);
        ctx.fillStyle = '#dc2626'; ctx.fillText(`u+v(${r.sx};${r.sy})`, ox + r.sx * sc + 6, oy - r.sy * sc - 6);
        return [
          { k: 'Somme u⃗ + v⃗', v: `(${r.sx} ; ${r.sy})` },
          { k: 'Normes ||u⃗|| ; ||v⃗||', v: `${fmt(r.nu, 2)} ; ${fmt(r.nv, 2)}` },
          { k: 'Déterminant det(u⃗,v⃗)', v: `${r.det} (${r.colinear ? 'Colinéaires ✓' : 'Non colinéaires'})` },
          { k: 'Produit scalaire / Angle', v: `${r.dot} (${fmt(r.ang, 1)}°)` }
        ];
      }
    },
    derivee: {
      title: 'Simulateur Dérivation & Tangente Glissante : f’(x₀) = pente',
      controls: [
        { id: 'a', label: 'Coeff. a (x³)', min: -0.5, max: 0.5, step: 0.1, value: 0.2 },
        { id: 'b', label: 'Coeff. b (x²)', min: -2, max: 2, step: 0.2, value: -0.4 },
        { id: 'c', label: 'Coeff. c (x)', min: -3, max: 3, step: 0.5, value: -1.5 },
        { id: 'x0', label: 'Position du point x₀', min: -3.5, max: 3.5, step: 0.1, value: 1.5 }
      ],
      render(canvas, v) {
        const { ctx, W, H } = setupCanvas(canvas);
        const r = Compute.derivee(v.a, v.b, v.c, v.x0);
        const ox = W / 2, oy = H / 2, sc = 32;
        drawAxes(ctx, ox, oy, sc, sc, W, H);
        ctx.strokeStyle = '#4f46e5'; ctx.lineWidth = 3; ctx.beginPath();
        let ok = false;
        for (let px = 16; px <= W - 16; px += 2) {
          const x = (px - ox) / sc, py = oy - r.f(x) * sc;
          if (py < -40 || py > H + 40) { ok = false; continue; }
          if (!ok) { ctx.moveTo(px, py); ok = true; } else ctx.lineTo(px, py);
        }
        ctx.stroke();
        // Tangente en x0
        const tCol = r.slope > 0.05 ? '#059669' : r.slope < -0.05 ? '#dc2626' : '#d97706';
        ctx.strokeStyle = tCol; ctx.lineWidth = 2.6; ctx.beginPath();
        const xL = v.x0 - 2.2, xR = v.x0 + 2.2;
        ctx.moveTo(ox + xL * sc, oy - (r.y0 + r.slope * (xL - v.x0)) * sc);
        ctx.lineTo(ox + xR * sc, oy - (r.y0 + r.slope * (xR - v.x0)) * sc);
        ctx.stroke();
        ctx.fillStyle = tCol; ctx.beginPath(); ctx.arc(ox + v.x0 * sc, oy - r.y0 * sc, 6.5, 0, Math.PI * 2); ctx.fill();
        return [
          { k: 'Point A(x₀ ; f(x₀))', v: `(${fmt(v.x0, 1)} ; ${fmt(r.y0, 2)})` },
          { k: 'Nombre dérivé f’(x₀)', v: fmt(r.slope, 2) },
          { k: 'Équation tangente', v: `y = ${fmt(r.slope, 2)}x ${r.y0 - r.slope * v.x0 >= 0 ? '+' : '−'} ${fmt(Math.abs(r.y0 - r.slope * v.x0), 2)}` },
          { k: 'Sens de variation', v: r.sense }
        ];
      }
    },
    second_degre: {
      title: 'Atelier Parabole — Discriminant Δ, Sommet S & Racines',
      controls: [
        { id: 'a', label: 'Coefficient a (x²)', min: -2, max: 2, step: 0.25, value: -0.5 },
        { id: 'b', label: 'Coefficient b (x)', min: -5, max: 5, step: 0.5, value: 2 },
        { id: 'c', label: 'Constante c', min: -5, max: 5, step: 0.5, value: 2.5 }
      ],
      render(canvas, v) {
        const { ctx, W, H } = setupCanvas(canvas);
        const r = Compute.second_degre(v.a, v.b, v.c);
        const ox = W / 2, oy = H / 2 + 15, sc = 26;
        drawAxes(ctx, ox, oy, sc, sc, W, H);
        ctx.strokeStyle = '#4f46e5'; ctx.lineWidth = 3; ctx.beginPath();
        for (let px = 16; px <= W - 16; px += 2) {
          const x = (px - ox) / sc;
          const py = oy - (v.a * x * x + v.b * x + v.c) * sc;
          if (px === 16) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.stroke();
        if (Math.abs(v.a) > 1e-6) {
          ctx.fillStyle = '#dc2626'; ctx.beginPath(); ctx.arc(ox + r.xs * sc, oy - r.ys * sc, 6, 0, Math.PI * 2); ctx.fill();
          r.roots.forEach(rt => {
            ctx.fillStyle = '#059669'; ctx.beginPath(); ctx.arc(ox + rt * sc, oy, 6, 0, Math.PI * 2); ctx.fill();
          });
        }
        return [
          { k: 'Discriminant Δ', v: fmt(r.delta, 2) },
          { k: 'Sommet S', v: `(${fmt(r.xs, 2)} ; ${fmt(r.ys, 2)})` },
          { k: 'Racines f(x) = 0', v: r.roots.length ? r.roots.map(x => fmt(x, 2)).join(' et ') : 'Aucune (Δ < 0)' },
          { k: 'Concavité', v: v.a > 0 ? '∪ Minimum' : v.a < 0 ? '∩ Maximum' : 'Droite' }
        ];
      }
    },
    proba_cond: {
      title: 'Arbre Pondéré Interactif & Formule des Probabilités Totales',
      controls: [
        { id: 'pA', label: 'P(A)', min: 0.1, max: 0.9, step: 0.05, value: 0.4 },
        { id: 'pBA', label: 'P_A(B) (sachant A)', min: 0.05, max: 0.95, step: 0.05, value: 0.8 },
        { id: 'pBNA', label: 'P_Ā(B) (sachant Ā)', min: 0.05, max: 0.95, step: 0.05, value: 0.25 }
      ],
      render(canvas, v) {
        const { ctx, W, H } = setupCanvas(canvas);
        const r = Compute.proba_cond(v.pA, v.pBA, v.pBNA);
        const edge = (x1, y1, x2, y2, lbl, col) => {
          ctx.strokeStyle = col; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
          ctx.fillStyle = col; ctx.font = 'bold 12px Inter, sans-serif'; ctx.fillText(lbl, (x1 + x2) / 2 - 14, (y1 + y2) / 2 - 8);
        };
        edge(55, 155, 225, 85, fmt(v.pA, 2), '#4f46e5');
        edge(55, 155, 225, 225, fmt(r.pNotA, 2), '#64748b');
        edge(255, 85, 445, 45, fmt(v.pBA, 2), '#059669');
        edge(255, 85, 445, 125, fmt(1 - v.pBA, 2), '#dc2626');
        edge(255, 225, 445, 185, fmt(v.pBNA, 2), '#059669');
        edge(255, 225, 445, 265, fmt(1 - v.pBNA, 2), '#dc2626');
        ctx.fillStyle = '#0f172a'; ctx.font = 'bold 14px Inter, sans-serif';
        ctx.fillText('A', 234, 90); ctx.fillText('Ā', 234, 230);
        ctx.fillText(`B  → P(A∩B) = ${fmt(r.pAB, 3)}`, 456, 50);
        ctx.fillText(`B̄  → P(A∩B̄) = ${fmt(v.pA * (1 - v.pBA), 3)}`, 456, 130);
        ctx.fillText(`B  → P(Ā∩B) = ${fmt(r.pNotAB, 3)}`, 456, 190);
        ctx.fillText(`B̄  → P(Ā∩B̄) = ${fmt(r.pNotA * (1 - v.pBNA), 3)}`, 456, 270);
        return [
          { k: 'P(A ∩ B)', v: fmt(r.pAB, 3) },
          { k: 'P(Ā ∩ B)', v: fmt(r.pNotAB, 3) },
          { k: 'Prob. totale P(B)', v: `${fmt(r.pB, 3)} (${fmt(r.pB * 100, 1)} %)` },
          { k: 'Bayes P_B(A)', v: `${fmt(r.pAgivenB, 3)} (${fmt(r.pAgivenB * 100, 1)} %)` }
        ];
      }
    },
    stats2: {
      title: 'Nuage de Points, Point Moyen G & Droite d’Ajustement Affine',
      controls: [
        { id: 'slope', label: 'Tendance (pente)', min: 0.5, max: 4, step: 0.25, value: 2 },
        { id: 'offset', label: 'Niveau de départ', min: 1, max: 10, step: 1, value: 4 },
        { id: 'noise', label: 'Dispersion des mesures', min: 0, max: 4, step: 0.5, value: 1 },
        { id: 'xPred', label: 'Prévision pour x =', min: 8, max: 12, step: 0.5, value: 10 }
      ],
      render(canvas, v) {
        const { ctx, W, H } = setupCanvas(canvas);
        const r = Compute.stats2(v.slope, v.offset, v.noise, v.xPred);
        const padL = 52, padB = 36, pw = W - 76, ph = H - 62;
        const maxY = Math.max(20, ...r.ys, r.yPred) * 1.1;
        const toX = x => padL + (x / 12.5) * pw;
        const toY = y => H - padB - (y / maxY) * ph;
        ctx.strokeStyle = '#334155'; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.moveTo(padL, 20); ctx.lineTo(padL, H - padB); ctx.lineTo(W - 20, H - padB); ctx.stroke();
        // Droite d'ajustement
        ctx.strokeStyle = '#4f46e5'; ctx.lineWidth = 2.6;
        ctx.beginPath(); ctx.moveTo(toX(0), toY(r.b)); ctx.lineTo(toX(12), toY(r.a * 12 + r.b)); ctx.stroke();
        // Nuage
        r.xs.forEach((x, i) => { ctx.fillStyle = '#2563eb'; ctx.beginPath(); ctx.arc(toX(x), toY(r.ys[i]), 5.5, 0, Math.PI * 2); ctx.fill(); });
        // Point moyen G
        ctx.fillStyle = '#dc2626'; ctx.beginPath(); ctx.arc(toX(r.mx), toY(r.my), 7, 0, Math.PI * 2); ctx.fill();
        ctx.font = 'bold 12px Inter, sans-serif'; ctx.fillText(`G(${fmt(r.mx, 1)}; ${fmt(r.my, 1)})`, toX(r.mx) + 8, toY(r.my) - 8);
        // Extrapolation
        ctx.fillStyle = '#059669'; ctx.beginPath(); ctx.arc(toX(v.xPred), toY(r.yPred), 6.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillText(`Prév. (${fmt(v.xPred, 1)}; ${fmt(r.yPred, 1)})`, Math.min(W - 140, toX(v.xPred) - 40), toY(r.yPred) - 12);
        return [
          { k: 'Point moyen G', v: `(${fmt(r.mx, 2)} ; ${fmt(r.my, 2)})` },
          { k: 'Équation droite', v: `y = ${fmt(r.a, 2)}x + ${fmt(r.b, 2)}` },
          { k: 'Coeff. R²', v: fmt(r.r2, 4) },
          { k: `Prévision x=${fmt(v.xPred, 1)}`, v: `y ≈ ${fmt(r.yPred, 2)}` }
        ];
      }
    },
    suites_arith: {
      title: 'Simulateur de Suite Arithmétique : uₙ = u₀ + n × r',
      controls: [
        { id: 'u0', label: 'Premier terme u₀', min: 0, max: 2000, step: 100, value: 1000 },
        { id: 'r', label: 'Raison r (+ / −)', min: -150, max: 300, step: 25, value: 150 },
        { id: 'n', label: 'Rang n observé', min: 1, max: 15, step: 1, value: 10 }
      ],
      render(canvas, v) {
        const { ctx, W, H } = setupCanvas(canvas);
        const res = Compute.suites_arith(v.u0, v.r, v.n);
        const terms = Array.from({ length: v.n + 1 }, (_, i) => v.u0 + i * v.r);
        const minY = Math.min(0, ...terms), maxY = Math.max(100, ...terms) * 1.1;
        const padL = 62, padB = 36, pw = W - 86, ph = H - 64;
        const toX = i => padL + (i / Math.max(1, v.n)) * pw;
        const toY = y => H - padB - ((y - minY) / (maxY - minY)) * ph;
        ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(padL, 20); ctx.lineTo(padL, H - padB); ctx.lineTo(W - 20, H - padB); ctx.stroke();
        ctx.strokeStyle = '#94a3b8'; ctx.setLineDash([4, 4]); ctx.beginPath();
        ctx.moveTo(toX(0), toY(terms[0])); ctx.lineTo(toX(v.n), toY(terms[v.n])); ctx.stroke(); ctx.setLineDash([]);
        terms.forEach((val, i) => {
          ctx.fillStyle = i === v.n ? '#dc2626' : '#4f46e5';
          ctx.beginPath(); ctx.arc(toX(i), toY(val), i === v.n ? 6.5 : 4.5, 0, Math.PI * 2); ctx.fill();
        });
        ctx.fillStyle = '#0f172a'; ctx.font = 'bold 12px Inter, sans-serif';
        ctx.fillText(`u_${v.n} = ${fmt(res.un, 0)}`, Math.min(W - 115, toX(v.n) - 30), Math.max(28, toY(res.un) - 12));
        return [
          { k: `Terme u_${v.n}`, v: fmt(res.un, 1) },
          { k: `Somme S_${v.n} (u₀→u_${v.n})`, v: fmt(res.sn, 1) },
          { k: 'Sens de variation', v: v.r > 0 ? 'Croissante (r > 0)' : v.r < 0 ? 'Décroissante (r < 0)' : 'Constante' },
          { k: 'Évolution', v: 'Linéaire (points alignés)' }
        ];
      }
    },
    suites_geom: {
      title: 'Simulateur de Suite Géométrique : uₙ = u₀ × qⁿ',
      controls: [
        { id: 'u0', label: 'Capital / Valeur u₀', min: 100, max: 5000, step: 100, value: 1000 },
        { id: 'q', label: 'Raison q (ex: 1,05 = +5%)', min: 0.7, max: 1.3, step: 0.02, value: 1.1 },
        { id: 'n', label: 'Rang n (années)', min: 1, max: 15, step: 1, value: 10 }
      ],
      render(canvas, v) {
        const { ctx, W, H } = setupCanvas(canvas);
        const res = Compute.suites_geom(v.u0, v.q, v.n);
        const terms = Array.from({ length: v.n + 1 }, (_, i) => v.u0 * Math.pow(v.q, i));
        const maxY = Math.max(100, ...terms) * 1.12;
        const padL = 62, padB = 36, pw = W - 86, ph = H - 64;
        const toX = i => padL + (i / Math.max(1, v.n)) * pw;
        const toY = y => H - padB - (y / maxY) * ph;
        ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(padL, 20); ctx.lineTo(padL, H - padB); ctx.lineTo(W - 20, H - padB); ctx.stroke();
        ctx.strokeStyle = '#059669'; ctx.lineWidth = 2; ctx.beginPath();
        terms.forEach((val, i) => { if (i === 0) ctx.moveTo(toX(i), toY(val)); else ctx.lineTo(toX(i), toY(val)); });
        ctx.stroke();
        terms.forEach((val, i) => {
          ctx.fillStyle = i === v.n ? '#dc2626' : '#059669';
          ctx.beginPath(); ctx.arc(toX(i), toY(val), i === v.n ? 6.5 : 4.5, 0, Math.PI * 2); ctx.fill();
        });
        ctx.fillStyle = '#0f172a'; ctx.font = 'bold 12px Inter, sans-serif';
        ctx.fillText(`u_${v.n} = ${fmt(res.un, 1)}`, Math.min(W - 125, toX(v.n) - 35), Math.max(28, toY(res.un) - 12));
        return [
          { k: `Terme u_${v.n}`, v: fmt(res.un, 2) },
          { k: `Somme cumulée S_${v.n}`, v: fmt(res.sn, 1) },
          { k: 'Taux par étape', v: `${v.q >= 1 ? '+' : ''}${fmt((v.q - 1) * 100, 1)} %` },
          { k: 'Allure', v: v.q > 1 ? 'Exponentielle ↗' : v.q < 1 ? 'Amortissement ↘' : 'Constante' }
        ];
      }
    },
    redox: {
      title: 'Simulateur de Dosage Oxydoréduction (Repérage de l’Équivalence V_E)',
      controls: [
        { id: 'c1', label: 'Conc. titrée C₁ (mol/L)', min: 0.02, max: 0.15, step: 0.01, value: 0.08 },
        { id: 'v1', label: 'Volume titré V₁ (mL)', min: 10, max: 25, step: 5, value: 20 },
        { id: 'c2', label: 'Conc. titrante C₂ (mol/L)', min: 0.05, max: 0.2, step: 0.01, value: 0.1 },
        { id: 'vb', label: 'Volume versé V_b (mL)', min: 0, max: 30, step: 0.5, value: 12 }
      ],
      render(canvas, v) {
        const { ctx, W, H } = setupCanvas(canvas);
        const r = Compute.redox(v.c1, v.v1, v.c2, v.vb);
        const padL = 56, padB = 36, pw = 420, ph = H - 64;
        const toX = vb => padL + (vb / 30) * pw;
        const toY = E => H - padB - ((E - 0.2) / 1.2) * ph;
        ctx.strokeStyle = '#334155'; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.moveTo(padL, 20); ctx.lineTo(padL, H - padB); ctx.lineTo(padL + pw, H - padB); ctx.stroke();
        ctx.strokeStyle = '#4f46e5'; ctx.lineWidth = 3; ctx.beginPath();
        for (let vb = 0.2; vb <= 30; vb += 0.3) {
          const eVal = Compute.redox(v.c1, v.v1, v.c2, vb).E;
          if (vb <= 0.3) ctx.moveTo(toX(vb), toY(eVal)); else ctx.lineTo(toX(vb), toY(eVal));
        }
        ctx.stroke();
        // Ligne verticale VE
        ctx.strokeStyle = '#dc2626'; ctx.setLineDash([5, 4]); ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(toX(r.ve), 24); ctx.lineTo(toX(r.ve), H - padB); ctx.stroke(); ctx.setLineDash([]);
        ctx.fillStyle = '#059669'; ctx.beginPath(); ctx.arc(toX(v.vb), toY(r.E), 6.5, 0, Math.PI * 2); ctx.fill();
        // Bécher indicateur coloré
        ctx.fillStyle = r.done ? '#e9d5ff' : '#ecfeff';
        ctx.strokeStyle = '#475569'; ctx.lineWidth = 2.5;
        ctx.fillRect(512, 120, 92, 120); ctx.strokeRect(512, 95, 92, 145);
        ctx.fillStyle = '#0f172a'; ctx.font = 'bold 12px Inter, sans-serif';
        ctx.fillText(r.done ? 'Équivalence' : 'Avant V_E', 520, 82);
        ctx.fillText(r.done ? 'dépassée !' : 'Incolore', 526, 260);
        return [
          { k: 'Volume équivalent V_E', v: `${fmt(r.ve, 1)} mL` },
          { k: 'Volume versé V_b', v: `${fmt(v.vb, 1)} mL` },
          { k: 'Potentiel E', v: `${fmt(r.E, 2)} V` },
          { k: 'État du dosage', v: Math.abs(v.vb - r.ve) < 0.6 ? '🎯 À l’équivalence !' : r.done ? 'Excès de titrant' : 'Avant équivalence' }
        ];
      }
    }
  };

  // ---------- MONTAGE AUTOMATIQUE DANS LES PAGES ----------
  function mount(container) {
    const key = container.getAttribute('data-tp-maths');
    const engine = ENGINES[key];
    if (!engine || container.dataset.mounted === '1') return;
    container.dataset.mounted = '1';

    const state = {};
    engine.controls.forEach(c => { state[c.id] = c.value; });

    const controlsHtml = engine.controls.map(c => {
      if (c.type === 'select') {
        return `<label class="block space-y-1">
          <span class="text-xs font-extrabold text-slate-700">${c.label}</span>
          <select data-ctrl="${c.id}" class="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-900">
            ${c.options.map(([val, txt]) => `<option value="${val}"${val === c.value ? ' selected' : ''}>${txt}</option>`).join('')}
          </select>
        </label>`;
      }
      return `<label class="block space-y-1">
        <div class="flex items-center justify-between text-xs font-extrabold text-slate-700">
          <span>${c.label}</span>
          <span data-val="${c.id}" class="px-2 py-0.5 rounded-md bg-indigo-100 text-indigo-800 font-mono">${fmt(c.value, 2)}</span>
        </div>
        <input type="range" data-ctrl="${c.id}" min="${c.min}" max="${c.max}" step="${c.step}" value="${c.value}" class="w-full accent-indigo-600 cursor-pointer">
      </label>`;
    }).join('');

    container.innerHTML = `
      <div class="p-5 sm:p-6 rounded-3xl bg-white border border-indigo-200 shadow-sm space-y-5">
        <div class="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div>
            <span class="inline-block px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200 text-[11px] font-extrabold uppercase tracking-wider mb-1">Atelier Interactif Temps Réel • 100 % Hors-Ligne</span>
            <h2 class="text-lg sm:text-xl font-extrabold text-slate-900">${engine.title}</h2>
          </div>
          <button type="button" data-reset="1" class="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold border border-slate-200">↺ Réinitialiser</button>
        </div>
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div class="lg:col-span-4 p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3.5">
            ${controlsHtml}
          </div>
          <div class="lg:col-span-8 space-y-3">
            <div class="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-inner">
              <canvas class="w-full h-auto block" width="640" height="310"></canvas>
            </div>
            <div data-readouts="1" class="grid grid-cols-2 sm:grid-cols-4 gap-2.5"></div>
          </div>
        </div>
      </div>`;

    const canvas = container.querySelector('canvas');
    const readoutsEl = container.querySelector('[data-readouts="1"]');

    function update() {
      const rows = engine.render(canvas, state) || [];
      readoutsEl.innerHTML = rows.map(item => `
        <div class="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
          <div class="text-[10px] font-extrabold uppercase tracking-wider text-slate-500">${item.k}</div>
          <div class="text-xs sm:text-sm font-extrabold text-indigo-900 mt-0.5">${item.v}</div>
        </div>`).join('');
    }

    container.querySelectorAll('[data-ctrl]').forEach(el => {
      el.addEventListener('input', () => {
        const id = el.getAttribute('data-ctrl');
        state[id] = el.tagName === 'SELECT' ? el.value : parseFloat(el.value);
        const badge = container.querySelector(`[data-val="${id}"]`);
        if (badge) badge.textContent = fmt(state[id], 2);
        update();
      });
    });

    container.querySelector('[data-reset="1"]').addEventListener('click', () => {
      engine.controls.forEach(c => {
        state[c.id] = c.value;
        const el = container.querySelector(`[data-ctrl="${c.id}"]`);
        if (el) el.value = c.value;
        const badge = container.querySelector(`[data-val="${c.id}"]`);
        if (badge) badge.textContent = fmt(c.value, 2);
      });
      update();
    });

    update();
  }

  function initAll() {
    document.querySelectorAll('[data-tp-maths]').forEach(mount);
  }

  window.MathsTP = { Compute, ENGINES, mount, initAll };
  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initAll);
    else initAll();
  }
})();
