export const FORMATO_CANVAS = navigator.gpu.getPreferredCanvasFormat();
export const FORMATO_VISTA = FORMATO_CANVAS + '-srgb';

context.configure({
  device,
  format: FORMATO_CANVAS,
  viewFormats: [FORMATO_VISTA],
});

const vista = context.getCurrentTexture().createView({ format: FORMATO_VISTA });
