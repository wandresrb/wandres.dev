// El borrado ingenuo se deshace solo en la primera mezcla
const join = (a, b) => new Set([...a, ...b]);

let A = new Set(["tarea1", "tarea2"]);
let B = new Set(["tarea1", "tarea2"]);

A.delete("tarea2");        // A retrocede en el orden: ahora sabe menos
const tras = join(A, B);   // Set { "tarea1", "tarea2" }
// El borrado no ha sobrevivido, y el codigo de mezcla es impecable
