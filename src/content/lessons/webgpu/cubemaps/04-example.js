const nombres = ['px', 'nx', 'py', 'ny', 'pz', 'nz'];

for (let cara = 0; cara < 6; cara++) {
  const respuesta = await fetch(`/cielo/${nombres[cara]}.png`);
  const bitmap = await createImageBitmap(await respuesta.blob());
  device.queue.copyExternalImageToTexture(
    { source: bitmap },
    { texture: cubo, origin: [0, 0, cara] },
    [LADO, LADO, 1],
  );
  bitmap.close();
}
