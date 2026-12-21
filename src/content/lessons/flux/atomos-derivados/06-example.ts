const carritoAtom = atom<string[]>([])
const cuponAtom = atom<string | null>(null)

// atomo de accion: sin valor de lectura, solo coordina escrituras
const vaciarCarritoAtom = atom(null, (_get, set) => {
  set(carritoAtom, [])
  set(cuponAtom, null)
})

// derivado de lectura y escritura: dos representaciones de una sola fuente
const celsiusAtom = atom(20)
const fahrenheitAtom = atom(
  (get) => get(celsiusAtom) * 9 / 5 + 32,
  (_get, set, nuevoF: number) => set(celsiusAtom, (nuevoF - 32) * 5 / 9),
)
