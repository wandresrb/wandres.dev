async function* recorrer(dir, prefijo = '') {
  for await (const [nombre, manejador] of dir.entries()) {
    const ruta = `${prefijo}/${nombre}`;
    if (manejador.kind === 'file') {
      const f = await manejador.getFile();
      yield { ruta, bytes: f.size, modificado: f.lastModified };
    } else {
      yield* recorrer(manejador, ruta);
    }
  }
}

let total = 0;
for await (const entrada of recorrer(raiz)) {
  total += entrada.bytes;
  console.log(entrada.ruta, entrada.bytes);
}
