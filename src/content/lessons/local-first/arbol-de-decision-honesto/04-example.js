// Sintoma medible: cuanto se paga antes de poder responder algo util.
const t0 = performance.now();
await inicializarAlmacen();
const listo = performance.now() - t0;

const t1 = performance.now();
await primeraConsultaReal();
const consulta = performance.now() - t1;

// Si "listo" es varias veces "consulta", estas pagando un motor
// que tu carga de trabajo no usa.
registrar({ listo, consulta, ratio: listo / consulta });
