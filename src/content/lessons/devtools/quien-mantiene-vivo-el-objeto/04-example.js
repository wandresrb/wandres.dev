// Marcado por carga: hace que el objeto destaque por tamano y sea unico
function marcar(obj, etiqueta) {
  obj.__marcaDeDepuracion = etiqueta + '-' + 'M'.repeat(1_000_000);
  return obj;
}
// marcar(instancia, 'tabla-de-pedidos');
