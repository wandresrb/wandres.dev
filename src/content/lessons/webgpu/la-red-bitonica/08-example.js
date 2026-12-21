// La red completa en JavaScript, para verificar los indices antes
// de escribir el shader. Verificable con el principio del 0 y el 1.
function bitonico(a) {
  const n = a.length;                    // n debe ser potencia de dos
  for (let k = 2; k <= n; k <<= 1) {
    for (let j = k >> 1; j > 0; j >>= 1) {
      for (let i = 0; i < n; i++) {
        const l = i ^ j;
        if (l <= i) continue;            // procesar cada par una sola vez
        const creciente = (i & k) === 0;
        if ((a[i] > a[l]) === creciente) {
          const t = a[i]; a[i] = a[l]; a[l] = t;
        }
      }
    }
  }
  return a;
}
