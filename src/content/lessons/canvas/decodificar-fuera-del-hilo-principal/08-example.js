// decodificador.js (worker)
self.onmessage = async ({ data }) => {
  const { id, url, opciones } = data;
  try {
    const respuesta = await fetch(url);
    if (!respuesta.ok) throw new Error('HTTP ' + respuesta.status);
    const blob = await respuesta.blob();
    const bitmap = await createImageBitmap(blob, opciones);
    // Transferir: no se copian los pixeles, se mueve la propiedad
    self.postMessage({ id, bitmap }, [bitmap]);
  } catch (e) {
    self.postMessage({ id, error: String(e) });
  }
};
