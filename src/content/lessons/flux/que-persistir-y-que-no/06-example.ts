// Convertir al guardar y reconstruir al leer: el par que evita tipos falsos.
const alGuardar = (s: Estado) => ({
  ...s,
  favoritos: [...s.favoritos],              // un conjunto se guarda como lista
  ultimaVisita: s.ultimaVisita.toISOString(),
})

const alLeer = (g: ReturnType<typeof alGuardar>): Estado => ({
  ...g,
  favoritos: new Set(g.favoritos),
  ultimaVisita: new Date(g.ultimaVisita),
})
