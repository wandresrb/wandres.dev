// Lo que hay que evitar
let id;
function bucle() {
  id = requestAnimationFrame(bucle);
  renderer.render(scene, camera);
}
// cancelAnimationFrame(id) no garantiza que el frame en curso no termine
