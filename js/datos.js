/* ==========================================================
   datos.js · Datos del proyecto, recintos e inventario
   Los valores salen de las Tablas 1, 3 y 6 del informe.
   ========================================================== */

/* Completar con los datos del grupo (aparecen en el cajetín del plano) */
const PROYECTO = {
  cliente:   'Cooperativa Eléctrica Los Aromos',
  titulo:    'Sistema de control inmótico',
  asignatura:'Domótica e Inmótica (EARS42)',
  grupo:     'N°',
  fecha:     '11/12/2026'
};

const S = 60;   // píxeles por metro en el plano

/* Recintos: posición (x, y) de la esquina superior izquierda y medidas, en metros */
const REC = {
  R1: { nombre: 'Recepción',         x: 0,  y: 6, w: 5, h: 4 },
  R2: { nombre: 'Oficina abierta',   x: 0,  y: 0, w: 8, h: 6 },
  R3: { nombre: 'Sala de reuniones', x: 10, y: 0, w: 5, h: 4 },
  R4: { nombre: 'Gerencia',          x: 11, y: 6, w: 4, h: 4 },
  R5: { nombre: 'Sala técnica',      x: 6,  y: 7, w: 2, h: 3 }
};

/* Especificaciones técnicas por tipo de objeto (Tabla 6 del informe) */
const TIPOS = {
  LUM: { nombre: 'Luminaria LED',         w: 36,   modelo: 'Panel LED 60×60 genérico',               elec: '36 W, 220 V',    princ: '3.600 lm, 4.000 K',                          com: 'DALI',                montaje: 'Cielo falso, embutido' },
  PIR: { nombre: 'Sensor de presencia',   w: 1,    modelo: 'Sensor PIR de techo 360° genérico',      elec: '1 W, 24 V CC',   princ: 'Alcance 6 m, ángulo 360°',                   com: 'KNX',                 montaje: 'Cielo falso, sobrepuesto' },
  TEM: { nombre: 'Sensor de temperatura', w: 1,    modelo: 'Sensor de temperatura de muro genérico', elec: '1 W, 24 V CC',   princ: 'Rango 0 a 50 °C, precisión ±0,5 °C',         com: 'KNX',                 montaje: 'Muro, a 1,5 m del piso' },
  AAC: { nombre: 'Aire acondicionado',    w: 1200, modelo: 'Split inverter 12.000 BTU/h genérico',   elec: '1.200 W, 220 V', princ: 'Consigna ajustable de 18 a 30 °C',           com: 'KNX (por pasarela)',  montaje: 'Muro, unidad interior a 2,2 m del piso' },
  LAC: { nombre: 'Lector de acceso',      w: 6,    modelo: 'Lector RFID 125 kHz genérico',           elec: '6 W, 12 V CC',   princ: 'Lectura de tarjeta a 5 cm',                  com: 'Wi-Fi',               montaje: 'Muro, junto a la puerta, a 1,2 m del piso' },
  TAB: { nombre: 'Tablero con medidor',   w: 0,    modelo: 'Tablero con medidor de energía genérico',elec: '220 V, 50 Hz',   princ: 'Medición de potencia total de 0 a 5.000 W',  com: 'Modbus RTU (RS-485)', montaje: 'Muro, sobrepuesto, a 1,5 m del piso' }
};

/* Inventario: [tipo, recinto, x, y] con la posición en metros (Tabla 3 del informe) */
const LISTA = [
  ['LUM','R1',1.5,7.5],  ['LUM','R1',3.5,7.5],
  ['LUM','R2',2,1.5],    ['LUM','R2',6,1.5],   ['LUM','R2',2,4.5],   ['LUM','R2',6,4.5],
  ['LUM','R3',11.5,1.5], ['LUM','R3',13.5,1.5],
  ['LUM','R4',13,8],     ['LUM','R5',7,8.5],
  ['PIR','R1',2.5,8.8],  ['PIR','R2',4,3],     ['PIR','R3',12.5,3],
  ['TEM','R3',14.8,2],   ['TEM','R4',14.8,8],
  ['AAC','R3',12.5,0.2], ['AAC','R4',13,9.8],
  ['LAC','R1',3.6,9.8],  ['LAC','R4',13.2,6.2],
  ['TAB','R5',6.4,9]
];

/* Genera los objetos con su código tipo-recinto-número (ej.: LUM-R2-03) */
const contador = {};
const OBJ = LISTA.map(([tipo, rec, x, y]) => {
  contador[tipo + rec] = (contador[tipo + rec] || 0) + 1;
  const n = String(contador[tipo + rec]).padStart(2, '0');
  return { code: `${tipo}-${rec}-${n}`, tipo, rec, x, y,
           on: false, presencia: false, temp: 24, consigna: 22, acceso: null };
});
const porCodigo = c => OBJ.find(o => o.code === c);

/* Estado inicial simulado */
['LUM-R1-01', 'LUM-R2-01', 'LUM-R2-02', 'LUM-R4-01'].forEach(c => porCodigo(c).on = true);
porCodigo('PIR-R2-01').presencia = true;
porCodigo('TEM-R3-01').temp = 25.5;
porCodigo('TEM-R4-01').temp = 24.0;
porCodigo('LAC-R1-01').acceso = '08:12';
porCodigo('LAC-R4-01').acceso = '09:05';
