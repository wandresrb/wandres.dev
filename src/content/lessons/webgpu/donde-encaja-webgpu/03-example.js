// render.js, dentro del worker
self.onmessage = async (e) => {
  const canvas = e.data.canvas;
  const adapter = await navigator.gpu.requestAdapter();
  const device = await adapter.requestDevice();
  const ctx = canvas.getContext('webgpu');
  ctx.configure({ device, format: navigator.gpu.getPreferredCanvasFormat() });
  // A partir de aqui el bucle de render vive fuera del hilo principal.
};
