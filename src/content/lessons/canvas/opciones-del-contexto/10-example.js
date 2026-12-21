// Correcto: canvas de analisis, dibuja un fotograma y lo lee entero
const analisis = document.createElement('canvas');
analisis.width = 320; analisis.height = 240;
const actx = analisis.getContext('2d', { willReadFrequently: true });

function medirBrillo(video) {
  actx.drawImage(video, 0, 0, 320, 240);
  const d = actx.getImageData(0, 0, 320, 240).data;
  let suma = 0;
  for (let i = 0; i < d.length; i += 4) {
    suma += 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2];
  }
  return suma / (d.length / 4);
}
