/* ============================================================
   RUTEA · app.js
   ============================================================ */
(function () {
  'use strict';

  /* ---------- NAV scroll ---------- */
  const nav = document.getElementById('nav');
  const onScroll = () => nav.classList.toggle('scrolled', window.scrollY > 24);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------- Reveal on scroll ---------- */
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: 0.12 });
  document.querySelectorAll('.reveal').forEach((el) => io.observe(el));

  /* ---------- Count up ---------- */
  const counters = document.querySelectorAll('[data-count]');
  const cio = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      const el = e.target, target = +el.dataset.count, suffix = el.dataset.suffix || '';
      let cur = 0; const step = Math.max(1, target / 48);
      const tick = () => { cur += step; if (cur >= target) { el.textContent = target.toLocaleString('es') + suffix; }
        else { el.textContent = Math.floor(cur).toLocaleString('es') + suffix; requestAnimationFrame(tick); } };
      tick(); cio.unobserve(el);
    });
  }, { threshold: 0.5 });
  counters.forEach((c) => cio.observe(c));

  /* ===========================================================
     ROLES
     =========================================================== */
  const roles = [
    { key: 'pasajero', color: 'var(--pasajero)', name: 'Pasajero', desc: 'Encuentra tu bus y míralo llegar en vivo.',
      items: ['Buses en tiempo real', 'Tiempos de llegada', 'Búsqueda de rutas', 'Mapa claro tipo día'],
      icon: '<path d="M4 16V6a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v10m-16 0a2 2 0 0 0 2 2h.5m11.5-2a2 2 0 0 1-2 2h-.5m-9 0v2m9-2v2m-9-2h9M7 7h10M7 11h10" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><circle cx="8" cy="13.5" r="1" fill="currentColor"/><circle cx="16" cy="13.5" r="1" fill="currentColor"/>' },
    { key: 'conductor', color: 'var(--conductor)', name: 'Conductor', desc: 'Navegación nocturna y control de turno.',
      items: ['HUD modo oscuro', 'Velocímetro y rumbo', 'Iniciar / finalizar turno', 'Cámara que sigue el GPS'],
      icon: '<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 12l4-2.5M12 7v0M7.5 14.5v0M16.5 14.5v0" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/>' },
    { key: 'propietario', color: 'var(--propietario)', name: 'Propietario', desc: 'Gestiona tu flota y su rendimiento.',
      items: ['Estado de cada bus', 'Ocupación y rutas', 'Reportes de operación', 'Alertas en vivo'],
      icon: '<path d="M3 13l2-6a2 2 0 0 1 2-1.5h10A2 2 0 0 1 19 7l2 6v5a1 1 0 0 1-1 1h-1a1 1 0 0 1-1-1v-1H6v1a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-5z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><circle cx="7" cy="15" r="1.2" fill="currentColor"/><circle cx="17" cy="15" r="1.2" fill="currentColor"/>' },
    { key: 'admin', color: 'var(--admin)', name: 'Admin', desc: 'El panel que orquesta toda la red.',
      items: ['Todas las rutas', 'Gestión de usuarios', 'Datos de Pulso Urbano', 'Configuración global'],
      icon: '<path d="M12 3l7 3v5c0 4.5-3 8.5-7 10-4-1.5-7-5.5-7-10V6l7-3z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M9 12l2 2 4-4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>' },
  ];
  const rolesEl = document.getElementById('roles');
  rolesEl.innerHTML = roles.map((r) => `
    <div class="role">
      <div class="dot" style="background:color-mix(in srgb, ${r.color} 14%, transparent);color:${r.color}">
        <svg viewBox="0 0 24 24">${r.icon}</svg>
      </div>
      <h3 style="color:${r.color}">${r.name}</h3>
      <p>${r.desc}</p>
      <ul style="color:${r.color}">${r.items.map((i) => `<li><span style="color:var(--grey-700)">${i}</span></li>`).join('')}</ul>
    </div>`).join('');

  /* ===========================================================
     MAP — stylized Medellín network
     =========================================================== */
  const ROUTES = [
    { code: '130', name: 'Poblado – Centro', color: '#2B9FE8', pts: [[12,82],[26,70],[40,64],[52,55],[63,48],[74,40],[86,30]], eta: 3, occ: 92 },
    { code: '133', name: 'Laureles – Estadio', color: '#F5A623', pts: [[8,40],[20,42],[33,46],[46,52],[58,58],[70,62],[84,66]], eta: 9, occ: 78 },
    { code: '190', name: 'Robledo – Centro', color: '#7C3AED', pts: [[16,90],[24,76],[34,66],[42,52],[48,38],[54,24],[60,12]], eta: 6, occ: 64 },
    { code: '110', name: 'Belén – Universidad', color: '#059669', pts: [[6,58],[22,56],[38,58],[52,62],[66,70],[80,80],[92,88]], eta: 12, occ: 55 },
    { code: '301', name: 'Castilla – Centro', color: '#E53935', pts: [[14,14],[24,26],[34,38],[44,48],[52,60],[58,74],[64,88]], eta: 4, occ: 83 },
    { code: '079', name: 'Envigado – Itagüí', color: '#1A7EC4', pts: [[40,94],[50,86],[60,78],[70,70],[78,60],[84,48],[88,36]], eta: 15, occ: 41 },
  ];
  const METRO = [[18,8],[26,22],[36,38],[46,52],[54,66],[60,80],[66,94]];

  function buildMap(containerId, opts) {
    opts = opts || {};
    const cont = document.getElementById(containerId);
    if (!cont) return null;
    const W = 100, H = 100;
    const svgNS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    svg.setAttribute('preserveAspectRatio', 'xMidYMid slice');

    const defs = document.createElementNS(svgNS, 'defs');
    defs.innerHTML = `<linearGradient id="bgGrad-${containerId}" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#f1f6f9"/><stop offset="1" stop-color="#e6eef3"/></linearGradient>`;
    svg.appendChild(defs);
    const bg = document.createElementNS(svgNS, 'rect');
    bg.setAttribute('width', W); bg.setAttribute('height', H); bg.setAttribute('fill', `url(#bgGrad-${containerId})`);
    svg.appendChild(bg);

    const river = document.createElementNS(svgNS, 'path');
    river.setAttribute('d', 'M30 0 C 34 25, 44 45, 50 60 S 60 90, 64 100');
    river.setAttribute('fill', 'none'); river.setAttribute('stroke', '#cfe0ea'); river.setAttribute('stroke-width', '3.4'); river.setAttribute('opacity', '0.8');
    svg.appendChild(river);

    for (let i = 0; i < 26; i++) {
      const r = document.createElementNS(svgNS, 'rect');
      const x = Math.random() * 92 + 2, y = Math.random() * 92 + 2, s = Math.random() * 6 + 3;
      r.setAttribute('x', x); r.setAttribute('y', y); r.setAttribute('width', s); r.setAttribute('height', s * (0.6 + Math.random()));
      r.setAttribute('rx', '1'); r.setAttribute('fill', '#dde7ee'); r.setAttribute('opacity', '0.6');
      svg.appendChild(r);
    }

    const smoothPath = (pts) => {
      let d = `M ${pts[0][0]} ${pts[0][1]}`;
      for (let i = 0; i < pts.length - 1; i++) {
        const p0 = pts[i === 0 ? 0 : i - 1], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
        const c1x = p1[0] + (p2[0] - p0[0]) / 6, c1y = p1[1] + (p2[1] - p0[1]) / 6;
        const c2x = p2[0] - (p3[0] - p1[0]) / 6, c2y = p2[1] - (p3[1] - p1[1]) / 6;
        d += ` C ${c1x} ${c1y} ${c2x} ${c2y} ${p2[0]} ${p2[1]}`;
      }
      return d;
    };

    const metro = document.createElementNS(svgNS, 'path');
    metro.setAttribute('d', smoothPath(METRO));
    metro.setAttribute('fill', 'none'); metro.setAttribute('stroke', '#9aa7b2');
    metro.setAttribute('stroke-width', '0.9'); metro.setAttribute('stroke-dasharray', '2 2'); metro.setAttribute('opacity', '0.7');
    svg.appendChild(metro);

    const routeLayer = document.createElementNS(svgNS, 'g');
    const busLayer = document.createElementNS(svgNS, 'g');
    const stopLayer = document.createElementNS(svgNS, 'g');
    svg.appendChild(routeLayer); svg.appendChild(stopLayer); svg.appendChild(busLayer);

    const routePaths = {};
    ROUTES.forEach((rt) => {
      const d = smoothPath(rt.pts);
      const sh = document.createElementNS(svgNS, 'path');
      sh.setAttribute('d', d); sh.setAttribute('fill', 'none'); sh.setAttribute('stroke', 'rgba(60,70,80,0.18)');
      sh.setAttribute('stroke-width', '2.4'); sh.setAttribute('stroke-linecap', 'round');
      routeLayer.appendChild(sh);
      const ln = document.createElementNS(svgNS, 'path');
      ln.setAttribute('d', d); ln.setAttribute('fill', 'none'); ln.setAttribute('stroke', rt.color);
      ln.setAttribute('stroke-width', '1.5'); ln.setAttribute('stroke-linecap', 'round');
      ln.setAttribute('opacity', opts.dim ? '0.5' : '0.85');
      ln.dataset.code = rt.code;
      routeLayer.appendChild(ln);
      routePaths[rt.code] = { line: ln, shadow: sh, d };

      if (!opts.hideStops) {
        rt.pts.forEach((p, i) => {
          if (i % 2 !== 0 && i !== rt.pts.length - 1) return;
          const c = document.createElementNS(svgNS, 'circle');
          c.setAttribute('cx', p[0]); c.setAttribute('cy', p[1]); c.setAttribute('r', '0.9');
          c.setAttribute('fill', '#fff'); c.setAttribute('stroke', rt.color); c.setAttribute('stroke-width', '0.5');
          c.dataset.code = rt.code;
          stopLayer.appendChild(c);
        });
      }
    });

    const buses = [];
    const busCount = opts.busCount || 1;
    ROUTES.forEach((rt) => {
      const measure = document.createElementNS(svgNS, 'path');
      measure.setAttribute('d', routePaths[rt.code].d);
      const total = measure.getTotalLength();
      for (let b = 0; b < busCount; b++) {
        const g = document.createElementNS(svgNS, 'g');
        g.setAttribute('class', 'bus-marker');
        const halo = document.createElementNS(svgNS, 'circle');
        halo.setAttribute('r', '2.4'); halo.setAttribute('fill', rt.color); halo.setAttribute('opacity', '0.25');
        const dot = document.createElementNS(svgNS, 'circle');
        dot.setAttribute('r', '1.3'); dot.setAttribute('fill', rt.color); dot.setAttribute('stroke', '#fff'); dot.setAttribute('stroke-width', '0.5');
        g.appendChild(halo); g.appendChild(dot);
        busLayer.appendChild(g);
        buses.push({ rt, g, halo, dot, total, measure, t: Math.random(), speed: (0.018 + Math.random() * 0.02) / total * 6, code: rt.code });
      }
    });

    cont.innerHTML = '';
    cont.appendChild(svg);

    function frame() {
      buses.forEach((bus) => {
        bus.t += bus.speed * 0.6;
        if (bus.t > 1) bus.t -= 1;
        const pt = bus.measure.getPointAtLength(bus.t * bus.total);
        bus.g.setAttribute('transform', `translate(${pt.x} ${pt.y})`);
        const s = 1 + Math.sin(Date.now() / 400 + bus.t * 6) * 0.18;
        bus.halo.setAttribute('r', (2.2 * s).toFixed(2));
      });
      requestAnimationFrame(frame);
    }
    frame();

    return { svg, routePaths, buses, stopLayer, busLayer,
      highlight(code) {
        ROUTES.forEach((rt) => {
          const rp = routePaths[rt.code];
          const active = !code || rt.code === code;
          rp.line.setAttribute('opacity', code ? (active ? '1' : '0.12') : '0.85');
          rp.line.setAttribute('stroke-width', active && code ? '2.2' : '1.5');
        });
        buses.forEach((bus) => {
          const active = !code || bus.code === code;
          bus.g.setAttribute('opacity', active ? '1' : '0.12');
        });
        [...stopLayer.children].forEach((c) => {
          const active = !code || c.dataset.code === code;
          c.setAttribute('opacity', active ? '1' : '0.12');
        });
      }
    };
  }

  buildMap('heroMap', { busCount: 1, dim: true, hideStops: true });

  const mainMap = buildMap('mapCanvas', { busCount: 2 });

  /* ---------- Route list ---------- */
  const listEl = document.getElementById('routeList');
  function renderList(filter) {
    const f = (filter || '').toLowerCase().trim();
    const items = ROUTES.filter((r) => !f || r.code.includes(f) || r.name.toLowerCase().includes(f));
    listEl.innerHTML = items.map((r) => `
      <div class="route-card" data-code="${r.code}">
        <span class="route-badge" style="background:${r.color}">${r.code}</span>
        <div style="flex:1">
          <div class="nm">${r.name}</div>
          <div class="meta"><span class="live-dot"></span> Llega en ${r.eta} min</div>
        </div>
      </div>`).join('') || '<div style="padding:20px;color:var(--grey-500);font-size:14px">Sin resultados</div>';
    bindCards();
  }
  let activeCode = null;
  function bindCards() {
    listEl.querySelectorAll('.route-card').forEach((card) => {
      card.addEventListener('click', () => {
        const code = card.dataset.code;
        if (activeCode === code) { activeCode = null; mainMap.highlight(null); card.classList.remove('active'); return; }
        activeCode = code;
        listEl.querySelectorAll('.route-card').forEach((c) => c.classList.toggle('active', c.dataset.code === code));
        mainMap.highlight(code);
      });
      card.addEventListener('mouseenter', () => { if (!activeCode) mainMap.highlight(card.dataset.code); });
      card.addEventListener('mouseleave', () => { if (!activeCode) mainMap.highlight(null); });
    });
  }
  renderList('');
  document.getElementById('routeSearch').addEventListener('input', (e) => renderList(e.target.value));

  const tip = document.getElementById('mapTip');
  const canvas = document.getElementById('mapCanvas');
  if (mainMap) {
    mainMap.busLayer.querySelectorAll('.bus-marker').forEach((g, i) => {
      const bus = mainMap.buses[i];
      g.addEventListener('mouseenter', () => {
        const rt = bus.rt;
        tip.innerHTML = `<strong>${rt.code}</strong> · ${rt.name}<br/>Ocupación ${rt.occ}% · ${rt.eta} min`;
        tip.style.opacity = '1';
      });
      g.addEventListener('mousemove', (ev) => {
        const rect = canvas.getBoundingClientRect();
        tip.style.left = (ev.clientX - rect.left) + 'px';
        tip.style.top = (ev.clientY - rect.top) + 'px';
      });
      g.addEventListener('mouseleave', () => { tip.style.opacity = '0'; });
    });
  }

  /* ===========================================================
     PULSO URBANO CHARTS
     =========================================================== */
  const NS = 'http://www.w3.org/2000/svg';
  function el(tag, attrs) { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); return e; }

  // --- Demand by hour (bars) ---
  (function demand() {
    const svg = document.getElementById('chartDemand');
    const W = 760, H = 240, pad = 28;
    const data = [12,8,6,10,28,62,95,88,70,58,52,55,60,58,55,62,78,96,90,68,46,34,24,16];
    const max = Math.max(...data);
    const bw = (W - pad * 2) / data.length;
    const peakIdx = data.indexOf(max);
    for (let g = 0; g <= 3; g++) {
      const y = pad + (H - pad * 2) * (g / 3);
      svg.appendChild(el('line', { x1: pad, y1: y, x2: W - pad, y2: y, stroke: 'rgba(255,255,255,0.07)', 'stroke-width': 1 }));
    }
    data.forEach((v, i) => {
      const h = (H - pad * 2) * (v / max);
      const x = pad + i * bw + 2, y = H - pad - h;
      const isPeak = i === peakIdx || i === 17;
      const r = el('rect', { x, y, width: bw - 4, height: h, rx: 3, fill: isPeak ? '#F5A623' : '#2B9FE8', opacity: isPeak ? 1 : 0.78 });
      r.style.transformOrigin = `${x}px ${H - pad}px`; r.style.transform = 'scaleY(0)'; r.style.transition = `transform .8s cubic-bezier(.2,.8,.2,1) ${i * 0.02}s`;
      svg.appendChild(r);
      setTimeout(() => { r.style.transform = 'scaleY(1)'; }, 50);
      if (i % 3 === 0) {
        const t = el('text', { x: x + (bw - 4) / 2, y: H - pad + 14, fill: 'rgba(255,255,255,0.4)', 'font-size': 9, 'text-anchor': 'middle' });
        t.textContent = (i < 10 ? '0' + i : i) + 'h'; t.style.fontFamily = 'JetBrains Mono, monospace'; svg.appendChild(t);
      }
    });
    new IntersectionObserver((es, ob) => { es.forEach((e) => { if (e.isIntersecting) { svg.querySelectorAll('rect').forEach((r) => r.style.transform = 'scaleY(1)'); ob.disconnect(); } }); }, { threshold: 0.3 }).observe(svg);
  })();

  // --- Modal split (donut) ---
  (function modal() {
    const svg = document.getElementById('chartModal');
    const segs = [
      { l: 'Moto', v: 34, c: '#E53935' },
      { l: 'Carro', v: 24, c: '#F5A623' },
      { l: 'Bus/Metro', v: 31, c: '#2B9FE8' },
      { l: 'A pie/bici', v: 11, c: '#4CAF50' },
    ];
    const cx = 130, cy = 120, r = 78, rin = 48;
    let a0 = -Math.PI / 2;
    const total = segs.reduce((s, x) => s + x.v, 0);
    segs.forEach((s) => {
      const a1 = a0 + (s.v / total) * Math.PI * 2;
      const large = (a1 - a0) > Math.PI ? 1 : 0;
      const x0 = cx + Math.cos(a0) * r, y0 = cy + Math.sin(a0) * r;
      const x1 = cx + Math.cos(a1) * r, y1 = cy + Math.sin(a1) * r;
      const xi0 = cx + Math.cos(a1) * rin, yi0 = cy + Math.sin(a1) * rin;
      const xi1 = cx + Math.cos(a0) * rin, yi1 = cy + Math.sin(a0) * rin;
      const p = el('path', { d: `M ${x0} ${y0} A ${r} ${r} 0 ${large} 1 ${x1} ${y1} L ${xi0} ${yi0} A ${rin} ${rin} 0 ${large} 0 ${xi1} ${yi1} Z`, fill: s.c, opacity: 0.92 });
      p.style.transformOrigin = `${cx}px ${cy}px`; p.style.transform = 'scale(0)'; p.style.transition = 'transform .6s cubic-bezier(.2,.8,.2,1)';
      svg.appendChild(p); setTimeout(() => p.style.transform = 'scale(1)', 100);
      a0 = a1;
    });
    const c = el('text', { x: cx, y: cy - 4, fill: '#fff', 'font-size': 22, 'font-weight': 800, 'text-anchor': 'middle' }); c.textContent = '58%';
    const c2 = el('text', { x: cx, y: cy + 12, fill: 'rgba(255,255,255,0.5)', 'font-size': 9, 'text-anchor': 'middle' }); c2.textContent = 'particular';
    svg.appendChild(c); svg.appendChild(c2);
    document.getElementById('modalLegend').innerHTML = segs.map((s) => `<span><i style="background:${s.c}"></i>${s.l} ${s.v}%</span>`).join('');
  })();

  // --- Trend lines ---
  (function trend() {
    const svg = document.getElementById('chartTrend');
    const W = 700, H = 260, pad = 36;
    const years = ['2019','2020','2021','2022','2023','2024','2025'];
    const pub = [100, 62, 71, 84, 88, 83, 80];
    const part = [100, 78, 92, 108, 118, 131, 142];
    const allMax = 150, allMin = 50;
    const X = (i) => pad + (W - pad * 2) * (i / (years.length - 1));
    const Y = (v) => H - pad - (H - pad * 2) * ((v - allMin) / (allMax - allMin));
    for (let g = 0; g <= 4; g++) {
      const y = pad + (H - pad * 2) * (g / 4);
      svg.appendChild(el('line', { x1: pad, y1: y, x2: W - pad, y2: y, stroke: 'rgba(255,255,255,0.07)' }));
    }
    years.forEach((yr, i) => {
      const t = el('text', { x: X(i), y: H - pad + 16, fill: 'rgba(255,255,255,0.4)', 'font-size': 10, 'text-anchor': 'middle' });
      t.textContent = yr; t.style.fontFamily = 'JetBrains Mono, monospace'; svg.appendChild(t);
    });
    function line(data, color, fill) {
      const d = data.map((v, i) => `${i ? 'L' : 'M'} ${X(i)} ${Y(v)}`).join(' ');
      if (fill) {
        const area = el('path', { d: d + ` L ${X(data.length-1)} ${H-pad} L ${X(0)} ${H-pad} Z`, fill: color, opacity: 0.08 });
        svg.appendChild(area);
      }
      const p = el('path', { d, fill: 'none', stroke: color, 'stroke-width': 2.6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
      const len = 1400; p.style.strokeDasharray = len; p.style.strokeDashoffset = len; p.style.transition = 'stroke-dashoffset 1.4s ease';
      svg.appendChild(p); setTimeout(() => p.style.strokeDashoffset = '0', 200);
      data.forEach((v, i) => svg.appendChild(el('circle', { cx: X(i), cy: Y(v), r: 3, fill: color, stroke: '#1A1A2E', 'stroke-width': 1.5 })));
    }
    line(pub, '#2B9FE8', true); line(part, '#E53935', true);
  })();

  // --- Top routes bars ---
  (function topRoutes() {
    const cont = document.getElementById('topRoutes');
    const top = [...ROUTES].sort((a, b) => b.occ - a.occ).slice(0, 5);
    cont.innerHTML = top.map((r) => `
      <div>
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
          <span style="font-size:13px;display:flex;align-items:center;gap:8px"><span style="width:22px;height:22px;border-radius:6px;background:${r.color};color:#fff;display:inline-grid;place-items:center;font-size:10px;font-weight:800">${r.code}</span>${r.name}</span>
          <span class="mono" style="font-size:12px;color:rgba(255,255,255,0.6)">${r.occ}%</span>
        </div>
        <div style="height:8px;background:rgba(255,255,255,0.08);border-radius:5px;overflow:hidden">
          <div class="bar-fill" style="height:100%;width:0;background:${r.color};border-radius:5px;transition:width 1s cubic-bezier(.2,.8,.2,1)" data-w="${r.occ}"></div>
        </div>
      </div>`).join('');
    setTimeout(() => cont.querySelectorAll('.bar-fill').forEach((b) => { b.style.width = b.dataset.w + '%'; }), 120);
  })();

  // live KPI flicker
  const kpiBuses = document.getElementById('kpiBuses');
  if (kpiBuses) setInterval(() => {
    const base = 640, v = base + Math.floor(Math.random() * 24 - 12);
    kpiBuses.textContent = v;
  }, 2600);

  const burger = document.getElementById('burger');
  if (burger) burger.addEventListener('click', () => {
    document.getElementById('plataformas').scrollIntoView({ behavior: 'smooth' });
  });

})();
