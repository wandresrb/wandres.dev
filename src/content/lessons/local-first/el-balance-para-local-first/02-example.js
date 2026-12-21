// Comparacion honesta para una carga tipica de sincronizacion
const usuarios = 5_000;
const opsPorUsuarioDia = 400;        // ediciones, no fotogramas de video
const bytesPorOp = 300;              // una actualizacion convergente comprimida

const gbMesTodoPorServidor =
  (usuarios * opsPorUsuarioDia * bytesPorOp * 30 * 2) / 1024 ** 3;  // entra y sale

const fraccionRelevada = 0.15;       // lo que no logra camino directo
const gbMesSoloRelevo = gbMesTodoPorServidor * fraccionRelevada;
// El ahorro existe, pero se mide en unidades que no cambian ninguna decision.
