async function cargarPorPrioridad(scene, camera) {
  const base = await cargarModelo('/modelos/escena-base.glb');
  scene.add(base);
  arrancarBucle();                   // el usuario ya ve e interactua

  const visibles = objetosEnFrustum(base, camera);
  await Promise.all(visibles.map((o) => subirTexturaCompleta(o)));

  // El resto, sin bloquear y con baja prioridad
  const resto = todosLosDemas(base, visibles);
  for (const o of resto) {
    await new Promise((r) => requestIdleCallback(r, { timeout: 500 }));
    await subirTexturaCompleta(o);
  }
}
