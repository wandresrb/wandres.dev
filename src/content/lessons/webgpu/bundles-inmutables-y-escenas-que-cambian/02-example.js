// Capacidad reservada, no ocupacion real.
const MAX_LOTES = 256;

// El bundle se graba una vez con los 256 comandos, aunque solo haya 40 activos.
for (let i = 0; i < MAX_LOTES; i++) {
  codificador.drawIndexedIndirect(argumentos, i * 20);
}

// Desactivar un lote desde la CPU, sin tocar el bundle.
function desactivar(lote) {
  const cero = new Uint32Array([0]);
  device.queue.writeBuffer(argumentos, lote * 20 + 4, cero); // instanceCount
}
