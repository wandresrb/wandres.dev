async function mostrarSinParpadeo(url, contenedor) {
  const img = new Image();
  img.src = url;
  img.decoding = 'async';
  try {
    await img.decode();          // decodifica fuera del hilo principal
  } catch {
    return;                       // fallo de red o formato no soportado
  }
  contenedor.replaceChildren(img); // insertar ya decodificada: cero trabajo en el pintado
}
