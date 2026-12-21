export function crearApp(canvas) {
  const estado = { device: null, ctx: null, recursos: null, corriendo: false };

  async function arrancar() {
    const adapter = await navigator.gpu?.requestAdapter();
    if (!adapter) return false;

    const device = await adapter.requestDevice({ label: 'principal' });
    device.addEventListener('uncapturederror', (e) =>
      console.error('[webgpu]', e.error.message));

    device.lost.then((info) => {
      estado.corriendo = false;
      if (info.reason === 'destroyed') return;
      console.warn('dispositivo perdido:', info.message, '- reintentando');
      setTimeout(() => arrancar(), 1000);
    });

    const ctx = canvas.getContext('webgpu');
    ctx.configure({
      device,
      format: navigator.gpu.getPreferredCanvasFormat(),
      alphaMode: 'opaque',
    });

    estado.device = device;
    estado.ctx = ctx;
    estado.recursos = crearRecursos(device);   // todo desde datos de CPU
    estado.corriendo = true;
    requestAnimationFrame(frame);
    return true;
  }

  function frame(t) {
    if (!estado.corriendo) return;
    dibujar(estado, t);
    requestAnimationFrame(frame);
  }

  function parar() {
    estado.corriendo = false;
    estado.device?.destroy();
  }

  return { arrancar, parar };
}
