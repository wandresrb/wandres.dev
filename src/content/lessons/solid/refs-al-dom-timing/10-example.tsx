import { createSignal, createEffect } from "solid-js";

function Panel() {
  const [caja, setCaja] = createSignal<HTMLDivElement>();
  createEffect(() => {
    const el = caja();
    if (!el) return;               // undefined hasta que el nodo se crea y asigna
    el.scrollIntoView();
  });
  return <div ref={setCaja}>...</div>;
}
