import { createRenderEffect } from "solid-js";

type Styles = Record<string, string | number | false | null | undefined>;

export function styled(styles: () => Styles) {
  let el: HTMLElement | SVGElement | undefined;
  let latest: Styles = {};
  let previous: Styles = {};
  const apply = () => {
    if (!el) return;
    const next = latest;
    for (const name in previous)
      if (!(name in next)) el.style.removeProperty(name);
    for (const [name, value] of Object.entries(next))
      if (value === undefined || value === null || value === false)
        el.style.removeProperty(name);
      else el.style.setProperty(name, String(value));
    previous = next;
  };
  createRenderEffect(styles, (next) => {
    latest = next;
    apply();
  });
  return (node: HTMLElement | SVGElement) => {
    el = node;
    apply();
  };
}
