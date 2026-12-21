const VERSION = 3
const migraciones: Record<number, (e: any) => any> = {
  1: (e) => ({ ...e, idioma: e.lang, lang: undefined }),   // renombrar campo
  2: (e) => ({ ...e, tema: e.oscuro ? 'oscuro' : 'claro' }), // cambiar tipo
  3: (e) => ({ ...e, borrador: { texto: e.borrador ?? '' } }) // partir en objeto
}

function migrar(blob: { version: number; estado: any }) {
  let { version, estado } = blob
  while (version < VERSION) {          // aplica en cadena: 1 -> 2 -> 3
    version++
    estado = migraciones[version](estado)
  }
  return estado
}
