const uniformes = device.createBuffer({
  label: "camara/uniformes",
  size: 256,
  usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
});

// Se puede reescribir más tarde.
uniformes.label = `camara/uniformes (${escena.nombre})`;

// Y leerse, para que tus errores hablen como los del navegador.
if (datos.byteLength > uniformes.size) {
  throw new Error(`"${uniformes.label}" es demasiado pequeño: ${datos.byteLength} bytes`);
}
