function guardar(clave: string, valor: unknown) {
  try {
    localStorage.setItem(clave, JSON.stringify(valor))
  } catch (e) {
    // QuotaExceededError o modo privado: degrada, no revientes.
    console.warn('persistencia no disponible', e)
  }
}
