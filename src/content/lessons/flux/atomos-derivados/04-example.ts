const modoAvanzadoAtom = atom(false)
const recargoAtom = atom(12)

// la dependencia sobre recargoAtom solo existe cuando el modo avanzado esta activo
const totalFinalAtom = atom((get) =>
  get(modoAvanzadoAtom) ? get(totalAtom) + get(recargoAtom) : get(totalAtom),
)
