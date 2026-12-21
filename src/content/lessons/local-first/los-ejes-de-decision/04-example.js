// Eje 5: separar transferencia de puesta en marcha.
const marcaInicio = performance.now();
const modulo = await import("./motor.js");
const traido = performance.now() - marcaInicio;

const marcaListo = performance.now();
const base = await modulo.abrir("app");
await base.query(`SELECT 1`);
const listo = performance.now() - marcaListo;

// Y los bytes reales, tomados de la propia plataforma.
const recursos = performance
  .getEntriesByType("resource")
  .filter((r) => r.name.includes("motor"))
  .reduce((acc, r) => acc + r.encodedBodySize, 0);

registrar({ traido, listo, kb: Math.round(recursos / 1024) });
