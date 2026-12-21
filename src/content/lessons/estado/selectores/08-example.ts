// Selector parametrico: el segundo argumento llega desde las props
const selectPorId = createSelector(
  [selectItems, (_state, id) => id], // un selector de entrada extrae el argumento
  (items, id) => items.find((i) => i.id === id) // el result fn lo usa para derivar
);
