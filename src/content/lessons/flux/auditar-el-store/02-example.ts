// una fila por hoja del arbol; el slice no es la unidad de auditoria
type Procedencia = 'servidor' | 'cliente' | 'derivado' | 'muerto'

interface FilaDeAuditoria {
  ruta: string           // usuarios.porId, ui.panelAbierto, carrito.total
  procedencia: Procedencia
  lectores: number       // cuantos componentes la leen hoy
  escritores: string[]   // que acciones la escriben
  caduca: boolean        // se vuelve obsoleta sin que nadie la toque
}
