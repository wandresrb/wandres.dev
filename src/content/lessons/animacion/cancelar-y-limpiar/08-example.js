function arrancar() {
  if (id !== null) return;      // ya esta corriendo
  id = requestAnimationFrame(frame);
}
