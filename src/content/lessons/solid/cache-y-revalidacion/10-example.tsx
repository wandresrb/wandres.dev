async function alRecibirWebsocket(id: string) {
  await revalidate(getProducto.keyFor(id)); // trae la verdad fresca del servidor
  mostrarAviso("actualizado"); // solo despues de que el dato ya esta al dia
}
