/* ==========================================================================
   PROFPRO-MATHSCIENCES.FR — Moteur 60 FPS des 8 TP Terminale Sciences (P15)
   Bancs interactifs CCF avec physique exacte, curseurs temps réel, tableau
   de mesures dynamique + export CSV.
   ========================================================================== */
(function () {
  'use strict';

  function fmt(val, dec = 2) {
    if (!Number.isFinite(val)) return '—';
    return val.toFixed(dec).replace('.', ',');
  }

  function wavelengthToHex(nm) {
    let r = 0, g = 0, b = 0;
    if (nm >= 380 && nm < 440) { r = -(nm - 440) / 60; b = 1; }
    else if (nm >= 440 && nm < 490) { g = (nm - 440) / 50; b = 1; }
    else if (nm >= 490 && nm < 510) { g = 1; b = -(nm - 510) / 20; }
    else if (nm >= 510 && nm < 580) { r = (nm - 510) / 70; g = 1; }
    else if (nm >= 580 && nm < 645) { r = 1; g = -(nm - 645) / 65; }
    else if (nm >= 645 && nm <= 750) { r = 1; }
    const toHex = (c) => Math.round(Math.max(0, Math.min(1, c)) * 255).toString(16).padStart(2, '0');
    return '#' + toHex(r) + toHex(g) + toHex(b);
  }

  // =========================================================================
  // PHYSIQUE PURE (testable en Node.js & utilisée par les Canvas)
  // =========================================================================
  const Physics = {
    monophase(U, R, LmH, CuF) {
      const f = 50, omega = 2 * Math.PI * f;
      const G = R > 0 ? 1 / R : 0;
      const BL = LmH > 0 ? 1 / (omega * (LmH * 1e-3)) : 0;
      const BC = CuF > 0 ? omega * (CuF * 1e-6) : 0;
      const B = BL - BC; // susceptance inductive nette (positive si inductif)
      const Y = Math.sqrt(G * G + B * B);
      const I = U * Y;
      const P = U * U * G;
      const Q = U * U * B;
      const S = U * I;
      const cosPhi = S > 1e-9 ? Math.min(1, P / S) : 1;
      const phiDeg = Math.atan2(Q, P) * (180 / Math.PI);
      const Copt_uF = BL > 0 ? (BL / omega) * 1e6 : 0;
      return { U, I, P, Q, S, cosPhi, phiDeg, Copt_uF };
    },

    triphase(U, Z, cosPhi, coupling) {
      const V = U / Math.sqrt(3);
      let J, I;
      if (coupling === 'triangle') {
        J = U / Math.max(1, Z);
        I = Math.sqrt(3) * J;
      } else {
        J = V / Math.max(1, Z);
        I = J;
      }
      const S = Math.sqrt(3) * U * I;
      const P = S * cosPhi;
      const Q = S * Math.sqrt(Math.max(0, 1 - cosPhi * cosPhi));
      return { U, V, I, J, P, Q, S, coupling };
    },

    thermique(e_cm, lambda, Tint, Text, S) {
      const RsiRse = 0.17;
      const Rbeton = 0.20 / 1.75; // 20 cm béton porteur
      const Riso = (e_cm / 100) / Math.max(0.005, lambda);
      const Rth = RsiRse + Rbeton + Riso;
      const U = 1 / Rth;
      const dT = Tint - Text;
      const phi = U * S * dT;
      // Température à l'interface isolant / béton (isolant côté intérieur)
      const Tinter = Tint - (phi / Math.max(0.1, S)) * (0.13 + Riso);
      const kWhAn = Math.abs(phi) * 1500 / 1000;
      const coutAn = kWhAn * 0.25;
      return { Rth, U, phi, Tinter, coutAn, Riso, Rbeton, compliant: Rth >= 4.0 };
    },

    mecanique(alphaDeg, m, v0, mu, x, L) {
      const g = 9.81;
      const rad = alphaDeg * Math.PI / 180;
      const a = g * (Math.sin(rad) - mu * Math.cos(rad));
      const h0 = L * Math.sin(rad);
      const h = Math.max(0, (L - x) * Math.sin(rad));
      const vSq = Math.max(0, v0 * v0 + 2 * a * x);
      const v = Math.sqrt(vSq);
      const Ec = 0.5 * m * v * v;
      const Ep = m * g * h;
      const Em = Ec + Ep;
      const Em0 = 0.5 * m * v0 * v0 + m * g * h0;
      const Wf = Math.max(0, Em0 - Em);
      return { a, h, v, Ec, Ep, Em, Em0, Wf };
    },

    titragePH(Vb, Ca, Va, Cb, kind) {
      const Vtot = Math.max(0.1, Va + Vb);
      const VE = (Ca * Va) / Cb;
      let pH;
      if (kind === 'faible') {
        // Acide éthanoïque CH3COOH (pKa = 4.75) dosé par NaOH
        const pKa = 4.75, Ka = Math.pow(10, -pKa), Ke = 1e-14;
        const cA = (Ca * Va) / Vtot;
        const cB = (Cb * Vb) / Vtot;
        // Résolution numérique exacte par dichotomie sur pH ∈ [0.5, 13.5] : [H+] + cB = [OH-] + cA*Ka/([H+]+Ka)
        let lo = 0.5, hi = 13.5;
        for (let k = 0; k < 36; k++) {
          const mid = 0.5 * (lo + hi);
          const h = Math.pow(10, -mid);
          const lhs = h + cB;
          const rhs = Ke / h + (cA * Ka) / (h + Ka);
          if (lhs > rhs) lo = mid; else hi = mid;
        }
        pH = 0.5 * (lo + hi);
      } else {
        // Acide fort HCl dosé par NaOH — résolution quadratique exacte
        const delta = (Ca * Va - Cb * Vb) / Vtot;
        const h = 0.5 * (delta + Math.sqrt(delta * delta + 4e-14));
        pH = -Math.log10(Math.max(1e-14, h));
      }
      return { pH: Math.max(0, Math.min(14, pH)), VE };
    },

    pile(E0, r, I, Qah, socPct) {
      const soc = Math.max(0, Math.min(100, socPct)) / 100;
      // Courbe de f.é.m. réaliste (chute douce plateau + coude fin de décharge)
      const E = E0 * (0.86 + 0.14 * Math.pow(soc, 0.35));
      const U = Math.max(0, E - r * I);
      const Pu = U * I;
      const Pj = r * I * I;
      const rend = E > 0 ? (U / E) * 100 : 0;
      const tH = I > 0 ? (Qah * soc) / I : 0;
      return { E, U, Pu, Pj, rend, tH };
    },

    acoustique(L0, N, d, snr) {
      const Ltot = L0 + 10 * Math.log10(Math.max(1, N)) - 20 * Math.log10(Math.max(0.5, d));
      const Loreille = Math.max(30, Ltot - snr);
      const Iac = 1e-12 * Math.pow(10, Ltot / 10);
      // Durée max d'exposition sans risque (réf. 8 h à 85 dB(A), divisée par 2 tous les +3 dB)
      const dureeH = Loreille <= 80 ? 8 : Math.min(8, 8 * Math.pow(2, (85 - Loreille) / 3));
      let sst = 'Conforme (< 80 dB)';
      if (Ltot >= 87) sst = 'DANGER > VLEP (87 dB)';
      else if (Ltot >= 85) sst = 'EPI OBLIGATOIRES (≥ 85 dB)';
      else if (Ltot >= 80) sst = 'EPI mis à dispo (≥ 80 dB)';
      return { Ltot, Loreille, Iac, dureeH, sst };
    },

    optique(n1, n2, i1Deg, lambdaNm) {
      const i1Rad = i1Deg * Math.PI / 180;
      const sinI2 = (n1 / n2) * Math.sin(i1Rad);
      const hasCritical = n1 > n2;
      const iLim = hasCritical ? Math.asin(n2 / n1) * (180 / Math.PI) : null;
      const totalReflection = sinI2 >= 1;
      const i2Deg = totalReflection ? null : Math.asin(Math.max(-1, Math.min(1, sinI2))) * (180 / Math.PI);
      const freqTHz = (2.998e8 / (lambdaNm * 1e-9)) / 1e12;
      const ON = n1 > n2 ? Math.sqrt(n1 * n1 - n2 * n2) : 0;
      return { i1Deg, i2Deg, iLim, totalReflection, freqTHz, ON };
    }
  };

  // =========================================================================
  // GESTION DU TABLEAU DE MESURES & EXPORT CSV
  // =========================================================================
  function createMeasureLog(columns, onRender) {
    const rows = [];
    const tbody = document.getElementById('tp-measure-tbody');
    const emptyRow = document.getElementById('tp-measure-empty');
    const countBadge = document.getElementById('tp-measure-count');

    function render() {
      if (countBadge) countBadge.textContent = `${rows.length} relevé${rows.length > 1 ? 's' : ''}`;
      if (!tbody) return;
      if (rows.length === 0) {
        tbody.innerHTML = '';
        if (emptyRow) emptyRow.classList.remove('hidden');
        return;
      }
      if (emptyRow) emptyRow.classList.add('hidden');
      tbody.innerHTML = rows.map((r, idx) => `
        <tr class="border-b border-slate-100 hover:bg-slate-50">
          <td class="px-3 py-2 font-bold text-slate-400 text-xs">#${idx + 1}</td>
          ${r.map(v => `<td class="px-3 py-2 text-xs font-semibold text-slate-800">${v}</td>`).join('')}
        </tr>`).join('');
      if (onRender) onRender(rows);
    }

    return {
      rows,
      add(values) {
        rows.push(values);
        render();
      },
      clear() {
        rows.length = 0;
        render();
      },
      exportCSV(filename) {
        if (rows.length === 0) return;
        const header = ['Essai', ...columns].join(';');
        const body = rows.map((r, i) => [i + 1, ...r].join(';')).join('\n');
        const blob = new Blob(['\ufeff' + header + '\n' + body], { type: 'text/csv;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename || 'mesures-tp.csv';
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 3000);
      }
    };
  }

  // =========================================================================
  // LES 8 SIMULATEURS INTERACTIFS 60 FPS
  // =========================================================================
  const Sims = {
    // 1. MONOPHASÉ R-L-C
    monophase() {
      const cv = document.getElementById('simCanvas');
      if (!cv) return;
      const ctx = cv.getContext('2d');
      let phase = 0;
      const getVals = () => ({
        U: +document.getElementById('sl-u').value,
        R: +document.getElementById('sl-r').value,
        L: +document.getElementById('sl-l').value,
        C: +document.getElementById('sl-c').value
      });

      const log = createMeasureLog(['U (V)', 'R (Ω)', 'L (mH)', 'C (µF)', 'I (A)', 'P (W)', 'Q (var)', 'S (VA)', 'cos φ']);
      document.getElementById('btn-record')?.addEventListener('click', () => {
        const v = getVals();
        const r = Physics.monophase(v.U, v.R, v.L, v.C);
        log.add([v.U, v.R, v.L, v.C, fmt(r.I, 2), fmt(r.P, 0), fmt(r.Q, 0), fmt(r.S, 0), fmt(r.cosPhi, 2)]);
      });
      document.getElementById('btn-clear-log')?.addEventListener('click', () => log.clear());
      document.getElementById('btn-csv-log')?.addEventListener('click', () => log.exportCSV('tp-monophase-mesures.csv'));
      document.getElementById('btn-auto-comp')?.addEventListener('click', () => {
        const v = getVals();
        const r = Physics.monophase(v.U, v.R, v.L, 0);
        const slC = document.getElementById('sl-c');
        if (slC) slC.value = String(Math.min(250, Math.round(r.Copt_uF)));
      });

      function frame() {
        const v = getVals();
        document.getElementById('val-u').textContent = v.U + ' V';
        document.getElementById('val-r').textContent = v.R + ' Ω';
        document.getElementById('val-l').textContent = v.L + ' mH';
        document.getElementById('val-c').textContent = v.C + ' µF';

        const res = Physics.monophase(v.U, v.R, v.L, v.C);
        document.getElementById('res1').textContent = fmt(res.I, 2) + ' A';
        document.getElementById('res2').textContent = fmt(res.P, 0) + ' W';
        document.getElementById('res3').textContent = fmt(res.Q, 0) + ' var';
        document.getElementById('res4').textContent = fmt(res.S, 0) + ' VA';
        document.getElementById('res5').textContent = `${fmt(res.cosPhi, 2)} (${fmt(res.phiDeg, 1)}°)`;

        const W = cv.width, H = cv.height, oscW = 550;
        ctx.fillStyle = '#090f1e';
        ctx.fillRect(0, 0, W, H);

        // Grille oscilloscope
        ctx.strokeStyle = 'rgba(148,163,184,0.14)';
        ctx.lineWidth = 1;
        for (let x = 20; x <= oscW; x += 44) { ctx.beginPath(); ctx.moveTo(x, 20); ctx.lineTo(x, H - 25); ctx.stroke(); }
        for (let y = 20; y <= H - 25; y += 35) { ctx.beginPath(); ctx.moveTo(20, y); ctx.lineTo(oscW, y); ctx.stroke(); }
        ctx.strokeStyle = 'rgba(148,163,184,0.45)';
        ctx.beginPath(); ctx.moveTo(20, H / 2); ctx.lineTo(oscW, H / 2); ctx.stroke();

        // Courbe u(t)
        const Umax = v.U * Math.SQRT2;
        const Imax = Math.max(0.1, res.I * Math.SQRT2);
        const phiRad = res.phiDeg * Math.PI / 180;
        phase = (phase + 0.03) % (Math.PI * 2);

        ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2.6; ctx.beginPath();
        for (let x = 20; x <= oscW; x++) {
          const ang = ((x - 20) / (oscW - 20)) * 4 * Math.PI + phase;
          const y = H / 2 - (Umax * Math.sin(ang) / 380) * (H / 2 - 36);
          if (x === 20) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();

        // Courbe i(t) (en retard de phi si inductif)
        const iScale = Math.max(15, Imax * 1.15);
        ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 2.6; ctx.beginPath();
        for (let x = 20; x <= oscW; x++) {
          const ang = ((x - 20) / (oscW - 20)) * 4 * Math.PI + phase - phiRad;
          const y = H / 2 - (Imax * Math.sin(ang) / iScale) * (H / 2 - 44);
          if (x === 20) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();

        // Légende oscilloscope
        ctx.font = 'bold 12px Inter, sans-serif';
        ctx.fillStyle = '#38bdf8'; ctx.fillText(`u(t) : Ueff = ${v.U} V (Umax = ${Umax.toFixed(0)} V)`, 28, 36);
        ctx.fillStyle = '#fbbf24'; ctx.fillText(`i(t) : Ieff = ${fmt(res.I, 2)} A (φ = ${fmt(res.phiDeg, 1)}°)`, 28, 54);

        // Panneau droit : Triangle des puissances (P, Q, S) + Voyant EDF
        ctx.strokeStyle = '#334155'; ctx.beginPath(); ctx.moveTo(oscW + 18, 16); ctx.lineTo(oscW + 18, H - 16); ctx.stroke();
        ctx.fillStyle = '#cbd5e1'; ctx.font = 'bold 12px Inter, sans-serif';
        ctx.fillText('Triangle des Puissances', oscW + 36, 36);

        const ox = oscW + 42, oy = H / 2 + 28;
        const maxS = Math.max(100, res.S);
        const px = Math.min(180, (res.P / maxS) * 175);
        const qy = Math.max(-110, Math.min(110, (res.Q / maxS) * 140));

        ctx.strokeStyle = '#10b981'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(ox + px, oy); ctx.stroke();
        ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(ox + px, oy); ctx.lineTo(ox + px, oy - qy); ctx.stroke();
        ctx.strokeStyle = '#818cf8'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(ox + px, oy - qy); ctx.stroke();

        ctx.font = 'bold 11px Inter, sans-serif';
        ctx.fillStyle = '#34d399'; ctx.fillText(`P = ${res.P.toFixed(0)} W`, ox + px / 2 - 22, oy + 16);
        ctx.fillStyle = '#fbbf24'; ctx.fillText(`Q = ${res.Q.toFixed(0)} var`, ox + px - 12, oy - qy / 2);
        ctx.fillStyle = '#a5b4fc'; ctx.fillText(`S = ${res.S.toFixed(0)} VA`, ox + 10, oy - qy / 2 - 14);

        const ok = res.cosPhi >= 0.93;
        ctx.fillStyle = ok ? 'rgba(16,185,129,0.2)' : 'rgba(244,63,94,0.22)';
        ctx.strokeStyle = ok ? '#10b981' : '#f43f5e';
        ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.roundRect(oscW + 34, H - 56, W - oscW - 50, 36, 10); ctx.fill(); ctx.stroke();
        ctx.fillStyle = ok ? '#6ee7b7' : '#fda4af';
        ctx.font = 'bold 11.5px Inter, sans-serif';
        ctx.fillText(ok ? '✓ Conforme EDF (cos φ ≥ 0,93)' : '⚠ Pénalité réactif (cos φ < 0,93)', oscW + 46, H - 34);

        requestAnimationFrame(frame);
      }
      frame();
    },

    // 2. TRIPHASÉ ÉQUILIBRÉ (ÉTOILE / TRIANGLE)
    triphase() {
      const cv = document.getElementById('simCanvas');
      if (!cv) return;
      const ctx = cv.getContext('2d');
      let ang0 = 0;
      const getVals = () => ({
        U: +document.getElementById('sl-u').value,
        Z: +document.getElementById('sl-z').value,
        cos: +document.getElementById('sl-cos').value,
        coupling: document.getElementById('sel-coupling').value
      });

      const log = createMeasureLog(['Couplage', 'U (V)', 'Z (Ω)', 'cos φ', 'V (V)', 'I ligne (A)', 'J enroul. (A)', 'P (kW)', 'S (kVA)']);
      document.getElementById('btn-record')?.addEventListener('click', () => {
        const v = getVals();
        const r = Physics.triphase(v.U, v.Z, v.cos, v.coupling);
        log.add([v.coupling === 'triangle' ? 'Triangle Δ' : 'Étoile Y', v.U, v.Z, fmt(v.cos, 2), fmt(r.V, 1), fmt(r.I, 2), fmt(r.J, 2), fmt(r.P / 1000, 2), fmt(r.S / 1000, 2)]);
      });
      document.getElementById('btn-clear-log')?.addEventListener('click', () => log.clear());
      document.getElementById('btn-csv-log')?.addEventListener('click', () => log.exportCSV('tp-triphase-mesures.csv'));

      function frame() {
        const v = getVals();
        document.getElementById('val-u').textContent = v.U + ' V';
        document.getElementById('val-z').textContent = v.Z + ' Ω';
        document.getElementById('val-cos').textContent = fmt(v.cos, 2);

        const r = Physics.triphase(v.U, v.Z, v.cos, v.coupling);
        document.getElementById('res1').textContent = fmt(r.V, 1) + ' V';
        document.getElementById('res2').textContent = fmt(r.I, 2) + ' A';
        document.getElementById('res3').textContent = fmt(r.J, 2) + ' A';
        document.getElementById('res4').textContent = fmt(r.P / 1000, 2) + ' kW';
        document.getElementById('res5').textContent = fmt(r.S / 1000, 2) + ' kVA';

        const W = cv.width, H = cv.height, splitX = 500;
        ctx.fillStyle = '#090f1e'; ctx.fillRect(0, 0, W, H);
        ctx.strokeStyle = 'rgba(148,163,184,0.18)'; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(20, H / 2); ctx.lineTo(splitX, H / 2); ctx.stroke();

        ang0 = (ang0 + 0.025) % (Math.PI * 2);
        const colors = ['#f43f5e', '#f59e0b', '#38bdf8'];
        const labels = ['L1 (0°)', 'L2 (-120°)', 'L3 (-240°)'];
        for (let k = 0; k < 3; k++) {
          ctx.strokeStyle = colors[k]; ctx.lineWidth = 2.4; ctx.beginPath();
          for (let x = 20; x <= splitX; x++) {
            const t = ((x - 20) / (splitX - 20)) * 3 * Math.PI + ang0 - (k * 2 * Math.PI / 3);
            const y = H / 2 - Math.sin(t) * (H / 2 - 48) * (v.U / 420);
            if (x === 20) ctx.moveTo(x, y); else ctx.lineTo(x, y);
          }
          ctx.stroke();
          ctx.fillStyle = colors[k]; ctx.font = 'bold 11px Inter, sans-serif';
          ctx.fillText(labels[k], 28 + k * 95, 30);
        }

        // Diagramme de Fresnel tournant + schéma couplage à droite
        ctx.strokeStyle = '#334155'; ctx.beginPath(); ctx.moveTo(splitX + 16, 16); ctx.lineTo(splitX + 16, H - 16); ctx.stroke();
        const cx = splitX + 175, cy = H / 2 + 12, rad = 98;
        ctx.strokeStyle = 'rgba(148,163,184,0.22)'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(cx, cy, rad, 0, Math.PI * 2); ctx.stroke();

        const pts = [];
        for (let k = 0; k < 3; k++) {
          const a = -ang0 + k * (2 * Math.PI / 3);
          const px = cx + Math.cos(a) * rad, py = cy + Math.sin(a) * rad;
          pts.push([px, py]);
          ctx.strokeStyle = colors[k]; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(px, py); ctx.stroke();
          ctx.fillStyle = colors[k]; ctx.beginPath(); ctx.arc(px, py, 5, 0, Math.PI * 2); ctx.fill();
        }
        // Triangle composé si Delta
        if (v.coupling === 'triangle') {
          ctx.strokeStyle = 'rgba(167,139,250,0.85)'; ctx.lineWidth = 2; ctx.setLineDash([5, 4]);
          ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); ctx.lineTo(pts[1][0], pts[1][1]); ctx.lineTo(pts[2][0], pts[2][1]); ctx.closePath(); ctx.stroke();
          ctx.setLineDash([]);
        }
        ctx.fillStyle = '#e2e8f0'; ctx.font = 'bold 13px Inter, sans-serif'; ctx.textAlign = 'center';
        ctx.fillText(v.coupling === 'triangle' ? 'Couplage TRIANGLE (Δ) : PΔ = 3 × PY' : 'Couplage ÉTOILE (Y) : V = U / √3', cx, 32);
        ctx.fillStyle = '#94a3b8'; ctx.font = '11px Inter, sans-serif';
        ctx.fillText(v.coupling === 'triangle' ? `U = ${v.U} V par enroulement • I = √3·J` : `V = ${fmt(r.V, 1)} V par enroulement • I = J`, cx, H - 18);
        ctx.textAlign = 'left';

        requestAnimationFrame(frame);
      }
      frame();
    },

    // 3. THERMIQUE & ISOLATION RE2020
    thermique() {
      const cv = document.getElementById('simCanvas');
      if (!cv) return;
      const ctx = cv.getContext('2d');
      let anim = 0;
      const MATS = {
        '0.035': { name: 'Laine de verre', color: '#eab308' },
        '0.038': { name: 'Polystyrène PSE', color: '#cbd5e1' },
        '0.040': { name: 'Fibre de bois', color: '#d97706' },
        '0.024': { name: 'Polyuréthane PUR', color: '#38bdf8' },
        '1.750': { name: 'Sans isolant (béton)', color: '#64748b' }
      };
      const getVals = () => ({
        lam: +document.getElementById('sel-mat').value,
        lamKey: document.getElementById('sel-mat').value,
        e: +document.getElementById('sl-e').value,
        Tint: +document.getElementById('sl-tint').value,
        Text: +document.getElementById('sl-text').value,
        S: +document.getElementById('sl-s').value
      });

      const log = createMeasureLog(['Isolant', 'e (cm)', 'λ (W/m·K)', 'ΔT (°C)', 'R_th (m²·K/W)', 'U (W/m²·K)', 'Φ (W)', 'Coût/an (€)']);
      document.getElementById('btn-record')?.addEventListener('click', () => {
        const v = getVals();
        const r = Physics.thermique(v.e, v.lam, v.Tint, v.Text, v.S);
        log.add([MATS[v.lamKey]?.name || v.lamKey, v.e, fmt(v.lam, 3), v.Tint - v.Text, fmt(r.Rth, 2), fmt(r.U, 2), fmt(r.phi, 0), fmt(r.coutAn, 0) + ' €']);
      });
      document.getElementById('btn-clear-log')?.addEventListener('click', () => log.clear());
      document.getElementById('btn-csv-log')?.addEventListener('click', () => log.exportCSV('tp-thermique-mesures.csv'));

      function frame() {
        const v = getVals();
        document.getElementById('val-e').textContent = v.e + ' cm';
        document.getElementById('val-tint').textContent = v.Tint + ' °C';
        document.getElementById('val-text').textContent = v.Text + ' °C';
        document.getElementById('val-s').textContent = v.S + ' m²';

        const r = Physics.thermique(v.e, v.lam, v.Tint, v.Text, v.S);
        document.getElementById('res1').textContent = fmt(r.Rth, 2) + ' m²·K/W';
        document.getElementById('res2').textContent = fmt(r.U, 2) + ' W/m²·K';
        document.getElementById('res3').textContent = fmt(r.phi, 0) + ' W';
        document.getElementById('res4').textContent = fmt(r.Tinter, 1) + ' °C';
        document.getElementById('res5').textContent = fmt(r.coutAn, 0) + ' €/an';

        const W = cv.width, H = cv.height;
        ctx.fillStyle = '#090f1e'; ctx.fillRect(0, 0, W, H);
        anim = (anim + 1.5) % 60;

        // Zone intérieure (chaude) & extérieure (froide)
        const isoPx = Math.max(8, Math.round((v.e / 30) * 190));
        const betPx = 110;
        const wallStart = 210;
        const wallEnd = wallStart + isoPx + betPx;

        // Fond gauche (Intérieur)
        const gL = ctx.createLinearGradient(0, 0, wallStart, 0);
        gL.addColorStop(0, 'rgba(239,68,68,0.22)'); gL.addColorStop(1, 'rgba(249,115,22,0.12)');
        ctx.fillStyle = gL; ctx.fillRect(0, 46, wallStart, H - 86);

        // Fond droit (Extérieur)
        const gR = ctx.createLinearGradient(wallEnd, 0, W, 0);
        gR.addColorStop(0, 'rgba(56,189,248,0.18)'); gR.addColorStop(1, 'rgba(14,165,233,0.32)');
        ctx.fillStyle = gR; ctx.fillRect(wallEnd, 46, W - wallEnd, H - 86);

        // Couche Isolant
        ctx.fillStyle = MATS[v.lamKey]?.color || '#eab308';
        ctx.globalAlpha = 0.78;
        ctx.fillRect(wallStart, 46, isoPx, H - 86);
        ctx.globalAlpha = 1;
        // Couche Béton
        ctx.fillStyle = '#475569';
        ctx.fillRect(wallStart + isoPx, 46, betPx, H - 86);
        ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 1.5;
        ctx.strokeRect(wallStart, 46, isoPx + betPx, H - 86);

        // Courbe de température T(x)
        const mapY = (T) => H - 56 - ((T + 15) / 45) * (H - 120);
        const yInt = mapY(v.Tint), yInter = mapY(r.Tinter), yExt = mapY(v.Text);
        ctx.strokeStyle = '#fb7185'; ctx.lineWidth = 3.5; ctx.beginPath();
        ctx.moveTo(30, yInt);
        ctx.lineTo(wallStart, yInt);
        ctx.lineTo(wallStart + isoPx, yInter);
        ctx.lineTo(wallEnd, yExt);
        ctx.lineTo(W - 30, yExt);
        ctx.stroke();

        // Flèches de flux thermique proportionnelles à phi
        const arrowCount = Math.max(1, Math.min(6, Math.round(Math.abs(r.phi) / 350)));
        ctx.strokeStyle = 'rgba(251,191,36,0.85)'; ctx.lineWidth = 2;
        for (let i = 0; i < arrowCount; i++) {
          const ay = 90 + i * 36;
          const ax = 80 + ((anim + i * 18) % 60);
          ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(ax + 38, ay);
          ctx.lineTo(ax + 30, ay - 5); ctx.moveTo(ax + 38, ay); ctx.lineTo(ax + 30, ay + 5); ctx.stroke();
        }

        // Labels
        ctx.font = 'bold 12px Inter, sans-serif';
        ctx.fillStyle = '#fca5a5'; ctx.fillText(`INTÉRIEUR : ${v.Tint} °C`, 24, 30);
        ctx.fillStyle = '#fde047'; ctx.fillText(`Isolant (${v.e} cm)`, wallStart + 6, 30);
        ctx.fillStyle = '#cbd5e1'; ctx.fillText('Béton (20 cm)', wallStart + isoPx + 10, 30);
        ctx.fillStyle = '#7dd3fc'; ctx.fillText(`EXTÉRIEUR : ${v.Text} °C`, wallEnd + 18, 30);

        ctx.fillStyle = r.compliant ? '#34d399' : '#fb7185';
        ctx.font = 'bold 12.5px Inter, sans-serif';
        ctx.fillText(r.compliant ? `✓ Conforme RE2020 (Rth = ${fmt(r.Rth, 2)} ≥ 4,0 m²·K/W)` : `⚠ Isolation insuffisante (Rth = ${fmt(r.Rth, 2)} < 4,0 m²·K/W)`, 24, H - 14);

        requestAnimationFrame(frame);
      }
      frame();
    },

    // 4. MÉCANIQUE PLAN INCLINÉ & ÉNERGIES
    mecanique() {
      const cv = document.getElementById('simCanvas');
      if (!cv) return;
      const ctx = cv.getContext('2d');
      const L = 10; // longueur du plan incliné (m)
      let x = 0, running = true, lastTs = performance.now();

      const getVals = () => ({
        alpha: +document.getElementById('sl-alpha').value,
        m: +document.getElementById('sl-m').value,
        v0: +document.getElementById('sl-v0').value,
        mu: +document.getElementById('sl-mu').value
      });

      const log = createMeasureLog(['α (°)', 'm (kg)', 'μ', 'x (m)', 'h (m)', 'v (m/s)', 'Ec (J)', 'Ep (J)', 'Em (J)']);
      document.getElementById('btn-play-pause')?.addEventListener('click', (e) => {
        running = !running;
        e.currentTarget.innerHTML = running ? '<i class="fa-solid fa-pause mr-1"></i> Pause' : '<i class="fa-solid fa-play mr-1"></i> Reprendre';
      });
      document.getElementById('btn-reset-sim')?.addEventListener('click', () => { x = 0; running = true; });
      document.getElementById('btn-record')?.addEventListener('click', () => {
        const v = getVals();
        const r = Physics.mecanique(v.alpha, v.m, v.v0, v.mu, x, L);
        log.add([v.alpha, fmt(v.m, 1), fmt(v.mu, 2), fmt(x, 2), fmt(r.h, 2), fmt(r.v, 2), fmt(r.Ec, 1), fmt(r.Ep, 1), fmt(r.Em, 1)]);
      });
      document.getElementById('btn-clear-log')?.addEventListener('click', () => log.clear());
      document.getElementById('btn-csv-log')?.addEventListener('click', () => log.exportCSV('tp-mecanique-mesures.csv'));

      function frame(ts) {
        const dt = Math.min(0.05, (ts - lastTs) / 1000);
        lastTs = ts;
        const v = getVals();
        document.getElementById('val-alpha').textContent = v.alpha + '°';
        document.getElementById('val-m').textContent = fmt(v.m, 1) + ' kg';
        document.getElementById('val-v0').textContent = fmt(v.v0, 1) + ' m/s';
        document.getElementById('val-mu').textContent = fmt(v.mu, 2);

        let r = Physics.mecanique(v.alpha, v.m, v.v0, v.mu, x, L);
        if (running) {
          if (r.v > 0.01 || r.a > 0) {
            x += Math.max(0.2, r.v) * dt * 0.65;
            if (x >= L) x = 0;
            r = Physics.mecanique(v.alpha, v.m, v.v0, v.mu, x, L);
          }
        }

        document.getElementById('res1').textContent = fmt(r.v, 2) + ' m/s';
        document.getElementById('res2').textContent = fmt(r.h, 2) + ' m';
        document.getElementById('res3').textContent = fmt(r.Ec, 1) + ' J';
        document.getElementById('res4').textContent = fmt(r.Ep, 1) + ' J';
        document.getElementById('res5').textContent = fmt(r.Em, 1) + ' J';

        const W = cv.width, H = cv.height, splitX = 520;
        ctx.fillStyle = '#090f1e'; ctx.fillRect(0, 0, W, H);

        // Plan incliné
        const rad = v.alpha * Math.PI / 180;
        const baseLen = 400;
        const bx = 460, by = H - 46;
        const tx = bx - Math.cos(rad) * baseLen;
        const ty = by - Math.sin(rad) * baseLen;

        ctx.fillStyle = '#1e293b'; ctx.strokeStyle = '#64748b'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(bx, by); ctx.lineTo(tx, by); ctx.closePath(); ctx.fill(); ctx.stroke();

        // Chariot sur la pente
        const frac = x / L;
        const cx = tx + (bx - tx) * frac;
        const cy = ty + (by - ty) * frac;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(rad);
        ctx.fillStyle = '#38bdf8';
        ctx.strokeStyle = '#e0f2fe'; ctx.lineWidth = 2;
        ctx.fillRect(-18, -24, 36, 22);
        ctx.strokeRect(-18, -24, 36, 22);
        ctx.restore();

        // Vecteur Poids (vertical) & Frottement (opposé au mouvement)
        ctx.strokeStyle = '#f43f5e'; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.moveTo(cx, cy - 10); ctx.lineTo(cx, cy + 44); ctx.stroke();
        ctx.fillStyle = '#fda4af'; ctx.font = 'bold 11px Inter, sans-serif';
        ctx.fillText(`P = ${fmt(v.m * 9.81, 1)} N`, cx + 6, cy + 40);

        if (v.mu > 0) {
          ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 2.5;
          ctx.beginPath(); ctx.moveTo(cx, cy - 10); ctx.lineTo(cx - Math.cos(rad) * 42, cy - 10 - Math.sin(rad) * 42); ctx.stroke();
          ctx.fillStyle = '#fde68a'; ctx.fillText('f', cx - Math.cos(rad) * 50, cy - 12 - Math.sin(rad) * 46);
        }

        // Légende cinématique
        ctx.fillStyle = '#cbd5e1'; ctx.font = 'bold 12px Inter, sans-serif';
        ctx.fillText(`Position x = ${fmt(x, 1)} / ${L} m • a = ${fmt(r.a, 2)} m/s²`, 24, 28);
        ctx.fillStyle = v.mu === 0 ? '#34d399' : '#fbbf24';
        ctx.fillText(v.mu === 0 ? '✓ Sans frottement : Em se conserve !' : `⚠ Pertes frottement Wf = ${fmt(r.Wf, 1)} J`, 24, 48);

        // Barres énergétiques à droite
        ctx.strokeStyle = '#334155'; ctx.beginPath(); ctx.moveTo(splitX, 16); ctx.lineTo(splitX, H - 16); ctx.stroke();
        const maxE = Math.max(10, r.Em0 * 1.05);
        const bars = [
          { lbl: 'Ec', val: r.Ec, col: '#38bdf8' },
          { lbl: 'Ep', val: r.Ep, col: '#10b981' },
          { lbl: 'Em', val: r.Em, col: '#a855f7' },
          { lbl: 'Pertes', val: r.Wf, col: '#f43f5e' }
        ];
        ctx.fillStyle = '#e2e8f0'; ctx.font = 'bold 12px Inter, sans-serif';
        ctx.fillText('Bilan Énergétique (Joules)', splitX + 24, 30);

        bars.forEach((b, i) => {
          const bx0 = splitX + 28 + i * 70;
          const bh = Math.round((b.val / maxE) * 230);
          ctx.fillStyle = b.col;
          ctx.fillRect(bx0, H - 52 - bh, 42, bh);
          ctx.fillStyle = '#e2e8f0'; ctx.font = 'bold 11px Inter, sans-serif'; ctx.textAlign = 'center';
          ctx.fillText(b.lbl, bx0 + 21, H - 32);
          ctx.fillStyle = b.col;
          ctx.fillText(b.val.toFixed(0), bx0 + 21, H - 58 - bh);
        });
        ctx.textAlign = 'left';

        requestAnimationFrame(frame);
      }
      requestAnimationFrame(frame);
    },

    // 5. TITRAGE pH-MÉTRIQUE ACIDE-BASE
    titrage() {
      const cv = document.getElementById('simCanvas');
      if (!cv) return;
      const ctx = cv.getContext('2d');
      const SAMPLES = { A: 0.065, B: 0.082, C: 0.115 };
      const Va = 20, Cb = 0.10;
      let stirAng = 0;

      const getVals = () => ({
        Vb: +document.getElementById('sl-vb').value,
        sample: document.getElementById('sel-sample').value,
        kind: document.getElementById('sel-kind').value,
        showDeriv: Boolean(document.getElementById('chk-deriv')?.checked)
      });

      const log = createMeasureLog(['Échantillon', 'Type acide', 'Vb versé (mL)', 'pH mesuré', 'dpH/dV', 'Indicateur BBT']);
      const stepVb = (delta) => {
        const sl = document.getElementById('sl-vb');
        if (!sl) return;
        sl.value = String(Math.max(0, Math.min(25, +(Number(sl.value) + delta).toFixed(1))));
      };
      document.getElementById('btn-drop-01')?.addEventListener('click', () => stepVb(0.1));
      document.getElementById('btn-drop-05')?.addEventListener('click', () => stepVb(0.5));
      document.getElementById('btn-drop-10')?.addEventListener('click', () => stepVb(1.0));
      document.getElementById('btn-reset-vb')?.addEventListener('click', () => { document.getElementById('sl-vb').value = '0'; });

      document.getElementById('btn-record')?.addEventListener('click', () => {
        const v = getVals();
        const Ca = SAMPLES[v.sample] || 0.082;
        const cur = Physics.titragePH(v.Vb, Ca, Va, Cb, v.kind);
        const pNext = Physics.titragePH(v.Vb + 0.1, Ca, Va, Cb, v.kind).pH;
        const pPrev = Physics.titragePH(Math.max(0, v.Vb - 0.1), Ca, Va, Cb, v.kind).pH;
        const deriv = (pNext - pPrev) / (v.Vb > 0.1 ? 0.2 : 0.1);
        const bbt = cur.pH < 6.0 ? 'Jaune (acide)' : cur.pH <= 7.6 ? 'Vert (virage)' : 'Bleu (basique)';
        log.add(['Éch. ' + v.sample, v.kind === 'faible' ? 'CH₃COOH' : 'HCl', fmt(v.Vb, 1), fmt(cur.pH, 2), fmt(deriv, 2), bbt]);
      });
      document.getElementById('btn-clear-log')?.addEventListener('click', () => log.clear());
      document.getElementById('btn-csv-log')?.addEventListener('click', () => log.exportCSV('tp-titrage-ph-mesures.csv'));

      function frame() {
        const v = getVals();
        const Ca = SAMPLES[v.sample] || 0.082;
        document.getElementById('val-vb').textContent = fmt(v.Vb, 1) + ' mL';

        const cur = Physics.titragePH(v.Vb, Ca, Va, Cb, v.kind);
        const pNext = Physics.titragePH(v.Vb + 0.1, Ca, Va, Cb, v.kind).pH;
        const pPrev = Physics.titragePH(Math.max(0, v.Vb - 0.1), Ca, Va, Cb, v.kind).pH;
        const deriv = (pNext - pPrev) / (v.Vb > 0.1 ? 0.2 : 0.1);
        const bbtTxt = cur.pH < 6.0 ? 'Jaune' : cur.pH <= 7.6 ? 'Vert (Équiv.)' : 'Bleu';

        document.getElementById('res1').textContent = fmt(v.Vb, 1) + ' mL';
        document.getElementById('res2').textContent = fmt(cur.pH, 2);
        document.getElementById('res3').textContent = fmt(deriv, 1);
        document.getElementById('res4').textContent = bbtTxt;
        document.getElementById('res5').textContent = v.Vb >= cur.VE ? fmt(cur.VE, 1) + ' mL' : 'En cours...';

        const W = cv.width, H = cv.height;
        ctx.fillStyle = '#090f1e'; ctx.fillRect(0, 0, W, H);

        // Partie gauche : Burette + Bécher + BBT + Agitateur
        const bx = 115;
        // Burette
        ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 2;
        ctx.strokeRect(bx - 12, 24, 24, 150);
        const fillH = Math.max(4, ((25 - v.Vb) / 25) * 144);
        ctx.fillStyle = 'rgba(56,189,248,0.45)';
        ctx.fillRect(bx - 10, 24 + (146 - fillH), 20, fillH);
        ctx.fillStyle = '#94a3b8'; ctx.fillRect(bx - 3, 174, 6, 18);
        ctx.font = 'bold 10px Inter, sans-serif'; ctx.fillStyle = '#7dd3fc';
        ctx.fillText('NaOH 0,10 M', bx - 32, 18);

        // Bécher + couleur BBT réelle
        const liqCol = cur.pH < 6.0 ? 'rgba(250,204,21,0.72)' : cur.pH <= 7.6 ? 'rgba(16,185,129,0.78)' : 'rgba(37,99,235,0.75)';
        const liqH = 66 + (v.Vb / 25) * 32;
        ctx.fillStyle = liqCol;
        ctx.fillRect(bx - 52, 310 - liqH, 104, liqH);
        ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.moveTo(bx - 54, 206); ctx.lineTo(bx - 54, 312); ctx.lineTo(bx + 54, 312); ctx.lineTo(bx + 54, 206); ctx.stroke();

        // Barreau aimanté tournant
        stirAng = (stirAng + 0.18) % (Math.PI * 2);
        const sw = 18 * Math.abs(Math.cos(stirAng)) + 5;
        ctx.fillStyle = '#ffffff'; ctx.fillRect(bx - sw / 2, 300, sw, 6);

        // Sonde pH-mètre
        ctx.fillStyle = '#334155'; ctx.fillRect(bx + 24, 186, 8, 105);
        ctx.fillStyle = '#0f172a'; ctx.strokeStyle = '#10b981'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.roundRect(22, 326, 186, 36, 8); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#34d399'; ctx.font = 'bold 15px JetBrains Mono, monospace';
        ctx.fillText(`pH = ${fmt(cur.pH, 2)}`, 62, 350);

        // Partie droite : Graphique pH = f(Vb)
        const gx0 = 265, gy0 = 32, gw = W - 300, gh = H - 78;
        ctx.strokeStyle = 'rgba(148,163,184,0.14)'; ctx.lineWidth = 1;
        for (let ph = 0; ph <= 14; ph += 2) {
          const y = gy0 + gh - (ph / 14) * gh;
          ctx.beginPath(); ctx.moveTo(gx0, y); ctx.lineTo(gx0 + gw, y); ctx.stroke();
          ctx.fillStyle = '#94a3b8'; ctx.font = '10px Inter, sans-serif'; ctx.fillText(String(ph), gx0 - 22, y + 3);
        }
        for (let vb = 0; vb <= 25; vb += 5) {
          const x = gx0 + (vb / 25) * gw;
          ctx.beginPath(); ctx.moveTo(x, gy0); ctx.lineTo(x, gy0 + gh); ctx.stroke();
          ctx.fillStyle = '#94a3b8'; ctx.fillText(vb + ' mL', x - 12, gy0 + gh + 16);
        }
        ctx.strokeStyle = '#64748b'; ctx.lineWidth = 1.5;
        ctx.strokeRect(gx0, gy0, gw, gh);

        // Courbe pH(Vb) jusqu'au volume versé
        ctx.strokeStyle = '#10b981'; ctx.lineWidth = 3; ctx.beginPath();
        const steps = Math.max(1, Math.round(v.Vb * 5));
        for (let i = 0; i <= steps; i++) {
          const vb = (i / 5);
          const ph = Physics.titragePH(vb, Ca, Va, Cb, v.kind).pH;
          const px = gx0 + (vb / 25) * gw;
          const py = gy0 + gh - (ph / 14) * gh;
          if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.stroke();

        // Courbe dérivée optionnelle dpH/dV
        if (v.showDeriv && v.Vb > 0.3) {
          ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 1.8; ctx.setLineDash([4, 3]); ctx.beginPath();
          for (let i = 1; i <= steps; i++) {
            const vb = i / 5;
            const d = (Physics.titragePH(vb + 0.1, Ca, Va, Cb, v.kind).pH - Physics.titragePH(Math.max(0, vb - 0.1), Ca, Va, Cb, v.kind).pH) / 0.2;
            const px = gx0 + (vb / 25) * gw;
            const py = gy0 + gh - Math.min(1, d / 12) * gh;
            if (i === 1) ctx.moveTo(px, py); else ctx.lineTo(px, py);
          }
          ctx.stroke(); ctx.setLineDash([]);
        }

        // Point courant
        const curX = gx0 + (v.Vb / 25) * gw;
        const curY = gy0 + gh - (cur.pH / 14) * gh;
        ctx.fillStyle = '#38bdf8'; ctx.beginPath(); ctx.arc(curX, curY, 6, 0, Math.PI * 2); ctx.fill();

        // Titre graphe
        ctx.fillStyle = '#e2e8f0'; ctx.font = 'bold 12px Inter, sans-serif';
        ctx.fillText(`Courbe pH = f(Vb) • Va = 20,0 mL • Échantillon ${v.sample}`, gx0, 22);

        requestAnimationFrame(frame);
      }
      frame();
    },

    // 6. PILE ÉLECTROCHIMIQUE & DÉCHARGE
    pile() {
      const cv = document.getElementById('simCanvas');
      if (!cv) return;
      const ctx = cv.getContext('2d');
      const CELLS = {
        daniell: { name: 'Pile Daniell (Zn / Cu)', E0: 1.10, anode: 'Zn (Anode -)', cathode: 'Cu (Cathode +)' },
        liion:   { name: 'Accu Li-ion NMC', E0: 3.70, anode: 'Graphite (-)', cathode: 'LiMO₂ (+)' },
        lifepo4: { name: 'Cellule LiFePO₄', E0: 3.25, anode: 'Graphite (-)', cathode: 'LiFePO₄ (+)' },
        plomb:   { name: 'Batterie Plomb 12 V', E0: 12.6, anode: 'Pb (-)', cathode: 'PbO₂ (+)' }
      };
      let anim = 0, discharging = false;

      const getVals = () => ({
        cell: document.getElementById('sel-cell').value,
        I: +document.getElementById('sl-i').value,
        r: +document.getElementById('sl-r').value,
        Q: +document.getElementById('sl-q').value,
        soc: +document.getElementById('sl-soc').value
      });

      const log = createMeasureLog(['Cellule', 'I (A)', 'r (Ω)', 'SoC (%)', 'E à vide (V)', 'U charge (V)', 'P utile (W)', 'Pertes rI² (W)', 'Autonomie (h)']);
      document.getElementById('btn-discharge')?.addEventListener('click', (e) => {
        discharging = !discharging;
        e.currentTarget.innerHTML = discharging ? '<i class="fa-solid fa-pause mr-1"></i> Stop décharge' : '<i class="fa-solid fa-play mr-1"></i> Simuler décharge';
      });
      document.getElementById('btn-record')?.addEventListener('click', () => {
        const v = getVals();
        const c = CELLS[v.cell] || CELLS.liion;
        const r = Physics.pile(c.E0, v.r, v.I, v.Q, v.soc);
        log.add([c.name, fmt(v.I, 1), fmt(v.r, 2), v.soc + '%', fmt(r.E, 2), fmt(r.U, 2), fmt(r.Pu, 2), fmt(r.Pj, 2), fmt(r.tH, 2)]);
      });
      document.getElementById('btn-clear-log')?.addEventListener('click', () => log.clear());
      document.getElementById('btn-csv-log')?.addEventListener('click', () => log.exportCSV('tp-pile-mesures.csv'));

      function frame() {
        const slSoc = document.getElementById('sl-soc');
        if (discharging && slSoc) {
          let s = +slSoc.value - 0.15;
          if (s <= 0) { s = 0; discharging = false; }
          slSoc.value = s.toFixed(1);
        }
        const v = getVals();
        const c = CELLS[v.cell] || CELLS.liion;
        document.getElementById('val-i').textContent = fmt(v.I, 1) + ' A';
        document.getElementById('val-r').textContent = fmt(v.r, 2) + ' Ω';
        document.getElementById('val-q').textContent = fmt(v.Q, 1) + ' Ah';
        document.getElementById('val-soc').textContent = Math.round(v.soc) + ' %';

        const r = Physics.pile(c.E0, v.r, v.I, v.Q, v.soc);
        document.getElementById('res1').textContent = fmt(r.U, 2) + ' V';
        document.getElementById('res2').textContent = fmt(r.E, 2) + ' V';
        document.getElementById('res3').textContent = fmt(r.Pu, 2) + ' W';
        document.getElementById('res4').textContent = fmt(r.Pj, 2) + ' W';
        document.getElementById('res5').textContent = fmt(r.tH, 2) + ' h';

        const W = cv.width, H = cv.height;
        ctx.fillStyle = '#090f1e'; ctx.fillRect(0, 0, W, H);
        anim = (anim + Math.max(0.5, v.I * 0.8)) % 180;

        // Schéma électrochimique à gauche
        ctx.strokeStyle = '#475569'; ctx.lineWidth = 2;
        ctx.strokeRect(36, 130, 260, 175);
        // Électrode Anode (-) & Cathode (+)
        ctx.fillStyle = '#64748b'; ctx.fillRect(68, 95, 24, 175);
        ctx.fillStyle = '#d97706'; ctx.fillRect(240, 95, 24, 175);
        ctx.fillStyle = '#38bdf8'; ctx.font = 'bold 11px Inter, sans-serif';
        ctx.fillText(c.anode, 42, 326);
        ctx.fillStyle = '#fbbf24';
        ctx.fillText(c.cathode, 210, 326);

        // Circuit extérieur + électrons animés (Anode - -> Cathode +)
        ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.moveTo(80, 95); ctx.lineTo(80, 44); ctx.lineTo(252, 44); ctx.lineTo(252, 95); ctx.stroke();
        // Charge R en haut
        ctx.fillStyle = '#1e293b'; ctx.strokeStyle = '#38bdf8'; ctx.fillRect(136, 30, 60, 28); ctx.strokeRect(136, 30, 60, 28);
        ctx.fillStyle = '#e0f2fe'; ctx.fillText('Charge', 146, 48);

        // Électrons jaunes qui circulent de gauche (-) vers droite (+)
        for (let k = 0; k < 5; k++) {
          const ex = 84 + ((anim + k * 36) % 166);
          ctx.fillStyle = '#fde047'; ctx.beginPath(); ctx.arc(ex, 44, 4, 0, Math.PI * 2); ctx.fill();
        }
        ctx.fillStyle = '#fde047'; ctx.font = 'bold 11px Inter, sans-serif';
        ctx.fillText('e⁻  ───►', 138, 22);
        ctx.fillStyle = '#fb7185';
        ctx.fillText('◄───  I', 144, 76);

        // Jauge SoC dans la cellule
        const barH = Math.round((v.soc / 100) * 140);
        ctx.fillStyle = v.soc > 30 ? 'rgba(16,185,129,0.55)' : 'rgba(244,63,94,0.6)';
        ctx.fillRect(126, 290 - barH, 80, barH);
        ctx.fillStyle = '#ffffff'; ctx.font = 'bold 14px Inter, sans-serif';
        ctx.fillText(`${Math.round(v.soc)} %`, 148, 225);

        // Courbe U = f(SoC) à droite
        const gx0 = 355, gy0 = 40, gw = W - 385, gh = H - 90;
        const UmaxScale = c.E0 * 1.12;
        ctx.strokeStyle = '#334155'; ctx.strokeRect(gx0, gy0, gw, gh);
        // Courbe E à vide (pointillés)
        ctx.strokeStyle = '#64748b'; ctx.lineWidth = 1.8; ctx.setLineDash([5, 4]); ctx.beginPath();
        for (let p = 0; p <= 100; p += 2) {
          const st = Physics.pile(c.E0, v.r, v.I, v.Q, 100 - p);
          const px = gx0 + (p / 100) * gw;
          const py = gy0 + gh - (st.E / UmaxScale) * gh;
          if (p === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.stroke(); ctx.setLineDash([]);

        // Courbe U en charge (plein)
        ctx.strokeStyle = '#10b981'; ctx.lineWidth = 3; ctx.beginPath();
        for (let p = 0; p <= 100; p += 2) {
          const st = Physics.pile(c.E0, v.r, v.I, v.Q, 100 - p);
          const px = gx0 + (p / 100) * gw;
          const py = gy0 + gh - (st.U / UmaxScale) * gh;
          if (p === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.stroke();

        // Point courant
        const curPx = gx0 + ((100 - v.soc) / 100) * gw;
        const curPy = gy0 + gh - (r.U / UmaxScale) * gh;
        ctx.fillStyle = '#38bdf8'; ctx.beginPath(); ctx.arc(curPx, curPy, 6, 0, Math.PI * 2); ctx.fill();

        ctx.fillStyle = '#e2e8f0'; ctx.font = 'bold 12px Inter, sans-serif';
        ctx.fillText(`Décharge ${c.name} — U = E − r·I (rendement ${fmt(r.rend, 1)} %)`, gx0, 26);
        ctx.fillStyle = '#94a3b8'; ctx.font = '11px Inter, sans-serif';
        ctx.fillText('0 % déchargé', gx0, gy0 + gh + 18);
        ctx.fillText('100 % déchargé (fin autonomie)', gx0 + gw - 165, gy0 + gh + 18);

        requestAnimationFrame(frame);
      }
      frame();
    },

    // 7. ACOUSTIQUE & PROTECTION SST EN ATELIER
    acoustique() {
      const cv = document.getElementById('simCanvas');
      if (!cv) return;
      const ctx = cv.getContext('2d');
      let wave = 0;

      const getVals = () => ({
        L0: +document.getElementById('sl-l0').value,
        N: +document.getElementById('sl-n').value,
        d: +document.getElementById('sl-d').value,
        snr: +document.getElementById('sel-snr').value
      });

      const log = createMeasureLog(['L₀ à 1m (dB)', 'Machines N', 'Distance d (m)', 'SNR EPI (dB)', 'L atelier (dB(A))', 'L oreille (dB(A))', 'Statut SST']);
      document.getElementById('btn-record')?.addEventListener('click', () => {
        const v = getVals();
        const r = Physics.acoustique(v.L0, v.N, v.d, v.snr);
        log.add([v.L0, v.N, fmt(v.d, 1), v.snr, fmt(r.Ltot, 1), fmt(r.Loreille, 1), r.sst]);
      });
      document.getElementById('btn-clear-log')?.addEventListener('click', () => log.clear());
      document.getElementById('btn-csv-log')?.addEventListener('click', () => log.exportCSV('tp-acoustique-mesures.csv'));

      function frame() {
        const v = getVals();
        document.getElementById('val-l0').textContent = v.L0 + ' dB(A)';
        document.getElementById('val-n').textContent = v.N + (v.N > 1 ? ' machines' : ' machine');
        document.getElementById('val-d').textContent = fmt(v.d, 1) + ' m';

        const r = Physics.acoustique(v.L0, v.N, v.d, v.snr);
        document.getElementById('res1').textContent = fmt(r.Ltot, 1) + ' dB(A)';
        document.getElementById('res2').textContent = fmt(r.Loreille, 1) + ' dB(A)';
        document.getElementById('res3').textContent = r.Iac.toExponential(2) + ' W/m²';
        document.getElementById('res4').textContent = r.dureeH >= 8 ? '≥ 8 h / jour' : (r.dureeH >= 1 ? fmt(r.dureeH, 1) + ' h' : Math.round(r.dureeH * 60) + ' min');
        document.getElementById('res5').textContent = r.sst;

        const W = cv.width, H = cv.height, vuX = 610;
        ctx.fillStyle = '#090f1e'; ctx.fillRect(0, 0, W, H);
        wave = (wave + 1.8) % 60;

        // Zone atelier + machines à gauche
        const srcX = 92, srcY = H / 2;
        for (let k = 0; k < 5; k++) {
          const rad = 28 + k * 60 + wave;
          if (rad < vuX - srcX - 20) {
            ctx.strokeStyle = `rgba(34,211,238,${Math.max(0.05, 0.55 - rad / 650)})`;
            ctx.lineWidth = 2;
            ctx.beginPath(); ctx.arc(srcX, srcY, rad, -Math.PI / 2.2, Math.PI / 2.2); ctx.stroke();
          }
        }
        // Dessin des N machines empilées
        const mSpacing = Math.min(34, 240 / Math.max(1, v.N));
        const mStart = srcY - ((v.N - 1) * mSpacing) / 2;
        for (let i = 0; i < v.N; i++) {
          ctx.fillStyle = '#1e293b'; ctx.strokeStyle = '#22d3ee'; ctx.lineWidth = 2;
          ctx.fillRect(srcX - 22, mStart + i * mSpacing - 12, 44, 24);
          ctx.strokeRect(srcX - 22, mStart + i * mSpacing - 12, 44, 24);
          ctx.fillStyle = '#67e8f9'; ctx.font = 'bold 10px Inter, sans-serif';
          ctx.fillText('M' + (i + 1), srcX - 8, mStart + i * mSpacing + 3);
        }

        // Opérateur à la distance d
        const opX = srcX + 55 + ((v.d - 1) / 15) * (vuX - srcX - 105);
        ctx.strokeStyle = '#94a3b8'; ctx.setLineDash([4, 4]);
        ctx.beginPath(); ctx.moveTo(srcX + 26, H - 36); ctx.lineTo(opX, H - 36); ctx.stroke(); ctx.setLineDash([]);
        ctx.fillStyle = '#cbd5e1'; ctx.font = 'bold 11px Inter, sans-serif';
        ctx.fillText(`d = ${fmt(v.d, 1)} m`, (srcX + opX) / 2 - 20, H - 42);

        // Silhouette opérateur + casque si SNR > 0
        ctx.fillStyle = r.Loreille >= 85 ? '#f43f5e' : r.Loreille >= 80 ? '#f59e0b' : '#10b981';
        ctx.beginPath(); ctx.arc(opX, srcY - 18, 16, 0, Math.PI * 2); ctx.fill();
        ctx.fillRect(opX - 12, srcY + 2, 24, 38);
        if (v.snr > 0) {
          ctx.strokeStyle = '#fde047'; ctx.lineWidth = 4;
          ctx.beginPath(); ctx.arc(opX, srcY - 18, 20, Math.PI, 0); ctx.stroke();
        }
        ctx.fillStyle = '#f8fafc'; ctx.font = 'bold 11px Inter, sans-serif'; ctx.textAlign = 'center';
        ctx.fillText(v.snr > 0 ? `EPI -${v.snr} dB` : 'Sans EPI', opX, srcY + 58);
        ctx.textAlign = 'left';

        // Vumètre SST à droite (40 à 120 dB)
        ctx.strokeStyle = '#334155'; ctx.beginPath(); ctx.moveTo(vuX, 16); ctx.lineTo(vuX, H - 16); ctx.stroke();
        ctx.fillStyle = '#e2e8f0'; ctx.font = 'bold 12px Inter, sans-serif';
        ctx.fillText('Sonomètre SST dB(A)', vuX + 26, 28);

        const drawBar = (bx, val, label) => {
          const pct = Math.max(0, Math.min(1, (val - 40) / 80));
          const bh = Math.round(pct * 250);
          ctx.fillStyle = '#1e293b'; ctx.fillRect(bx, 50, 48, 250);
          ctx.fillStyle = val >= 85 ? '#f43f5e' : val >= 80 ? '#f59e0b' : '#10b981';
          ctx.fillRect(bx, 300 - bh, 48, bh);
          ctx.fillStyle = '#ffffff'; ctx.font = 'bold 11px Inter, sans-serif'; ctx.textAlign = 'center';
          ctx.fillText(fmt(val, 1), bx + 24, 294 - bh);
          ctx.fillStyle = '#cbd5e1'; ctx.fillText(label, bx + 24, 322);
        };
        drawBar(vuX + 34, r.Ltot, 'Atelier');
        drawBar(vuX + 122, r.Loreille, 'Oreille');
        ctx.textAlign = 'left';

        // Lignes seuils 80 & 85 dB
        [80, 85].forEach((thr, idx) => {
          const ty = 300 - ((thr - 40) / 80) * 250;
          ctx.strokeStyle = idx === 0 ? '#f59e0b' : '#f43f5e';
          ctx.setLineDash([4, 3]); ctx.beginPath(); ctx.moveTo(vuX + 20, ty); ctx.lineTo(W - 14, ty); ctx.stroke(); ctx.setLineDash([]);
          ctx.fillStyle = idx === 0 ? '#fbbf24' : '#fda4af'; ctx.font = 'bold 10px Inter, sans-serif';
          ctx.fillText(thr + ' dB', W - 44, ty - 3);
        });

        requestAnimationFrame(frame);
      }
      frame();
    },

    // 8. OPTIQUE LASER, SNELL-DESCARTES & FIBRE OPTIQUE
    optique() {
      const cv = document.getElementById('simCanvas');
      if (!cv) return;
      const ctx = cv.getContext('2d');

      const getVals = () => ({
        n1: +document.getElementById('sel-n1').value,
        n2: +document.getElementById('sel-n2').value,
        i1: +document.getElementById('sl-i1').value,
        lam: +document.getElementById('sl-lam').value
      });

      const log = createMeasureLog(['n₁', 'n₂', 'i₁ (°)', 'sin(i₁)', 'i₂ (°)', 'sin(i₂)', 'λ (nm)', 'Régime']);
      document.getElementById('btn-record')?.addEventListener('click', () => {
        const v = getVals();
        const r = Physics.optique(v.n1, v.n2, v.i1, v.lam);
        const s1 = Math.sin(v.i1 * Math.PI / 180);
        const s2 = r.i2Deg !== null ? Math.sin(r.i2Deg * Math.PI / 180) : null;
        log.add([fmt(v.n1, 2), fmt(v.n2, 2), fmt(v.i1, 1), fmt(s1, 3), r.i2Deg !== null ? fmt(r.i2Deg, 1) : '—', s2 !== null ? fmt(s2, 3) : '—', v.lam, r.totalReflection ? 'Réflexion totale' : 'Réfraction']);
      });
      document.getElementById('btn-clear-log')?.addEventListener('click', () => log.clear());
      document.getElementById('btn-csv-log')?.addEventListener('click', () => log.exportCSV('tp-optique-mesures.csv'));

      function frame() {
        const v = getVals();
        document.getElementById('val-i1').textContent = fmt(v.i1, 1) + '°';
        document.getElementById('val-lam').textContent = v.lam + ' nm';

        const r = Physics.optique(v.n1, v.n2, v.i1, v.lam);
        document.getElementById('res1').textContent = fmt(v.i1, 1) + '°';
        document.getElementById('res2').textContent = r.totalReflection ? 'Aucune (RTI)' : fmt(r.i2Deg, 1) + '°';
        document.getElementById('res3').textContent = r.iLim !== null ? fmt(r.iLim, 1) + '°' : 'N/A (n₁ ≤ n₂)';
        document.getElementById('res4').textContent = fmt(r.freqTHz, 0) + ' THz';
        document.getElementById('res5').textContent = r.totalReflection ? 'Réflexion Totale ✓' : 'Réfraction';

        const W = cv.width, H = cv.height, cx = W / 2, cy = H / 2;
        ctx.fillStyle = '#090f1e'; ctx.fillRect(0, 0, W, H);

        // Milieu 1 (haut) et Milieu 2 (bas)
        ctx.fillStyle = `rgba(56,189,248,${Math.max(0.05, (v.n1 - 1) * 0.32)})`;
        ctx.fillRect(0, 0, W, cy);
        ctx.fillStyle = `rgba(99,102,241,${Math.max(0.05, (v.n2 - 1) * 0.35)})`;
        ctx.fillRect(0, cy, W, cy);

        // Dioptre & Normale
        ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(0, cy); ctx.lineTo(W, cy); ctx.stroke();
        ctx.strokeStyle = 'rgba(203,213,225,0.45)'; ctx.setLineDash([6, 5]); ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(cx, 16); ctx.lineTo(cx, H - 16); ctx.stroke(); ctx.setLineDash([]);

        // Rapporteur circulaire gradué
        ctx.strokeStyle = 'rgba(148,163,184,0.22)'; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.arc(cx, cy, 130, 0, Math.PI * 2); ctx.stroke();

        const beamCol = wavelengthToHex(v.lam);
        const i1Rad = v.i1 * Math.PI / 180;
        const rayLen = 220;

        // Rayon incident (depuis haut-gauche vers centre)
        const ix = cx - Math.sin(i1Rad) * rayLen;
        const iy = cy - Math.cos(i1Rad) * rayLen;
        ctx.shadowColor = beamCol; ctx.shadowBlur = 12;
        ctx.strokeStyle = beamCol; ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.moveTo(ix, iy); ctx.lineTo(cx, cy); ctx.stroke();

        // Rayon réfléchi (haut-droite)
        const rx = cx + Math.sin(i1Rad) * rayLen;
        const ry = cy - Math.cos(i1Rad) * rayLen;
        ctx.globalAlpha = r.totalReflection ? 1.0 : 0.32;
        ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(rx, ry); ctx.stroke();
        ctx.globalAlpha = 1;

        // Rayon réfracté (bas-droite) si pas de réflexion totale
        if (!r.totalReflection && r.i2Deg !== null) {
          const i2Rad = r.i2Deg * Math.PI / 180;
          const tx = cx + Math.sin(i2Rad) * rayLen;
          const ty = cy + Math.cos(i2Rad) * rayLen;
          ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(tx, ty); ctx.stroke();
        }
        ctx.shadowBlur = 0;

        // Labels milieux & angle limite
        ctx.fillStyle = '#e2e8f0'; ctx.font = 'bold 12px Inter, sans-serif';
        ctx.fillText(`Milieu 1 (incident) : n₁ = ${fmt(v.n1, 2)}`, 20, 28);
        ctx.fillText(`Milieu 2 (réfracté) : n₂ = ${fmt(v.n2, 2)}`, 20, cy + 26);
        ctx.fillStyle = beamCol;
        ctx.fillText(`Laser λ = ${v.lam} nm (ν = ${fmt(r.freqTHz, 0)} THz)`, W - 245, 28);

        if (r.totalReflection) {
          ctx.fillStyle = '#34d399'; ctx.font = 'bold 13px Inter, sans-serif';
          ctx.fillText(`✓ RÉFLEXION TOTALE INTERNE (i₁ = ${fmt(v.i1, 1)}° > i_lim = ${fmt(r.iLim, 1)}°)`, 20, H - 18);
        } else {
          ctx.fillStyle = '#cbd5e1'; ctx.font = '12px Inter, sans-serif';
          ctx.fillText(`Snell-Descartes : n₁·sin(i₁) = ${(v.n1 * Math.sin(i1Rad)).toFixed(3)} = n₂·sin(i₂)`, 20, H - 18);
        }

        requestAnimationFrame(frame);
      }
      frame();
    }
  };

  window.TermSciTP = { Physics, Sims };
})();
