// La variante que vuelve a Elm por el camino largo:
// lo que se emite no es la llamada, sino su descripcion
function* pedirDatoSaga() {
  yield put({ type: 'pedirDato' })
  const texto = yield call(api.hecho)          // un objeto plano, no una ejecucion
  yield put({ type: 'datoRecibido', texto })
}

// call(api.hecho) evalua a algo asi, y un interprete externo lo ejecuta
const descripcion = {
  CALL: { context: null, fn: api.hecho, args: [] },
}
