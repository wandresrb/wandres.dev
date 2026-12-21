// lista con clave repetida: getAll y un parseo total que descarta lo invalido
const tags = new URLSearchParams(location.search)
  .getAll('tag')
  .filter((t) => TAGS_VALIDOS.has(t));         // acota a lo conocido

// rango como dos claves independientes, cada una con su defecto y su cota
const min = clampInt(params.get('min'), 0, 1000, 0);
const max = clampInt(params.get('max'), 0, 1000, 1000);
