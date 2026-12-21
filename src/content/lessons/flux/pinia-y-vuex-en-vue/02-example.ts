// Vuex: dos rutas separadas, exactamente como reducer y thunk en Redux
export default createStore({
  state: () => ({ lista: [], cargando: false }),
  mutations: {
    fijarLista(estado, lista) { estado.lista = lista },
    fijarCargando(estado, valor) { estado.cargando = valor },
  },
  actions: {
    async cargar({ commit }) {
      commit('fijarCargando', true)
      commit('fijarLista', await traerTareas())
      commit('fijarCargando', false)
    },
  },
})
