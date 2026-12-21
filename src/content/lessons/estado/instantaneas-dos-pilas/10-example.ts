type App = {
  historial: Historial<Doc>   // SOLO el documento entra aqui
  sesion: Sesion              // fuera del historial: no debe viajar
  cacheServidor: Cache        // fuera: la gestiona su propia capa
}

const puedeDeshacer = (a: App) => a.historial.pasado.length > 0
const puedeRehacer  = (a: App) => a.historial.futuro.length > 0
const docActual     = (a: App) => a.historial.presente
