const modulos = import.meta.glob('./datos/*.json', {
  eager: true,
  import: 'default',
});
const porNombre = Object.fromEntries(
  Object.entries(modulos).map(([ruta, dato]) => [
    ruta.split('/').pop()?.replace('.json', ''),
    dato,
  ]),
);
// porNombre.madrid  ->  el contenido de madrid.json
