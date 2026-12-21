async function arrancar() {
  const progreso = crearProgreso(manifiesto, pintarBarra);

  // 1. Descarga: del 0 al 85 % del indicador
  const [gltf, entorno] = await Promise.all([
    cargarModelo('/modelos/escena.glb', progreso),
    cargarHDR('/entornos/estudio.hdr', progreso),
  ]);

  scene.environment = entorno;
  pintarBarra(0.85);
  etiqueta.textContent = 'Preparando materiales…';

  // 2. Compilacion y subida: del 85 al 100 %
  await renderer.compileAsync(gltf.scene, camera, scene);
  scene.add(gltf.scene);
  pintarBarra(1);

  // 3. Un fotograma real antes de retirar la pantalla
  await new Promise((r) => requestAnimationFrame(r));
  ocultarPantallaDeCarga();

  renderer.setAnimationLoop(frame);
}
