// paso 1: marcar y observar en vez de borrar a ciegas
export const bannerCerrado = observar(estado.bannerCerrado, {
  alLeer: () => registrar("estado-obsoleto", { campo: "bannerCerrado" }),
})

// paso 2: tras un periodo sin lecturas, retirar el campo y su migracion
// paso 3: dejar una migracion que lo elimine del estado persistido antiguo
