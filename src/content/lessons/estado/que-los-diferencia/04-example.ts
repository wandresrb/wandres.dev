// Redux thunk: el efecto es una orden imperativa fuera del reducer
const pedirDatos = () => async (dispatch) => {
  dispatch({ type: 'datos/pedidos' })
  const datos = await fetch('/datos').then((r) => r.json())
  dispatch({ type: 'datos/recibidos', payload: datos })
}
