function frame(marca) {
  reloj.update(marca);
  const dt = Math.min(reloj.getDelta(), 1 / 30);  // techo de 33 ms
  actualizar(dt);
  renderer.render(scene, camera);
}
