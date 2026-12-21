// Canvas visible: acelerado, dibuja rapido
const vista = document.getElementById('vista');
const ctxVista = vista.getContext('2d');

// Canvas de analisis: en CPU, pequeno, se lee constantemente
const analisis = document.createElement('canvas');
analisis.width = 160; analisis.height = 120;      // resolucion reducida a proposito
const ctxAnalisis = analisis.getContext('2d', { willReadFrequently: true });

function procesarFotograma(video) {
  // Dibujar el fotograma a resolucion completa para el usuario
  ctxVista.drawImage(video, 0, 0, vista.width, vista.height);
  // Y una version pequena para analizar
  ctxAnalisis.drawImage(video, 0, 0, 160, 120);
  const d = ctxAnalisis.getImageData(0, 0, 160, 120).data;
  return colorDominante(d);
}
