import { createRenderEffect } from "solid-js";

type Styles = Record<string, string | number | false | null | undefined>;

export function styled(styles: () => Styles) {
  return (el: HTMLElement | SVGElement) => {
    createRenderEffect<Styles>((previous) => {
      const next = styles();
      for (const name in previous)
        if (!(name in next)) el.style.removeProperty(name);
      for (const [name, value] of Object.entries(next))
        if (value === undefined || value === null || value === false)
          el.style.removeProperty(name);
        else el.style.setProperty(name, String(value));
      return next;
    }, {});
  };
}
