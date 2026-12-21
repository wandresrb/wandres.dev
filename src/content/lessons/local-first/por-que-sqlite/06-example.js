// La misma pregunta, resuelta a mano sobre un almacen de objetos
const carpetas = await todas("carpetas"); // se materializa entera
const usuarios = await todas("usuarios"); // tambien
const conteo = new Map();
for await (const d of recorrer("documentos", "porFecha", rangoDesde(desde))) {
  const clave = d.carpeta_id + "|" + d.autor_id; // clave compuesta inventada
  conteo.set(clave, (conteo.get(clave) ?? 0) + 1);
}
const filas = [...conteo]
  .filter(([, n]) => n > 3)
  .sort((a, b) => b[1] - a[1])
  .slice(0, 20)
  .map(([clave, n]) => componer(clave, n, carpetas, usuarios));
