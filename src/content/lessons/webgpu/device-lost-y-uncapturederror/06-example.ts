let emitidos = 0;
let ventana = 0;

device.addEventListener("uncapturederror", (evento) => {
  const error = evento.error;

  const ahora = performance.now();
  if (ahora - ventana > 1000) {
    ventana = ahora;
    emitidos = 0;
  }
  emitidos += 1;
  if (emitidos > 5) return;
  if (emitidos === 5) {
    console.error("[webgpu] más de 5 errores en un segundo, silenciando el resto");
    return;
  }

  const tipo =
    error instanceof GPUValidationError ? "validation"
    : error instanceof GPUOutOfMemoryError ? "out-of-memory"
    : "internal";

  console.error(`[webgpu] ${tipo}: ${error.message}`);
  telemetria("webgpu_error", { tipo, mensaje: error.message.slice(0, 400) });
});
