const oculto = new OffscreenCanvas(1, 1);
const ctxOculto = oculto.getContext('2d', { alpha: false, willReadFrequently: true });
