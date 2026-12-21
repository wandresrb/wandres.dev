async function cargarBitmap(url) {
  const respuesta = await fetch(url);
  const blob = await respuesta.blob();
  return createImageBitmap(blob);
}
