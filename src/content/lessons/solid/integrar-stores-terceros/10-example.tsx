import { reconcile } from "solid-js/store";

// empareja por una clave propia en vez de por id
setEstado(reconcile(externo.getState(), { key: "uuid" }));

// para instantaneas sin identidad estable, compara por estructura
setEstado("lista", reconcile(nuevaLista, { key: null }));
