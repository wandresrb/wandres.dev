// el ejercicio que fija los invariantes: el primitivo en su forma minima
let activo: Nodo | null = null
function leer(n: Nodo) {
  if (activo) { n.consumidores.add(activo); activo.fuentes.add(n) }
  if (n.sucio) recalcular(n)
  return n.valor
}
// lo dificil no es esto: es el orden de recalculo y no llamar dos veces al mismo nodo
