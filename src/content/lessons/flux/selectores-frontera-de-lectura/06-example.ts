// De rama: solo sabe de su porcion. Comodo, pero no compone directo.
const seleccionarItems = (tareas: EstadoTareas) => tareas.items

// Global: parte de RootState re-basando el de rama. Compone con cualquiera.
export const selectItems = (s: RootState) => seleccionarItems(s.tareas)
