export function crearVigilante({ objetivoMs = 16.7, muestras = 120 } = {}) {
  const buffer = new Float32Array(muestras);
  let indice = 0;
  let llenas = 0;
  let ultimo = performance.now();

  function medir() {
    const ahora = performance.now();
    buffer[indice] = ahora - ultimo;
    indice = (indice + 1) % muestras;
    llenas = Math.min(llenas + 1, muestras);
    ultimo = ahora;
  }

  function percentil(p) {
    if (llenas < muestras) return null;   // aun no hay datos suficientes
    const copia = Array.from(buffer.slice(0, llenas)).sort((a, b) => a - b);
    return copia[Math.floor(copia.length * p)];
  }

  return {
    medir,
    /** Devuelve 'bajar', 'subir' o null */
    veredicto() {
      const p90 = percentil(0.9);
      if (p90 === null) return null;
      if (p90 > objetivoMs * 1.35) return 'bajar';
      if (p90 < objetivoMs * 0.6) return 'subir';
      return null;
    },
    reiniciar() {
      llenas = 0;
      indice = 0;
    },
  };
}
