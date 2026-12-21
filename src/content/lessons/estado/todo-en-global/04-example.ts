// Antes: cuatro clases de estado revueltas en el mismo contenedor.
const store = {
  usuario: null,          // sesion: global legitimo
  tema: 'oscuro',         // preferencia: global legitimo
  listaPedidos: [],       // servidor: pertenece a la cache
  cargandoPedidos: false, // servidor: lo aporta la cache
  filtroEstado: 'todos',  // navegable: pertenece a la URL
  paginaActual: 1,        // navegable: pertenece a la URL
  modalAbierto: false,    // local: pertenece al componente
  borradorNota: '',       // local: pertenece al formulario
}

// Despues: el store solo conserva lo que ninguna otra capa puede sostener.
const store = { usuario: null, tema: 'oscuro' }
