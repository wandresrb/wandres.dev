let muestras = 0;              // se reinicia al mover la camara
let numeroDeFrame = 0;         // no se reinicia nunca: es la semilla temporal
const vistaPrevia = new Float32Array(16);

function fotograma() {
  const vista = camara.matrizVista();
  let igual = true;
  for (let i = 0; i < 16; i++) {
    if (vista[i] !== vistaPrevia[i]) { igual = false; break; }
  }
  if (!igual) { muestras = 0; vistaPrevia.set(vista); }

  u[11] = numeroDeFrame++;
  u[15] = muestras;
  device.queue.writeBuffer(bufCamara, 0, datos);
  // ...dispatch de ceil(ancho/8) por ceil(alto/8) workgroups...
  muestras++;
}
