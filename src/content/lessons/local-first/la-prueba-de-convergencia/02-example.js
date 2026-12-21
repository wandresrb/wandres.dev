const ana = crearReplica("ana");
const beto = crearReplica("beto");

// Fase 0: ana escribe y sincroniza. Las dos replicas parten del mismo estado.
const base = escribir(ana, 0, "HOLA");
for (const op of base) recibir(beto, op);
console.log("base comun          ana=%j  beto=%j", texto(ana), texto(beto));

// Fase 1: edicion concurrente. Ninguna ve todavia lo que hace la otra.
const deAna = escribir(ana, 4, " MUNDO");
const deBeto = escribir(beto, 4, " CRUEL");
deBeto.push(borrar(beto, idVisible(beto, 0)));
console.log("antes de sincronizar ana=%j  beto=%j", texto(ana), texto(beto));

// Fase 2: intercambio en ordenes distintos
for (const op of [...deBeto].reverse()) recibir(ana, op);   // inverso
for (const op of deAna) recibir(beto, op);                  // directo

console.log("despues de sincronizar ana=%j  beto=%j", texto(ana), texto(beto));
console.log("mismo texto: %s   misma secuencia interna: %s   pendientes: %d/%d",
  texto(ana) === texto(beto),
  ana.lista.map((n) => clave(n.id)).join() === beto.lista.map((n) => clave(n.id)).join(),
  ana.pendientes.length, beto.pendientes.length);
