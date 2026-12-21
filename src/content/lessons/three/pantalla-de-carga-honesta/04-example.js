/**
 * Progreso ponderado por bytes con tamanos conocidos de antemano.
 */
export function crearProgreso(manifiesto, alCambiar) {
  // manifiesto: { '/modelos/escena.glb': 4_200_000, '/tex/albedo.ktx2': 8_100_000 }
  const totalBytes = Object.values(manifiesto).reduce((a, b) => a + b, 0);
  const avance = new Map();   // url -> bytes descargados

  function emitir() {
    let suma = 0;
    for (const b of avance.values()) suma += b;
    alCambiar(Math.min(1, suma / totalBytes));
  }

  return {
    /** Loader que informa de bytes: usa el tercer callback de load() */
    progresoDe(url) {
      return (evento) => {
        if (evento.lengthComputable) {
          avance.set(url, evento.loaded);
        } else {
          // Sin Content-Length: estima con el tamano del manifiesto
          avance.set(url, Math.min(evento.loaded, manifiesto[url] ?? 0));
        }
        emitir();
      };
    },
    completar(url) {
      avance.set(url, manifiesto[url] ?? 0);
      emitir();
    },
  };
}
