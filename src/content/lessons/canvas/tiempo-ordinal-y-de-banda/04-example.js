const INTERVALOS = [
  { ms: 1000,        nombre: 'segundo', paso: (d, n) => d.setSeconds(d.getSeconds() + n) },
  { ms: 60e3,        nombre: 'minuto',  paso: (d, n) => d.setMinutes(d.getMinutes() + n) },
  { ms: 3600e3,      nombre: 'hora',    paso: (d, n) => d.setHours(d.getHours() + n) },
  { ms: 864e5,       nombre: 'dia',     paso: (d, n) => d.setDate(d.getDate() + n) },
  { ms: 6048e5,      nombre: 'semana',  paso: (d, n) => d.setDate(d.getDate() + 7 * n) },
  { ms: 2629746e3,   nombre: 'mes',     paso: (d, n) => d.setMonth(d.getMonth() + n) },
  { ms: 31556952e3,  nombre: 'anio',    paso: (d, n) => d.setFullYear(d.getFullYear() + n) },
];

function marcasTiempo(d0, d1, objetivo = 8) {
  const span = +d1 - +d0;
  const idealMs = span / objetivo;
  const iv = INTERVALOS.reduce((a, b) =>
    Math.abs(b.ms - idealMs) < Math.abs(a.ms - idealMs) ? b : a);
  const n = Math.max(1, Math.round(idealMs / iv.ms));

  const marcas = [];
  const cur = new Date(d0);
  // Alinear al comienzo de la unidad
  if (iv.nombre !== 'segundo') cur.setMilliseconds(0);
  if (['hora','dia','semana','mes','anio'].includes(iv.nombre)) { cur.setSeconds(0); cur.setMinutes(0); }
  if (['dia','semana','mes','anio'].includes(iv.nombre)) cur.setHours(0);
  if (['mes','anio'].includes(iv.nombre)) cur.setDate(1);
  if (iv.nombre === 'anio') cur.setMonth(0);

  while (+cur <= +d1) {
    if (+cur >= +d0) marcas.push(new Date(cur));
    iv.paso(cur, n);
  }
  return { marcas, unidad: iv.nombre };
}
