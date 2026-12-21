// describe devuelve la configuracion real del indice
const detalles = await env.VECTORIZE.describe();
console.log(detalles.dimensions, detalles.processedUpToMutation);
