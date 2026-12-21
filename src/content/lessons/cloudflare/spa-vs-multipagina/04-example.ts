// El enrutador del cliente decide qué es una ruta desconocida
const vista = rutas[window.location.pathname];
render(vista ?? PaginaNoEncontrada);
