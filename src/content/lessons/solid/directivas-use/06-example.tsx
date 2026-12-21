import { createEffect, onCleanup } from "solid-js";
import type { Accessor } from "solid-js";

export function tooltip(el: HTMLElement, accessor: Accessor<string>) {
  let burbuja: HTMLDivElement | undefined;

  const mostrar = () => {
    burbuja = document.createElement("div");
    burbuja.className = "tooltip";
    burbuja.textContent = accessor();
    const r = el.getBoundingClientRect();
    burbuja.style.left = `${r.left}px`;
    burbuja.style.top = `${r.bottom + 6}px`;
    document.body.append(burbuja);
  };
  const ocultar = () => {
    burbuja?.remove();
    burbuja = undefined;
  };

  el.addEventListener("mouseenter", mostrar);
  el.addEventListener("mouseleave", ocultar);

  // Reactivo: si el texto cambia mientras el tooltip esta visible, se actualiza.
  createEffect(() => {
    const texto = accessor();
    if (burbuja) burbuja.textContent = texto;
  });

  onCleanup(() => {
    el.removeEventListener("mouseenter", mostrar);
    el.removeEventListener("mouseleave", ocultar);
    ocultar();
  });
}

// Uso:
<button use:tooltip={etiqueta()}>Ayuda</button>;
