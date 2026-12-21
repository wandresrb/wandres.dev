import { onCleanup } from "solid-js";
import type { Accessor } from "solid-js";

export function clickOutside(el: HTMLElement, accessor: Accessor<() => void>) {
  const onClick = (e: MouseEvent) => {
    // Si el click NO cayo dentro del elemento, invoca el callback del usuario.
    if (!el.contains(e.target as Node)) accessor()?.();
  };
  document.body.addEventListener("click", onClick);
  onCleanup(() => document.body.removeEventListener("click", onClick));
}

// Uso: cerrar el panel al hacer click fuera.
function Menu() {
  const [abierto, setAbierto] = createSignal(true);
  return (
    <Show when={abierto()}>
      <div use:clickOutside={() => setAbierto(false)} class="panel">
        contenido del menu
      </div>
    </Show>
  );
}
