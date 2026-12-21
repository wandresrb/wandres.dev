// Zustand: migrate recibe lo guardado y la version con la que se escribio.
persist(inicializador, {
  name: 'preferencias',
  version: 3,
  migrate: (guardado, version) => {
    let s = guardado as Record<string, unknown>
    if (version < 1) s = { ...s, idioma: 'es' }                       // campo nuevo
    if (version < 2) s = { ...s, densidad: s.compacto ? 'alta' : 'media' }
    if (version < 3) s = { ...s, duracionMs: Number(s.duracionSeg) * 1000 }
    return s
  },
})
