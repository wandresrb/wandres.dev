// Corregir no es editar: es anexar un hecho que enmienda
await almacen.anexar('cuenta-42', {
  tipo: 'DineroIngresado', cantidad: 30, en: '2026-03-01T10:00:00Z',
})
// El importe estaba mal. No se toca el evento anterior.
await almacen.anexar('cuenta-42', {
  tipo: 'DineroRetirado', cantidad: 30, en: '2026-03-01T10:04:00Z',
})
