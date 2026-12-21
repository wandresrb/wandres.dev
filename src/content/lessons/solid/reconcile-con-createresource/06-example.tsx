import { createResource, type Signal } from "solid-js";
import { createStore, reconcile, unwrap } from "solid-js/store";

function createDeepSignal<T>(value: T): Signal<T> {
  const [store, setStore] = createStore({ value });
  return [
    () => store.value,
    (next) => {
      const crudo = unwrap(store.value);
      const v = typeof next === "function" ? next(crudo) : next;
      setStore("value", reconcile(v));
      return store.value;
    },
  ] as Signal<T>;
}

const [data] = createResource(cargarTodos, {
  storage: createDeepSignal,
});
// data() es ahora un store por dentro: data().todos[3].titulo es grano fino
