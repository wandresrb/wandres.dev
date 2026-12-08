import { type Accessor } from "solid-js";
import { createSignal } from "@lib/reactivo";

export function createControllable<T>(
  get: () => T | undefined,
  initial: () => T,
  onChange?: (value: T) => void,
): [Accessor<T>, (value: T) => void] {
  const [internal, setInternal] = createSignal<{ valor: T }>({
    valor: initial(),
  });
  const value = () => {
    const controlled = get();
    return controlled === undefined ? internal().valor : controlled;
  };
  const set = (next: T) => {
    setInternal({ valor: next });
    onChange?.(next);
  };
  return [value, set];
}
