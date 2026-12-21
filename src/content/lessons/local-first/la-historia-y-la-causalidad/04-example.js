import * as A from "@automerge/automerge";

// Las cabezas identifican una version concreta. Guárdalas si quieres volver.
const antes = A.getHeads(doc);

const despues = A.change(doc, { message: "renombrar el proyecto" }, (d) => {
  d.nombre = new A.ImmutableString("Proyecto Fenix");
});

// Estadisticas internas del documento: util para vigilar el crecimiento.
const s = A.stats(despues);
console.log(s.numChanges, s.numOps, s.numActors);
