const FORMATO_CANVAS = navigator.gpu.getPreferredCanvasFormat();
context.configure({ device, format: FORMATO_CANVAS });
const pipeline = device.createRenderPipeline({
// ...
fragment: { module, entryPoint: 'fs', targets: [{ format: FORMATO_CANVAS }] },
});
