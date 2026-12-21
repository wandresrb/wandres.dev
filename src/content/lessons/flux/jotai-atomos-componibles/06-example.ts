export const incrementarAtom = atom(
  null,                                              // sin valor de lectura: es una accion
  (get, set) => set(contadorAtom, get(contadorAtom) + 1),
)
