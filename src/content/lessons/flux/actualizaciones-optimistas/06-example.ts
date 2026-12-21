// Identidad definitiva generada en el cliente: la reconciliacion se vuelve trivial.
const id = crypto.randomUUID()
dispatch(tareas.anadida({ id, titulo, pendiente: true, operacion: id }))
try {
  const real = await api.crear({ id, titulo })
  dispatch(tareas.confirmada({ id, cambios: real })) // reconcilia, no confirma
} catch {
  dispatch(tareas.borrada(id))                       // el inverso conoce a quien borrar
}
