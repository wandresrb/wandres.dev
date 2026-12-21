const [get, set] = createSignal<T>(inicial, {
  equals: (prev, next) => prev === next, // el valor por defecto
});
