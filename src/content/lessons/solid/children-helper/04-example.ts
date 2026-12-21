import { createMemo } from "solid-js";

function children(fn: () => JSX.Element) {
  const leer = createMemo(fn);                         // 1. lee props.children con tracking
  const resueltos = createMemo(() => resolve(leer())); // 2. resuelve a nodos y memoiza
  (resueltos as any).toArray = () => {
    const c = resueltos();
    return Array.isArray(c) ? c : c != null ? [c] : [];
  };
  return resueltos;
}

function resolve(nodo: unknown): unknown {
  if (typeof nodo === "function" && !(nodo as Function).length)
    return resolve((nodo as Function)());   // thunk de 0 args: se ejecuta
  if (Array.isArray(nodo)) return nodo.flatMap(resolve);
  return nodo;                              // nodo DOM, string, number, null: intacto
}
