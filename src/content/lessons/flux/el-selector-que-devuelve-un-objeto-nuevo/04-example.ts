// Envoltorio: descompon.
const nombre = useSelector((s: RootState) => s.u.nombre)
const rol = useSelector((s: RootState) => s.u.rol)

// Envoltorio inevitable: compara por claves.
const datos = useSelector((s: RootState) => ({ n: s.u.nombre, r: s.u.rol }), shallowEqual)

// Derivacion: memoiza. Ninguna comparacion barata salva esto.
const selectPendientes = createSelector(
  [(s: RootState) => s.tareas.lista],
  (lista) => lista.filter((t) => !t.hecha),
)
const pendientes = useSelector(selectPendientes)
