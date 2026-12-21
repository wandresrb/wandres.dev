// En el worker: leer no bloquea la interfaz
const lienzo = new OffscreenCanvas(320, 240);
const ctx = lienzo.getContext('2d', { willReadFrequently: true });

self.onmessage = ({ data: { bitmap } }) => {
  ctx.drawImage(bitmap, 0, 0, 320, 240);
  bitmap.close();
  const d = ctx.getImageData(0, 0, 320, 240).data;
  let suma = 0;
  for (let i = 0; i < d.length; i += 4) {
    suma += 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2];
  }
  self.postMessage({ brillo: suma / (d.length / 4) });
};
