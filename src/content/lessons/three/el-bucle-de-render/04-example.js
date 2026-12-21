function fotograma(tiempo) {
  const dt = reloj.actualizar(tiempo);

  procesarEntrada(estadoEntrada);       // 1
  actualizarMundo(mundo, dt);           // 2
  sincronizarEscena(mundo, scene);      // 3
  renderer.render(scene, camera);       // 4
  colocarEtiquetas(mundo, camera);      // 5
}
