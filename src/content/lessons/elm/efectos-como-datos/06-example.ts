// redux-loop: el reducer devuelve estado y una descripcion de efecto
function usuarios(state = inicial, action) {
  switch (action.type) {
    case "CARGAR":
      // loop(...) no ejecuta nada: empaqueta estado mas Cmd como un valor
      return loop(
        { ...state, estado: "cargando" },
        Cmd.run(api.fetchUsuario, {
          successActionCreator: usuarioOk,
          failActionCreator: usuarioError,
          args: [action.id],
        })
      )
    default:
      return state
  }
}
