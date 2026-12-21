import { createSignal, type Accessor } from "solid-js";

export function createControllable<T>(
  get: () => T | undefined,
  initial: () => T,
  onChange?: (value: T) => void,
): [Accessor<T>, (value: T) => void] {
  const [internal, setInternal] = createSignal(() => initial());
  const value = () => {
    const controlled = get();
    return controlled === undefined ? internal() : controlled;
  };
  const set = (next: T) => {
    setInternal(() => next);
    onChange?.(next);
  };
  return [value, set];
}
