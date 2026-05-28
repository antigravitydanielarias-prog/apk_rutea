/* ============================================================
   RUTEA · Pulso Urbano — mapa de calor de movilidad (Leaflet)
   ============================================================ */
(function () {
  'use strict';
  const mapEl = document.getElementById('pulsoMap');
  if (!mapEl || typeof L === 'undefined') return;

  const HUBS = {
    centro:        [6.2476, -75.5658],
    sanAntonio:    [6.2470, -75.5680],
    poblado:       [6.2086, -75.5707],
    industriales:  [6.2300, -75.5760],
    laureles:      [6.2447, -75.5916],
    estadio:       [6.2566, -75.5896],
    robledo:       [6.2776, -75.5905],
    universidad:   [6.2680, -75.5685],
    belen:         [6.2330, -75.6020],
    castilla:      [6.2860, -75.5680],
    envigado:      [6.1759, -75.5912],
    itagui:        [6.1719, -75.6113],
    bello:         [6.3380, -75.5550],
  };

  const ROUTES = [
    { code: '130', name: 'Poblado – Centro',     color: '#2B9FE8', via: ['poblado','industriales','sanAntonio','centro'] },
    { code: '133', name: 'Laureles – Estadio',   color: '#F5A623', via: ['laureles','estadio','robledo'] },
    { code: '190', name: 'Robledo – Centro',     color: '#7C3AED', via: ['robledo','universidad','centro'] },
    { code: '110', name: 'Belén – Universidad',  color: '#059669', via: ['belen','laureles','universidad'] },
    { code: '301', name: 'Castilla – Centro',    color: '#E53935', via: ['castilla','bello','centro'] },
    { code: '079', name: 'Envigado – Itagüí',    color: '#1A7EC4', via: ['envigado','itagui','belen'] },
  ];

  const map = L.map(mapEl, {
    center: [6.244, -75.585], zoom: 12, zoomControl: true, attributionControl: true,
    scrollWheelZoom: false,
  });
  L.control.attribution({ prefix: false });

  L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
    attribution: '© OpenStreetMap · © CARTO',
    subdomains: 'abcd', maxZoom: 19,
  }).addTo(map);

  function jitter(p, d) { return [p[0] + (Math.random() - 0.5) * d, p[1] + (Math.random() - 0.5) * d]; }
  function lerp(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; }

  const heatPoints = [];
  const weights = { centro: 1.0, sanAntonio: 1.0, poblado: 0.9, industriales: 0.7, laureles: 0.7,
    estadio: 0.6, robledo: 0.6, universidad: 0.75, belen: 0.6, castilla: 0.5, envigado: 0.55, itagui: 0.5, bello: 0.45 };
  Object.keys(HUBS).forEach((k) => {
    const p = HUBS[k], w = weights[k] || 0.5;
    for (let i = 0; i < 70 * w + 12; i++) heatPoints.push([...jitter(p, 0.02), w * (0.5 + Math.random() * 0.5)]);
  });
  ROUTES.forEach((rt) => {
    const pts = rt.via.map((h) => HUBS[h]);
    for (let s = 0; s < pts.length - 1; s++) {
      for (let i = 0; i < 22; i++) {
        const t = i / 22;
        heatPoints.push([...jitter(lerp(pts[s], pts[s + 1], t), 0.006), 0.35 + Math.random() * 0.25]);
      }
    }
  });
  const heat = L.heatLayer(heatPoints, {
    radius: 22, blur: 26, maxZoom: 14, max: 1.0,
    gradient: { 0.2: '#1A7EC4', 0.4: '#2B9FE8', 0.6: '#65C0F5', 0.75: '#F5A623', 1.0: '#E53935' },
  });

  const routeGroup = L.layerGroup();
  const routeLines = {};
  ROUTES.forEach((rt) => {
    const latlngs = rt.via.map((h) => HUBS[h]);
    L.polyline(latlngs, { color: '#000', weight: 7, opacity: 0.35, lineCap: 'round', lineJoin: 'round' }).addTo(routeGroup);
    const line = L.polyline(latlngs, { color: rt.color, weight: 4, opacity: 0.9, lineCap: 'round', lineJoin: 'round' });
    line.bindTooltip(`<b>${rt.code}</b> · ${rt.name}`, { sticky: true, className: 'rt-tip' });
    line.addTo(routeGroup);
    routeLines[rt.code] = latlngs;
    rt.via.forEach((h) => {
      L.circleMarker(HUBS[h], { radius: 5, color: rt.color, weight: 2, fillColor: '#0D0D1A', fillOpacity: 1 }).addTo(routeGroup);
    });
  });

  const busGroup = L.layerGroup();
  const buses = [];
  function makeSegments(latlngs) {
    const segs = []; let total = 0;
    for (let i = 0; i < latlngs.length - 1; i++) {
      const a = latlngs[i], b = latlngs[i + 1];
      const d = map.distance(a, b); segs.push({ a, b, d, acc: total }); total += d;
    }
    return { segs, total };
  }
  ROUTES.forEach((rt) => {
    const latlngs = routeLines[rt.code];
    const { segs, total } = makeSegments(latlngs);
    for (let b = 0; b < 2; b++) {
      const icon = L.divIcon({ className: 'bus-pin', html: '<div class="core"></div>', iconSize: [14, 14] });
      const m = L.marker(latlngs[0], { icon }).addTo(busGroup);
      m.bindTooltip(`<b>${rt.code}</b> · ${rt.name}`, { direction: 'top', className: 'rt-tip' });
      buses.push({ m, segs, total, dist: Math.random() * total, speed: total * (0.00018 + Math.random() * 0.0002), dir: 1 });
    }
  });
  function animate() {
    buses.forEach((bus) => {
      bus.dist += bus.speed * bus.dir;
      if (bus.dist > bus.total) { bus.dist = bus.total; bus.dir = -1; }
      if (bus.dist < 0) { bus.dist = 0; bus.dir = 1; }
      let seg = bus.segs[0];
      for (const s of bus.segs) { if (bus.dist >= s.acc) seg = s; }
      const t = seg.d ? (bus.dist - seg.acc) / seg.d : 0;
      bus.m.setLatLng(lerp(seg.a, seg.b, Math.max(0, Math.min(1, t))));
    });
    requestAnimationFrame(animate);
  }

  const layers = { heat, routes: routeGroup, buses: busGroup };
  Object.values(layers).forEach((l) => l.addTo(map));
  animate();

  document.getElementById('mapToggles').addEventListener('click', (e) => {
    const btn = e.target.closest('.mt-btn'); if (!btn) return;
    const key = btn.dataset.layer; const on = btn.classList.toggle('active');
    if (on) layers[key].addTo(map); else map.removeLayer(layers[key]);
  });

  const ro = new IntersectionObserver((es) => {
    es.forEach((en) => { if (en.isIntersecting) { setTimeout(() => map.invalidateSize(), 120); } });
  }, { threshold: 0.05 });
  ro.observe(mapEl);
  window.addEventListener('resize', () => map.invalidateSize());
  setTimeout(() => map.invalidateSize(), 500);
})();
