const adaptador = await navigator.gpu.requestAdapter();
if (!adaptador.features.has('shader-f16')) {
  // hay que tener una ruta alternativa con f32
}
const device = await adaptador.requestDevice({ requiredFeatures: ['shader-f16'] });
