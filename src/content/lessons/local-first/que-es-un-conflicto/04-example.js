// El antipatron de la ventana: ninguna eleccion de VENTANA_MS es correcta
const VENTANA_MS = 5000;

function pareceConflicto(a, b) {
  return Math.abs(a.ts - b.ts) < VENTANA_MS; // no mide causalidad, mide cercania
}

pareceConflicto({ ts: 0 }, { ts: 1_814_400_000 }); // false: tres semanas offline
pareceConflicto({ ts: 0 }, { ts: 40 });            // true: el segundo leyo al primero
