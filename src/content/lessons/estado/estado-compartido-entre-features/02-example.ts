// falso transversal: dos pantallas miran el mismo dato porque una lleva a la otra
estadoGlobal.pedidoSeleccionadoId = id      // dependencia invisible

// transferencia explicita: el dato viaja por el canal que ya existe
navegar(`/pedidos/${id}/detalle`)           // la ruta declara la dependencia
