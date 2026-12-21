const { data, error } = await actions.crearTarea(entrada);
if (error) {
  // aqui data es undefined; TypeScript lo sabe
  return;
}
// aqui, tras el early return, data esta garantizado
console.log(data.id);
