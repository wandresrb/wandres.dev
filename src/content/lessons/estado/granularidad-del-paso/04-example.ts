// Filtro de admision: solo entra al historial lo que es edicion propia
function esDeshacible(ev: { origen: "usuario" | "remoto"; tipo: string; autor: string }, yo: string) {
  if (ev.origen !== "usuario") return false
  if (ev.autor !== yo) return false                       // deshacer local
  return !["seleccion", "scroll", "foco", "hover"].includes(ev.tipo)
}
