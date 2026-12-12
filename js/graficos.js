/* ==========================================================
   graficos.js · Gráficos con Chart.js
   ========================================================== */
const HORAS   = ['08:00','09:00','10:00','11:00','12:00','13:00','14:00','15:00','16:00','17:00','18:00'];
const LUCES_H = [3, 6, 10, 10, 10, 7, 10, 10, 10, 6, 3];   // luminarias encendidas por hora (simulado)
const AIRES_H = [0, 0, 1, 2, 2, 1, 2, 2, 1, 1, 0];         // aires encendidos por hora (simulado)
const W_SENSORES = OBJ.filter(o => !['LUM','AAC','TAB'].includes(o.tipo))
                      .reduce((s, o) => s + TIPOS[o.tipo].w, 0);          // 17 W siempre activos
const KWH = HORAS.map((_, i) => +((LUCES_H[i] * 36 + AIRES_H[i] * 1200 + W_SENSORES) / 1000).toFixed(3));

let cBarras = null, cLinea = null;

function crearGraficos() {
  if (typeof Chart === 'undefined') {
    document.querySelectorAll('.grafico').forEach(b => b.innerHTML = '<p>No se pudo cargar Chart.js. Revise la conexión a internet.</p>');
    return;
  }
  Chart.defaults.font.family = '"Segoe UI", Roboto, Arial, sans-serif';
  Chart.defaults.color = '#33414d';

  cBarras = new Chart(document.getElementById('cBarras'), {
    type: 'bar',
    data: { labels: Object.keys(REC).map(k => `${k} ${REC[k].nombre}`),
            datasets: [{ label: 'Potencia actual (W)', data: [0,0,0,0,0], backgroundColor: '#4a5a68', borderColor: '#2b3640', borderWidth: 1 }] },
    options: { responsive: true, maintainAspectRatio: false, animation: { duration: 200 },
      plugins: { legend: { display: false } },
      scales: { y: { beginAtZero: true, suggestedMax: 1400, title: { display: true, text: 'Potencia (W)' }, grid: { color: '#d5dade' } },
                x: { grid: { display: false } } } }
  });

  cLinea = new Chart(document.getElementById('cLinea'), {
    type: 'line',
    data: { labels: HORAS, datasets: [
      { label: 'Consumo simulado del día (kWh)', data: KWH, borderColor: '#e2001a', backgroundColor: 'rgba(226,0,26,.07)', fill: true, tension: 0.2, pointRadius: 3, borderWidth: 2 },
      { label: 'Potencia actual (kW)', data: HORAS.map(() => 0), borderColor: '#2b3640', borderDash: [6, 4], pointRadius: 0, borderWidth: 1.5 }
    ] },
    options: { responsive: true, maintainAspectRatio: false, animation: { duration: 200 },
      plugins: { legend: { position: 'bottom' } },
      scales: { y: { beginAtZero: true, title: { display: true, text: 'kWh por hora' }, grid: { color: '#d5dade' } },
                x: { title: { display: true, text: 'Hora del día' }, grid: { color: '#e4e8eb' } } } }
  });
}

function actualizarGraficos() {
  if (cBarras) {
    cBarras.data.datasets[0].data = Object.keys(REC).map(potRec);
    cBarras.update();
  }
  if (cLinea) {
    const kw = +(potTotal() / 1000).toFixed(3);
    cLinea.data.datasets[1].data = HORAS.map(() => kw);
    cLinea.update();
  }
}
