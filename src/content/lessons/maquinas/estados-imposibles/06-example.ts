function render(p: Peticion): string {
  switch (p.status) {
    case "idle": return "esperando"
    case "loading": return "cargando"
    case "success": return `hola ${p.data.nombre}`   // data existe aqui
    case "error": return `fallo: ${p.error.message}`  // error existe aqui
    default:
      const _exhaustivo: never = p   // error de tipo si falta un caso
      return _exhaustivo
  }
}
