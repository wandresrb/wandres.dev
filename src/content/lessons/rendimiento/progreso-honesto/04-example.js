async function descargarConProgreso(url, alProgresar) {
  const respuesta = await fetch(url);
  const total = Number(respuesta.headers.get('Content-Length')) || 0;
  const lector = respuesta.body.getReader();
  const trozos = [];
  let recibido = 0;

  while (true) {
    const { done, value } = await lector.read();
    if (done) break;
    trozos.push(value);
    recibido += value.length;
    if (total > 0) alProgresar(recibido / total);
  }

  return new Blob(trozos);
}
