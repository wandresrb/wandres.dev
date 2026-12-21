// Una factoría tipada encapsula la creación y da un nombre al par
function crearEstado() {
  return createStore<Estado>({
    usuario: { nombre: "Ada", edad: 36 },
    tags: [],
    sesion: null,
  });
}
type EstadoStore = ReturnType<typeof crearEstado>;
// EstadoStore es [Store<Estado>, SetStoreFunction<Estado>]
