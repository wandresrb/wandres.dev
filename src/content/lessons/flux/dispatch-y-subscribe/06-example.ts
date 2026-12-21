import { useSelector, useDispatch } from 'react-redux'

function Contador() {
  const valor = useSelector((estado) => estado.contador.valor) // subscribe + getState + igualdad
  const dispatch = useDispatch()
  return <button onClick={() => dispatch({ type: 'contador/incrementado' })}>{valor}</button>
}
