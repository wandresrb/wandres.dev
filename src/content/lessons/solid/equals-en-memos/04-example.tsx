const seleccion = createMemo(
  () => items().filter((i) => i.activo),
  undefined,
  {
    equals: (prev, next) =>
      prev.length === next.length &&
      prev.every((p, k) => p.id === next[k].id),
  },
);
