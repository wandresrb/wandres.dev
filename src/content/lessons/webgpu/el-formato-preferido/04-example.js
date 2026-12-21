export const FORMATO_CANVAS = navigator.gpu.getPreferredCanvasFormat();

// 1. Al configurar el contexto.
context.configure({ device, format: FORMATO_CANVAS, alphaMode: 'opaque' });

// 2. En los targets de cualquier pipeline que dibuje al canvas.
const pipeline = device.createRenderPipeline({
  layout: 'auto',
  vertex: { module, entryPoint: 'vs' },
  fragment: { module, entryPoint: 'fs', targets: [{ format: FORMATO_CANVAS }] },
});

// 3. Al crear texturas intermedias que se van a copiar al canvas o
//    que forman parte de la misma cadena de pases.
const intermedia = device.createTexture({
  size: [ancho, alto],
  format: FORMATO_CANVAS,
  usage: GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.TEXTURE_BINDING,
});
