/* ==========================================================================
   PROFPRO-MATHSCIENCES.FR — Moteur 60 FPS des 22 TP Post-Bac (P16)
   BTS ELT (7), BTS CRI (6), CS CSTA (3), CS CSTT (2), CS CSMIOP (2), FCIL-MU (2)
   Bancs paramétriques réels + tableau de relevés dynamique + export CSV.
   ========================================================================== */
(function () {
  'use strict';

  function fmt(v, d = 2) {
    if (!Number.isFinite(v)) return '—';
    return v.toFixed(d).replace('.', ',');
  }

  function createLog(cols, csvName) {
    const rows = [];
    const tbody = document.getElementById('tp-measure-tbody');
    const empty = document.getElementById('tp-measure-empty');
    const badge = document.getElementById('tp-measure-count');
    function render() {
      if (badge) badge.textContent = `${rows.length} relevé${rows.length > 1 ? 's' : ''}`;
      if (!tbody) return;
      if (rows.length === 0) { tbody.innerHTML = ''; empty?.classList.remove('hidden'); return; }
      empty?.classList.add('hidden');
      tbody.innerHTML = rows.map((r, i) => `
        <tr class="border-b border-slate-100 hover:bg-slate-50">
          <td class="px-3 py-2 text-xs font-bold text-slate-400">#${i + 1}</td>
          ${r.map(v => `<td class="px-3 py-2 text-xs font-semibold text-slate-800">${v}</td>`).join('')}
        </tr>`).join('');
    }
    document.getElementById('btn-clear-log')?.addEventListener('click', () => { rows.length = 0; render(); });
    document.getElementById('btn-csv-log')?.addEventListener('click', () => {
      if (!rows.length) return;
      const csv = ['\ufeffEssai;' + cols.join(';'), ...rows.map((r, i) => (i + 1) + ';' + r.join(';'))].join('\n');
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
      a.download = csvName;
      document.body.appendChild(a); a.click(); a.remove();
    });
    return { add(vals) { rows.push(vals); render(); }, rows };
  }

  function setRes(vals) {
    vals.forEach((v, i) => {
      const el = document.getElementById('res' + (i + 1));
      if (el) el.textContent = v;
    });
  }

  function bindVal(id, outId, fn) {
    const el = document.getElementById(id);
    const val = el ? +el.value : 0;
    const out = document.getElementById(outId);
    if (out) out.textContent = fn ? fn(val) : String(val);
    return val;
  }

  function drawGrid(ctx, W, H, gx0, gy0, gw, gh) {
    ctx.strokeStyle = 'rgba(148,163,184,0.14)'; ctx.lineWidth = 1;
    for (let i = 0; i <= 8; i++) {
      const x = gx0 + (i / 8) * gw;
      ctx.beginPath(); ctx.moveTo(x, gy0); ctx.lineTo(x, gy0 + gh); ctx.stroke();
    }
    for (let j = 0; j <= 6; j++) {
      const y = gy0 + (j / 6) * gh;
      ctx.beginPath(); ctx.moveTo(gx0, y); ctx.lineTo(gx0 + gw, y); ctx.stroke();
    }
    ctx.strokeStyle = '#64748b'; ctx.strokeRect(gx0, gy0, gw, gh);
  }

  // =========================================================================
  // MODÈLES INGÉNIEUR PURS (testables & exacts)
  // =========================================================================
  const Models = {
    complexes(R, LmH, CuF, f) {
      const w = 2 * Math.PI * f;
      const XL = w * LmH * 1e-3;
      const XC = CuF > 0 ? 1 / (w * CuF * 1e-6) : 0;
      const X = XL - XC;
      const modZ = Math.sqrt(R * R + X * X);
      const argDeg = Math.atan2(X, R) * 180 / Math.PI;
      const f0 = (LmH > 0 && CuF > 0) ? 1 / (2 * Math.PI * Math.sqrt(LmH * 1e-3 * CuF * 1e-6)) : 0;
      const I = 230 / Math.max(0.1, modZ);
      return { R, X, modZ, argDeg, f0, I };
    },
    transitoire(E, R, LmH, CuF) {
      const L = LmH * 1e-3, C = CuF * 1e-6;
      const w0 = 1 / Math.sqrt(L * C);
      const zeta = (R / 2) * Math.sqrt(C / L);
      const f0 = w0 / (2 * Math.PI);
      const regime = zeta < 0.98 ? 'Pseudo-périodique' : zeta <= 1.05 ? 'Critique' : 'Apériodique';
      const depPct = zeta < 1 ? Math.exp(-Math.PI * zeta / Math.sqrt(1 - zeta * zeta)) * 100 : 0;
      const uc = (t) => {
        if (zeta < 0.99) {
          const wd = w0 * Math.sqrt(1 - zeta * zeta);
          return E * (1 - Math.exp(-zeta * w0 * t) * (Math.cos(wd * t) + (zeta / Math.sqrt(1 - zeta * zeta)) * Math.sin(wd * t)));
        } else if (zeta <= 1.01) {
          return E * (1 - (1 + w0 * t) * Math.exp(-w0 * t));
        } else {
          const s = Math.sqrt(zeta * zeta - 1);
          const r1 = -w0 * (zeta - s), r2 = -w0 * (zeta + s);
          return E * (1 + (r2 * Math.exp(r1 * t) - r1 * Math.exp(r2 * t)) / (r1 - r2));
        }
      };
      return { w0, f0, zeta, regime, depPct, uc };
    },
    fourier(type, N, A) {
      const coeffs = [];
      for (let n = 1; n <= N; n++) {
        let an = 0;
        if (type === 'carre') an = (n % 2 === 1) ? (4 * A) / (Math.PI * n) : 0;
        else if (type === 'triangle') an = (n % 2 === 1) ? (8 * A / (Math.PI * Math.PI * n * n)) * (((n - 1) / 2) % 2 === 0 ? 1 : -1) : 0;
        else if (type === 'scie') an = (2 * A / (Math.PI * n)) * (n % 2 === 1 ? 1 : -1);
        else an = (n % 2 === 0) ? (-4 * A) / (Math.PI * (n * n - 1)) : 0;
        coeffs.push({ n, amp: Math.abs(an), signed: an });
      }
      const fund = Math.max(1e-6, coeffs[0]?.amp || coeffs[1]?.amp || 1);
      const sumSq = coeffs.slice(1).reduce((s, c) => s + c.amp * c.amp, 0);
      const thd = Math.sqrt(sumSq) / fund * 100;
      return { coeffs, thd, fund };
    },
    laplace(K, zeta, w0) {
      const tr5 = zeta < 1 ? 3 / (zeta * w0) : (4.8 * zeta) / w0;
      const dep = zeta < 1 ? Math.exp(-Math.PI * zeta / Math.sqrt(1 - zeta * zeta)) * 100 : 0;
      const gainDB = (w) => {
        const u = w / w0;
        const mag = K / Math.sqrt((1 - u * u) * (1 - u * u) + (2 * zeta * u) * (2 * zeta * u));
        return 20 * Math.log10(Math.max(1e-6, mag));
      };
      const step = (t) => Models.transitoire(K, 2 * zeta * w0 * 1e-3, 1, 1e6 / (w0 * w0 * 1e-3)).uc(t);
      return { K, zeta, w0, tr5, dep, gainDB, step };
    },
    pid(Kp, Ki, Kd, pert) {
      // Intégration temporelle 0..8 s d'un procédé 2nd ordre G(p) = 1 / (0.06 p² + 0.4 p + 1)
      const dt = 0.01, steps = 800;
      let y = 0, dy = 0, integ = 0, prevE = 1;
      const ys = [], us = [];
      let yMax = 0, tr5 = 4.5;
      for (let i = 0; i < steps; i++) {
        const t = i * dt;
        const e = 1.0 - y;
        integ = Math.max(-8, Math.min(8, integ + e * dt));
        const de = (e - prevE) / dt;
        prevE = e;
        const u = Math.max(-6, Math.min(6, Kp * e + Ki * integ + Kd * de));
        const d = t >= 4.5 ? -pert : 0;
        const ddy = (u + d - 0.4 * dy - y) / 0.06;
        dy += ddy * dt;
        y += dy * dt;
        if (t < 4.5 && y > yMax) yMax = y;
        ys.push(y); us.push(u);
      }
      // Temps de réponse à 5% avant perturbation (t < 4.5 s)
      const yEnd = ys[440];
      for (let i = 440; i >= 0; i--) {
        if (Math.abs(ys[i] - yEnd) > 0.05 * Math.max(0.2, Math.abs(yEnd))) { tr5 = i * dt; break; }
      }
      const errStat = Math.abs(1 - yEnd) * 100;
      const depPct = Math.max(0, (yMax - Math.max(0.01, yEnd)) / Math.max(0.01, yEnd) * 100);
      const stable = Math.abs(ys[440] - ys[410]) < 0.04 && yMax < 2.2;
      return { ys, us, errStat, depPct, tr5, stable };
    },
    hacheur(E, alpha, fKHz, R, LmH) {
      const Umoy = alpha * E;
      const Imoy = Umoy / Math.max(1, R);
      const T = 1 / (fKHz * 1000);
      const dI = (alpha * (1 - alpha) * E * T) / Math.max(1e-5, LmH * 1e-3);
      const P = Umoy * Imoy;
      const mode = Imoy > dI / 2 ? 'Conduction continue' : 'Conduction discontinue';
      return { Umoy, Imoy, dI, P, mode };
    },
    mas(f, p, gPct, Tr) {
      const ns = (60 * f) / p;
      const g = gPct / 100;
      const n = ns * (1 - g);
      const omega = 2 * Math.PI * n / 60;
      const Pm = Tr * omega;
      const rend = Math.max(40, Math.min(94, 92 - gPct * 1.4 - (f < 20 ? 10 : 0)));
      const Pe = Pm / (rend / 100);
      return { ns, n, Pm, Pe, rend };
    },
    vecteurs3d(ux, uy, uz, vx, vy, vz) {
      const dot = ux * vx + uy * vy + uz * vz;
      const cx = uy * vz - uz * vy, cy = uz * vx - ux * vz, cz = ux * vy - uy * vx;
      const nu = Math.hypot(ux, uy, uz), nv = Math.hypot(vx, vy, vz), nc = Math.hypot(cx, cy, cz);
      const cosT = (nu > 1e-6 && nv > 1e-6) ? Math.max(-1, Math.min(1, dot / (nu * nv))) : 1;
      const angle = Math.acos(cosT) * 180 / Math.PI;
      return { dot, cx, cy, cz, nu, nv, aire: nc, angle };
    },
    multiVar(surf, x, y) {
      let z, dfx, dfy;
      if (surf === 'selle') { z = 0.25 * (x * x - y * y); dfx = 0.5 * x; dfy = -0.5 * y; }
      else if (surf === 'gauss') { const e = Math.exp(-0.25 * (x * x + y * y)); z = 4 * e; dfx = -2 * x * e; dfy = -2 * y * e; }
      else { z = 0.25 * (x * x + y * y); dfx = 0.5 * x; dfy = 0.5 * y; }
      return { z, dfx, dfy, normGrad: Math.hypot(dfx, dfy) };
    },
    rdm(L, FkN, posFrac, Icm4, hMm) {
      const F = FkN * 1000, a = L * posFrac, b = L - a;
      const RA = F * b / L, RB = F * a / L;
      const Mmax = F * a * b / L; // N.m
      const I = Icm4 * 1e-8;
      const sigmaMPa = (Mmax * (hMm / 2000) / I) / 1e6;
      const E = 210e9;
      const flecheMm = (F * a * a * b * b / (3 * E * I * L)) * 1000;
      const sec = 235 / Math.max(0.1, sigmaMPa); // Acier S235
      return { RA: RA / 1000, RB: RB / 1000, Mmax: Mmax / 1000, sigmaMPa, flecheMm, sec, limMm: (L * 1000) / 300 };
    },
    fluides(Qlmin, D1mm, D2mm, L) {
      const Q = Qlmin / 60000; // m3/s
      const D1 = D1mm / 1000, D2 = D2mm / 1000;
      const v1 = Q / (Math.PI * D1 * D1 / 4);
      const v2 = Q / (Math.PI * D2 * D2 / 4);
      const nu = 1e-6, rho = 1000;
      const Re = v1 * D1 / nu;
      const regime = Re < 2000 ? 'Laminaire' : Re < 4000 ? 'Transitoire' : 'Turbulent';
      const dPVenturiBar = (0.5 * rho * (v2 * v2 - v1 * v1)) / 1e5;
      const lambda = Re < 2000 ? 64 / Math.max(1, Re) : 0.3164 * Math.pow(Re, -0.25);
      const dPChargeBar = (lambda * (L / D1) * 0.5 * rho * v1 * v1) / 1e5;
      return { v1, v2, Re, regime, dPVenturiBar, dPChargeBar };
    },
    echangeur(mode, Tce, Tfe, qC, UA) {
      const Cc = qC * 4185, Cf = qC * 1.15 * 4185;
      const Cmin = Math.min(Cc, Cf), Cmax = Math.max(Cc, Cf), Cr = Cmin / Cmax;
      const NTU = (UA * 1000) / Math.max(100, Cmin);
      let eps;
      if (mode === 'contre') {
        eps = (1 - Math.exp(-NTU * (1 - Cr))) / (1 - Cr * Math.exp(-NTU * (1 - Cr)));
      } else {
        eps = (1 - Math.exp(-NTU * (1 + Cr))) / (1 + Cr);
      }
      const phiW = eps * Cmin * (Tce - Tfe);
      const Tcs = Tce - phiW / Cc;
      const Tfs = Tfe + phiW / Cf;
      const dT1 = mode === 'contre' ? (Tce - Tfs) : (Tce - Tfe);
      const dT2 = mode === 'contre' ? (Tcs - Tfe) : (Tcs - Tfs);
      const dtlm = Math.abs(dT1 - dT2) < 0.1 ? dT1 : (dT1 - dT2) / Math.log(Math.max(0.1, dT1) / Math.max(0.1, dT2));
      return { phiKw: phiW / 1000, Tcs, Tfs, dtlm, epsPct: eps * 100 };
    },
    metallurgie(C, Mn, Cr, eMm, Es) {
      const Ceq = C + Mn / 6 + Cr / 5;
      const preheat = Math.max(20, Math.round((Ceq - 0.38) * 550 + eMm * 2.5 - Es * 18));
      const hv = Math.round(140 + Ceq * 420 + (eMm / Math.max(0.5, Es)) * 12);
      const risk = Ceq < 0.40 ? 'Faible (Soudable)' : Ceq < 0.45 ? 'Modéré (Préchauffer)' : 'Élevé (Fissuration ZAT)';
      return { Ceq, preheat, hv, risk };
    },
    cstaTraction(Mcab, Q, Mcp, thetaDeg, f) {
      const g = 9.81;
      const T1 = (Mcab + Q) * g;
      const T2 = Mcp * g;
      const ratio = Math.max(T1, T2) / Math.max(1, Math.min(T1, T2));
      const lim = Math.exp(f * (thetaDeg * Math.PI / 180));
      const ok = ratio <= lim;
      const Fmot = Math.abs(T1 - T2);
      return { T1kN: T1 / 1000, T2kN: T2 / 1000, ratio, lim, ok, FmotkN: Fmot / 1000 };
    },
    cstaHydrau(Mtot, dMm, Qlmin, etaPct) {
      const g = 9.81, F = Mtot * g;
      const S = Math.PI * Math.pow(dMm / 2000, 2);
      const Pbar = (F / S) / 1e5;
      const v = (Qlmin / 60000) / S;
      const PhydKw = (Pbar * Qlmin) / 600;
      const PmotKw = PhydKw / (etaPct / 100);
      const clapet = v <= 0.65 ? 'CONFORME (< 0,65 m/s)' : 'DÉCLENCHEMENT PARACHUTE';
      return { Pbar, v, PhydKw, PmotKw, clapet };
    },
    cstaVvvf(vn, a, dist) {
      const tAcc = vn / Math.max(0.1, a);
      const dAcc = 0.5 * a * tAcc * tAcc;
      const tConst = Math.max(0, (dist - 2 * dAcc) / Math.max(0.1, vn));
      const tTot = 2 * tAcc + tConst;
      const fMax = (vn / 1.6) * 50;
      const Umax = Math.min(400, fMax * 8);
      const confort = a <= 1.0 ? 'Optimal (EN 81)' : 'Brusque (> 1 m/s²)';
      return { tAcc, tTot, fMax, Umax, confort };
    },
    csttPiquage(D, d, alphaDeg) {
      const R = D / 2, r = Math.min(d / 2, R * 0.98);
      const radA = alphaDeg * Math.PI / 180;
      const perim = Math.PI * d;
      const h = (theta) => {
        const s = Math.sqrt(Math.max(0, R * R - r * r * Math.sin(theta) * Math.sin(theta)));
        return (R - s) / Math.sin(radA) + (r * (1 - Math.cos(theta))) / Math.tan(radA);
      };
      let hMax = 0;
      for (let i = 0; i <= 72; i++) hMax = Math.max(hMax, h(i * Math.PI / 36));
      return { perim, hMax, h, ratio: d / D };
    },
    csttDilatation(alphaMicro, E_GPa, L, dT) {
      const a = alphaMicro * 1e-6;
      const dLmm = a * L * dT * 1000;
      const sigmaMPa = E_GPa * 1e3 * a * dT;
      const lyreM = Math.max(0.4, Math.sqrt(dLmm * 0.08));
      const status = sigmaMPa > 235 ? 'DANGER FLAMBAGE (Lyre requise)' : 'Contrainte admissible';
      return { dLmm, sigmaMPa, lyreM, status };
    },
    csmiopHydrau(Cy, n, FkN, Pmax, dVerinMm) {
      const Q = (Cy * n) / 1000 * 0.94; // L/min (rendement vol. 0.94)
      const S = Math.PI * Math.pow(dVerinMm / 2000, 2);
      const Ptrav = (FkN * 1000 / S) / 1e5;
      const overload = Ptrav > Pmax;
      const Peff = Math.min(Ptrav, Pmax);
      const Phyd = (Peff * Q) / 600;
      const vMmS = overload ? 0 : ((Q / 60000) / S) * 1000;
      return { Q, Peff, Phyd, vMmS, status: overload ? 'LIMITEUR OUVERT (Surcharge)' : 'Service Normal' };
    },
    csmiopIso(c4, c6, c14, beta) {
      const eff = (1 - 1 / Math.max(1, beta)) * 100;
      const drop = Math.floor(Math.log2(Math.max(1, beta)));
      const a4 = Math.max(10, c4 - drop), a6 = Math.max(9, c6 - drop), a14 = Math.max(7, c14 - drop);
      const ok = a4 <= 16 && a6 <= 14 && a14 <= 11;
      return { eff, aval: `${a4}/${a6}/${a14}`, amont: `${c4}/${c6}/${c14}`, ok };
    },
    fcilBms(S, P, capAh, I, deltaMv) {
      const Unom = S * 3.6, Umax = S * 4.2;
      const Qpack = P * capAh;
      const Ewh = Unom * Qpack;
      const Pmot = Unom * I;
      const autoKm = (Ewh / Math.max(100, Pmot)) * 25; // vitesse moyenne 25 km/h
      const bms = deltaMv > 150 ? 'ALARME DÉSÉQUILIBRE' : deltaMv > 40 ? 'Équilibrage actif' : 'Pack équilibré ✓';
      return { Unom, Umax, Ewh, Pmot, autoKm, bms };
    },
    fcilFoc(Ubat, gazPct, pentePct, Mtot) {
      const g = 9.81;
      const sinP = pentePct / Math.sqrt(10000 + pentePct * pentePct);
      const Fpente = Mtot * g * sinP;
      const vKmH = Math.max(5, Math.min(45, (gazPct / 100) * 32 - pentePct * 1.1));
      const vMs = vKmH / 3.6;
      const Froll = 0.012 * Mtot * g + 0.25 * vMs * vMs;
      const Pmec = (Fpente + Froll) * vMs;
      const regen = Pmec < 0;
      const Pelec = regen ? Pmec * 0.72 : Pmec / 0.85;
      const Ibat = Pelec / Math.max(12, Ubat);
      return { vKmH, Pmec, Pelec, Ibat, mode: regen ? 'RÉGÉNÉRATION ⚡' : 'TRACTION FOC' };
    }
  };

  // =========================================================================
  // 22 SIMULATEURS CANVAS 60 FPS
  // =========================================================================
  const Sims = {
    complexes() {
      const cv = document.getElementById('simCanvas'); if (!cv) return;
      const ctx = cv.getContext('2d');
      const log = createLog(['R (Ω)', 'L (mH)', 'C (µF)', 'f (Hz)', '|Z| (Ω)', 'arg Z (°)', 'I (A)', 'f₀ (Hz)'], 'tp-complexes.csv');
      const read = () => ({ R: bindVal('sl-1', 'val-1', v => v + ' Ω'), L: bindVal('sl-2', 'val-2', v => v + ' mH'), C: bindVal('sl-3', 'val-3', v => v + ' µF'), f: bindVal('sl-4', 'val-4', v => v + ' Hz') });
      document.getElementById('btn-record')?.addEventListener('click', () => { const v = read(), r = Models.complexes(v.R, v.L, v.C, v.f); log.add([v.R, v.L, v.C, v.f, fmt(r.modZ, 1), fmt(r.argDeg, 1), fmt(r.I, 2), fmt(r.f0, 1)]); });
      (function frame() {
        const v = read(), r = Models.complexes(v.R, v.L, v.C, v.f);
        setRes([fmt(r.modZ, 1) + ' Ω', fmt(r.argDeg, 1) + '°', fmt(r.X, 1) + ' Ω', fmt(r.I, 2) + ' A', fmt(r.f0, 1) + ' Hz']);
        const W = cv.width, H = cv.height, cx = 240, cy = H / 2;
        ctx.fillStyle = '#090f1e'; ctx.fillRect(0, 0, W, H);
        ctx.strokeStyle = 'rgba(148,163,184,0.3)'; ctx.beginPath(); ctx.moveTo(40, cy); ctx.lineTo(460, cy); ctx.moveTo(cx, 25); ctx.lineTo(cx, H - 25); ctx.stroke();
        const sc = 130 / Math.max(50, r.modZ);
        const rx = cx + r.R * sc, xy = cy - r.X * sc;
        ctx.strokeStyle = '#10b981'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(rx, cy); ctx.stroke();
        ctx.strokeStyle = '#f59e0b'; ctx.beginPath(); ctx.moveTo(rx, cy); ctx.lineTo(rx, xy); ctx.stroke();
        ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(rx, xy); ctx.stroke();
        ctx.fillStyle = '#38bdf8'; ctx.font = 'bold 12px Inter,sans-serif'; ctx.fillText(`Z = ${v.R} ${r.X >= 0 ? '+' : '−'} j·${Math.abs(r.X).toFixed(1)} Ω`, 24, 28);
        // Courbe résonance I(f) à droite
        const gx = 500, gy = 40, gw = 310, gh = H - 85;
        drawGrid(ctx, W, H, gx, gy, gw, gh);
        ctx.strokeStyle = '#a855f7'; ctx.lineWidth = 2.5; ctx.beginPath();
        for (let i = 0; i <= 100; i++) {
          const ff = 10 + i * 2.9;
          const rr = Models.complexes(v.R, v.L, v.C, ff);
          const px = gx + (i / 100) * gw, py = gy + gh - Math.min(1, rr.I / (230 / Math.max(5, v.R))) * gh;
          if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.stroke();
        const curX = gx + ((v.f - 10) / 290) * gw;
        ctx.fillStyle = '#fbbf24'; ctx.beginPath(); ctx.arc(curX, gy + gh - Math.min(1, r.I / (230 / Math.max(5, v.R))) * gh, 5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#e2e8f0'; ctx.fillText(`Courbe I(f) — Résonance f₀ = ${fmt(r.f0, 1)} Hz`, gx, 26);
        requestAnimationFrame(frame);
      })();
    },

    transitoire() {
      const cv = document.getElementById('simCanvas'); if (!cv) return;
      const ctx = cv.getContext('2d');
      const log = createLog(['E (V)', 'R (Ω)', 'L (mH)', 'C (µF)', 'ζ', 'f₀ (Hz)', 'Dépassement %', 'Régime'], 'tp-transitoire-rlc.csv');
      const read = () => ({ E: bindVal('sl-1', 'val-1', v => v + ' V'), R: bindVal('sl-2', 'val-2', v => v + ' Ω'), L: bindVal('sl-3', 'val-3', v => v + ' mH'), C: bindVal('sl-4', 'val-4', v => v + ' µF') });
      document.getElementById('btn-record')?.addEventListener('click', () => { const v = read(), r = Models.transitoire(v.E, v.R, v.L, v.C); log.add([v.E, v.R, v.L, v.C, fmt(r.zeta, 2), fmt(r.f0, 1), fmt(r.depPct, 1) + '%', r.regime]); });
      (function frame() {
        const v = read(), r = Models.transitoire(v.E, v.R, v.L, v.C);
        setRes([fmt(r.zeta, 2), r.regime, fmt(r.f0, 1) + ' Hz', fmt(r.depPct, 1) + ' %', fmt(2 * Math.sqrt((v.L * 1e-3) / (v.C * 1e-6)), 1) + ' Ω (R_c)']);
        const W = cv.width, H = cv.height, gx = 55, gy = 38, gw = W - 85, gh = H - 78;
        ctx.fillStyle = '#090f1e'; ctx.fillRect(0, 0, W, H); drawGrid(ctx, W, H, gx, gy, gw, gh);
        const yE = gy + gh - (v.E / (v.E * 1.85)) * gh;
        ctx.strokeStyle = '#ef4444'; ctx.setLineDash([6, 5]); ctx.beginPath(); ctx.moveTo(gx, yE); ctx.lineTo(gx + gw, yE); ctx.stroke(); ctx.setLineDash([]);
        ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 3; ctx.beginPath();
        const tMax = Math.max(0.015, 10 / r.w0);
        for (let i = 0; i <= 240; i++) {
          const t = (i / 240) * tMax;
          const u = r.uc(t);
          const px = gx + (i / 240) * gw, py = gy + gh - Math.max(0, Math.min(1.85, u / v.E)) / 1.85 * gh;
          if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.stroke();
        ctx.fillStyle = '#e2e8f0'; ctx.font = 'bold 12px Inter,sans-serif'; ctx.fillText(`Réponse indicielle uC(t) — Régime ${r.regime} (ζ = ${fmt(r.zeta, 2)})`, gx, 24);
        requestAnimationFrame(frame);
      })();
    },

    fourier() {
      const cv = document.getElementById('simCanvas'); if (!cv) return;
      const ctx = cv.getContext('2d');
      const log = createLog(['Signal', 'Harmoniques N', 'Amplitude A', 'Fondamental A₁', 'THD (%)'], 'tp-fourier.csv');
      const read = () => ({ type: document.getElementById('sel-1').value, N: bindVal('sl-1', 'val-1', v => v + ' harm.'), A: bindVal('sl-2', 'val-2', v => v + ' V') });
      document.getElementById('btn-record')?.addEventListener('click', () => { const v = read(), r = Models.fourier(v.type, v.N, v.A); log.add([v.type, v.N, v.A, fmt(r.fund, 2), fmt(r.thd, 1) + '%']); });
      (function frame() {
        const v = read(), r = Models.fourier(v.type, v.N, v.A);
        setRes([String(v.N), fmt(r.fund, 2) + ' V', fmt(r.thd, 1) + ' %', fmt(v.A / Math.SQRT2, 2) + ' V', r.thd > 20 ? 'Riche en harmoniques' : 'Quasi-sinusoïdal']);
        const W = cv.width, H = cv.height, split = 510;
        ctx.fillStyle = '#090f1e'; ctx.fillRect(0, 0, W, H);
        drawGrid(ctx, W, H, 35, 38, split - 55, H - 78);
        ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2.8; ctx.beginPath();
        for (let i = 0; i <= 260; i++) {
          const wt = (i / 260) * 4 * Math.PI;
          let y = v.type === 'redresse' ? (2 * v.A / Math.PI) : 0;
          for (const c of r.coeffs) y += (v.type === 'redresse' ? c.signed * Math.cos(c.n * wt) : c.signed * Math.sin(c.n * wt));
          const px = 35 + (i / 260) * (split - 55), py = H / 2 - (y / (v.A * 1.45)) * ((H - 90) / 2);
          if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.stroke();
        ctx.fillStyle = '#e2e8f0'; ctx.font = 'bold 12px Inter,sans-serif'; ctx.fillText(`Somme partielle de Fourier (N = ${v.N})`, 35, 24);
        // Spectre en barres à droite
        const sx = split + 18, sw = W - sx - 20;
        drawGrid(ctx, W, H, sx, 38, sw, H - 78);
        const bw = Math.max(4, Math.floor(sw / Math.max(5, r.coeffs.length)) - 2);
        r.coeffs.forEach((c, i) => {
          const bh = Math.min(H - 90, (c.amp / (v.A * 1.3)) * (H - 90));
          ctx.fillStyle = i === 0 ? '#10b981' : '#f59e0b';
          ctx.fillRect(sx + 6 + i * (bw + 2), H - 40 - bh, bw, bh);
        });
        ctx.fillStyle = '#fbbf24'; ctx.fillText(`Spectre fréquentiel (THD = ${fmt(r.thd, 1)} %)`, sx, 24);
        requestAnimationFrame(frame);
      })();
    },

    laplace() {
      const cv = document.getElementById('simCanvas'); if (!cv) return;
      const ctx = cv.getContext('2d');
      const log = createLog(['Gain K', 'Amort. ζ', 'ω₀ (rad/s)', 'tr 5% (s)', 'Dépassement %'], 'tp-laplace.csv');
      const read = () => ({ K: bindVal('sl-1', 'val-1', v => fmt(v, 1)), z: bindVal('sl-2', 'val-2', v => fmt(v, 2)), w0: bindVal('sl-3', 'val-3', v => v + ' rad/s') });
      document.getElementById('btn-record')?.addEventListener('click', () => { const v = read(), r = Models.laplace(v.K, v.z, v.w0); log.add([fmt(v.K, 1), fmt(v.z, 2), v.w0, fmt(r.tr5, 2), fmt(r.dep, 1) + '%']); });
      (function frame() {
        const v = read(), r = Models.laplace(v.K, v.z, v.w0);
        setRes([fmt(v.K, 1), fmt(v.z, 2), fmt(r.tr5, 2) + ' s', fmt(r.dep, 1) + ' %', fmt(20 * Math.log10(v.K), 1) + ' dB']);
        const W = cv.width, H = cv.height;
        ctx.fillStyle = '#090f1e'; ctx.fillRect(0, 0, W, H);
        // Gauche : réponse indicielle
        drawGrid(ctx, W, H, 38, 38, 360, H - 78);
        ctx.strokeStyle = '#10b981'; ctx.lineWidth = 2.8; ctx.beginPath();
        const tMax = Math.max(0.5, 10 / v.w0);
        for (let i = 0; i <= 180; i++) {
          const t = (i / 180) * tMax, y = r.step(t);
          const px = 38 + (i / 180) * 360, py = H - 40 - Math.max(0, Math.min(1, y / (v.K * 1.8))) * (H - 78);
          if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.stroke();
        ctx.fillStyle = '#6ee7b7'; ctx.font = 'bold 12px Inter,sans-serif'; ctx.fillText('Réponse indicielle s(t)', 38, 24);
        // Droite : Bode Gain (dB)
        const bx = 440, bw = W - bx - 25;
        drawGrid(ctx, W, H, bx, 38, bw, H - 78);
        ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2.8; ctx.beginPath();
        for (let i = 0; i <= 160; i++) {
          const w = Math.pow(10, -0.5 + (i / 160) * 2.5);
          const db = r.gainDB(w);
          const px = bx + (i / 160) * bw, py = 38 + ((30 - Math.max(-50, Math.min(30, db))) / 80) * (H - 78);
          if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.stroke();
        ctx.fillStyle = '#7dd3fc'; ctx.fillText('Diagramme de Bode — Gain G(dB)', bx, 24);
        requestAnimationFrame(frame);
      })();
    },

    pid() {
      const cv = document.getElementById('simCanvas'); if (!cv) return;
      const ctx = cv.getContext('2d');
      const log = createLog(['Kp', 'Ki', 'Kd', 'Perturbation', 'Erreur stat. %', 'tr 5% (s)', 'Dépassement %', 'Stabilité'], 'tp-pid.csv');
      const read = () => ({ Kp: bindVal('sl-1', 'val-1', v => fmt(v, 2)), Ki: bindVal('sl-2', 'val-2', v => fmt(v, 2)), Kd: bindVal('sl-3', 'val-3', v => fmt(v, 2)), pert: bindVal('sl-4', 'val-4', v => fmt(v, 2)) });
      document.getElementById('btn-record')?.addEventListener('click', () => { const v = read(), r = Models.pid(v.Kp, v.Ki, v.Kd, v.pert); log.add([fmt(v.Kp, 2), fmt(v.Ki, 2), fmt(v.Kd, 2), fmt(v.pert, 2), fmt(r.errStat, 1) + '%', fmt(r.tr5, 2), fmt(r.depPct, 1) + '%', r.stable ? 'STABLE' : 'INSTABLE']); });
      (function frame() {
        const v = read(), r = Models.pid(v.Kp, v.Ki, v.Kd, v.pert);
        setRes([fmt(r.errStat, 1) + ' %', fmt(r.tr5, 2) + ' s', fmt(r.depPct, 1) + ' %', fmt(v.Kp, 2) + ' / ' + fmt(v.Ki, 2), r.stable ? 'STABLE ✓' : 'OSCILLANT ⚠']);
        const W = cv.width, H = cv.height, gx = 48, gy = 38, gw = W - 78, gh = H - 78;
        ctx.fillStyle = '#090f1e'; ctx.fillRect(0, 0, W, H); drawGrid(ctx, W, H, gx, gy, gw, gh);
        const yRef = gy + gh - (1 / 1.8) * gh;
        ctx.strokeStyle = '#ef4444'; ctx.setLineDash([6, 5]); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(gx, yRef); ctx.lineTo(gx + gw, yRef); ctx.stroke(); ctx.setLineDash([]);
        // Commande u(t)
        ctx.strokeStyle = 'rgba(56,189,248,0.45)'; ctx.lineWidth = 1.6; ctx.beginPath();
        r.us.forEach((u, i) => { const px = gx + (i / r.us.length) * gw, py = gy + gh - Math.max(0, Math.min(1.8, u * 0.35 + 0.2)) / 1.8 * gh; if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py); });
        ctx.stroke();
        // Sortie y(t)
        ctx.strokeStyle = '#22c55e'; ctx.lineWidth = 3; ctx.beginPath();
        r.ys.forEach((y, i) => { const px = gx + (i / r.ys.length) * gw, py = gy + gh - Math.max(0, Math.min(1.8, y)) / 1.8 * gh; if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py); });
        ctx.stroke();
        ctx.fillStyle = '#e2e8f0'; ctx.font = 'bold 12px Inter,sans-serif'; ctx.fillText('Consigne (rouge) • Réponse y(t) (vert) • Commande u(t) (cyan) • Perturbation à t = 4,5 s', gx, 24);
        requestAnimationFrame(frame);
      })();
    },

    hacheur() {
      const cv = document.getElementById('simCanvas'); if (!cv) return;
      const ctx = cv.getContext('2d');
      const log = createLog(['E (V)', 'α', 'f (kHz)', 'R (Ω)', 'L (mH)', '<Us> (V)', '<Is> (A)', 'ΔI (A)', 'P (W)'], 'tp-hacheur.csv');
      const read = () => ({ E: bindVal('sl-1', 'val-1', v => v + ' V'), a: bindVal('sl-2', 'val-2', v => fmt(v, 2)), f: bindVal('sl-3', 'val-3', v => v + ' kHz'), R: bindVal('sl-4', 'val-4', v => v + ' Ω'), L: bindVal('sl-5', 'val-5', v => fmt(v, 1) + ' mH') });
      document.getElementById('btn-record')?.addEventListener('click', () => { const v = read(), r = Models.hacheur(v.E, v.a, v.f, v.R, v.L); log.add([v.E, fmt(v.a, 2), v.f, v.R, fmt(v.L, 1), fmt(r.Umoy, 1), fmt(r.Imoy, 2), fmt(r.dI, 2), fmt(r.P, 0)]); });
      (function frame() {
        const v = read(), r = Models.hacheur(v.E, v.a, v.f, v.R, v.L);
        setRes([fmt(r.Umoy, 1) + ' V', fmt(r.Imoy, 2) + ' A', fmt(r.dI, 2) + ' A', fmt(r.P, 0) + ' W', r.mode]);
        const W = cv.width, H = cv.height, gx = 48, gy = 38, gw = W - 78, gh = H - 78;
        ctx.fillStyle = '#090f1e'; ctx.fillRect(0, 0, W, H); drawGrid(ctx, W, H, gx, gy, gw, gh);
        // Tension hachée uD(t) sur 3 périodes
        ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2.4; ctx.beginPath();
        const per = gw / 3;
        for (let k = 0; k < 3; k++) {
          const x0 = gx + k * per, xOn = x0 + v.a * per, x1 = x0 + per;
          const yHi = gy + 26, yLo = gy + gh - 20;
          if (k === 0) ctx.moveTo(x0, yLo);
          ctx.lineTo(x0, yHi); ctx.lineTo(xOn, yHi); ctx.lineTo(xOn, yLo); ctx.lineTo(x1, yLo);
        }
        ctx.stroke();
        // Courant triangulaire iL(t)
        ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 3; ctx.beginPath();
        const iMaxScale = Math.max(20, r.Imoy + r.dI);
        for (let k = 0; k < 3; k++) {
          const x0 = gx + k * per, xOn = x0 + v.a * per, x1 = x0 + per;
          const yMin = gy + gh - 20 - (Math.max(0, r.Imoy - r.dI / 2) / iMaxScale) * (gh - 50);
          const yMax = gy + gh - 20 - ((r.Imoy + r.dI / 2) / iMaxScale) * (gh - 50);
          if (k === 0) ctx.moveTo(x0, yMin);
          ctx.lineTo(xOn, yMax); ctx.lineTo(x1, yMin);
        }
        ctx.stroke();
        ctx.fillStyle = '#38bdf8'; ctx.font = 'bold 12px Inter,sans-serif'; ctx.fillText(`uS(t) MLI (α = ${fmt(v.a, 2)}, <Us> = ${fmt(r.Umoy, 1)} V)`, gx, 24);
        ctx.fillStyle = '#fbbf24'; ctx.fillText(`iL(t) triangulaire (ΔI = ${fmt(r.dI, 2)} A)`, gx + 310, 24);
        requestAnimationFrame(frame);
      })();
    },

    mas() {
      const cv = document.getElementById('simCanvas'); if (!cv) return;
      const ctx = cv.getContext('2d');
      const log = createLog(['f (Hz)', 'p pôles', 'Glissement %', 'Couple Tr (Nm)', 'ns (tr/min)', 'n (tr/min)', 'Pm (kW)', 'η (%)'], 'tp-mas.csv');
      const read = () => ({ f: bindVal('sl-1', 'val-1', v => v + ' Hz'), p: +document.getElementById('sel-1').value, g: bindVal('sl-2', 'val-2', v => fmt(v, 1) + ' %'), Tr: bindVal('sl-3', 'val-3', v => v + ' N·m') });
      document.getElementById('btn-record')?.addEventListener('click', () => { const v = read(), r = Models.mas(v.f, v.p, v.g, v.Tr); log.add([v.f, v.p, fmt(v.g, 1), v.Tr, fmt(r.ns, 0), fmt(r.n, 0), fmt(r.Pm / 1000, 2), fmt(r.rend, 1) + '%']); });
      (function frame() {
        const v = read(), r = Models.mas(v.f, v.p, v.g, v.Tr);
        setRes([fmt(r.ns, 0) + ' tr/min', fmt(r.n, 0) + ' tr/min', fmt(r.Pm / 1000, 2) + ' kW', fmt(r.Pe / 1000, 2) + ' kW', fmt(r.rend, 1) + ' %']);
        const W = cv.width, H = cv.height, gx = 52, gy = 38, gw = W - 85, gh = H - 78;
        ctx.fillStyle = '#090f1e'; ctx.fillRect(0, 0, W, H); drawGrid(ctx, W, H, gx, gy, gw, gh);
        // Caractéristique couple moteur T(n) de Kloss
        const nMax = 3500;
        ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 3; ctx.beginPath();
        for (let i = 0; i <= 200; i++) {
          const nn = (i / 200) * r.ns;
          const gg = Math.max(0.001, (r.ns - nn) / Math.max(1, r.ns));
          const T = (2 * 140) / (gg / 0.14 + 0.14 / gg);
          const px = gx + (nn / nMax) * gw, py = gy + gh - Math.min(1, T / 160) * gh;
          if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.stroke();
        // Droite couple résistant Tr
        const yTr = gy + gh - Math.min(1, v.Tr / 160) * gh;
        ctx.strokeStyle = '#f59e0b'; ctx.setLineDash([6, 4]); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(gx, yTr); ctx.lineTo(gx + gw, yTr); ctx.stroke(); ctx.setLineDash([]);
        // Point de fonctionnement
        ctx.fillStyle = '#10b981'; ctx.beginPath(); ctx.arc(gx + (r.n / nMax) * gw, yTr, 7, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#e2e8f0'; ctx.font = 'bold 12px Inter,sans-serif'; ctx.fillText(`Caractéristique mécanique T(n) • Point de fonctionnement (${fmt(r.n, 0)} tr/min ; ${v.Tr} N·m)`, gx, 24);
        requestAnimationFrame(frame);
      })();
    },

    vecteurs3d() {
      const cv = document.getElementById('simCanvas'); if (!cv) return;
      const ctx = cv.getContext('2d');
      const log = createLog(['u', 'v', 'u·v', '||u∧v|| (aire)', 'Angle θ (°)'], 'tp-vecteurs-3d.csv');
      const read = () => ({ ux: bindVal('sl-1', 'val-1'), uy: bindVal('sl-2', 'val-2'), uz: bindVal('sl-3', 'val-3'), vx: bindVal('sl-4', 'val-4'), vy: bindVal('sl-5', 'val-5'), rot: bindVal('sl-6', 'val-6', v => v + '°') });
      document.getElementById('btn-record')?.addEventListener('click', () => { const v = read(), r = Models.vecteurs3d(v.ux, v.uy, v.uz, v.vx, v.vy, 2); log.add([`(${v.ux},${v.uy},${v.uz})`, `(${v.vx},${v.vy},2)`, fmt(r.dot, 1), fmt(r.aire, 2), fmt(r.angle, 1) + '°']); });
      (function frame() {
        const v = read(), r = Models.vecteurs3d(v.ux, v.uy, v.uz, v.vx, v.vy, 2);
        setRes([fmt(r.dot, 1), fmt(r.aire, 2), fmt(r.angle, 1) + '°', fmt(r.nu, 2), `(${r.cx}; ${r.cy}; ${r.cz})`]);
        const W = cv.width, H = cv.height, cx = W / 2, cy = H / 2 + 30;
        ctx.fillStyle = '#090f1e'; ctx.fillRect(0, 0, W, H);
        const rad = v.rot * Math.PI / 180;
        const proj = (x, y, z) => {
          const rx = x * Math.cos(rad) - y * Math.sin(rad);
          const ry = x * Math.sin(rad) + y * Math.cos(rad);
          return [cx + rx * 28, cy - z * 28 + ry * 14];
        };
        // Repère Oxyz
        [['X', 5, 0, 0, '#f43f5e'], ['Y', 0, 5, 0, '#10b981'], ['Z', 0, 0, 5, '#38bdf8']].forEach(([l, x, y, z, c]) => {
          const [px, py] = proj(x, y, z);
          ctx.strokeStyle = c; ctx.lineWidth = 1.5; ctx.setLineDash([4, 3]); ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(px, py); ctx.stroke(); ctx.setLineDash([]);
          ctx.fillStyle = c; ctx.font = 'bold 12px Inter,sans-serif'; ctx.fillText(l, px + 5, py);
        });
        const pu = proj(v.ux, v.uy, v.uz), pv = proj(v.vx, v.vy, 2), puv = proj(v.ux + v.vx, v.uy + v.vy, v.uz + 2);
        ctx.fillStyle = 'rgba(99,102,241,0.22)'; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(pu[0], pu[1]); ctx.lineTo(puv[0], puv[1]); ctx.lineTo(pv[0], pv[1]); ctx.closePath(); ctx.fill();
        [[pu, '#fbbf24', 'u'], [pv, '#a855f7', 'v']].forEach(([pt, col, lbl]) => {
          ctx.strokeStyle = col; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(pt[0], pt[1]); ctx.stroke();
          ctx.fillStyle = col; ctx.beginPath(); ctx.arc(pt[0], pt[1], 5, 0, Math.PI * 2); ctx.fill(); ctx.fillText(lbl, pt[0] + 8, pt[1]);
        });
        ctx.fillStyle = '#e2e8f0'; ctx.font = 'bold 12px Inter,sans-serif'; ctx.fillText(`Projection 3D (rotation ${v.rot}°) — Aire parallélogramme ||u ∧ v|| = ${fmt(r.aire, 2)}`, 24, 26);
        requestAnimationFrame(frame);
      })();
    },

    multiVar() {
      const cv = document.getElementById('simCanvas'); if (!cv) return;
      const ctx = cv.getContext('2d');
      const log = createLog(['Surface', 'x₀', 'y₀', 'f(x₀,y₀)', '∂f/∂x', '∂f/∂y', '||∇f||'], 'tp-multivar.csv');
      const read = () => ({ surf: document.getElementById('sel-1').value, x: bindVal('sl-1', 'val-1', v => fmt(v, 1)), y: bindVal('sl-2', 'val-2', v => fmt(v, 1)) });
      document.getElementById('btn-record')?.addEventListener('click', () => { const v = read(), r = Models.multiVar(v.surf, v.x, v.y); log.add([v.surf, fmt(v.x, 1), fmt(v.y, 1), fmt(r.z, 2), fmt(r.dfx, 2), fmt(r.dfy, 2), fmt(r.normGrad, 2)]); });
      (function frame() {
        const v = read(), r = Models.multiVar(v.surf, v.x, v.y);
        setRes([fmt(r.z, 2), fmt(r.dfx, 2), fmt(r.dfy, 2), fmt(r.normGrad, 2), r.normGrad < 0.15 ? 'Point critique !' : 'Pente active']);
        const W = cv.width, H = cv.height;
        ctx.fillStyle = '#090f1e'; ctx.fillRect(0, 0, W, H);
        const step = 12;
        for (let px = 40; px < W - 40; px += step) {
          for (let py = 35; py < H - 35; py += step) {
            const x = ((px - W / 2) / (W - 80)) * 8, y = -((py - H / 2) / (H - 70)) * 6;
            const val = Models.multiVar(v.surf, x, y).z;
            const norm = Math.max(0, Math.min(1, (val + 3) / 7));
            ctx.fillStyle = `hsl(${230 - norm * 200}, 75%, ${22 + norm * 32}%)`;
            ctx.fillRect(px, py, step - 1, step - 1);
          }
        }
        const cx = W / 2 + (v.x / 8) * (W - 80), cy = H / 2 - (v.y / 6) * (H - 70);
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + r.dfx * 28, cy - r.dfy * 28); ctx.stroke();
        ctx.fillStyle = '#fde047'; ctx.beginPath(); ctx.arc(cx, cy, 7, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffffff'; ctx.font = 'bold 12px Inter,sans-serif'; ctx.fillText(`Carte de niveaux f(x,y) & Vecteur Gradient ∇f(${fmt(v.x, 1)}, ${fmt(v.y, 1)})`, 40, 22);
        requestAnimationFrame(frame);
      })();
    },

    rdm() {
      const cv = document.getElementById('simCanvas'); if (!cv) return;
      const ctx = cv.getContext('2d');
      const PROF = { '171': { n: 'IPE 100', h: 100 }, '541': { n: 'IPE 140', h: 140 }, '1943': { n: 'IPE 200', h: 200 }, '8356': { n: 'IPE 300', h: 300 } };
      const log = createLog(['Profilé', 'L (m)', 'F (kN)', 'Pos a/L', 'Mmax (kN·m)', 'σ max (MPa)', 'Flèche (mm)', 'Sécurité s'], 'tp-rdm-poutre.csv');
      const read = () => ({ L: bindVal('sl-1', 'val-1', v => fmt(v, 1) + ' m'), F: bindVal('sl-2', 'val-2', v => v + ' kN'), pos: bindVal('sl-3', 'val-3', v => Math.round(v * 100) + ' %'), Ikey: document.getElementById('sel-1').value });
      document.getElementById('btn-record')?.addEventListener('click', () => { const v = read(), pr = PROF[v.Ikey], r = Models.rdm(v.L, v.F, v.pos, +v.Ikey, pr.h); log.add([pr.n, fmt(v.L, 1), v.F, Math.round(v.pos * 100) + '%', fmt(r.Mmax, 1), fmt(r.sigmaMPa, 1), fmt(r.flecheMm, 2), fmt(r.sec, 2)]); });
      (function frame() {
        const v = read(), pr = PROF[v.Ikey] || PROF['1943'], r = Models.rdm(v.L, v.F, v.pos, +v.Ikey, pr.h);
        setRes([fmt(r.Mmax, 1) + ' kN·m', fmt(r.sigmaMPa, 1) + ' MPa', fmt(r.flecheMm, 2) + ' mm', fmt(r.sec, 2), r.sigmaMPa < 235 && r.flecheMm < r.limMm ? 'CONFORME ✓' : 'HORS LIMITE ⚠']);
        const W = cv.width, H = cv.height, x0 = 70, x1 = W - 70, bw = x1 - x0, yBeam = 125;
        ctx.fillStyle = '#090f1e'; ctx.fillRect(0, 0, W, H);
        // Poutre déformée
        const fVis = Math.min(55, r.flecheMm * 2.5);
        ctx.strokeStyle = r.sigmaMPa < 235 ? '#38bdf8' : '#f43f5e'; ctx.lineWidth = 6; ctx.beginPath();
        for (let i = 0; i <= 60; i++) { const u = i / 60, px = x0 + u * bw, py = yBeam + Math.sin(u * Math.PI) * fVis; if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py); }
        ctx.stroke();
        // Force F
        const fx = x0 + v.pos * bw;
        ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(fx, 40); ctx.lineTo(fx, yBeam - 6); ctx.stroke();
        ctx.fillStyle = '#fbbf24'; ctx.font = 'bold 12px Inter,sans-serif'; ctx.fillText(`F = ${v.F} kN`, fx - 26, 32);
        // Appuis
        [x0, x1].forEach(ax => { ctx.fillStyle = '#64748b'; ctx.beginPath(); ctx.moveTo(ax, yBeam + 4); ctx.lineTo(ax - 14, yBeam + 26); ctx.lineTo(ax + 14, yBeam + 26); ctx.closePath(); ctx.fill(); });
        // Diagramme Mf(x) en bas
        const ym0 = 225, mh = 110;
        ctx.strokeStyle = '#475569'; ctx.beginPath(); ctx.moveTo(x0, ym0); ctx.lineTo(x1, ym0); ctx.stroke();
        ctx.fillStyle = 'rgba(16,185,129,0.28)'; ctx.strokeStyle = '#10b981'; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.moveTo(x0, ym0); ctx.lineTo(fx, ym0 + Math.min(mh, (r.Mmax / 80) * mh)); ctx.lineTo(x1, ym0); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#6ee7b7'; ctx.fillText(`Moment fléchissant Mf max = ${fmt(r.Mmax, 1)} kN·m • Flèche limite L/300 = ${fmt(r.limMm, 1)} mm`, x0, H - 14);
        requestAnimationFrame(frame);
      })();
    },

    fluides() {
      const cv = document.getElementById('simCanvas'); if (!cv) return;
      const ctx = cv.getContext('2d');
      let anim = 0;
      const log = createLog(['Q (L/min)', 'D1 (mm)', 'D2 (mm)', 'L (m)', 'v1 (m/s)', 'v2 (m/s)', 'Reynolds', 'ΔP Venturi (bar)'], 'tp-fluides.csv');
      const read = () => ({ Q: bindVal('sl-1', 'val-1', v => v + ' L/min'), D1: bindVal('sl-2', 'val-2', v => v + ' mm'), D2: bindVal('sl-3', 'val-3', v => v + ' mm'), L: bindVal('sl-4', 'val-4', v => v + ' m') });
      document.getElementById('btn-record')?.addEventListener('click', () => { const v = read(), r = Models.fluides(v.Q, v.D1, v.D2, v.L); log.add([v.Q, v.D1, v.D2, v.L, fmt(r.v1, 2), fmt(r.v2, 2), Math.round(r.Re), fmt(r.dPVenturiBar, 3)]); });
      (function frame() {
        const v = read(), r = Models.fluides(v.Q, v.D1, v.D2, v.L);
        setRes([fmt(r.v1, 2) + ' m/s', fmt(r.v2, 2) + ' m/s', Math.round(r.Re).toLocaleString('fr-FR'), fmt(r.dPVenturiBar, 3) + ' bar', r.regime]);
        const W = cv.width, H = cv.height, cy = H / 2;
        ctx.fillStyle = '#090f1e'; ctx.fillRect(0, 0, W, H);
        anim = (anim + Math.max(1, r.v1 * 2.5)) % 700;
        const r1 = 35 + (v.D1 / 120) * 55, r2 = 16 + (v.D2 / 120) * 55;
        ctx.fillStyle = 'rgba(14,165,233,0.22)'; ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(40, cy - r1); ctx.lineTo(280, cy - r1); ctx.lineTo(360, cy - r2); ctx.lineTo(480, cy - r2); ctx.lineTo(560, cy - r1); ctx.lineTo(W - 40, cy - r1);
        ctx.lineTo(W - 40, cy + r1); ctx.lineTo(560, cy + r1); ctx.lineTo(480, cy + r2); ctx.lineTo(360, cy + r2); ctx.lineTo(280, cy + r1); ctx.lineTo(40, cy + r1); ctx.closePath(); ctx.fill(); ctx.stroke();
        // Particules animées accélérant au col
        for (let k = 0; k < 18; k++) {
          const px = 50 + ((anim + k * 42) % (W - 100));
          const inCol = px > 340 && px < 500;
          const py = cy + (((k % 5) - 2) * (inCol ? r2 * 0.35 : r1 * 0.35));
          ctx.fillStyle = inCol ? '#fbbf24' : '#7dd3fc';
          ctx.beginPath(); ctx.arc(px, py, 4, 0, Math.PI * 2); ctx.fill();
        }
        ctx.fillStyle = '#e2e8f0'; ctx.font = 'bold 12px Inter,sans-serif';
        ctx.fillText(`Tube Venturi • Pertes charge linéaires ΔP_L = ${fmt(r.dPChargeBar, 3)} bar (${r.regime})`, 40, 28);
        requestAnimationFrame(frame);
      })();
    },

    echangeur() {
      const cv = document.getElementById('simCanvas'); if (!cv) return;
      const ctx = cv.getContext('2d');
      const log = createLog(['Mode', 'Tce (°C)', 'Tfe (°C)', 'Débit (kg/s)', 'Φ (kW)', 'Tcs (°C)', 'Tfs (°C)', 'DTLM (°C)', 'Efficacité %'], 'tp-echangeur.csv');
      const read = () => ({ mode: document.getElementById('sel-1').value, Tce: bindVal('sl-1', 'val-1', v => v + ' °C'), Tfe: bindVal('sl-2', 'val-2', v => v + ' °C'), q: bindVal('sl-3', 'val-3', v => fmt(v, 1) + ' kg/s'), UA: bindVal('sl-4', 'val-4', v => fmt(v, 1) + ' kW/K') });
      document.getElementById('btn-record')?.addEventListener('click', () => { const v = read(), r = Models.echangeur(v.mode, v.Tce, v.Tfe, v.q, v.UA); log.add([v.mode, v.Tce, v.Tfe, fmt(v.q, 1), fmt(r.phiKw, 1), fmt(r.Tcs, 1), fmt(r.Tfs, 1), fmt(r.dtlm, 1), fmt(r.epsPct, 1) + '%']); });
      (function frame() {
        const v = read(), r = Models.echangeur(v.mode, v.Tce, v.Tfe, v.q, v.UA);
        setRes([fmt(r.phiKw, 1) + ' kW', fmt(r.Tcs, 1) + ' °C', fmt(r.Tfs, 1) + ' °C', fmt(r.dtlm, 1) + ' °C', fmt(r.epsPct, 1) + ' %']);
        const W = cv.width, H = cv.height, gx = 55, gy = 40, gw = W - 95, gh = H - 80;
        ctx.fillStyle = '#090f1e'; ctx.fillRect(0, 0, W, H); drawGrid(ctx, W, H, gx, gy, gw, gh);
        const mapY = (T) => gy + gh - (Math.max(0, Math.min(120, T)) / 120) * gh;
        ctx.strokeStyle = '#f43f5e'; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(gx, mapY(v.Tce)); ctx.quadraticCurveTo(gx + gw * 0.45, mapY((v.Tce + r.Tcs) * 0.48), gx + gw, mapY(r.Tcs)); ctx.stroke();
        ctx.strokeStyle = '#38bdf8'; ctx.beginPath();
        if (v.mode === 'contre') { ctx.moveTo(gx, mapY(r.Tfs)); ctx.quadraticCurveTo(gx + gw * 0.5, mapY((r.Tfs + v.Tfe) * 0.5), gx + gw, mapY(v.Tfe)); }
        else { ctx.moveTo(gx, mapY(v.Tfe)); ctx.quadraticCurveTo(gx + gw * 0.45, mapY((v.Tfe + r.Tfs) * 0.54), gx + gw, mapY(r.Tfs)); }
        ctx.stroke();
        ctx.fillStyle = '#fda4af'; ctx.font = 'bold 12px Inter,sans-serif'; ctx.fillText(`Fluide chaud : ${v.Tce}°C → ${fmt(r.Tcs, 1)}°C`, gx, 24);
        ctx.fillStyle = '#7dd3fc'; ctx.fillText(`Fluide froid (${v.mode === 'contre' ? 'Contre-courant' : 'Co-courant'}) : ${v.Tfe}°C → ${fmt(r.Tfs, 1)}°C`, gx + 250, 24);
        requestAnimationFrame(frame);
      })();
    },

    metallurgie() {
      const cv = document.getElementById('simCanvas'); if (!cv) return;
      const ctx = cv.getContext('2d');
      const log = createLog(['%C', '%Mn', '%Cr', 'e (mm)', 'Es (kJ/mm)', 'Ceq IIW', 'Préchauffage (°C)', 'Dureté HV', 'Risque ZAT'], 'tp-soudage.csv');
      const read = () => ({ C: bindVal('sl-1', 'val-1', v => fmt(v, 2) + ' %'), Mn: bindVal('sl-2', 'val-2', v => fmt(v, 2) + ' %'), Cr: bindVal('sl-3', 'val-3', v => fmt(v, 2) + ' %'), e: bindVal('sl-4', 'val-4', v => v + ' mm'), Es: bindVal('sl-5', 'val-5', v => fmt(v, 1) + ' kJ/mm') });
      document.getElementById('btn-record')?.addEventListener('click', () => { const v = read(), r = Models.metallurgie(v.C, v.Mn, v.Cr, v.e, v.Es); log.add([fmt(v.C, 2), fmt(v.Mn, 2), fmt(v.Cr, 2), v.e, fmt(v.Es, 1), fmt(r.Ceq, 3), r.preheat + ' °C', r.hv + ' HV', r.risk]); });
      (function frame() {
        const v = read(), r = Models.metallurgie(v.C, v.Mn, v.Cr, v.e, v.Es);
        setRes([fmt(r.Ceq, 3), r.preheat + ' °C', r.hv + ' HV', r.hv > 350 ? 'Martensite dure' : 'Ferrite-Perlite', r.risk]);
        const W = cv.width, H = cv.height;
        ctx.fillStyle = '#090f1e'; ctx.fillRect(0, 0, W, H);
        // Coupe macrographique cordon + ZAT + métal de base
        ctx.fillStyle = '#334155'; ctx.fillRect(60, 145, 340, 130); ctx.fillRect(440, 145, 340, 130);
        // ZAT thermique colorée selon dureté
        ctx.fillStyle = r.hv > 350 ? 'rgba(244,63,94,0.45)' : 'rgba(245,158,11,0.42)';
        ctx.beginPath(); ctx.arc(420, 145, 115, 0, Math.PI); ctx.fill();
        // Cordon fondu
        ctx.fillStyle = '#38bdf8'; ctx.beginPath(); ctx.moveTo(355, 145); ctx.lineTo(485, 145); ctx.lineTo(435, 275); ctx.lineTo(405, 275); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#e2e8f0'; ctx.font = 'bold 13px Inter,sans-serif';
        ctx.fillText(`Coupe Cordon + ZAT • Ceq = ${fmt(r.Ceq, 3)} • Préchauffage préconisé : ${r.preheat} °C`, 60, 44);
        ctx.fillStyle = r.Ceq < 0.40 ? '#34d399' : r.Ceq < 0.45 ? '#fbbf24' : '#fb7185';
        ctx.fillText(`Diagnostic métallurgique : ${r.risk} (Dureté ZAT ≈ ${r.hv} HV)`, 60, 74);
        requestAnimationFrame(frame);
      })();
    },

    cstaTraction() {
      const cv = document.getElementById('simCanvas'); if (!cv) return;
      const ctx = cv.getContext('2d');
      const log = createLog(['M cab (kg)', 'Charge Q (kg)', 'Contrepoids (kg)', 'θ (°)', 'T1/T2', 'e^(fθ)', 'Adhérence'], 'tp-csta-traction.csv');
      const read = () => ({ M: bindVal('sl-1', 'val-1', v => v + ' kg'), Q: bindVal('sl-2', 'val-2', v => v + ' kg'), Mcp: bindVal('sl-3', 'val-3', v => v + ' kg'), th: bindVal('sl-4', 'val-4', v => v + '°'), f: bindVal('sl-5', 'val-5', v => fmt(v, 2)) });
      document.getElementById('btn-record')?.addEventListener('click', () => { const v = read(), r = Models.cstaTraction(v.M, v.Q, v.Mcp, v.th, v.f); log.add([v.M, v.Q, v.Mcp, v.th, fmt(r.ratio, 2), fmt(r.lim, 2), r.ok ? 'OK' : 'GLISSEMENT']); });
      (function frame() {
        const v = read(), r = Models.cstaTraction(v.M, v.Q, v.Mcp, v.th, v.f);
        setRes([fmt(r.T1kN, 2) + ' kN', fmt(r.T2kN, 2) + ' kN', fmt(r.ratio, 2), fmt(r.lim, 2), r.ok ? 'ADHÉRENCE OK ✓' : 'GLISSEMENT ⚠']);
        const W = cv.width, H = cv.height, px = 310, py = 80;
        ctx.fillStyle = '#090f1e'; ctx.fillRect(0, 0, W, H);
        // Poulie + câbles + cabine + contrepoids
        ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(px, py, 46, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = r.ok ? '#38bdf8' : '#f43f5e'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(px - 46, py); ctx.lineTo(px - 46, 220); ctx.moveTo(px + 46, py); ctx.lineTo(px + 46, 200); ctx.stroke();
        ctx.fillStyle = '#0284c7'; ctx.fillRect(px - 96, 220, 100, 95);
        ctx.fillStyle = '#ffffff'; ctx.font = 'bold 11px Inter,sans-serif'; ctx.fillText(`Cabine+Q`, px - 78, 260); ctx.fillText(`${v.M + v.Q} kg`, px - 70, 278);
        ctx.fillStyle = '#475569'; ctx.fillRect(px + 26, 200, 44, 110);
        ctx.fillStyle = '#cbd5e1'; ctx.fillText(`CP ${v.Mcp}kg`, px + 18, 326);
        // Jauge Eytelwein à droite
        const jx = 500;
        ctx.fillStyle = '#e2e8f0'; ctx.font = 'bold 13px Inter,sans-serif'; ctx.fillText('Condition d’Eytelwein : T₁/T₂ ≤ e^(f·θ)', jx, 60);
        ctx.fillStyle = '#1e293b'; ctx.fillRect(jx, 95, 290, 32);
        ctx.fillStyle = r.ok ? '#10b981' : '#f43f5e'; ctx.fillRect(jx, 95, Math.min(290, (r.ratio / Math.max(0.5, r.lim)) * 290), 32);
        ctx.fillStyle = '#ffffff'; ctx.fillText(`T₁/T₂ = ${fmt(r.ratio, 2)}  /  Limite = ${fmt(r.lim, 2)}`, jx + 12, 116);
        ctx.fillStyle = '#fbbf24'; ctx.fillText(`Effort moteur net : ${fmt(r.FmotkN, 2)} kN`, jx, 170);
        requestAnimationFrame(frame);
      })();
    },

    cstaHydrau() {
      const cv = document.getElementById('simCanvas'); if (!cv) return;
      const ctx = cv.getContext('2d');
      let pos = 0, dir = 1;
      const log = createLog(['Masse (kg)', 'd plongeur (mm)', 'Débit Q (L/min)', 'P (bar)', 'v (m/s)', 'P mot (kW)', 'Clapet'], 'tp-csta-hydrau.csv');
      const read = () => ({ M: bindVal('sl-1', 'val-1', v => v + ' kg'), d: bindVal('sl-2', 'val-2', v => v + ' mm'), Q: bindVal('sl-3', 'val-3', v => v + ' L/min'), eta: bindVal('sl-4', 'val-4', v => v + ' %') });
      document.getElementById('btn-record')?.addEventListener('click', () => { const v = read(), r = Models.cstaHydrau(v.M, v.d, v.Q, v.eta); log.add([v.M, v.d, v.Q, fmt(r.Pbar, 1), fmt(r.v, 2), fmt(r.PmotKw, 2), r.clapet]); });
      (function frame() {
        const v = read(), r = Models.cstaHydrau(v.M, v.d, v.Q, v.eta);
        setRes([fmt(r.Pbar, 1) + ' bar', fmt(r.v, 2) + ' m/s', fmt(r.PhydKw, 2) + ' kW', fmt(r.PmotKw, 2) + ' kW', r.clapet]);
        pos += dir * Math.min(2.5, r.v * 2.2); if (pos > 120 || pos < 0) dir *= -1;
        const W = cv.width, H = cv.height;
        ctx.fillStyle = '#090f1e'; ctx.fillRect(0, 0, W, H);
        // Vérin + cabine
        ctx.fillStyle = '#475569'; ctx.fillRect(360, 210, 56, 130);
        ctx.fillStyle = 'rgba(245,158,11,0.55)'; ctx.fillRect(366, 216, 44, 118);
        ctx.fillStyle = '#cbd5e1'; ctx.fillRect(376, 195 - pos, 24, 100 + pos);
        ctx.fillStyle = '#38bdf8'; ctx.fillRect(310, 120 - pos, 156, 75);
        ctx.fillStyle = '#0f172a'; ctx.font = 'bold 12px Inter,sans-serif'; ctx.fillText(`Cabine ${v.M} kg`, 342, 162 - pos);
        ctx.fillStyle = '#fde047'; ctx.fillText(`P = ${fmt(r.Pbar, 1)} bar • v = ${fmt(r.v, 2)} m/s`, 28, 34);
        ctx.fillStyle = r.v <= 0.65 ? '#34d399' : '#fb7185'; ctx.fillText(`Clapet parachute : ${r.clapet}`, 28, 58);
        requestAnimationFrame(frame);
      })();
    },

    cstaVvvf() {
      const cv = document.getElementById('simCanvas'); if (!cv) return;
      const ctx = cv.getContext('2d');
      const log = createLog(['v nom (m/s)', 'Accél a (m/s²)', 'Course (m)', 'f max (Hz)', 'U max (V)', 'Durée (s)', 'Confort'], 'tp-csta-vvvf.csv');
      const read = () => ({ vn: bindVal('sl-1', 'val-1', v => fmt(v, 1) + ' m/s'), a: bindVal('sl-2', 'val-2', v => fmt(v, 2) + ' m/s²'), d: bindVal('sl-3', 'val-3', v => v + ' m') });
      document.getElementById('btn-record')?.addEventListener('click', () => { const v = read(), r = Models.cstaVvvf(v.vn, v.a, v.d); log.add([fmt(v.vn, 1), fmt(v.a, 2), v.d, fmt(r.fMax, 1), fmt(r.Umax, 0), fmt(r.tTot, 1), r.confort]); });
      (function frame() {
        const v = read(), r = Models.cstaVvvf(v.vn, v.a, v.d);
        setRes([fmt(r.fMax, 1) + ' Hz', fmt(r.Umax, 0) + ' V', fmt(r.tAcc, 2) + ' s', fmt(r.tTot, 1) + ' s', r.confort]);
        const W = cv.width, H = cv.height, gx = 55, gy = 40, gw = W - 95, gh = H - 80;
        ctx.fillStyle = '#090f1e'; ctx.fillRect(0, 0, W, H); drawGrid(ctx, W, H, gx, gy, gw, gh);
        const fAcc = r.tAcc / Math.max(0.5, r.tTot);
        ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 3.5; ctx.beginPath();
        ctx.moveTo(gx, gy + gh);
        ctx.lineTo(gx + fAcc * gw, gy + gh - (v.vn / 3.0) * gh);
        ctx.lineTo(gx + (1 - fAcc) * gw, gy + gh - (v.vn / 3.0) * gh);
        ctx.lineTo(gx + gw, gy + gh);
        ctx.stroke();
        ctx.fillStyle = '#e2e8f0'; ctx.font = 'bold 12px Inter,sans-serif'; ctx.fillText(`Profil trapézoïdal VVVF (U/f = 8 V/Hz) — Course ${v.d} m en ${fmt(r.tTot, 1)} s`, gx, 24);
        requestAnimationFrame(frame);
      })();
    },

    csttPiquage() {
      const cv = document.getElementById('simCanvas'); if (!cv) return;
      const ctx = cv.getContext('2d');
      const log = createLog(['Collecteur D (mm)', 'Piquage d (mm)', 'Angle α (°)', 'Périmètre (mm)', 'Hauteur max (mm)'], 'tp-cstt-piquage.csv');
      const read = () => ({ D: bindVal('sl-1', 'val-1', v => v + ' mm'), d: bindVal('sl-2', 'val-2', v => v + ' mm'), a: bindVal('sl-3', 'val-3', v => v + '°') });
      document.getElementById('btn-record')?.addEventListener('click', () => { const v = read(), r = Models.csttPiquage(v.D, v.d, v.a); log.add([v.D, v.d, v.a, fmt(r.perim, 1), fmt(r.hMax, 1)]); });
      (function frame() {
        const v = read(), r = Models.csttPiquage(v.D, v.d, v.a);
        setRes([fmt(r.perim, 1) + ' mm', fmt(r.hMax, 1) + ' mm', fmt(r.perim / 12, 1) + ' mm (pas 12)', fmt(r.ratio, 2), v.d < v.D ? 'Piquage valide ✓' : 'd ≥ D (Gueule de loup)']);
        const W = cv.width, H = cv.height, gx = 55, gy = 48, gw = W - 95, gh = H - 90;
        ctx.fillStyle = '#090f1e'; ctx.fillRect(0, 0, W, H); drawGrid(ctx, W, H, gx, gy, gw, gh);
        ctx.fillStyle = 'rgba(56,189,248,0.22)'; ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 3; ctx.beginPath();
        ctx.moveTo(gx, gy + gh);
        for (let i = 0; i <= 72; i++) {
          const th = (i / 72) * 2 * Math.PI;
          const hv = r.h(th);
          const px = gx + (i / 72) * gw, py = gy + gh - (hv / Math.max(20, r.hMax * 1.15)) * gh;
          ctx.lineTo(px, py);
        }
        ctx.lineTo(gx + gw, gy + gh); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#e2e8f0'; ctx.font = 'bold 12px Inter,sans-serif'; ctx.fillText(`Développé du patron de piquage (L = π·d = ${fmt(r.perim, 1)} mm, 12 génératrices)`, gx, 28);
        requestAnimationFrame(frame);
      })();
    },

    csttDilatation() {
      const cv = document.getElementById('simCanvas'); if (!cv) return;
      const ctx = cv.getContext('2d');
      const MATS = { acier: { n: 'Acier carbone', a: 12, E: 210 }, inox: { n: 'Inox 316L', a: 16.5, E: 193 }, cuivre: { n: 'Cuivre', a: 17, E: 120 }, pvcc: { n: 'PVC-C', a: 65, E: 3 } };
      const log = createLog(['Matériau', 'L (m)', 'ΔT (°C)', 'ΔL (mm)', 'σ bloqué (MPa)', 'Lyre mini (m)'], 'tp-cstt-dilatation.csv');
      const read = () => ({ m: document.getElementById('sel-1').value, L: bindVal('sl-1', 'val-1', v => v + ' m'), dT: bindVal('sl-2', 'val-2', v => v + ' °C') });
      document.getElementById('btn-record')?.addEventListener('click', () => { const v = read(), mt = MATS[v.m], r = Models.csttDilatation(mt.a, mt.E, v.L, v.dT); log.add([mt.n, v.L, v.dT, fmt(r.dLmm, 1), fmt(r.sigmaMPa, 0), fmt(r.lyreM, 2)]); });
      (function frame() {
        const v = read(), mt = MATS[v.m] || MATS.acier, r = Models.csttDilatation(mt.a, mt.E, v.L, v.dT);
        setRes([fmt(r.dLmm, 1) + ' mm', fmt(r.sigmaMPa, 0) + ' MPa', fmt(mt.a, 1) + ' µm/m·K', fmt(r.lyreM, 2) + ' m', r.status]);
        const W = cv.width, H = cv.height, y0 = 230;
        ctx.fillStyle = '#090f1e'; ctx.fillRect(0, 0, W, H);
        const bulge = Math.min(75, r.dLmm * 0.4);
        ctx.strokeStyle = r.sigmaMPa > 235 ? '#f43f5e' : '#38bdf8'; ctx.lineWidth = 10;
        ctx.beginPath(); ctx.moveTo(60, y0); ctx.lineTo(290, y0); ctx.lineTo(290, 100 - bulge * 0.3); ctx.lineTo(550, 100 - bulge * 0.3); ctx.lineTo(550, y0); ctx.lineTo(780, y0); ctx.stroke();
        ctx.fillStyle = '#fbbf24'; ctx.font = 'bold 13px Inter,sans-serif'; ctx.fillText(`Lyre de dilatation thermique (${mt.n}) — Allongement libre ΔL = ${fmt(r.dLmm, 1)} mm`, 60, 42);
        ctx.fillStyle = r.sigmaMPa > 235 ? '#fda4af' : '#6ee7b7'; ctx.fillText(r.status, 60, H - 24);
        requestAnimationFrame(frame);
      })();
    },

    csmiopHydrau() {
      const cv = document.getElementById('simCanvas'); if (!cv) return;
      const ctx = cv.getContext('2d');
      const log = createLog(['Cy (cm³/tr)', 'n (tr/min)', 'Charge F (kN)', 'Tarage LP (bar)', 'Q (L/min)', 'P eff (bar)', 'P hyd (kW)', 'État'], 'tp-csmiop-hydrau.csv');
      const read = () => ({ Cy: bindVal('sl-1', 'val-1', v => v + ' cm³/tr'), n: bindVal('sl-2', 'val-2', v => v + ' tr/min'), F: bindVal('sl-3', 'val-3', v => v + ' kN'), Pmax: bindVal('sl-4', 'val-4', v => v + ' bar') });
      document.getElementById('btn-record')?.addEventListener('click', () => { const v = read(), r = Models.csmiopHydrau(v.Cy, v.n, v.F, v.Pmax, 80); log.add([v.Cy, v.n, v.F, v.Pmax, fmt(r.Q, 1), fmt(r.Peff, 1), fmt(r.Phyd, 2), r.status]); });
      (function frame() {
        const v = read(), r = Models.csmiopHydrau(v.Cy, v.n, v.F, v.Pmax, 80);
        setRes([fmt(r.Q, 1) + ' L/min', fmt(r.Peff, 1) + ' bar', fmt(r.Phyd, 2) + ' kW', fmt(r.vMmS, 0) + ' mm/s', r.status]);
        const W = cv.width, H = cv.height;
        ctx.fillStyle = '#090f1e'; ctx.fillRect(0, 0, W, H);
        // Manomètre analogique à gauche + barre pression à droite
        const cx = 210, cy = 195, rad = 110;
        ctx.strokeStyle = '#64748b'; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(cx, cy, rad, Math.PI * 0.75, Math.PI * 2.25); ctx.stroke();
        const aP = Math.PI * 0.75 + Math.min(1, r.Peff / 300) * Math.PI * 1.5;
        ctx.strokeStyle = r.status.includes('OUVERT') ? '#f43f5e' : '#10b981'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(aP) * 90, cy + Math.sin(aP) * 90); ctx.stroke();
        ctx.fillStyle = '#ffffff'; ctx.font = 'bold 16px Inter,sans-serif'; ctx.textAlign = 'center'; ctx.fillText(fmt(r.Peff, 0) + ' bar', cx, cy + 56); ctx.textAlign = 'left';
        ctx.fillStyle = '#e2e8f0'; ctx.font = 'bold 13px Inter,sans-serif'; ctx.fillText(`Centrale Proportionnelle • Tarage Limiteur = ${v.Pmax} bar`, 400, 90);
        ctx.fillStyle = r.status.includes('OUVERT') ? '#fb7185' : '#34d399'; ctx.fillText(r.status, 400, 125);
        ctx.fillStyle = '#7dd3fc'; ctx.fillText(`Débit pompe Q = ${fmt(r.Q, 1)} L/min • Puissance = ${fmt(r.Phyd, 2)} kW`, 400, 165);
        requestAnimationFrame(frame);
      })();
    },

    csmiopIso() {
      const cv = document.getElementById('simCanvas'); if (!cv) return;
      const ctx = cv.getContext('2d');
      const log = createLog(['Code amont', 'Ratio βx', 'Efficacité %', 'Code aval', 'Servovalve 16/14/11'], 'tp-csmiop-iso.csv');
      const read = () => ({ c4: bindVal('sl-1', 'val-1', v => 'ISO ' + v), beta: +document.getElementById('sel-1').value });
      document.getElementById('btn-record')?.addEventListener('click', () => { const v = read(), r = Models.csmiopIso(v.c4, v.c4 - 2, v.c4 - 5, v.beta); log.add([r.amont, 'β=' + v.beta, fmt(r.eff, 2) + '%', r.aval, r.ok ? 'CONFORME' : 'NON CONFORME']); });
      (function frame() {
        const v = read(), r = Models.csmiopIso(v.c4, v.c4 - 2, v.c4 - 5, v.beta);
        setRes([r.amont, 'β = ' + v.beta, fmt(r.eff, 2) + ' %', r.aval, r.ok ? 'CONFORME ✓' : 'POLLUTION ⚠']);
        const W = cv.width, H = cv.height;
        ctx.fillStyle = '#090f1e'; ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = '#1e293b'; ctx.fillRect(60, 70, 280, 230); ctx.fillRect(500, 70, 280, 230);
        ctx.fillStyle = '#f59e0b'; ctx.fillRect(390, 70, 60, 230);
        ctx.fillStyle = '#0f172a'; ctx.font = 'bold 12px Inter,sans-serif'; ctx.fillText('FILTRE', 400, 190);
        // Particules amont vs aval
        const nIn = (v.c4 - 14) * 14, nOut = Math.max(3, Math.round(nIn / Math.min(25, Math.sqrt(v.beta))));
        for (let i = 0; i < nIn; i++) { ctx.fillStyle = '#fb7185'; ctx.fillRect(72 + (i * 37) % 256, 85 + (i * 53) % 200, 4, 4); }
        for (let i = 0; i < nOut; i++) { ctx.fillStyle = '#34d399'; ctx.fillRect(512 + (i * 43) % 256, 85 + (i * 61) % 200, 3, 3); }
        ctx.fillStyle = '#e2e8f0'; ctx.font = 'bold 12px Inter,sans-serif';
        ctx.fillText(`Huile amont : ISO ${r.amont}`, 60, 52);
        ctx.fillText(`Huile aval : ISO ${r.aval} (Efficacité ${fmt(r.eff, 2)} %)`, 500, 52);
        requestAnimationFrame(frame);
      })();
    },

    fcilBms() {
      const cv = document.getElementById('simCanvas'); if (!cv) return;
      const ctx = cv.getContext('2d');
      const log = createLog(['Config', 'U nom (V)', 'Énergie (Wh)', 'Courant (A)', 'Autonomie (km)', 'Statut BMS'], 'tp-fcil-bms.csv');
      const read = () => ({ S: bindVal('sl-1', 'val-1', v => v + 'S'), P: bindVal('sl-2', 'val-2', v => v + 'P'), I: bindVal('sl-3', 'val-3', v => v + ' A'), dMv: bindVal('sl-4', 'val-4', v => v + ' mV') });
      document.getElementById('btn-record')?.addEventListener('click', () => { const v = read(), r = Models.fcilBms(v.S, v.P, 3.0, v.I, v.dMv); log.add([`${v.S}S${v.P}P`, fmt(r.Unom, 1), fmt(r.Ewh, 0), v.I, fmt(r.autoKm, 1), r.bms]); });
      (function frame() {
        const v = read(), r = Models.fcilBms(v.S, v.P, 3.0, v.I, v.dMv);
        setRes([fmt(r.Unom, 1) + ' V', fmt(r.Ewh, 0) + ' Wh', fmt(r.Pmot, 0) + ' W', fmt(r.autoKm, 1) + ' km', r.bms]);
        const W = cv.width, H = cv.height;
        ctx.fillStyle = '#090f1e'; ctx.fillRect(0, 0, W, H);
        const bw = Math.min(44, Math.floor((W - 100) / v.S) - 6);
        for (let i = 0; i < v.S; i++) {
          const vCell = 3.72 - (i === Math.floor(v.S / 2) ? v.dMv / 1000 : ((i % 3) * 0.01));
          const bh = Math.round(((vCell - 2.8) / 1.5) * 210);
          const x = 50 + i * (bw + 6);
          ctx.fillStyle = '#1e293b'; ctx.fillRect(x, 70, bw, 220);
          ctx.fillStyle = (i === Math.floor(v.S / 2) && v.dMv > 150) ? '#f43f5e' : '#10b981';
          ctx.fillRect(x + 3, 287 - bh, bw - 6, bh);
          ctx.fillStyle = '#cbd5e1'; ctx.font = 'bold 10px Inter,sans-serif'; ctx.fillText('S' + (i + 1), x + 4, 308);
        }
        ctx.fillStyle = '#e2e8f0'; ctx.font = 'bold 12.5px Inter,sans-serif';
        ctx.fillText(`Monitoring BMS ${v.S}S${v.P}P (Cellules 3,0 Ah) • ΔV max = ${v.dMv} mV • ${r.bms}`, 50, 38);
        requestAnimationFrame(frame);
      })();
    },

    fcilFoc() {
      const cv = document.getElementById('simCanvas'); if (!cv) return;
      const ctx = cv.getContext('2d');
      let ph = 0;
      const log = createLog(['U bat (V)', 'Gaz %', 'Pente %', 'v (km/h)', 'P élec (W)', 'I bat (A)', 'Mode FOC'], 'tp-fcil-foc.csv');
      const read = () => ({ U: bindVal('sl-1', 'val-1', v => v + ' V'), gaz: bindVal('sl-2', 'val-2', v => v + ' %'), pente: bindVal('sl-3', 'val-3', v => (v > 0 ? '+' : '') + v + ' %'), M: bindVal('sl-4', 'val-4', v => v + ' kg') });
      document.getElementById('btn-record')?.addEventListener('click', () => { const v = read(), r = Models.fcilFoc(v.U, v.gaz, v.pente, v.M); log.add([v.U, v.gaz + '%', v.pente + '%', fmt(r.vKmH, 1), fmt(r.Pelec, 0), fmt(r.Ibat, 1), r.mode]); });
      (function frame() {
        const v = read(), r = Models.fcilFoc(v.U, v.gaz, v.pente, v.M);
        setRes([fmt(r.vKmH, 1) + ' km/h', fmt(r.Pmec, 0) + ' W', fmt(r.Pelec, 0) + ' W', fmt(r.Ibat, 1) + ' A', r.mode]);
        const W = cv.width, H = cv.height;
        ctx.fillStyle = '#090f1e'; ctx.fillRect(0, 0, W, H);
        drawGrid(ctx, W, H, 45, 42, W - 90, H - 86);
        ph = (ph + 0.04 + (r.vKmH / 350)) % (Math.PI * 2);
        const amp = Math.min(1, Math.abs(r.Ibat) / 20) * ((H - 110) / 2);
        ['#f43f5e', '#f59e0b', '#38bdf8'].forEach((col, k) => {
          ctx.strokeStyle = col; ctx.lineWidth = 2.6; ctx.beginPath();
          for (let i = 0; i <= 200; i++) {
            const x = 45 + (i / 200) * (W - 90), y = H / 2 - Math.sin((i / 200) * 4 * Math.PI + ph - k * 2 * Math.PI / 3) * Math.max(12, amp);
            if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
          }
          ctx.stroke();
        });
        ctx.fillStyle = r.Ibat < 0 ? '#34d399' : '#e2e8f0'; ctx.font = 'bold 12.5px Inter,sans-serif';
        ctx.fillText(`Courants sinusoïdaux FOC (Phases U, V, W) — ${r.mode} (${fmt(r.Ibat, 1)} A)`, 45, 26);
        requestAnimationFrame(frame);
      })();
    }
  };

  window.PostBacTP = { Models, Sims };
})();
