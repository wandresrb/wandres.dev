type Evento =
  | { tipo: 'CuentaAbierta'; saldoInicial: number; en: string }
  | { tipo: 'DineroRetirado'; cantidad: number; en: string }
  | { tipo: 'DineroIngresado'; cantidad: number; en: string }

// El almacen solo sabe hacer dos cosas: anexar y leer en orden
interface AlmacenDeEventos {
  anexar(flujo: string, evento: Evento): Promise<void>
  leer(flujo: string): Promise<readonly Evento[]>
}

// No existe actualizar. No existe borrar. Esa ausencia es el diseno.
