// La migracion propone y el validador dispone.
const Esquema = z.object({
  idioma: z.enum(['es', 'en']),
  densidad: z.enum(['alta', 'media', 'baja']),
  duracionMs: z.number().int().nonnegative(),
})

const migrarSeguro = (guardado: unknown, version: number) => {
  try {
    const migrado = migrar(guardado, version)
    return Esquema.parse(migrado)         // lanza si la forma no cumple
  } catch {
    return undefined                      // descartar y usar el estado inicial
  }
}
