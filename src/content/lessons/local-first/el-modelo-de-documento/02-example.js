import * as A from "@automerge/automerge";

const v0 = A.from({ titulo: "", tareas: [], hechas: new A.Counter(0) });

const v1 = A.change(v0, (d) => {
  A.splice(d, ["titulo"], 0, 0, "Compra");
  d.tareas.push({ texto: "pan", lista: false });
});

// v0 y v1 son dos documentos distintos y ambos siguen siendo validos.
console.log(v0.titulo); // ""
console.log(v1.titulo); // "Compra"
