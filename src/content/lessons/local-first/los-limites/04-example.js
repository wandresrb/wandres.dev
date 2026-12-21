async function escribirConMargen(dirHandle, nombre, datos) {
  const { usage, quota } = await navigator.storage.estimate();
  if (usage + datos.size > quota * 0.9) {
    await liberarEspacio(datos.size);      // compactar, podar, borrar caché
  }
  const h = await dirHandle.getFileHandle(nombre, { create: true });
  const w = await h.createWritable();
  try {
    await w.write(datos);
    await w.close();
  } catch (e) {
    await w.abort();                       // el fichero anterior sobrevive
    if (e.name === 'QuotaExceededError') throw new SinEspacio(datos.size);
    throw e;
  }
}
