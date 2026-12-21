const subida = await env.BUCKET.createMultipartUpload("video.mp4");
try {
  const partes: R2UploadedPart[] = [];
  // Cada parte, salvo la ultima, debe pesar al menos 5 MiB.
  partes.push(await subida.uploadPart(1, trozo1));
  partes.push(await subida.uploadPart(2, trozo2));
  partes.push(await subida.uploadPart(3, trozoFinal));
  const objeto = await subida.complete(partes);   // se ensambla y aparece
  console.log(objeto.key, objeto.size);
} catch (err) {
  await subida.abort();   // limpia las partes subidas si algo falla
  throw err;
}
