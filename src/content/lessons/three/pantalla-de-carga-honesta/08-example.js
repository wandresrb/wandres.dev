export async function prepararEscena(renderer, scene, camera, objeto) {
  // compileAsync compila los programas y fuerza la subida de las texturas
  // que esos programas usan, sin bloquear el hilo principal.
  await renderer.compileAsync(objeto, camera, scene);
  scene.add(objeto);
}
