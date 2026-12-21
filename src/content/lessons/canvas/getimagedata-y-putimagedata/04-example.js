const dpr = window.devicePixelRatio || 1;
// Leer la region logica (10, 10, 100, 50)
const d = ctx.getImageData(10 * dpr, 10 * dpr, 100 * dpr, 50 * dpr);
