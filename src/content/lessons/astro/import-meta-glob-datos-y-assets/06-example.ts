const jsons = import.meta.glob('./datos/*.json', {
  eager: true,
  import: 'default',
});
// { './datos/a.json': { ...contenido }, './datos/b.json': { ...contenido } }
