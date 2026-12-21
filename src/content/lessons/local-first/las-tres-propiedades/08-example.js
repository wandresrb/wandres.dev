// Tres candidatos y la propiedad que le falta a cada uno
const suma  = (a, b) => a + b;         // suma(3, 3) = 6, no idempotente
const media = (a, b) => (a + b) / 2;   // media(media(0, 0), 6) = 3
                                       // media(0, media(0, 6)) = 1.5, no asociativa

const ultimaEscritura = (a, b) =>      // empate resuelto por posicion:
  b.ts > a.ts ? b : a;                 // devuelve a si a.ts === b.ts, no conmutativa

// El arreglo de la tercera: desempate por contenido, no por posicion
const ultimaEscrituraBien = (a, b) =>
  b.ts > a.ts || (b.ts === a.ts && b.replica > a.replica) ? b : a;
