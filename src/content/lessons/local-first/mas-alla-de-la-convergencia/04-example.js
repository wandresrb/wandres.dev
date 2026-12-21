function sinInvenciones(resultado, insertados, borrados) {
  const vivos = insertados.filter((id) => !borrados.has(id));
  return resultado.length === vivos.length
      && resultado.every((id) => insertados.includes(id));
}
