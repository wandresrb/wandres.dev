// redux-saga: yield produce una descripcion, no una ejecucion
function* cargarUsuario(id: string) {
  // call(...) NO invoca la API: devuelve un objeto que describe la llamada
  const usuario = yield call(api.fetchUsuario, id)
  yield put({ type: "USUARIO_OK", usuario })
}
