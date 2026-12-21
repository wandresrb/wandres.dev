import { createMutable, modifyMutable, reconcile, produce } from "solid-js/store";

const estado = createMutable({ usuario: { nombre: "Ada" }, tareas: [] });

// Reconciliar toda la raiz desde el servidor, en un solo lote
modifyMutable(estado, reconcile(desdeServidor, { key: "id" }));

// Agrupar varias mutaciones del mutable en una unica propagacion
modifyMutable(estado, produce((s) => {
  s.usuario.nombre = "Grace";
  s.tareas.push(nueva);
}));
