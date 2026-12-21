// Dejar que el motor parsee y devuelva la geometria muestreada
const p = document.querySelector('path');
const total = p.getTotalLength();
const muestras = Array.from({ length: 101 }, (_, i) => {
  const { x, y } = p.getPointAtLength((i / 100) * total);
  return [x, y];
});
