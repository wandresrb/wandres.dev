// Las tres medidas que deciden la rama, tomadas antes de elegir biblioteca.
const t0 = performance.now();
await abrirReplica(idUsuario);              // arranque en frio real
const arranqueMs = performance.now() - t0;

const bytesEnCaliente = await medirMemoriaDelDocumento();
const opsHistorial = await contarOperaciones();
const cuota = await navigator.storage.estimate();

// Criterio: si arranqueMs supera el presupuesto de interaccion del producto
// en el dispositivo mas modesto, la rama de replica completa esta descartada.
