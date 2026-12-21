// El caracter deja de ser una posicion y pasa a ser una identidad
type Atomo = {
  id: string        // unico y permanente, por ejemplo sitio + contador
  ch: string
  despuesDe: string // identidad del vecino izquierdo en el momento de insertar
  vivo: boolean     // borrar no elimina: marca
}

// Borrar deja de ser ambiguo: no dice el tercero, dice este
function borrar(doc: Map<string, Atomo>, id: string) {
  const a = doc.get(id)
  if (a) a.vivo = false   // idempotente: repetirlo no cambia nada
}
