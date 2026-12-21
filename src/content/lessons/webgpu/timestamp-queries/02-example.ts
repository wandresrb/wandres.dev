const adaptador = await navigator.gpu?.requestAdapter();
if (!adaptador) throw new Error("Sin adaptador WebGPU");

const puedeMedir = adaptador.features.has("timestamp-query");

const device = await adaptador.requestDevice({
  label: "dispositivo principal",
  requiredFeatures: puedeMedir ? ["timestamp-query"] : [],
});

// A partir de aquí, la fuente de verdad es el dispositivo, no el adaptador:
// device.features.has("timestamp-query") es lo que de verdad tienes activo.
