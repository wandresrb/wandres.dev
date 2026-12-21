// Resolucion de presentacion, acotada por el limite del dispositivo.
const escala = 0.75;                 // parametro de calidad expuesto al usuario
const dpr = Math.min(window.devicePixelRatio, 2);
const maxDim = device.limits.maxTextureDimension2D;

const ancho = Math.min(Math.round(canvas.clientWidth  * dpr * escala), maxDim);
const alto  = Math.min(Math.round(canvas.clientHeight * dpr * escala), maxDim);

if (canvas.width !== ancho || canvas.height !== alto) {
  canvas.width = ancho;
  canvas.height = alto;
  recrearTargets(ancho, alto);       // todos, o beginRenderPass fallara
}
