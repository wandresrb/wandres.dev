const t0 = performance.now();   // monotono, origen local al documento
const inicio = Date.now();      // reloj de pared, puede saltar y retroceder

hacerAlgo();

const duracion = performance.now() - t0; // esto si es una medida honesta
