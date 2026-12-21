// los slices interdependientes viajan juntos y se componen en un solo store
const crearSesion = (set) => ({
  usuario: null as Usuario | null,
  entrar: (u: Usuario) => set({ usuario: u }),
  salir: () => set({ usuario: null, favoritos: [] }),
})

const crearFavoritos = (set, get) => ({
  favoritos: [] as string[],
  alternar: (id: string) => set({ favoritos: alterna(get().favoritos, id) }),
})

export const useApp = create((...a) => ({ ...crearSesion(...a), ...crearFavoritos(...a) }))
