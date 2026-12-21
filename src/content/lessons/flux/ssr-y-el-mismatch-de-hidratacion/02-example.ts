export const usePreferencias = create<Preferencias>()(
  persist(inicializador, {
    name: 'preferencias',
    storage: createJSONStorage(() => localStorage),
    skipHydration: true,          // el servidor y el primer render coinciden
  }),
)

// En el arranque del arbol de cliente, una sola vez.
useEffect(() => {
  void usePreferencias.persist.rehydrate()
}, [])
