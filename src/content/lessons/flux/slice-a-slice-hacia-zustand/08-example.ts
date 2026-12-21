// las piezas que reponen persistencia, inspeccion y escritura anidada comoda
export const useApp = create(
  devtools(
    persist(immer(crearEstado), { name: 'app', version: 2, migrate: migrar }),
    { name: 'app' },
  ),
)
