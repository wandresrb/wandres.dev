// Las tres propiedades algebraicas que sostienen la garantia.
// Se enuncian sobre la operacion de fusion de dos documentos.

// 1. Conmutativa: el orden de llegada es irrelevante.
merge(a, b) === merge(b, a)

// 2. Asociativa: el agrupamiento de los cambios es irrelevante.
merge(merge(a, b), c) === merge(a, merge(b, c))

// 3. Idempotente: recibir dos veces lo mismo no cambia nada.
merge(a, a) === a
