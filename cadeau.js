/* Le paquet cadeau d'Entre-Deux.
   Préparation cachée : 5 touches sur le numéro de version (Réglages) ou sur le
   logo de l'écran de connexion. Le paquet reste à l'écran, même si l'appli est
   fermée, jusqu'à ce qu'il soit entièrement ouvert. Le mot n'est gardé que sur
   le téléphone, jamais en ligne. */
(function () {
  const CLE = 'entre-deux.cadeau';
  const lire = () => { try { return JSON.parse(localStorage.getItem(CLE)); } catch (e) { return null; } };
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const css = `
#cadeau{position:fixed;top:0;left:0;right:0;bottom:0;z-index:120;background:#F7F1E5;color:#2C3A30;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:calc(env(safe-area-inset-top) + 20px) 20px calc(env(safe-area-inset-bottom) + 26px);overflow:hidden;touch-action:none;-webkit-user-select:none;user-select:none;transition:opacity .7s}
#cadeau.fin{opacity:0;pointer-events:none}
#cadeau svg.scene{width:100%;max-width:430px;flex:1;min-height:0;overflow:visible;outline:none}
#cadeau .indice{font-size:20px;font-weight:600;text-align:center;min-height:30px;margin:4px 0 16px;transition:opacity .25s}
#cadeau .pts{display:flex;gap:9px}
#cadeau .pts i{width:9px;height:9px;border-radius:9px;background:#DCD3BF;transition:background .3s}
#cadeau .pts i.on{background:#6B8F71}
#cadeau svg g,#cadeau svg path{transform-box:view-box}
#cd-paquet{transform-origin:180px 372px;animation:cdBalance 3.2s ease-in-out infinite}
@keyframes cdBalance{0%,72%,100%{transform:rotate(0)}76%{transform:rotate(-1.8deg)}80%{transform:rotate(1.8deg)}84%{transform:rotate(-1.4deg)}88%{transform:rotate(1.2deg)}92%{transform:rotate(-.6deg)}}
#cadeau.calme #cd-paquet{animation:none}
#cd-etiq{cursor:pointer}
#cd-carte{transform-origin:250px 246px;transition:transform .22s ease-in}
#cd-halo{transform-origin:230px 246px;animation:cdHalo 1.7s ease-out infinite}
@keyframes cdHalo{from{transform:scale(.8);opacity:.7}to{transform:scale(1.35);opacity:0}}
.cd-chute{transition:transform 1s cubic-bezier(.5,0,.9,.6),opacity .35s ease .65s}
#cd-couv{transform-origin:300px 180px}
#cd-lueur{opacity:0;transition:opacity .8s}
#cd-sablier{transition:transform 1.3s cubic-bezier(.2,1.3,.4,1)}
#cd-boite{transition:opacity .6s ease .1s,transform .6s ease .1s}
#cadeau .mot{position:absolute;left:24px;right:24px;bottom:calc(env(safe-area-inset-bottom) + 34px);max-width:400px;margin:0 auto;text-align:center;opacity:0;transform:translateY(18px);transition:opacity .7s,transform .7s;pointer-events:none}
#cadeau .mot.la{opacity:1;transform:none;pointer-events:auto}
#cadeau .mot h2{font-size:32px;margin:0 0 12px;color:#4F7257}
#cadeau .mot p{font-size:18px;line-height:1.5;margin:0;white-space:pre-wrap;overflow-wrap:anywhere;max-height:30vh;overflow:auto;touch-action:pan-y}
#cadeau .mot .sig{font-style:italic;margin-top:12px;color:#5E6F62}
#cadeau .mot button{background:#6B8F71;color:#fff;border-radius:12px;padding:15px 20px;width:100%;font-weight:650;font-size:18px;margin-top:24px}
#cadeau .conf{position:absolute;width:9px;height:15px;border-radius:2px;top:45%;left:50%;pointer-events:none;animation:cdConf var(--t) cubic-bezier(.15,.7,.4,1) forwards}
@keyframes cdConf{0%{transform:translate(0,0) rotate(0)}45%{transform:translate(var(--x),var(--y)) rotate(calc(var(--r)*.5));opacity:1}100%{transform:translate(calc(var(--x)*1.25),70vh) rotate(var(--r));opacity:0}}
#cd-prep{position:fixed;top:0;left:0;right:0;bottom:0;z-index:115;background:var(--bg);overflow:auto;padding:calc(env(safe-area-inset-top) + 26px) 22px 40px}
#cd-prep>form{max-width:420px;margin:0 auto}
#cd-prep h2{margin:0 0 8px;font-size:24px;color:var(--acc)}
#cd-prep label{display:block;font-size:14px;color:var(--mut);margin:16px 0 6px}
#cd-prep textarea{font:inherit;color:var(--txt);background:var(--bg);border:1px solid var(--line);border-radius:10px;padding:12px 14px;width:100%;min-height:120px;outline:none}
@media (prefers-reduced-motion:reduce){#cd-paquet,#cd-halo{animation:none}}`;
  document.head.appendChild(Object.assign(document.createElement('style'), { textContent: css }));

  const COLS = [58, 112, 180, 246, 302], RANGS = [138, 206, 282, 353];
  // Papier découpé en 12 morceaux aux bords déchirés qui s'emboîtent
  function morceaux() {
    let g = 7; const alea = () => (g = (g * 16807) % 2147483647) / 2147483647 - .5;
    const pt = RANGS.map((y, j) => COLS.map((x, i) => [x + (i % 4 ? alea() * 22 : 0), y + (j % 3 ? alea() * 22 : 0)]));
    const bord = (a, b, droit) => { const r = [a]; if (!droit) for (let k = 1; k < 6; k++) { const t = k / 6, s = (k % 2 ? 1 : -1) * (3 + Math.abs(alea()) * 5), dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); r.push([a[0] + dx * t - dy / l * s, a[1] + dy * t + dx / l * s]); } return r; };
    const H = pt.map((l, j) => l.slice(0, -1).map((p, i) => bord(p, l[i + 1], j === 0 || j === 3).concat([l[i + 1]])));
    const V = pt.slice(0, -1).map((l, j) => l.map((p, i) => bord(p, pt[j + 1][i], i === 0 || i === 4).concat([pt[j + 1][i]])));
    const res = [];
    for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++)
      res.push('M' + [...H[j][i], ...V[j][i + 1], ...H[j + 1][i].slice().reverse(), ...V[j][i].slice().reverse()].map(p => p.map(n => n.toFixed(1)).join(' ')).join('L') + 'Z');
    return res;
  }
  const texte = (t, y, max, taille) => `<text x="250" y="${y}" text-anchor="middle" font-size="${taille}" font-weight="650" fill="#2C3A30" ${t.length * taille * .56 > max ? `textLength="${max}" lengthAdjust="spacingAndGlyphs"` : ''}>${esc(t)}</text>`;
  const recto = d => `<text x="250" y="237" text-anchor="middle" font-size="12" fill="#8A7B5E">Pour</text>` + texte(d.pour, 259, 74, 18);
  const verso = d => `<text x="250" y="237" text-anchor="middle" font-size="12" fill="#8A7B5E">De la part de</text>` + texte(d.de, 259, 74, 18);

  const scene = d => `<svg class="scene" viewBox="0 0 360 430" role="button" tabindex="0" aria-label="Paquet cadeau à ouvrir">
  <defs>
    <pattern id="cd-motif" width="34" height="34" patternUnits="userSpaceOnUse" patternTransform="rotate(18)"><rect width="34" height="34" fill="#6B8F71"/>
      <path d="M10 3l1.9 5.1L17 10l-5.1 1.9L10 17l-1.9-5.1L3 10l5.1-1.9z" fill="#DCE8DD"/><circle cx="27" cy="27" r="2.4" fill="#F2B552"/></pattern>
    <linearGradient id="cd-ruban" x1="0" x2="1"><stop offset="0" stop-color="#D98F28"/><stop offset=".5" stop-color="#F5BC5E"/><stop offset="1" stop-color="#D98F28"/></linearGradient>
    <linearGradient id="cd-ruban2" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#D98F28"/><stop offset=".5" stop-color="#F5BC5E"/><stop offset="1" stop-color="#D98F28"/></linearGradient>
    <radialGradient id="cd-lum"><stop offset="0" stop-color="#FFD98A"/><stop offset="1" stop-color="#FFD98A" stop-opacity="0"/></radialGradient>
  </defs>
  <circle id="cd-lueur" cx="180" cy="150" r="190" fill="url(#cd-lum)"/>
  <g id="cd-paquet">
    <g class="cd-b"><ellipse cx="180" cy="358" rx="132" ry="11" fill="#2C3A30" opacity=".13"/>
      <rect x="68" y="160" width="224" height="60" fill="#7B5630"/></g>
    <g id="cd-sablier"><rect x="130" y="196" width="100" height="100" rx="25" fill="#6B8F71"/><svg x="117" y="183" width="126" height="126" viewBox="0 0 512 512">
      <rect x="166" y="138" width="180" height="16" rx="8" fill="#fff"/><rect x="166" y="358" width="180" height="16" rx="8" fill="#fff"/><path d="M186,154 L326,154 Q326,224 266,256 Q326,288 326,358 L186,358 Q186,288 246,256 Q186,224 186,154 Z" fill="none" stroke="#fff" stroke-width="13"/><path d="M214,192 L298,192 L256,240 Z" fill="#F2B552"/><line x1="256" y1="254" x2="256" y2="318" stroke="#F2B552" stroke-width="7"/><path d="M202,350 Q256,292 310,350 Z" fill="#F2B552"/></svg></g>
    <g id="cd-boite" class="cd-b"><rect x="68" y="180" width="224" height="172" rx="3" fill="#CFA06A"/><rect x="68" y="180" width="224" height="14" fill="#B78650" opacity=".55"/><path d="M180 194v158" stroke="#BB8B55" stroke-width="1.5"/>
      <g id="cd-couv"><rect x="59" y="139" width="242" height="43" rx="4" fill="#DDB27B"/><rect x="59" y="173" width="242" height="9" fill="#C4945D" opacity=".6"/></g></g>
    <g id="cd-papier">${morceaux().map((m, i) => `<path class="cd-m cd-chute" data-i="${i}" d="${m}" fill="url(#cd-motif)" stroke="#6B8F71" stroke-width=".8"/>`).join('')}</g>
    <path id="cd-pli" d="M58 182H302" stroke="#48684E" stroke-width="2" opacity=".45" pointer-events="none"/>
    <g id="cd-rub">
      <g class="cd-chute" id="cd-r1"><rect x="167" y="137" width="26" height="217" fill="url(#cd-ruban)"/></g>
      <g class="cd-chute" id="cd-r2"><rect x="57" y="252" width="246" height="26" fill="url(#cd-ruban2)"/></g>
      <g class="cd-chute" id="cd-r3">
        <g id="cd-bouts" style="transform-origin:180px 134px"><path d="M174 134Q150 160 132 196l16-2 8 13Q170 170 186 138Z" fill="#DE982F"/><path d="M186 134Q210 160 224 190l-15 1-7 14Q190 170 174 138Z" fill="#E8A33D"/></g>
        <g id="cd-bg" style="transform-origin:180px 132px"><path d="M180 132C150 88 98 80 96 112c-2 30 52 34 84 20Z" fill="#F2B552"/><path d="M174 129C150 104 118 98 114 113c-3 14 32 21 60 16Z" fill="#C67F1E"/></g>
        <g id="cd-bd" style="transform-origin:180px 132px"><path d="M180 132c30-44 82-52 84-20 2 30-52 34-84 20Z" fill="#F2B552"/><path d="M186 129c24-25 56-31 60-16 3 14-32 21-60 16Z" fill="#C67F1E"/></g>
        <rect x="166" y="119" width="28" height="27" rx="9" fill="#E8A33D"/></g>
      <g class="cd-chute" id="cd-etiq"><rect id="cd-halo" x="196" y="214" width="106" height="62" rx="12" fill="none" stroke="#E8A33D" stroke-width="3"/><path d="M184 142Q196 190 212 236" fill="none" stroke="#8A7B5E" stroke-width="1.6"/>
        <g transform="rotate(6 250 246)"><g id="cd-carte"><path d="M213 217h80a6 6 0 016 6v46a6 6 0 01-6 6h-80l-12-14v-30z" fill="#FFFBF2" stroke="#D9CDB3"/><circle cx="210" cy="246" r="3.5" fill="#D9CDB3"/><g id="cd-txt">${recto(d)}</g></g></g></g>
    </g>
  </g></svg>`;

  const INDICES = ['Touche l’étiquette', 'Tire doucement sur le ruban', 'Déchire le papier', 'Soulève le couvercle'];

  function montrer(d, fini) {
    document.getElementById('cadeau')?.remove(); document.getElementById('splash')?.remove();
    const el = document.createElement('div'); el.id = 'cadeau';
    el.innerHTML = scene(d) + `<div class="indice" aria-live="polite"></div><div class="pts">${INDICES.map(() => '<i></i>').join('')}</div>
      <div class="mot"><h2>${esc('Pour ' + d.pour)}</h2><p>${esc(d.mot)}</p><p class="sig">${esc(d.de)}</p><button type="button">Découvrir mon cadeau</button></div>`;
    document.body.appendChild(el);
    const q = s => el.querySelector(s), svg = q('svg.scene');
    let etape = 0, bloque = false, p = 0, dep = null, retourne = false;
    const plus = (f, ms) => setTimeout(() => { if (el.isConnected) f(); }, ms);
    function aller(n) {
      etape = n; p = 0; bloque = false; dep = null;
      q('.indice').textContent = INDICES[n] || '';
      el.querySelectorAll('.pts i').forEach((x, i) => x.classList.toggle('on', i < n));
    }
    const tomber = (x, dx, dy, r) => { x.style.transform = `translate(${dx}px,${dy}px) rotate(${r}deg)`; x.style.opacity = 0; };

    function etiquette() {
      if (retourne) return; retourne = true; bloque = true; q('#cd-halo').remove(); el.classList.add('calme');
      const c = q('#cd-carte'); c.style.transform = 'scaleX(0)';
      plus(() => { q('#cd-txt').innerHTML = verso(d); c.style.transform = 'scaleX(1)'; }, 230);
      plus(() => aller(1), 1700);
    }
    function ruban(v) {                      // v : 0 noué, 1 défait
      p = Math.max(p, Math.min(1, v));
      const s = 1 - p * .8;
      q('#cd-bg').style.transform = `scale(${s}) rotate(${-p * 25}deg)`; q('#cd-bd').style.transform = `scale(${s}) rotate(${p * 25}deg)`;
      q('#cd-bouts').style.transform = `scale(${1 + p * .25},${1 + p * .8})`;
      if (p < 1) return;
      bloque = true;
      tomber(q('#cd-r3'), 20, 330, 40); tomber(q('#cd-etiq'), 60, 300, 35);
      plus(() => tomber(q('#cd-r2'), -40, 260, -14), 160); plus(() => tomber(q('#cd-r1'), 50, 300, 18), 320);
      plus(() => { q('#cd-rub').remove(); aller(2); }, 1250);
    }
    function dechirer(m) {
      if (!m || m.dataset.parti) return; m.dataset.parti = 1; m.style.pointerEvents = 'none';
      const i = +m.dataset.i, cote = (i % 4) < 2 ? -1 : 1;
      m.style.transformOrigin = '180px 250px'; tomber(m, cote * (50 + i * 7), 280, cote * (25 + i * 4));
      if (i < 4) q('#cd-pli').style.opacity = .15;
      if (!el.querySelector('.cd-m:not([data-parti])')) { bloque = true; q('#cd-pli').remove(); plus(() => { q('#cd-papier').remove(); aller(3); }, 1050); }
    }
    function couvercle(v) {
      p = Math.max(p, Math.min(1, v));
      q('#cd-couv').style.transform = `translateY(${-p * 34}px) rotate(${p * 14}deg)`; q('#cd-lueur').style.opacity = p * .7;
      if (p >= 1) reveler();
    }
    function reveler() {
      bloque = true; aller(4); bloque = true;
      const c = q('#cd-couv'); c.style.transition = 'transform .9s cubic-bezier(.3,0,.7,1),opacity .4s ease .5s';
      void c.getBoundingClientRect(); c.style.transform = 'translate(150px,-230px) rotate(75deg)'; c.style.opacity = 0;
      q('#cd-lueur').style.opacity = 1; q('#cd-sablier').style.transform = 'translateY(-128px)';
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches) for (let i = 0; i < 48; i++) {
        const f = document.createElement('span'); f.className = 'conf'; const a = Math.random() * Math.PI, l = 90 + Math.random() * 190;
        f.style.cssText = `background:${['#6B8F71', '#F2B552', '#A9C4AD', '#D9785F', '#fff'][i % 5]};--x:${Math.cos(a) * l * .8}px;--y:${-Math.sin(a) * l * 1.2}px;--r:${Math.random() * 1400 - 700}deg;--t:${2.2 + Math.random() * 1.6}s`;
        el.appendChild(f); f.addEventListener('animationend', () => f.remove());
      }
      plus(() => { el.querySelectorAll('.cd-b').forEach(x => { x.style.transition = 'opacity .6s'; x.style.opacity = 0; }); q('.pts').style.opacity = 0; }, 1700);
      plus(() => q('.mot').classList.add('la'), 2100);
    }
    q('.mot button').addEventListener('click', () => {
      try { localStorage.removeItem(CLE); } catch (e) {}
      el.classList.add('fin'); fini(); setTimeout(() => el.remove(), 750);
    });

    const sous = e => document.elementFromPoint(e.clientX, e.clientY)?.closest?.('.cd-m');
    el.addEventListener('pointerdown', e => {
      if (e.target.closest('.mot') || bloque) return;
      dep = { x: e.clientX, y: e.clientY, p, bouge: false };
      if (etape === 2) dechirer(sous(e));
    });
    el.addEventListener('pointermove', e => {
      if (!dep || bloque) return;
      const dx = e.clientX - dep.x, dy = e.clientY - dep.y;
      if (Math.hypot(dx, dy) > 8) dep.bouge = true;
      if (!dep.bouge) return;
      if (etape === 1) ruban(dep.p + Math.hypot(dx, dy) / 210);
      else if (etape === 2) dechirer(sous(e));
      else if (etape === 3) couvercle(dep.p + Math.max(0, -dy) / 170);
    });
    // Un simple appui fait aussi avancer, pour que personne ne reste bloqué
    const toucher = () => { if (etape === 0) etiquette(); else if (etape === 1) ruban(p + .26); else if (etape === 2) dechirer(el.querySelector('.cd-m:not([data-parti])')); else if (etape === 3) couvercle(p + .34); };
    el.addEventListener('pointerup', () => { if (dep && !dep.bouge && !bloque && etape !== 2) toucher(); dep = null; });
    el.addEventListener('pointercancel', () => { dep = null; });
    svg.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && !bloque) { e.preventDefault(); toucher(); } });
    aller(0);
  }

  function preparer(fini) {
    if (document.getElementById('cd-prep')) return;
    const el = document.createElement('div'); el.id = 'cd-prep';
    el.innerHTML = `<form><h2>Préparer le cadeau</h2>
      <p class="muted">Le paquet s'affichera tout de suite. Ne l'ouvre pas : quitte simplement l'appli, il attendra sur ce téléphone.</p>
      <label for="cd-pour">Pour</label><input id="cd-pour" maxlength="24" value="Maman">
      <label for="cd-de">De la part de</label><input id="cd-de" maxlength="24" value="Titouan">
      <label for="cd-mot">Ton mot, affiché quand le paquet est ouvert</label><textarea id="cd-mot" maxlength="400">Une petite appli faite rien que pour toi, pour profiter de tes moments creux.</textarea>
      <button class="btn" type="submit">Emballer le cadeau</button><button class="link" type="button">Annuler</button></form>`;
    document.body.appendChild(el);
    el.querySelector('.link').onclick = () => el.remove();
    el.querySelector('form').addEventListener('submit', e => {
      e.preventDefault(); const v = i => el.querySelector(i).value.trim();
      const d = { pour: v('#cd-pour') || 'toi', de: v('#cd-de'), mot: v('#cd-mot') };
      try { localStorage.setItem(CLE, JSON.stringify(d)); } catch (x) {}
      document.activeElement?.blur(); el.remove(); montrer(d, fini);
    });
  }

  let n = 0, t = null;
  window.Cadeau = {
    attend: () => !!lire(),
    montrerSiPret(fini) { const d = lire(); if (d) montrer(d, fini); return !!d; },
    touche(fini) { clearTimeout(t); t = setTimeout(() => { n = 0; }, 2500); if (++n >= 5) { n = 0; preparer(fini); } }
  };
})();
