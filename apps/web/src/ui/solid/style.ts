import { createRenderEffect } from "solid-js";

type Styles = Record<string, string | number | false | null | undefined>;

export function styled(styles: () => Styles) {
  let el: HTMLElement | SVGElement | undefined;
  let pendiente: Styles | undefined;
  let aplicado: Styles = {};
  const pintar = () => {
    if (!el || !pendiente) return;
    const next = pendiente;
    for (const name in aplicado)
      if (!(name in next)) el.style.removeProperty(name);
    for (const [name, value] of Object.entries(next))
      if (value === undefined || value === null || value === false)
        el.style.removeProperty(name);
      else el.style.setProperty(name, String(value));
    aplicado = next;
  };
  createRenderEffect(styles, (next) => {
    pendiente = next;
    pintar();
  });
  return (node: HTMLElement | SVGElement) => {
    el = node;
    pintar();
  };
}
