export type Orientation = "horizontal" | "vertical" | "both";

export interface StepOptions {
  orientation: Orientation;
  loop: boolean;
}

export function stepIndex(
  index: number,
  count: number,
  key: string,
  options: StepOptions,
): number | undefined {
  if (count === 0) return undefined;
  const horizontal = options.orientation !== "vertical";
  const vertical = options.orientation !== "horizontal";
  let next: number;
  switch (key) {
    case "Home":
      return 0;
    case "End":
      return count - 1;
    case "ArrowRight":
      if (!horizontal) return undefined;
      next = index + 1;
      break;
    case "ArrowLeft":
      if (!horizontal) return undefined;
      next = index - 1;
      break;
    case "ArrowDown":
      if (!vertical) return undefined;
      next = index + 1;
      break;
    case "ArrowUp":
      if (!vertical) return undefined;
      next = index - 1;
      break;
    default:
      return undefined;
  }
  if (next < 0) return options.loop ? count - 1 : 0;
  if (next >= count) return options.loop ? 0 : count - 1;
  return next;
}

export function typeaheadIndex(
  labels: string[],
  index: number,
  buffer: string,
): number | undefined {
  const query = buffer.toLowerCase();
  if (!query) return undefined;
  const repeated = [...query].every((char) => char === query[0]);
  const needle = (repeated ? query[0] : query) ?? query;
  const start = repeated ? index + 1 : index;
  for (let step = 0; step < labels.length; step++) {
    const at = (start + step + labels.length) % labels.length;
    if (labels[at]?.toLowerCase().startsWith(needle)) return at;
  }
  return undefined;
}

export interface RovingOptions {
  container: () => HTMLElement | undefined;
  selector: string;
  orientation: () => Orientation;
  loop?: boolean;
  typeahead?: boolean;
}

export interface Roving {
  onKeyDown: (event: KeyboardEvent) => void;
  onFocusIn: (event: FocusEvent) => void;
  sync: () => void;
}

const CURRENT = "[aria-pressed=true],[aria-checked=true],[aria-selected=true]";

function enabled(el: HTMLElement): boolean {
  return (
    !el.hasAttribute("disabled") && el.getAttribute("aria-disabled") !== "true"
  );
}

function mark(list: HTMLElement[], index: number): void {
  list.forEach((el, at) => {
    el.tabIndex = at === index ? 0 : -1;
  });
}

export function createRoving(options: RovingOptions): Roving {
  let buffer = "";
  let reset: ReturnType<typeof setTimeout> | undefined;

  const items = () =>
    Array.from(
      options.container()?.querySelectorAll<HTMLElement>(options.selector) ??
        [],
    ).filter(enabled);

  return {
    onKeyDown(event) {
      const list = items();
      const index = list.indexOf(event.target as HTMLElement);
      let next = stepIndex(index, list.length, event.key, {
        orientation: options.orientation(),
        loop: options.loop ?? true,
      });
      const printable =
        event.key.length === 1 &&
        !event.ctrlKey &&
        !event.metaKey &&
        !event.altKey &&
        (event.key !== " " || buffer !== "");
      if (next === undefined && options.typeahead && printable) {
        clearTimeout(reset);
        buffer += event.key;
        reset = setTimeout(() => {
          buffer = "";
        }, 500);
        next = typeaheadIndex(
          list.map((el) => el.textContent?.trim() ?? ""),
          index,
          buffer,
        );
      }
      if (next === undefined) return;
      event.preventDefault();
      mark(list, next);
      list[next]?.focus();
    },
    onFocusIn(event) {
      const list = items();
      const index = list.indexOf(event.target as HTMLElement);
      if (index >= 0) mark(list, index);
    },
    sync() {
      const list = items();
      if (list.length === 0) return;
      const focused = list.findIndex((el) => el === document.activeElement);
      const current = list.findIndex((el) => el.matches(CURRENT));
      mark(list, focused >= 0 ? focused : Math.max(current, 0));
    },
  };
}
