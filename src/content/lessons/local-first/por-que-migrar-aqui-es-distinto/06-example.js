// Dos variables independientes, no una
const uno  = { app: 5, esquema: 3 }; // actualizo la app y no ha abierto el documento
const otro = { app: 4, esquema: 5 }; // no actualizo y ya recibio datos de la version nueva

// El servidor solo visita la diagonal de esta matriz
const versiones = [1, 2, 3, 4, 5, 6];
const diagonal = versiones.length;              // 6 estados posibles
const matriz   = versiones.length ** 2;         // 36 estados posibles

// Y el canal de sincronizacion conecta cualquier celda con cualquier otra
const pares = matriz * matriz;                  // el espacio real que hay que razonar
