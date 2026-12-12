/* ==========================================================
   plano.js · Dibujo del plano de planta (SVG)
   Muros, puertas, mobiliario, cotas, cajetín y objetos inmóticos.
   ========================================================== */
const NS = 'http://www.w3.org/2000/svg';
const FUENTE = '"Arial Narrow", Arial, sans-serif';
const svg = document.getElementById('plano');
const m = v => v * S;                       // metros -> píxeles

const COL = { muro:'#1d1d1d', mueble:'#7b8189', muebleRelleno:'#f6f6f4', cota:'#444', piso:'#fdfdfc' };

function el(tag, attrs, parent) {
  const e = document.createElementNS(NS, tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  if (parent) parent.appendChild(e);
  return e;
}
function txt(parent, x, y, s, attrs = {}) {
  const t = el('text', Object.assign({ x, y, 'font-family': FUENTE, 'font-size': 10, fill: '#222' }, attrs), parent);
  t.textContent = s;
  return t;
}
function linea(parent, x1, y1, x2, y2, attrs = {}) {
  return el('line', Object.assign({ x1, y1, x2, y2, stroke: COL.cota, 'stroke-width': 0.8 }, attrs), parent);
}

/* ---------- capas (el orden define qué queda encima) ---------- */
const capas = {};
['piso','muebles','muros','puertas','rotulos','cotas','objetos','marco'].forEach(n => capas[n] = el('g', { id: 'capa-' + n }, svg));

/* ---------- piso ---------- */
function dibujarPiso() {
  const defs = el('defs', {}, svg);
  const pat = el('pattern', { id: 'baldosa', width: 30, height: 30, patternUnits: 'userSpaceOnUse' }, defs);
  el('rect', { width: 30, height: 30, fill: '#eceeef' }, pat);
  el('path', { d: 'M30 0V30H0', fill: 'none', stroke: '#d3d7db', 'stroke-width': 0.6 }, pat);
  el('rect', { x: 0, y: 0, width: m(15), height: m(10), fill: 'url(#baldosa)' }, capas.piso);
  for (const r of Object.values(REC))
    el('rect', { x: m(r.x), y: m(r.y), width: m(r.w), height: m(r.h), fill: COL.piso }, capas.piso);
}

/* ---------- muros y puertas ---------- */
const PUERTAS = [   // h: bisagra, d: dirección del vano, s: sentido de apertura (1 m de ancho)
  { h:[2,10],   d:[1,0], s:[0,-1] },   // acceso principal (Recepción, muro sur)
  { h:[5,7.5],  d:[0,1], s:[-1,0] },   // Recepción -> circulación
  { h:[8,2.5],  d:[0,1], s:[1,0]  },   // Oficina abierta -> pasillo
  { h:[10,1.5], d:[0,1], s:[-1,0] },   // Sala de reuniones -> pasillo
  { h:[11.5,6], d:[1,0], s:[0,-1] },   // Gerencia -> pasillo
  { h:[8,7.5],  d:[0,1], s:[1,0]  }    // Sala técnica -> pasillo
];
function dibujarMuros() {
  el('rect', { x: 0, y: 0, width: m(15), height: m(10), fill: 'none', stroke: COL.muro, 'stroke-width': 10 }, capas.muros);
  for (const r of Object.values(REC))
    el('rect', { x: m(r.x), y: m(r.y), width: m(r.w), height: m(r.h), fill: 'none', stroke: COL.muro, 'stroke-width': 6 }, capas.muros);
}
function dibujarPuertas() {
  PUERTAS.forEach(({ h, d, s }) => {
    const [hx, hy] = h.map(m), [dx, dy] = d, [sx, sy] = s;
    const fin = [hx + dx * S, hy + dy * S], hoja = [hx + sx * S, hy + sy * S];
    linea(capas.puertas, hx, hy, fin[0], fin[1], { stroke: '#fff', 'stroke-width': 12 });          // vano
    linea(capas.puertas, hx, hy, hoja[0], hoja[1], { stroke: COL.muro, 'stroke-width': 1.6 });      // hoja abierta
    const barrido = (sx * dy - sy * dx) > 0 ? 1 : 0;
    el('path', { d: `M${hoja[0]} ${hoja[1]} A${S} ${S} 0 0 ${barrido} ${fin[0]} ${fin[1]}`,
                 fill: 'none', stroke: '#8a9096', 'stroke-width': 0.8, 'stroke-dasharray': '3 2' }, capas.puertas);
  });
}

/* ---------- mobiliario (dibujado en metros) ---------- */
const g = () => capas.muebles;
function caja(x, y, w, h, attrs = {}) {
  return el('rect', Object.assign({ x: m(x), y: m(y), width: m(w), height: m(h),
    fill: COL.muebleRelleno, stroke: COL.mueble, 'stroke-width': 1 }, attrs), g());
}
function silla(cx, cy) {
  caja(cx - 0.2, cy - 0.2, 0.4, 0.4, { rx: 5 });
  el('line', { x1: m(cx - 0.15), y1: m(cy + 0.2), x2: m(cx + 0.15), y2: m(cy + 0.2), stroke: COL.mueble, 'stroke-width': 2.2 }, g());
}
function escritorio(x, y, w, h, respaldo) {            // respaldo: 'n' o 's' (lado donde va el monitor)
  caja(x, y, w, h);
  const my = respaldo === 'n' ? y + 0.08 : y + h - 0.2;
  caja(x + w / 2 - 0.22, my, 0.44, 0.12, { fill: '#cfd4d8' });
}
function planta(cx, cy, r = 0.22) {
  el('circle', { cx: m(cx), cy: m(cy), r: m(r), fill: '#e5eee0', stroke: '#7d9473', 'stroke-width': 1 }, g());
  [[-0.08,-0.06],[0.07,-0.05],[0,0.09]].forEach(([dx, dy]) =>
    el('circle', { cx: m(cx + dx), cy: m(cy + dy), r: m(r * 0.4), fill: '#c9dcc0', stroke: '#7d9473', 'stroke-width': 0.6 }, g()));
}
function nota(x, y, s, attrs = {}) {
  txt(g(), m(x), m(y), s, Object.assign({ 'font-size': 8, fill: '#80868d', 'font-style': 'italic', 'text-anchor': 'middle' }, attrs));
}
function dibujarMobiliario() {
  /* R1 Recepción */
  caja(0.5, 6.55, 2.4, 0.65); caja(1.5, 6.62, 0.44, 0.12, { fill: '#cfd4d8' });
  silla(1.7, 6.3); nota(2.45, 7.08, 'Mostrador', { 'text-anchor': 'middle' });
  caja(0.25, 9.2, 1.6, 0.55, { fill: '#e9ecee' }); caja(0.25, 9.65, 1.6, 0.1, { fill: '#d6dadd' }); nota(1.05, 9.5, 'Sofá');
  planta(4.6, 9.5);

  /* R2 Oficina abierta: 4 puestos junto al muro norte y 4 junto al muro sur */
  [0.6, 2.4, 4.3, 6.1].forEach(x => {
    escritorio(x, 0.2, 1.4, 0.7, 'n'); silla(x + 0.7, 1.2);
    escritorio(x, 5.15, 1.4, 0.7, 's'); silla(x + 0.7, 4.8);
  });
  caja(0.12, 2.4, 0.5, 1.2); nota(0.37, 3.0, 'Arch.', { 'font-size': 7 });
  planta(7.6, 4.5);

  /* R3 Sala de reuniones */
  caja(11.0, 1.0, 3.0, 1.4, { rx: 12 }); nota(12.5, 2.2, 'Mesa de reuniones');
  [11.3, 12.1, 12.9, 13.7].forEach(x => { silla(x, 0.72); silla(x, 2.68); });
  caja(14.0, 0.1, 0.8, 0.12, { fill: '#555', stroke: '#333' });     // pantalla en muro norte
  planta(14.6, 3.6);

  /* R4 Gerencia */
  caja(11.15, 7.0, 0.75, 1.8); nota(11.52, 7.9, 'Escritorio', { transform: `rotate(-90 ${m(11.52)} ${m(7.9)})` });
  silla(12.5, 7.9);
  el('circle', { cx: m(14.0), cy: m(7.0), r: m(0.35), fill: COL.muebleRelleno, stroke: COL.mueble, 'stroke-width': 1 }, g());
  silla(13.35, 7.0); silla(14.0, 6.4);
  caja(11.15, 9.62, 1.2, 0.28); planta(14.6, 9.5);

  /* R5 Sala técnica */
  caja(6.12, 7.05, 1.76, 0.28); nota(7.0, 7.27, 'Estante', { 'font-size': 7 });
  caja(7.2, 9.2, 0.65, 0.7);
  [9.4, 9.55, 9.7].forEach(y => el('line', { x1: m(7.25), y1: m(y), x2: m(7.8), y2: m(y), stroke: COL.mueble, 'stroke-width': 0.8 }, g()));
  nota(7.52, 9.12, 'Rack', { 'font-size': 7 });

  /* Pasillo: extintor */
  el('circle', { cx: m(8.2), cy: m(9.75), r: 7, fill: '#e2001a', stroke: '#8e0010', 'stroke-width': 1 }, g());
  txt(g(), m(8.2), m(9.75) + 3, 'E', { 'text-anchor': 'middle', 'font-size': 9, 'font-weight': 700, fill: '#fff' });
}

/* ---------- rótulos de recintos ---------- */
function dibujarRotulos() {
  const pos = {   // [x, y, ancla] en metros
    R1: [4.9, 6.35, 'end'], R2: [4.7, 3.35, 'start'], R3: [10.2, 3.78, 'start'],
    R4: [11.2, 6.5, 'start'], R5: [6.1, 7.62, 'start']
  };
  for (const [k, r] of Object.entries(REC)) {
    const [x, y, a] = pos[k];
    const peq = k === 'R5';
    txt(capas.rotulos, m(x), m(y), `${k} · ${r.nombre.toUpperCase()}`, { 'text-anchor': a, 'font-size': peq ? 8 : 10.5, 'font-weight': 700, fill: '#2b2f33' });
    txt(capas.rotulos, m(x), m(y) + (peq ? 9 : 12), `${(r.w * r.h).toFixed(0)} m²`, { 'text-anchor': a, 'font-size': peq ? 8 : 9.5, fill: '#5b6168' });
  }
  txt(capas.rotulos, m(9), m(5.2), 'PASILLO', { 'text-anchor': 'middle', 'font-size': 10, fill: '#8a9096', 'font-weight': 700,
      transform: `rotate(-90 ${m(9)} ${m(5.2)})` });
  txt(capas.rotulos, m(2.5), m(10) + 22, 'ACCESO PRINCIPAL', { 'text-anchor': 'middle', 'font-size': 9.5, 'font-weight': 700, fill: '#2b2f33' });
}

/* ---------- cotas (en metros) ---------- */
function marca(parent, x, y) { linea(parent, x - 4, y + 4, x + 4, y - 4, { 'stroke-width': 1.2 }); }
function cotaH(x1, x2, y, etiqueta, yExt) {
  const c = capas.cotas;
  linea(c, x1, y, x2, y);
  [x1, x2].forEach(x => { linea(c, x, yExt, x, y - 4, { 'stroke-width': 0.5, stroke: '#888' }); marca(c, x, y); });
  txt(c, (x1 + x2) / 2, y - 4, etiqueta, { 'text-anchor': 'middle', 'font-size': 10 });
}
function cotaV(y1, y2, x, etiqueta, xExt) {
  const c = capas.cotas;
  linea(c, x, y1, x, y2);
  [y1, y2].forEach(y => { linea(c, xExt, y, x - 4, y, { 'stroke-width': 0.5, stroke: '#888' }); marca(c, x, y); });
  txt(c, x - 4, (y1 + y2) / 2, etiqueta, { 'text-anchor': 'middle', 'font-size': 10, transform: `rotate(-90 ${x - 4} ${(y1 + y2) / 2})` });
}
function dibujarCotas() {
  cotaH(m(0),  m(8),  -22, '8,00', -4);  cotaH(m(8), m(10), -22, '2,00', -4);  cotaH(m(10), m(15), -22, '5,00', -4);
  cotaH(m(0),  m(15), -40, '15,00', -26);
  cotaV(m(0),  m(6),  -22, '6,00', -4);  cotaV(m(6), m(10), -22, '4,00', -4);
  cotaV(m(0),  m(10), -40, '10,00', -26);
}

/* ---------- cajetín, escala gráfica y norte ---------- */
function dibujarMarco() {
  const c = capas.marco, x0 = 330, y0 = 664, w = 570, h = 82;
  el('rect', { x: x0, y: y0, width: w, height: h, fill: '#fff', stroke: '#222', 'stroke-width': 1.5 }, c);
  linea(c, x0, y0 + 28, x0 + w, y0 + 28, { stroke: '#222' });
  linea(c, x0, y0 + 54, x0 + w, y0 + 54, { stroke: '#222' });
  txt(c, x0 + 10, y0 + 19, `${PROYECTO.cliente.toUpperCase()} · ${PROYECTO.titulo}`, { 'font-size': 13, 'font-weight': 700 });
  txt(c, x0 + 10, y0 + 46, 'Planta general · Distribución de objetos inmóticos', { 'font-size': 12 });
  const celdas = [`Fecha: ${PROYECTO.fecha}`, 'Hoja 1/1', 'Cotas en metros', `Grupo ${PROYECTO.grupo}`];
  const cw = w / celdas.length;
  celdas.forEach((t, i) => {
    if (i) linea(c, x0 + cw * i, y0 + 54, x0 + cw * i, y0 + h, { stroke: '#222' });
    txt(c, x0 + cw * i + 10, y0 + 73, t, { 'font-size': 11 });
  });
  // escala gráfica de 5 m
  txt(c, 0, 678, 'Escala gráfica', { 'font-size': 10, 'font-weight': 700 });
  for (let i = 0; i < 5; i++) {
    el('rect', { x: m(i), y: 686, width: S, height: 8, fill: i % 2 ? '#fff' : '#222', stroke: '#222', 'stroke-width': 1 }, c);
    txt(c, m(i), 708, String(i), { 'text-anchor': 'middle', 'font-size': 9.5 });
  }
  txt(c, m(5), 708, '5 m', { 'text-anchor': 'middle', 'font-size': 9.5 });
  // norte
  el('polygon', { points: '936,30 928,62 936,56 944,62', fill: '#222' }, c);
  el('circle', { cx: 936, cy: 48, r: 22, fill: 'none', stroke: '#222', 'stroke-width': 1 }, c);
  txt(c, 936, 24, 'N', { 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 700 });
}

/* ---------- objetos inmóticos ---------- */
function dibujarObjetos(alClic) {
  capas.objetos.innerHTML = '';
  OBJ.forEach(o => {
    const px = m(o.x), py = m(o.y);
    const gr = el('g', { class: 'obj', tabindex: 0, role: 'button', 'data-code': o.code, 'aria-label': `${o.code}, ${TIPOS[o.tipo].nombre}` }, capas.objetos);
    el('title', {}, gr).textContent = `${o.code} · ${TIPOS[o.tipo].nombre}`;
    const letra = (s, extra = {}) => txt(gr, px, py + 3.5, s, Object.assign({ 'text-anchor': 'middle', 'font-size': 9, 'font-weight': 700, fill: '#fff', 'pointer-events': 'none' }, extra));
    switch (o.tipo) {
      case 'LUM':
        el('circle', { class: 'ring', cx: px, cy: py, r: 16 }, gr);
        o._forma = el('circle', { cx: px, cy: py, r: 9, stroke: '#333', 'stroke-width': 1.3 }, gr);
        linea(gr, px - 6.4, py - 6.4, px + 6.4, py + 6.4, { stroke: '#333', 'stroke-width': 1.1 });
        linea(gr, px - 6.4, py + 6.4, px + 6.4, py - 6.4, { stroke: '#333', 'stroke-width': 1.1 });
        break;
      case 'PIR':
        el('circle', { class: 'ring', cx: px, cy: py + 2, r: 16 }, gr);
        o._forma = el('polygon', { points: `${px},${py - 10} ${px + 10},${py + 8} ${px - 10},${py + 8}`, stroke: '#1b3d1d', 'stroke-width': 1.3 }, gr);
        letra('P', { y: py + 6.5, 'font-size': 8 });
        break;
      case 'TEM':
        el('circle', { class: 'ring', cx: px, cy: py, r: 16 }, gr);
        o._forma = el('polygon', { points: `${px},${py - 10} ${px + 10},${py} ${px},${py + 10} ${px - 10},${py}`, fill: '#ef6c00', stroke: '#8a3e00', 'stroke-width': 1.3 }, gr);
        letra('T');
        break;
      case 'AAC':
        el('rect', { class: 'ring', x: px - 26, y: py - 13, width: 52, height: 26, rx: 3 }, gr);
        o._forma = el('rect', { x: px - 22, y: py - 8, width: 44, height: 16, stroke: '#01579b', 'stroke-width': 1.3 }, gr);
        letra('AC', { 'font-size': 9 });
        break;
      case 'LAC':
        el('circle', { class: 'ring', cx: px, cy: py, r: 15 }, gr);
        o._forma = el('rect', { x: px - 8, y: py - 8, width: 16, height: 16, fill: '#6a1b9a', stroke: '#38006b', 'stroke-width': 1.3 }, gr);
        letra('A');
        break;
      case 'TAB':
        el('rect', { class: 'ring', x: px - 18, y: py - 18, width: 36, height: 36, rx: 3 }, gr);
        o._forma = el('rect', { x: px - 12, y: py - 12, width: 24, height: 24, fill: '#e2001a', stroke: '#7d000e', 'stroke-width': 1.3 }, gr);
        letra('M', { 'font-size': 12 });
        break;
    }
    // etiquetas dinámicas
    if (o.tipo === 'TEM') o._etq = txt(gr, px - 15, py + 3.5, '', { 'text-anchor': 'end', 'font-size': 10.5, 'font-weight': 700, fill: '#8a3e00' });
    if (o.tipo === 'AAC') o._etq = txt(gr, px + (o.x > 14 ? -30 : 30), py + 3.5, '', { 'text-anchor': o.x > 14 ? 'end' : 'start', 'font-size': 10.5, 'font-weight': 700, fill: '#01579b' });
    o._cod = txt(gr, px, py + (o.tipo === 'TAB' ? 32 : o.tipo === 'AAC' ? -17 : -15), o.code, { 'text-anchor': 'middle', 'font-size': 8, 'font-weight': 700, fill: '#111', stroke: '#fff', 'stroke-width': 2.4, 'paint-order': 'stroke' });
    o._g = gr;
    gr.addEventListener('click', () => alClic(o));
    gr.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); alClic(o); } });
  });
}

function pintarPlano(seleccion, mostrarCodigos) {
  OBJ.forEach(o => {
    let fill = null;
    if (o.tipo === 'LUM') fill = o.on ? '#ffc107' : '#c4c7ca';
    if (o.tipo === 'PIR') fill = o.presencia ? '#2e7d32' : '#9e9e9e';
    if (o.tipo === 'AAC') fill = o.on ? '#29b6f6' : '#9e9e9e';
    if (fill) o._forma.setAttribute('fill', fill);
    if (o._etq) o._etq.textContent = o.tipo === 'TEM' ? fmtT(o.temp) + ' °C' : (o.on ? `ON ${o.consigna} °C` : 'OFF');
    o._cod.style.display = (mostrarCodigos || seleccion === o) ? '' : 'none';
    o._g.classList.toggle('sel', seleccion === o);
  });
}

function dibujarPlano(alClic) {
  dibujarPiso(); dibujarMobiliario(); dibujarMuros(); dibujarPuertas();
  dibujarRotulos(); dibujarCotas(); dibujarObjetos(alClic); dibujarMarco();
}
