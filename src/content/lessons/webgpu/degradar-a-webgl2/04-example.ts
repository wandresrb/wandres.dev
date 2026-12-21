type Eleccion =
  | { backend: 'webgpu'; device: GPUDevice; adapter: GPUAdapter }
  | { backend: 'webgl2'; gl: WebGL2RenderingContext }
  | { backend: 'ninguno'; motivo: string };

export async function elegirBackend(canvas: HTMLCanvasElement): Promise<Eleccion> {
  // Permite forzar la ruta de reserva para poder probarla.
  const forzado = new URLSearchParams(location.search).get('gfx');

  if (forzado !== 'webgl2' && 'gpu' in navigator) {
    try {
      const adapter = await navigator.gpu.requestAdapter();
      if (adapter) {
        const device = await adapter.requestDevice({ label: 'principal' });
        // Un dispositivo puede nacer perdido: comprobamos sin bloquear.
        let vivo = true;
        device.lost.then(() => { vivo = false; });
        await Promise.resolve();
        if (vivo) return { backend: 'webgpu', device, adapter };
      }
    } catch (e) {
      console.warn('WebGPU no utilizable, se degrada:', e);
    }
  }

  const gl = canvas.getContext('webgl2');
  if (gl) return { backend: 'webgl2', gl };

  return { backend: 'ninguno', motivo: 'ni WebGPU ni WebGL2' };
}
