import { createStore } from 'redux'

type Estado = { valor: number }
type Accion = { type: 'incrementar' } | { type: 'decrementar' }

function contador(estado: Estado = { valor: 0 }, accion: Accion): Estado {
  switch (accion.type) {
    case 'incrementar': return { valor: estado.valor + 1 }
    case 'decrementar': return { valor: estado.valor - 1 }
    default: return estado
  }
}

const store = createStore(contador)

// la vista es una funcion que lee el estado y pinta: nada mas
const salida = document.getElementById('valor')!
function render() {
  salida.textContent = String(store.getState().valor)
}

// el enlace completo: suscribirse y pintar una vez al arrancar
store.subscribe(render)
render()

document.getElementById('mas')!.onclick = () => store.dispatch({ type: 'incrementar' })
document.getElementById('menos')!.onclick = () => store.dispatch({ type: 'decrementar' })
