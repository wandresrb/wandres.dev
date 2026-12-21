let pendiente = false;
function pedirRender() {
  if (pendiente) return;
  pendiente = true;
  requestAnimationFrame(() => {
    pendiente = false;
    renderer.render(scene, camera);
  });
}

controls.addEventListener('change', pedirRender);
