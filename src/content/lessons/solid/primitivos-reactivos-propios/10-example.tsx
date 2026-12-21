import { createSignal, createEffect, onCleanup, type Accessor } from "solid-js";

function createDebounced<T>(fuente: Accessor<T>, ms: number): Accessor<T> {
  const [eco, setEco] = createSignal(fuente());
  createEffect(() => {
    const v = fuente();                       // rastrea la fuente
    const id = setTimeout(() => setEco(() => v), ms);
    onCleanup(() => clearTimeout(id));        // cancela el pendiente en cada cambio
  });
  return eco;
}

// apila politicas: la posicion del raton, pero antirebotada
const posLenta = createDebounced(createMousePosition(), 100);
