import { createStore, reconcile } from "solid-js/store";

const [lista, setLista] = createStore<Item[]>([]);
// al refrescar, reconcile respeta la identidad de los que no cambiaron
const refrescar = (datos: Item[]) => setLista(reconcile(datos, { key: "id" }));
