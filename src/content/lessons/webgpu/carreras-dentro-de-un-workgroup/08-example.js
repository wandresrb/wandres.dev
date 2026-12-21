// Comprobacion 1: el mismo modulo, cuatro tamanos, misma entrada.
const tamanos = [32, 64, 128, 256];
const salidas = [];
for (const t of tamanos) {
  const pipeline = device.createComputePipeline({
    layout: 'auto',
    compute: { module, entryPoint: 'main', constants: { TAM: t } },
  });
  salidas.push(await ejecutarYLeer(pipeline, entrada, t));
}
for (let i = 1; i < salidas.length; i++) {
  const iguales = salidas[0].every((v, k) => v === salidas[i][k]);
  console.log(`tam ${tamanos[i]} coincide con 32:`, iguales);
}
