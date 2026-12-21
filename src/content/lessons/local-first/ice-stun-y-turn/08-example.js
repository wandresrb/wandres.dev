// El coste del ultimo escalon, estimado sin misterio
const sesiones = 10_000;             // sesiones al mes
const fraccionRelevada = 0.15;       // las que no logran camino directo
const minutosPorSesion = 40;
const kbPorSegundo = 8;              // sincronizacion ligera, no video

const mb = sesiones * fraccionRelevada * minutosPorSesion * 60 * kbPorSegundo / 1024;
// El servidor cuenta el trafico dos veces: entra y sale.
const gbFacturados = (mb * 2) / 1024;
