// CLIENTE: leer, parsear e hidratar una unica vez
const nodo = document.getElementById('estado')
const inicial = nodo ? JSON.parse(nodo.textContent ?? '{}') : {}

const store = crearStore(inicial) // arranca poblado, no vacio
