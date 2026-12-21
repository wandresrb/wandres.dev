// El mapa de presencia: una entrada por cliente, escrita solo por su dueno
type Presencia = {
  cliente: string
  nombre: string
  color: string
  cursor: Ancla | null       // ver siguiente seccion
  seleccion: [Ancla, Ancla] | null
  visto: number              // marca de tiempo del ultimo latido
}

// Sin conflictos posibles: nadie escribe en la clave de otro
function alRecibirPresencia(mapa: Map<string, Presencia>, p: Presencia) {
  mapa.set(p.cliente, p)     // el ultimo valor propio es el valor verdadero
}
