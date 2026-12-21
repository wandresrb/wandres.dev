const muestras = 4;

// 1. Textura de color multimuestreada. No se presenta: se resuelve.
const colorMS = device.createTexture({
  label: 'color 4x',
  size: [ancho, alto],
  sampleCount: muestras,
  format: navigator.gpu.getPreferredCanvasFormat(),
  usage: GPUTextureUsage.RENDER_ATTACHMENT,
});

// 2. La profundidad tambien tiene que ser multimuestreada.
const depthMS = device.createTexture({
  label: 'depth 4x',
  size: [ancho, alto],
  sampleCount: muestras,
  format: 'depth32float',
  usage: GPUTextureUsage.RENDER_ATTACHMENT,
});

// 3. El pipeline declara el mismo numero de muestras.
const pipeline = device.createRenderPipeline({
  layout: layoutEscena,
  vertex: { module, entryPoint: 'vs' },
  fragment: { module, entryPoint: 'fs', targets: [{ format }] },
  primitive: { topology: 'triangle-list', cullMode: 'back' },
  depthStencil: { format: 'depth32float',
                  depthWriteEnabled: true, depthCompare: 'less' },
  multisample: { count: muestras },
});

// 4. El attachment apunta a la multimuestreada y resuelve al canvas.
const pass = encoder.beginRenderPass({
  colorAttachments: [{
    view: colorMS.createView(),
    resolveTarget: context.getCurrentTexture().createView(),
    clearValue: { r: 0.07, g: 0.07, b: 0.11, a: 1 },
    loadOp: 'clear',
    storeOp: 'discard',        // el contenido multimuestreado no hace falta
  }],
  depthStencilAttachment: {
    view: depthMS.createView(),
    depthClearValue: 1.0,
    depthLoadOp: 'clear',
    depthStoreOp: 'discard',
  },
});
