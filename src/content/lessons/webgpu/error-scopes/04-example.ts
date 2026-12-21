const DEPURAR = import.meta.env.DEV;

function fotograma() {
  if (DEPURAR) device.pushErrorScope("validation");

  const encoder = device.createCommandEncoder({ label: "fotograma" });
  grabarEscena(encoder);
  device.queue.submit([encoder.finish()]);

  if (DEPURAR) {
    // Sin await: esperar aquí bloquearía el bucle contra el proceso de GPU.
    device.popErrorScope().then((error) => {
      if (error) console.error("[webgpu] validación:", error.message);
    });
  }

  requestAnimationFrame(fotograma);
}
