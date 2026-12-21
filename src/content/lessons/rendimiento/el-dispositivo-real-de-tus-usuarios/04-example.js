const CLAVE = 'indice-capacidad';

// Trabajo fijo y determinista: aritmetica entera y accesos a memoria.
function trabajoDeReferencia() {
  const n = 200000;
  const datos = new Float64Array(n);
  for (let i = 0; i < n; i++) datos[i] = (i * 2654435761) % 1000;
  let suma = 0;
  for (let paso = 0; paso < 12; paso++) {
    for (let i = 0; i < n; i++) suma += Math.sqrt(datos[i]) * 1.0000001;
  }
  return suma;
}

function medirIndice() {
  // Tres pasadas: la primera calienta el compilador optimizador.
  let mejor = Infinity;
  for (let i = 0; i < 3; i++) {
    const t = performance.now();
    trabajoDeReferencia();
    mejor = Math.min(mejor, performance.now() - t);
  }
  return Math.round(mejor);
}

export function indiceDeCapacidad() {
  const guardado = localStorage.getItem(CLAVE);
  if (guardado) return Promise.resolve(Number(guardado));

  return new Promise((resolver) => {
    const ejecutar = () => {
      const ms = medirIndice();
      localStorage.setItem(CLAVE, String(ms));
      resolver(ms);
    };
    // Nunca durante la carga. En tiempo libre o, si no existe, muy tarde.
    if ('requestIdleCallback' in window) {
      requestIdleCallback(ejecutar, { timeout: 8000 });
    } else {
      setTimeout(ejecutar, 5000);
    }
  });
}
