const datos = import.meta.glob('./datos/*.json', { eager: true });
for (const ruta in datos) {
  console.log(ruta, datos[ruta].default);
}
