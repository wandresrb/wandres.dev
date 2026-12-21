function Detalle() {
  const producto = createAsync(() => getProducto(id));  // rapido: critico
  const resenas = createAsync(() => getResenas(id));    // lento: diferible
  // el reto es no dejar que resenas retrase la aparicion de producto
}
