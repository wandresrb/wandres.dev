function conLimite(promesa, ms, mensaje) {
  return Promise.race([
    promesa,
    new Promise((_, rechazar) =>
      setTimeout(() => rechazar(new Error(mensaje)), ms),
    ),
  ]);
}

const gltf = await conLimite(
  loader.loadAsync('/modelos/escena.glb'),
  30000,
  'La descarga del modelo ha tardado demasiado',
);
