const [usuario] = createResource(idUsuario, traerUsuario);

// la fuente del segundo resource lee el primero: encadenamiento reactivo
const [pedidos] = createResource(
  () => usuario()?.id,        // undefined mientras 'usuario' no ha resuelto: no pide
  (id) => traerPedidos(id)
);
