// sintoma de frontera ficticia: el estado global sabe de todas las features
type EstadoApp = {
  carritoLineas: Linea[]
  carritoCupon: string | null
  checkoutPaso: number
  perfilPreferencias: Prefs
  buscadorFiltros: Filtros      // borrar el buscador obliga a tocar este tipo
}

// frontera real: cada dominio posee su estado y la app solo los compone
type EstadoApp = Record<string, never>   // la app no posee estado de dominio
