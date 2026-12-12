/* ==========================================================
   app.js · Lógica de la app: estados, cálculos, ficha, escenas y retos
   ========================================================== */
const UMBRAL = 2000;                         // Reto 2: límite de potencia (W)
let seleccion = null;

/* ---------- utilidades ---------- */
const fmtW = n => n.toLocaleString('es-CL') + ' W';
const fmtT = n => n.toFixed(1).replace('.', ',');

/* ---------- cálculos de potencia ---------- */
function potObj(o) {
  if (o.tipo === 'LUM') return o.on ? 36 : 0;
  if (o.tipo === 'AAC') return o.on ? 1200 : 0;
  if (o.tipo === 'TAB') return 0;
  return TIPOS[o.tipo].w;                    // sensores y lectores siempre activos
}
const potRec   = r => OBJ.filter(o => o.rec === r).reduce((s, o) => s + potObj(o), 0);
const potTotal = () => OBJ.reduce((s, o) => s + potObj(o), 0);
const lucesOn  = () => OBJ.filter(o => o.tipo === 'LUM' && o.on).length;
const airesOn  = () => OBJ.filter(o => o.tipo === 'AAC' && o.on).length;

/* ---------- ficha técnica (8 campos del formato estándar) ---------- */
function estadoTexto(o) {
  switch (o.tipo) {
    case 'LUM': return o.on ? 'Encendida' : 'Apagada';
    case 'PIR': return o.presencia ? 'Con presencia' : 'Sin presencia';
    case 'TEM': return fmtT(o.temp) + ' °C';
    case 'AAC': return (o.on ? 'Encendido' : 'Apagado') + `, consigna ${o.consigna} °C`;
    case 'LAC': return o.acceso ? `En línea · último acceso ${o.acceso}` : 'En línea · sin accesos registrados';
    case 'TAB': return fmtW(potTotal());
  }
}
function fichaHTML(o) {
  const t = TIPOS[o.tipo];
  const filas = [
    ['Código', o.code],
    ['Objeto y recinto', `${t.nombre}, ${REC[o.rec].nombre}`],
    ['Marca / modelo', t.modelo],
    ['Características eléctricas', t.elec],
    ['Característica principal', t.princ],
    ['Comunicación', t.com],
    ['Montaje', t.montaje],
    ['Estado actual', estadoTexto(o)]
  ];
  let h = '<table>' + filas.map((f, i) => `<tr class="${i === 7 ? 'vivo' : ''}"><th>${f[0]}</th><td>${f[1]}</td></tr>`).join('') + '</table>';
  h += '<div class="acciones">';
  if (o.tipo === 'LUM') h += `<button data-a="tog">${o.on ? 'Apagar' : 'Encender'}</button>`;
  if (o.tipo === 'AAC') h += `<button data-a="tog">${o.on ? 'Apagar' : 'Encender'}</button><button data-a="menos">Consigna −</button><button data-a="mas">Consigna +</button>`;
  if (o.tipo === 'PIR') h += `<button data-a="tog">Simular ${o.presencia ? 'salida' : 'entrada'} de una persona</button>`;
  if (o.tipo === 'LAC') h += '<button data-a="acc">Simular acceso</button>';
  return h + '</div>';
}
const fichaDiv = document.getElementById('fichaCuerpo');
fichaDiv.addEventListener('click', e => {
  const b = e.target.closest('button[data-a]');
  if (!b || !seleccion) return;
  const a = b.dataset.a;
  if (a === 'tog') { if (seleccion.tipo === 'PIR') seleccion.presencia = !seleccion.presencia; else seleccion.on = !seleccion.on; }
  if (a === 'mas')   seleccion.consigna = Math.min(30, seleccion.consigna + 1);
  if (a === 'menos') seleccion.consigna = Math.max(18, seleccion.consigna - 1);
  if (a === 'acc') { const d = new Date(); seleccion.acceso = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); }
  actualizar();
});

/* ---------- interacción con el plano ---------- */
function clicObjeto(o) {
  if (o.tipo === 'LUM') o.on = !o.on;        // Función 2: el clic en una luminaria cambia su estado
  seleccion = o;                              // Función 3: el clic en cualquier objeto abre su ficha
  actualizar();
}

/* ---------- escenas ---------- */
document.getElementById('btnCerrar').onclick = () => {          // Función 7: Cerrar oficina
  OBJ.forEach(o => { if (o.tipo === 'LUM' || o.tipo === 'AAC') o.on = false; });
  actualizar();
};
document.getElementById('btnReunion').onclick = () => {         // Reto 6: Modo reunión
  OBJ.filter(o => o.rec === 'R3' && (o.tipo === 'LUM' || o.tipo === 'AAC')).forEach(o => o.on = true);
  actualizar();
};
document.getElementById('chkCodigos').onchange = () => pintarPlano(seleccion, mostrarCodigos());
const mostrarCodigos = () => document.getElementById('chkCodigos').checked;

/* ---------- actualización general ---------- */
function actualizar() {
  const total = potTotal();
  document.getElementById('kLuces').textContent = String(lucesOn()).padStart(2, '0');
  document.getElementById('kAires').textContent = airesOn();
  document.getElementById('kPot').textContent = total.toLocaleString('es-CL');
  document.getElementById('kBarra').style.width = Math.min(100, total / 3000 * 100) + '%';

  // Reto 2: alerta roja si la potencia total supera 2.000 W
  const alta = total > UMBRAL;
  const al = document.getElementById('alerta');
  al.classList.toggle('activa', alta);
  al.textContent = alta ? `Cuenta alta: la potencia total es ${fmtW(total)} y supera el límite de ${fmtW(UMBRAL)}.` : '';
  document.getElementById('kPotBox').classList.toggle('alta', alta);
  document.getElementById('led').classList.toggle('alerta', alta);
  document.getElementById('estadoTxt').textContent = alta ? 'Potencia sobre el límite' : 'Sistema normal';

  pintarPlano(seleccion, mostrarCodigos());
  fichaDiv.classList.toggle('vacio', !seleccion);
  fichaDiv.innerHTML = seleccion ? fichaHTML(seleccion) : 'Seleccione un objeto del plano para ver su ficha.';
  actualizarGraficos();
}

/* ---------- temperatura simulada ----------
   Con el aire encendido la temperatura baja hacia la consigna; apagado, sube hacia 26 °C. */
setInterval(() => {
  OBJ.filter(o => o.tipo === 'TEM').forEach(t => {
    const aire = OBJ.find(a => a.tipo === 'AAC' && a.rec === t.rec);
    const meta = aire && aire.on ? aire.consigna : 26;
    if (Math.abs(t.temp - meta) > 0.05) t.temp += Math.sign(meta - t.temp) * 0.1;
  });
  pintarPlano(seleccion, mostrarCodigos());
  if (seleccion && seleccion.tipo === 'TEM') fichaDiv.innerHTML = fichaHTML(seleccion);
}, 2000);

/* ---------- exportar plano (para la Figura 1 del informe) ---------- */
document.getElementById('btnSvg').onclick = () => {
  const clon = svg.cloneNode(true);
  clon.setAttribute('xmlns', NS);
  clon.setAttribute('width', '2024'); clon.setAttribute('height', '1624');
  clon.querySelectorAll('.ring').forEach(r => r.remove());
  clon.querySelectorAll('text').forEach(t => { if (t.style.display === 'none') t.remove(); });
  const blob = new Blob(['<?xml version="1.0" encoding="UTF-8"?>\n' + clon.outerHTML], { type: 'image/svg+xml' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = 'plano_oficina.svg'; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
};

/* ---------- inicio ---------- */
document.getElementById('pieTxt').textContent =
  `${PROYECTO.asignatura} · Evaluación Sumativa 3 · Grupo ${PROYECTO.grupo} · ${PROYECTO.fecha}`;
dibujarPlano(clicObjeto);
crearGraficos();
actualizar();
